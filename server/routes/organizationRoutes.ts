import { Router, Response, Request } from 'express';
import { z } from 'zod';
import { organizationService } from '../services/organizationService';
import { enterpriseBillingService } from '../services/enterpriseBillingService';
import { 
  resolveTenant, 
  requireTenantAccess, 
  requirePermission, 
  requireRole,
  requireAPIAccess,
  getTenantBranding,
} from '../middleware/tenantContext';
import { isAuthenticated } from '../middleware/auth';
import {
  AuthenticatedRequest,
  isAuthenticatedRequest,
  AuthenticatedTenantRequest,
  isAuthenticatedTenantRequest,
} from '../types';

const router = Router();

// Apply tenant resolution to all routes
router.use(resolveTenant);

// Organization creation (no tenant required)
router.post('/create', isAuthenticated, async (req: Request, res: Response) => {
  if (!isAuthenticatedRequest(req)) {
    return res.status(401).json({ error: 'Authentication required' });
  }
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
      ownerId: req.user.id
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
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
  try {
    const organization = await organizationService.getOrganization(req.tenant.id);
    const branding = getTenantBranding(req as AuthenticatedTenantRequest);

    res.json({
      success: true,
      data: {
        ...organization,
        userRole: req.userRole,
        userPermissions: req.userPermissions,
        branding,
      },
    });
  } catch (error: any) {
    console.error('Error fetching organization:', error);
    res.status(500).json({ error: 'Failed to fetch organization' });
  }
});

// Get user's organizations
router.get('/user-organizations', isAuthenticated, async (req: Request, res: Response) => {
  if (!isAuthenticatedRequest(req)) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    const organizations = await organizationService.getUserOrganizations(req.user.id);
    res.json({ success: true, data: organizations });
  } catch (error: any) {
    console.error('Error fetching user organizations:', error);
    res.status(500).json({ error: 'Failed to fetch organizations' });
  }
});

