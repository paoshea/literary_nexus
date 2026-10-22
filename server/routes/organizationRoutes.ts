import { Router, Response, Request } from 'express';
import { z } from 'zod';
import { randomBytes } from 'crypto';
import Stripe from 'stripe';
import { organizationService } from '../services/organizationService';
import { enterpriseBillingService } from '../services/enterpriseBillingService';
import { getStripeWebhookPayload } from '../stripe-webhook-payload';
import { apiKeyService } from '../api-key-service';
import { 
  resolveTenant, 
  requireTenantAccess, 
  requirePermission, 
  requireRole,
  requireAPIAccess,
  getTenantBranding,
  type AuthenticatedTenantRequest,
  type TenantRequest 
} from '../middleware/tenantContext';
import { isAuthenticated, type AuthenticatedRequest } from '../middleware/auth';
import { 
  authenticateApiKey, 
  requireApiPermission, 
  authenticateAndAuthorizeApi,
  type ApiKeyRequest 
} from '../middleware/apiKeyAuth';

// SECURITY: Validate required Stripe environment variables
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY environment variable is required for organization billing');
}

// SECURITY: Strict webhook secret validation with development fallback
const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;
const IS_DEVELOPMENT = process.env.NODE_ENV === 'development';

if (!WEBHOOK_SECRET) {
  if (IS_DEVELOPMENT) {
    console.warn('🚨 SECURITY WARNING: STRIPE_WEBHOOK_SECRET not set in development mode.');
    console.warn('🚨 Webhook signature verification will be DISABLED in development.');
    console.warn('🚨 This is insecure and MUST be set in production!');
  } else {
    throw new Error('STRIPE_WEBHOOK_SECRET environment variable is REQUIRED in production for webhook security');
  }
}

// Initialize Stripe with security configuration
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2025-08-27.basil',
});

const router = Router();

// Apply tenant resolution to all routes
router.use(resolveTenant);

// Organization creation (no tenant required)
router.post('/create', isAuthenticated, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const createSchema = z.object({
      name: z.string().min(1).max(100),
      type: z.enum(['publisher', 'independent_author']),
      slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/),
      domain: z.string().optional(),
      billingEmail: z.string().email(),
      subscriptionTier: z.string().optional()
    });

    const data = createSchema.parse(req.body);
    
    const organization = await organizationService.createOrganization({
      ...data,
      ownerId: authReq.user.id
    });

    res.json({ 
      success: true, 
      data: organization,
      message: 'Organization created successfully' 
    });
  } catch (error: any) {
    console.error('Error creating organization:', error);
    res.status(400).json({ 
      success: false, 
      error: error.message || 'Failed to create organization' 
    });
  }
});

// Get current organization (tenant context required)
router.get('/current', isAuthenticated, requireTenantAccess, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    if (!authReq.tenant) {
      return res.status(400).json({ error: 'No organization context found' });
    }

    const organization = await organizationService.getOrganization(authReq.tenant.id);
    const branding = getTenantBranding(authReq);

    res.json({ 
      success: true, 
      data: {
        ...organization,
        userRole: authReq.userRole,
        userPermissions: authReq.userPermissions,
        branding
      }
    });
  } catch (error: any) {
    console.error('Error fetching organization:', error);
    res.status(500).json({ error: 'Failed to fetch organization' });
  }
});

// Get user's organizations
router.get('/user-organizations', isAuthenticated, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const organizations = await organizationService.getUserOrganizations(authReq.user.id);
    res.json({ success: true, data: organizations });
  } catch (error: any) {
    console.error('Error fetching user organizations:', error);
    res.status(500).json({ error: 'Failed to fetch organizations' });
  }
});

// Update organization settings (white-label branding)
router.put('/settings', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const settingsSchema = z.object({
      branding: z.object({
        logo: z.string().optional(),
        primaryColor: z.string().optional(),
        secondaryColor: z.string().optional(),
        customCSS: z.string().optional(),
        customFavicon: z.string().optional()
      }).optional(),
      features: z.object({
        whiteLabel: z.boolean().optional(),
        customDomain: z.boolean().optional(),
        apiAccess: z.boolean().optional(),
        ssoEnabled: z.boolean().optional()
      }).optional(),
      limits: z.object({
        maxAuthors: z.number().optional(),
        maxBooks: z.number().optional(),
        maxReaders: z.number().optional(),
        storageGB: z.number().optional()
      }).optional(),
      integrations: z.object({
        webhookUrl: z.string().url().optional()
        // SECURITY: apiKeys removed - use secure /api-keys endpoints instead
      }).optional()
    });

    const settings = settingsSchema.parse(req.body);
    
    const updated = await organizationService.updateOrganizationSettings(
      authReq.tenant!.id, 
      settings, 
      authReq.user.id
    );

    res.json({ 
      success: true, 
      data: updated,
      message: 'Organization settings updated successfully' 
    });
  } catch (error: any) {
    console.error('Error updating organization settings:', error);
    res.status(400).json({ error: error.message || 'Failed to update settings' });
  }
});

