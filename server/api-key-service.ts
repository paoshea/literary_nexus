import { eq, and, desc } from 'drizzle-orm';
import { db } from './db';
import { organizationApiKeys, type OrganizationApiKey, type InsertOrganizationApiKey } from '../shared/schema';
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';

export interface ApiKeyGenerationResult {
  apiKey: string; // The actual key to return to the user (only shown once)
  keyRecord: OrganizationApiKey; // The stored record with hashed key
}

export interface ApiKeyValidationResult {
  isValid: boolean;
  keyRecord?: OrganizationApiKey;
  organizationId?: number;
  permissions?: Record<string, any>;
}

export class ApiKeyService {
  
  private static readonly KEY_LENGTH = 32; // 32 bytes = 256 bits
  private static readonly SALT_LENGTH = 16; // 16 bytes = 128 bits
  private static readonly KEY_PREFIX_LENGTH = 8; // First 8 characters for identification
  
  /**
   * Generate a secure API key with proper hashing
   */
  async generateApiKey(
    organizationId: number,
    name: string,
    description: string | undefined,
    permissions: Record<string, any>,
    createdBy: string,
    expiresAt?: Date
  ): Promise<ApiKeyGenerationResult> {
    // Generate secure random API key
    const rawKey = randomBytes(ApiKeyService.KEY_LENGTH).toString('hex');
    const fullApiKey = `bb_${rawKey}`;
    
    // Generate per-organization salt for added security
    const salt = randomBytes(ApiKeyService.SALT_LENGTH).toString('hex');
    
    // Create HMAC hash of the key with salt
    const keyHash = this.hashApiKey(fullApiKey, salt);
    
    // Extract prefix for identification (first 8 characters after bb_)
    const keyPrefix = rawKey.substring(0, ApiKeyService.KEY_PREFIX_LENGTH);
    
    // Store the hashed key in database
    const [keyRecord] = await db.insert(organizationApiKeys).values({
      organizationId,
      name,
      description,
      keyPrefix,
      keyHash,
      salt,
      permissions,
      status: 'active',
      expiresAt,
      createdBy,
    }).returning();
    
    return {
      apiKey: fullApiKey,
      keyRecord
    };
  }
  
  /**
   * Validate an API key using constant-time comparison
   */
  async validateApiKey(apiKey: string): Promise<ApiKeyValidationResult> {
    try {
      // Check if key has correct format
      if (!apiKey.startsWith('bb_') || apiKey.length !== 67) { // bb_ + 64 hex chars
        return { isValid: false };
      }
      
      // Extract prefix for database lookup
      const rawKey = apiKey.substring(3); // Remove 'bb_' prefix
      const keyPrefix = rawKey.substring(0, ApiKeyService.KEY_PREFIX_LENGTH);
      
      // Find all keys with matching prefix (there should be very few)
      const candidateKeys = await db.select()
        .from(organizationApiKeys)
        .where(
          and(
            eq(organizationApiKeys.keyPrefix, keyPrefix),
            eq(organizationApiKeys.status, 'active')
          )
        );
      
      // Check each candidate using constant-time comparison
      for (const keyRecord of candidateKeys) {
        // Check if key is expired
        if (keyRecord.expiresAt && new Date() > keyRecord.expiresAt) {
          await this.revokeApiKey(keyRecord.id, 'system', 'Expired');
          continue;
        }
        
        // Hash the provided key with the stored salt
        const providedKeyHash = this.hashApiKey(apiKey, keyRecord.salt);
        
        // Use constant-time comparison to prevent timing attacks
        if (this.constantTimeCompare(providedKeyHash, keyRecord.keyHash)) {
          // Update last used timestamp and usage count
          await this.updateLastUsed(keyRecord.id);
          
          return {
            isValid: true,
            keyRecord,
            organizationId: keyRecord.organizationId,
            permissions: keyRecord.permissions as Record<string, any>
          };
        }
      }
      
      return { isValid: false };
      
    } catch (error) {
      console.error('Error validating API key:', error);
      return { isValid: false };
    }
  }
  
  /**
   * Get all API keys for an organization (without sensitive data)
   */
  async getOrganizationApiKeys(organizationId: number): Promise<Array<Omit<OrganizationApiKey, 'keyHash' | 'salt'>>> {
    const keys = await db.select({
      id: organizationApiKeys.id,
      organizationId: organizationApiKeys.organizationId,
      name: organizationApiKeys.name,
      description: organizationApiKeys.description,
      keyPrefix: organizationApiKeys.keyPrefix,
      permissions: organizationApiKeys.permissions,
      status: organizationApiKeys.status,
      expiresAt: organizationApiKeys.expiresAt,
      lastUsedAt: organizationApiKeys.lastUsedAt,
      lastUsedFrom: organizationApiKeys.lastUsedFrom,
      usageCount: organizationApiKeys.usageCount,
      createdBy: organizationApiKeys.createdBy,
      revokedBy: organizationApiKeys.revokedBy,
      revokedAt: organizationApiKeys.revokedAt,
      revokeReason: organizationApiKeys.revokeReason,
      createdAt: organizationApiKeys.createdAt,
      updatedAt: organizationApiKeys.updatedAt,
    })
    .from(organizationApiKeys)
    .where(eq(organizationApiKeys.organizationId, organizationId))
    .orderBy(desc(organizationApiKeys.createdAt));
    
    return keys;
  }
  
  /**
   * Revoke an API key
   */
  async revokeApiKey(
    keyId: number,
    revokedBy: string,
    reason: string
  ): Promise<void> {
    await db.update(organizationApiKeys)
      .set({
        status: 'revoked',
        revokedBy,
        revokedAt: new Date(),
        revokeReason: reason,
        updatedAt: new Date()
      })
      .where(eq(organizationApiKeys.id, keyId));
  }
  
  /**
   * Update key metadata for a specific key
   */
  async updateApiKey(
    keyId: number,
    updates: {
      name?: string;
      description?: string;
      permissions?: Record<string, any>;
      expiresAt?: Date;
    }
  ): Promise<OrganizationApiKey> {
    const [updated] = await db.update(organizationApiKeys)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(organizationApiKeys.id, keyId))
      .returning();
    
    return updated;
  }
  
  /**
   * Delete an API key permanently
   */
  async deleteApiKey(keyId: number): Promise<void> {
    await db.delete(organizationApiKeys)
      .where(eq(organizationApiKeys.id, keyId));
  }
  
  /**
   * Update last used timestamp and usage count
   */
  private async updateLastUsed(keyId: number, clientIp?: string): Promise<void> {
    await db.update(organizationApiKeys)
      .set({
        lastUsedAt: new Date(),
        lastUsedFrom: clientIp,
        usageCount: require('drizzle-orm').sql`${organizationApiKeys.usageCount} + 1`,
        updatedAt: new Date()
      })
      .where(eq(organizationApiKeys.id, keyId));
  }
  
  /**
   * Hash an API key with salt using HMAC-SHA256
   */
  private hashApiKey(apiKey: string, salt: string): string {
    return createHmac('sha256', salt)
      .update(apiKey)
      .digest('hex');
  }
  
  /**
   * Constant-time string comparison to prevent timing attacks
   */
  private constantTimeCompare(a: string, b: string): boolean {
    if (a.length !== b.length) {
      return false;
    }
    
    const bufA = Buffer.from(a, 'hex');
    const bufB = Buffer.from(b, 'hex');
    
    if (bufA.length !== bufB.length) {
      return false;
    }
    
    return timingSafeEqual(bufA, bufB);
  }
}

export const apiKeyService = new ApiKeyService();