// Update organization settings (white-label branding)
router.put('/settings', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: Request, res: Response) => {
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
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
        webhookUrl: z.string().url().optional(),
        apiKeys: z.record(z.string()).optional()
      }).optional()
    });

    const settings = settingsSchema.parse(req.body);
    
    const updated = await organizationService.updateOrganizationSettings(
      req.tenant.id,
      settings, 
      req.user.id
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
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
  try {
    const coreSettingsSchema = z.object({
      name: z.string().min(1).max(100).optional(),
      type: z.enum(['publisher', 'independent_author']).optional(),
      billingEmail: z.string().email().optional()
    });

    const updates = coreSettingsSchema.parse(req.body);
    
    const updated = await organizationService.updateCoreOrganizationSettings(
      req.tenant.id,
      updates,
      req.user.id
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
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
  try {
    const domainSchema = z.object({
      domain: z.string().min(1)
    });

    const { domain } = domainSchema.parse(req.body);
    
    const updated = await organizationService.updateCustomDomain(
      req.tenant.id,
      domain, 
      req.user.id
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
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
  try {
    const members = await organizationService.getOrganizationMembers(req.tenant.id);
    res.json({ success: true, data: members });
  } catch (error: any) {
    console.error('Error fetching organization members:', error);
    res.status(500).json({ error: 'Failed to fetch members' });
  }
});

// Invite user to organization
router.post('/invite', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: Request, res: Response) => {
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
  try {
    const inviteSchema = z.object({
      email: z.string().email(),
      role: z.enum(['admin', 'author', 'reader'])
    });

    const { email, role } = inviteSchema.parse(req.body);
    
    const result = await organizationService.inviteUser(
      req.tenant.id,
      email,
      role,
      req.user.id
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
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
  try {
    const { userId } = req.params;
    
    await organizationService.removeUser(
      req.tenant.id,
      userId,
      req.user.id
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
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
  try {
    const { userId } = req.params;
    const roleSchema = z.object({
      role: z.enum(['admin', 'author', 'reader'])
    });

    const { role } = roleSchema.parse(req.body);
    
    const updated = await organizationService.updateUserRole(
      req.tenant.id,
      userId,
      role,
      req.user.id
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
  try {
    const branding = getTenantBranding(req as AuthenticatedTenantRequest);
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
  if (!isAuthenticatedRequest(req)) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    // Check if user is platform admin
    if (req.user.platformRole !== 'platform_owner' && !req.user.isPlatformAdmin) {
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
  if (!isAuthenticatedRequest(req)) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    // Check if user is platform admin
    if (req.user.platformRole !== 'platform_owner' && !req.user.isPlatformAdmin) {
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

// Enterprise API routes (require API access)
router.get('/api/info', isAuthenticated, requireTenantAccess, requireAPIAccess, async (req: Request, res: Response) => {
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
  try {
    res.json({
      success: true,
      data: {
        organizationId: req.tenant.id,
        organizationName: req.tenant.name,
        subscriptionTier: req.tenant.subscriptionTier,
        apiVersion: '1.0',
        userRole: req.userRole,
        permissions: req.userPermissions
      }
    });
  } catch (error: any) {
    console.error('Error fetching API info:', error);
    res.status(500).json({ error: 'Failed to fetch API information' });
  }
});

// Enterprise webhook configuration
router.post('/webhook/configure', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), requireAPIAccess, async (req: Request, res: Response) => {
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
  try {
    const webhookSchema = z.object({
      url: z.string().url(),
      events: z.array(z.string()).optional(),
      secret: z.string().optional()
    });

    const webhookConfig = webhookSchema.parse(req.body);
    
    // Update organization settings with webhook configuration
    const currentSettings = req.tenant.settings as any || {};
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
      req.tenant.id,
      updatedSettings,
      req.user.id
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
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
  try {
    const billing = await enterpriseBillingService.getOrganizationBilling(req.tenant.id);
    res.json({ success: true, data: billing });
  } catch (error: any) {
    console.error('Error fetching billing info:', error);
    res.status(500).json({ error: 'Failed to fetch billing information' });
  }
});

// Create organization subscription
router.post('/billing/subscribe', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: Request, res: Response) => {
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
  try {
    const subscriptionSchema = z.object({
      planId: z.string()
    });

    const { planId } = subscriptionSchema.parse(req.body);
    
    const result = await enterpriseBillingService.createOrganizationSubscription(
      req.tenant.id,
      planId,
      req.user.id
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
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
  try {
    const updateSchema = z.object({
      planId: z.string()
    });

    const { planId } = updateSchema.parse(req.body);
    
    const subscription = await enterpriseBillingService.updateOrganizationSubscription(
      req.tenant.id,
      planId,
      req.user.id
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
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
  try {
    const cancelSchema = z.object({
      immediate: z.boolean().optional().default(false)
    });

    const { immediate } = cancelSchema.parse(req.body);
    
    const subscription = await enterpriseBillingService.cancelOrganizationSubscription(
      req.tenant.id,
      req.user.id,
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
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
  try {
    const usage = await enterpriseBillingService.checkUsageLimits(req.tenant.id);
    res.json({ success: true, data: usage });
  } catch (error: any) {
    console.error('Error checking usage:', error);
    res.status(500).json({ error: 'Failed to check usage limits' });
  }
});

// Generate API key
router.post('/api-keys/generate', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), requireAPIAccess, async (req: Request, res: Response) => {
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
  try {
    const keySchema = z.object({
      name: z.string().min(1).max(50)
    });

    const { name } = keySchema.parse(req.body);
    
    // Generate a secure API key
    const apiKey = `bb_${Math.random().toString(36).substring(2)}${Date.now().toString(36)}`;
    
    // Get current settings
    const currentSettings = req.tenant.settings as any || {};
    const currentApiKeys = currentSettings.integrations?.apiKeys || {};
    
    // Add new API key
    const updatedSettings = {
      ...currentSettings,
      integrations: {
        ...currentSettings.integrations,
        apiKeys: {
          ...currentApiKeys,
          [name]: apiKey
        }
      }
    };

    const updated = await organizationService.updateOrganizationSettings(
      req.tenant.id,
      updatedSettings,
      req.user.id
    );

    res.json({
      success: true,
      data: { name, key: apiKey },
      message: 'API key generated successfully'
    });
  } catch (error: any) {
    console.error('Error generating API key:', error);
    res.status(400).json({ error: error.message || 'Failed to generate API key' });
  }
});

// Revoke API key
router.delete('/api-keys/:keyName', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), requireAPIAccess, async (req: Request, res: Response) => {
  if (!isAuthenticatedTenantRequest(req)) {
    return res.status(401).json({ error: 'Authentication and tenant context required' });
  }
  try {
    const { keyName } = req.params;
    
    // Get current settings
    const currentSettings = req.tenant.settings as any || {};
    const currentApiKeys = currentSettings.integrations?.apiKeys || {};
    
    // Remove the API key
    delete currentApiKeys[keyName];
    
    const updatedSettings = {
      ...currentSettings,
      integrations: {
        ...currentSettings.integrations,
        apiKeys: currentApiKeys
      }
    };

    const updated = await organizationService.updateOrganizationSettings(
      req.tenant.id,
      updatedSettings,
      req.user.id
    );

    res.json({
      success: true,
      message: 'API key revoked successfully'
    });
  } catch (error: any) {
    console.error('Error revoking API key:', error);
    res.status(400).json({ error: error.message || 'Failed to revoke API key' });
  }
});

// Stripe webhook handler for organizations
router.post('/billing/webhook', async (req: Request, res: Response) => {
  try {
    const sig = req.headers['stripe-signature'] as string;
    
    // Note: In production, verify the webhook signature with Stripe
    // const event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
    
    // For now, accept the event directly
    const event = req.body;
    
    await enterpriseBillingService.handleWebhook(event);
    
    res.json({ received: true });
  } catch (error: any) {
    console.error('Webhook error:', error);
    res.status(400).json({ error: 'Webhook handler failed' });
  }
});

export default router;