// Update core organization settings (name, type, billingEmail)
router.put('/core-settings', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const coreSettingsSchema = z.object({
      name: z.string().min(1).max(100).optional(),
      type: z.enum(['publisher', 'independent_author']).optional(),
      billingEmail: z.string().email().optional()
    });

    const updates = coreSettingsSchema.parse(req.body);
    
    const updated = await organizationService.updateCoreOrganizationSettings(
      authReq.tenant!.id,
      updates,
      authReq.user.id
    );

    res.json({ 
      success: true, 
      data: updated,
      message: 'Organization settings updated successfully' 
    });
  } catch (error: any) {
    console.error('Error updating core organization settings:', error);
    res.status(400).json({ error: error.message || 'Failed to update organization settings' });
  }
});

// Update custom domain
router.put('/domain', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const domainSchema = z.object({
      domain: z.string().min(1)
    });

    const { domain } = domainSchema.parse(req.body);
    
    const updated = await organizationService.updateCustomDomain(
      authReq.tenant!.id, 
      domain, 
      authReq.user.id
    );

    res.json({ 
      success: true, 
      data: updated,
      message: 'Custom domain updated successfully' 
    });
  } catch (error: any) {
    console.error('Error updating custom domain:', error);
    res.status(400).json({ error: error.message || 'Failed to update domain' });
  }
});

// Get organization members
router.get('/members', isAuthenticated, requireTenantAccess, requirePermission('members', 'read'), async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const members = await organizationService.getOrganizationMembers(authReq.tenant!.id);
    res.json({ success: true, data: members });
  } catch (error: any) {
    console.error('Error fetching organization members:', error);
    res.status(500).json({ error: 'Failed to fetch members' });
  }
});

// Invite user to organization
router.post('/invite', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const inviteSchema = z.object({
      email: z.string().email(),
      role: z.enum(['admin', 'author', 'reader'])
    });

    const { email, role } = inviteSchema.parse(req.body);
    
    const result = await organizationService.inviteUser(
      authReq.tenant!.id,
      email,
      role,
      authReq.user.id
    );

    if (result.success) {
      res.json({ 
        success: true, 
        data: result.membership,
        message: result.message 
      });
    } else {
      res.status(400).json({ 
        success: false, 
        error: result.message 
      });
    }
  } catch (error: any) {
    console.error('Error inviting user:', error);
    res.status(400).json({ error: error.message || 'Failed to invite user' });
  }
});

// Remove user from organization
router.delete('/members/:userId', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const { userId } = req.params;
    
    await organizationService.removeUser(
      authReq.tenant!.id,
      userId,
      authReq.user.id
    );

    res.json({ 
      success: true, 
      message: 'User removed from organization successfully' 
    });
  } catch (error: any) {
    console.error('Error removing user:', error);
    res.status(400).json({ error: error.message || 'Failed to remove user' });
  }
});

// Update user role in organization
router.put('/members/:userId/role', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const { userId } = req.params;
    const roleSchema = z.object({
      role: z.enum(['admin', 'author', 'reader'])
    });

    const { role } = roleSchema.parse(req.body);
    
    const updated = await organizationService.updateUserRole(
      authReq.tenant!.id,
      userId,
      role,
      authReq.user.id
    );

    res.json({ 
      success: true, 
      data: updated,
      message: 'User role updated successfully' 
    });
  } catch (error: any) {
    console.error('Error updating user role:', error);
    res.status(400).json({ error: error.message || 'Failed to update role' });
  }
});

// Get tenant branding for white-label
router.get('/branding', async (req: Request, res: Response) => {
  const tenantReq = req as TenantRequest;
  try {
    const branding = getTenantBranding(tenantReq);
    res.json({ 
      success: true, 
      data: branding 
    });
  } catch (error: any) {
    console.error('Error fetching branding:', error);
    res.status(500).json({ error: 'Failed to fetch branding' });
  }
});

