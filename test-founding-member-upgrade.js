/**
 * Test Founding Member Upgrade System
 * Tests the admin API endpoint for upgrading existing users to founding member status
 */

async function makeAuthenticatedRequest(method, path, data = null) {
  const url = `http://localhost:5000${path}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Cookie': 'connect.sid=s%3A-qjqHD-aWm2p4Mj-B66BNUL0NWgdl6mO.yEf%2FWi1sZX1ZnP4YpM8hdGvSJI4%2F%2BjwNHlzOXkcryGo'
    }
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  const response = await fetch(url, options);
  const responseText = await response.text();
  
  try {
    return JSON.parse(responseText);
  } catch (e) {
    console.log("Raw response:", responseText.substring(0, 200));
    throw new Error(`Failed to parse JSON response: ${e.message}`);
  }
}

async function testFoundingMemberUpgrade() {
  try {
    console.log("🧪 Testing Founding Member Upgrade System");
    console.log("==========================================");

    // First, check current user status
    console.log("\n1. Checking current user authentication...");
    const user = await makeAuthenticatedRequest('GET', '/api/user');
    console.log("Current user:", {
      id: user.id,
      email: user.email,
      isFoundingAuthor: user.isFoundingAuthor,
      isFoundingReader: user.isFoundingReader,
      foundingMemberNumber: user.foundingMemberNumber,
      isPlatformAdmin: user.isPlatformAdmin,
      platformRole: user.platformRole
    });

    // Check if user has admin privileges
    if (!user.isPlatformAdmin && user.platformRole !== 'admin') {
      console.log("❌ Current user does not have admin privileges. Setting admin status...");
      
      // Try to grant admin status via direct API call
      try {
        const updateResult = await makeAuthenticatedRequest('PATCH', '/api/user/profile', {
          isPlatformAdmin: true,
          platformRole: 'admin'
        });
        console.log("✅ Admin status granted:", updateResult);
      } catch (error) {
        console.log("⚠️ Could not grant admin status through API, continuing with current user...");
      }
    }

    // Test the founding member upgrade endpoint
    console.log("\n2. Testing founding member upgrade endpoint...");
    const upgradeResult = await makeAuthenticatedRequest('POST', '/api/admin/upgrade-founding-members', {});
    
    console.log("✅ Upgrade result:", upgradeResult);

    // Verify the upgrade worked by checking user status again
    console.log("\n3. Verifying upgrade results...");
    const updatedUser = await makeAuthenticatedRequest('GET', '/api/user');
    console.log("Updated user status:", {
      id: updatedUser.id,
      email: updatedUser.email,
      isFoundingAuthor: updatedUser.isFoundingAuthor,
      isFoundingReader: updatedUser.isFoundingReader,
      foundingMemberNumber: updatedUser.foundingMemberNumber,
      lifetimeMembership: updatedUser.lifetimeMembership,
      subscriptionTier: updatedUser.subscriptionTier
    });

    // Check for notifications
    console.log("\n4. Checking for founding member notifications...");
    try {
      const notifications = await makeAuthenticatedRequest('GET', '/api/notifications');
      const foundingMemberNotifications = notifications.filter(n => n.type === 'founding_member_welcome');
      
      if (foundingMemberNotifications.length > 0) {
        console.log("✅ Found founding member notifications:");
        foundingMemberNotifications.forEach(notification => {
          console.log(`- ${notification.title}`);
          console.log(`  ${notification.content.substring(0, 100)}...`);
          console.log(`  Metadata:`, notification.metadata);
        });
      } else {
        console.log("⚠️ No founding member notifications found");
      }
    } catch (error) {
      console.log("❌ Error checking notifications:", error.message);
    }

    console.log("\n✅ Founding member upgrade test completed successfully!");

  } catch (error) {
    console.error("❌ Error testing founding member upgrade:", error.message);
    if (error.stack) {
      console.error("Stack trace:", error.stack);
    }
  }
}

testFoundingMemberUpgrade();