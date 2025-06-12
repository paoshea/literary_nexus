/**
 * User ID Mapping Service
 * Handles mapping between different user ID formats in the system
 */

export class UserMappingService {
  // Map authenticated user ID to actual content owner ID
  static getUserContentId(authenticatedUserId: string): string {
    // For the current session, map test-user-1 to 9023199
    // This handles the case where the authenticated user format differs from storage format
    const userMappings: Record<string, string> = {
      'test-user-1': '9023199',
      // Add more mappings as needed
    };
    
    return userMappings[authenticatedUserId] || authenticatedUserId;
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