// Platform admin routes
router.get('/admin/all', isAuthenticated, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    // Check if user is platform admin
    if (authReq.user.platformRole !== 'platform_owner' && !authReq.user.isPlatformAdmin) {
      return res.status(403).json({ error: 'Platform admin access required' });
    }

    const organizations = await organizationService.getAllOrganizations();
    res.json({ success: true, data: organizations });
  } catch (error: any) {
    console.error('Error fetching all organizations:', error);
    res.status(500).json({ error: 'Failed to fetch organizations' });
  }
});

// Update organization subscription (platform admin only)
router.put('/:organizationId/subscription', isAuthenticated, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    // Check if user is platform admin
    if (authReq.user.platformRole !== 'platform_owner' && !authReq.user.isPlatformAdmin) {
      return res.status(403).json({ error: 'Platform admin access required' });
    }

    const subscriptionSchema = z.object({
      tier: z.string(),
      status: z.string().optional()
    });

    const { tier, status } = subscriptionSchema.parse(req.body);
    const organizationId = parseInt(req.params.organizationId);
    
    const updated = await organizationService.updateSubscriptionTier(organizationId, tier, status);

    res.json({ 
      success: true, 
      data: updated,
      message: 'Organization subscription updated successfully' 
    });
  } catch (error: any) {
    console.error('Error updating organization subscription:', error);
    res.status(400).json({ error: error.message || 'Failed to update subscription' });
  }
});

// Secure API Key Management Routes
router.post('/api-keys', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const createKeySchema = z.object({
      name: z.string().min(1).max(100),
      description: z.string().optional(),
      permissions: z.record(z.record(z.boolean())).default({}),
      expiresAt: z.string().transform(str => str ? new Date(str) : undefined).optional()
    });

    const data = createKeySchema.parse(req.body);
    
    const result = await apiKeyService.generateApiKey(
      authReq.tenant!.id,
      data.name,
      data.description,
      data.permissions,
      authReq.user.id,
      data.expiresAt
    );

    res.json({
      success: true,
      data: {
        apiKey: result.apiKey, // Only shown once!
        keyRecord: {
          id: result.keyRecord.id,
          name: result.keyRecord.name,
          description: result.keyRecord.description,
          keyPrefix: result.keyRecord.keyPrefix,
          permissions: result.keyRecord.permissions,
          status: result.keyRecord.status,
          expiresAt: result.keyRecord.expiresAt,
          createdAt: result.keyRecord.createdAt
        }
      },
      message: 'API key created successfully. Store the key securely - it will not be shown again!'
    });
  } catch (error: any) {
    console.error('Error creating API key:', error);
    res.status(400).json({ 
      error: error.message || 'Failed to create API key' 
    });
  }
});

router.get('/api-keys', isAuthenticated, requireTenantAccess, requirePermission('api', 'read'), async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const keys = await apiKeyService.getOrganizationApiKeys(authReq.tenant!.id);
    
    res.json({
      success: true,
      data: keys // Note: keyHash and salt are already excluded by the service
    });
  } catch (error: any) {
    console.error('Error fetching API keys:', error);
    res.status(500).json({ error: 'Failed to fetch API keys' });
  }
});

router.put('/api-keys/:keyId', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const updateKeySchema = z.object({
      name: z.string().min(1).max(100).optional(),
      description: z.string().optional(),
      permissions: z.record(z.record(z.boolean())).optional(),
      expiresAt: z.string().transform(str => str ? new Date(str) : undefined).optional()
    });

    const keyId = parseInt(req.params.keyId);
    const updates = updateKeySchema.parse(req.body);
    
    const updated = await apiKeyService.updateApiKey(keyId, updates);

    res.json({
      success: true,
      data: {
        id: updated.id,
        name: updated.name,
        description: updated.description,
        keyPrefix: updated.keyPrefix,
        permissions: updated.permissions,
        status: updated.status,
        expiresAt: updated.expiresAt,
        updatedAt: updated.updatedAt
      },
      message: 'API key updated successfully'
    });
  } catch (error: any) {
    console.error('Error updating API key:', error);
    res.status(400).json({ 
      error: error.message || 'Failed to update API key' 
    });
  }
});

router.delete('/api-keys/:keyId', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const keyId = parseInt(req.params.keyId);
    const revokeReason = req.body.reason || 'Revoked by user';
    
    await apiKeyService.revokeApiKey(keyId, authReq.user.id, revokeReason);

    res.json({
      success: true,
      message: 'API key revoked successfully'
    });
  } catch (error: any) {
    console.error('Error revoking API key:', error);
    res.status(400).json({ 
      error: error.message || 'Failed to revoke API key' 
    });
  }
});

