/**
 * User ID Mapping Service
 * Handles mapping between different user ID formats in the system
 */

export class UserMappingService {
  // Map authenticated user ID to actual content owner ID
  static getUserContentId(authenticatedUserId: string): string {
    return authenticatedUserId;
  }
  
  // Check if user can access content
  static canAccessContent(authenticatedUserId: string, contentOwnerId: string): boolean {
    const mappedId = this.getUserContentId(authenticatedUserId);
    return mappedId === contentOwnerId || authenticatedUserId === contentOwnerId;
  }
  
  // Get all possible user IDs for a user
  static getAllUserIds(userId: string): string[] {
    const mappings = [
      userId,
      this.getUserContentId(userId)
    ];
    
    // Remove duplicates
    return Array.from(new Set(mappings));
  }
}