// API Key Authentication Routes (for external API access)
router.get('/api/authenticate', authenticateApiKey(), async (req: Request, res: Response) => {
  const apiReq = req as ApiKeyRequest;
  try {
    res.json({
      success: true,
      data: {
        organizationId: apiReq.apiKey!.organizationId,
        keyName: apiReq.apiKey!.keyRecord.name,
        permissions: apiReq.apiKey!.permissions,
        authenticated: true
      }
    });
  } catch (error: any) {
    console.error('Error in API authentication:', error);
    res.status(500).json({ error: 'Authentication verification failed' });
  }
});

// Enterprise API routes (require API access)
router.get('/api/info', isAuthenticated, requireTenantAccess, requireAPIAccess, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    res.json({
      success: true,
      data: {
        organizationId: authReq.tenant!.id,
        organizationName: authReq.tenant!.name,
        subscriptionTier: authReq.tenant!.subscriptionTier,
        apiVersion: '1.0',
        userRole: authReq.userRole,
        permissions: authReq.userPermissions
      }
    });
  } catch (error: any) {
    console.error('Error fetching API info:', error);
    res.status(500).json({ error: 'Failed to fetch API information' });
  }
});

// Enterprise webhook configuration
router.post('/webhook/configure', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), requireAPIAccess, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const webhookSchema = z.object({
      url: z.string().url(),
      events: z.array(z.string()).optional(),
      secret: z.string().optional()
    });

    const webhookConfig = webhookSchema.parse(req.body);
    
    // Update organization settings with webhook configuration
    const currentSettings = authReq.tenant!.settings as any || {};
    const updatedSettings = {
      ...currentSettings,
      integrations: {
        ...currentSettings.integrations,
        webhookUrl: webhookConfig.url,
        webhookEvents: webhookConfig.events || ['book.published', 'member.added', 'subscription.updated'],
        webhookSecret: webhookConfig.secret
      }
    };

    const updated = await organizationService.updateOrganizationSettings(
      authReq.tenant!.id,
      updatedSettings,
      authReq.user.id
    );

    res.json({
      success: true,
      data: updated,
      message: 'Webhook configuration updated successfully'
    });
  } catch (error: any) {
    console.error('Error configuring webhook:', error);
    res.status(400).json({ error: error.message || 'Failed to configure webhook' });
  }
});

// ===============================
// Enterprise Billing Routes
// ===============================

// Get available enterprise plans
router.get('/billing/plans', async (req: Request, res: Response) => {
  try {
    const plans = enterpriseBillingService.getAvailablePlans();
    res.json({ success: true, data: plans });
  } catch (error: any) {
    console.error('Error fetching plans:', error);
    res.status(500).json({ error: 'Failed to fetch enterprise plans' });
  }
});

// Get organization billing information
router.get('/billing', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const billing = await enterpriseBillingService.getOrganizationBilling(authReq.tenant!.id);
    res.json({ success: true, data: billing });
  } catch (error: any) {
    console.error('Error fetching billing info:', error);
    res.status(500).json({ error: 'Failed to fetch billing information' });
  }
});

// Create organization subscription
router.post('/billing/subscribe', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const subscriptionSchema = z.object({
      planId: z.string()
    });

    const { planId } = subscriptionSchema.parse(req.body);
    
    const result = await enterpriseBillingService.createOrganizationSubscription(
      authReq.tenant!.id,
      planId,
      authReq.user.id
    );

    res.json({
      success: true,
      data: {
        subscriptionId: result.subscription.id,
        clientSecret: result.clientSecret,
      },
      message: 'Subscription created successfully'
    });
  } catch (error: any) {
    console.error('Error creating subscription:', error);
    res.status(400).json({ error: error.message || 'Failed to create subscription' });
  }
});

// Update organization subscription
router.put('/billing/subscription', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const updateSchema = z.object({
      planId: z.string()
    });

    const { planId } = updateSchema.parse(req.body);
    
    const subscription = await enterpriseBillingService.updateOrganizationSubscription(
      authReq.tenant!.id,
      planId,
      authReq.user.id
    );

    res.json({
      success: true,
      data: subscription,
      message: 'Subscription updated successfully'
    });
  } catch (error: any) {
    console.error('Error updating subscription:', error);
    res.status(400).json({ error: error.message || 'Failed to update subscription' });
  }
});

// Cancel organization subscription
router.delete('/billing/subscription', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const cancelSchema = z.object({
      immediate: z.boolean().optional().default(false)
    });

    const { immediate } = cancelSchema.parse(req.body);
    
    const subscription = await enterpriseBillingService.cancelOrganizationSubscription(
      authReq.tenant!.id,
      authReq.user.id,
      immediate
    );

    res.json({
      success: true,
      data: subscription,
      message: immediate ? 'Subscription canceled immediately' : 'Subscription will cancel at period end'
    });
  } catch (error: any) {
    console.error('Error canceling subscription:', error);
    res.status(400).json({ error: error.message || 'Failed to cancel subscription' });
  }
});

// Check organization usage limits
router.get('/billing/usage', isAuthenticated, requireTenantAccess, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedTenantRequest;
  try {
    const usage = await enterpriseBillingService.checkUsageLimits(authReq.tenant!.id);
    res.json({ success: true, data: usage });
  } catch (error: any) {
    console.error('Error checking usage:', error);
    res.status(500).json({ error: 'Failed to check usage limits' });
  }
});

// SECURITY: Insecure API key routes removed - use /api-keys endpoints with secure hashed storage

// SECURITY: Strict Stripe webhook handler for organizations with signature verification
router.post('/billing/webhook', async (req: Request, res: Response) => {
  const requestId = randomBytes(8).toString('hex');
  const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
  
  try {
    // SECURITY: Extract and validate webhook signature
    const sig = req.headers['stripe-signature'] as string;
    
    if (!sig) {
      console.error(`[SECURITY][${requestId}] Webhook signature missing from ${clientIP}`);
      return res.status(400).json({ 
        error: 'Missing stripe signature header',
        code: 'SIGNATURE_MISSING' 
      });
    }

    // SECURITY: Strict signature verification in production, warning in development
    let event: Stripe.Event;
    
    if (WEBHOOK_SECRET) {
      // PRODUCTION: Strict signature verification - fail closed on any error
      try {
        event = stripe.webhooks.constructEvent(getStripeWebhookPayload(req), sig, WEBHOOK_SECRET);
        console.log(`[SECURITY][${requestId}] Webhook signature verified successfully for event ${event.type} from ${clientIP}`);
      } catch (verificationError: any) {
        // SECURITY CRITICAL: Log all signature verification failures for monitoring
        console.error(`[SECURITY ALERT][${requestId}] Webhook signature verification FAILED from ${clientIP}:`, {
          error: verificationError.message,
          signature: sig.substring(0, 20) + '...',
          body_length: (req as any).rawBody?.length || 0,
          user_agent: req.headers['user-agent'],
          timestamp: new Date().toISOString()
        });
        
        return res.status(400).json({ 
          error: 'Webhook signature verification failed',
          code: 'SIGNATURE_INVALID',
          message: 'This webhook request could not be verified as authentic'
        });
      }
    } else {
      // DEVELOPMENT ONLY: Accept webhook but log security warning
      console.warn(`[SECURITY WARNING][${requestId}] Processing UNVERIFIED webhook from ${clientIP} (development mode)`);
      console.warn(`[SECURITY WARNING][${requestId}] THIS IS INSECURE - Set STRIPE_WEBHOOK_SECRET in production!`);
      
      event = req.body as Stripe.Event;
      
      // Basic structure validation even without signature verification
      if (!event.id || !event.type || !event.data) {
        console.error(`[SECURITY][${requestId}] Invalid webhook event structure from ${clientIP}`);
        return res.status(400).json({ 
          error: 'Invalid webhook event structure',
          code: 'EVENT_INVALID' 
        });
      }
    }

    // SECURITY: Log successful webhook processing attempt
    console.log(`[SECURITY][${requestId}] Processing authenticated webhook event:`, {
      eventId: event.id,
      eventType: event.type,
      clientIP,
      timestamp: new Date().toISOString()
    });
    
    // Process the verified webhook event
    await enterpriseBillingService.handleWebhook(event);
    
    console.log(`[SECURITY][${requestId}] Webhook processed successfully for event ${event.type}`);
    res.status(200).json({ 
      received: true, 
      eventId: event.id,
      eventType: event.type 
    });
    
  } catch (processingError: any) {
    // SECURITY: Log processing errors (but don't expose internals)
    console.error(`[SECURITY][${requestId}] Webhook processing error from ${clientIP}:`, {
      error: processingError.message,
      stack: processingError.stack,
      timestamp: new Date().toISOString()
    });
    
    res.status(500).json({ 
      error: 'Webhook processing failed',
      code: 'PROCESSING_ERROR',
      requestId  // Include request ID for support tracking
    });
  }
});

export default router;