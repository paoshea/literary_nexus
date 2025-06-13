/**
 * Upgrade Existing Users to Founding Members
 * Automatically grants founding member status to all existing users in the database
 * Creates notifications for their next sign-in
 */

import { db } from "./server/db.js";
import { users, notifications } from "./shared/schema.js";
import { eq, and, isNull, or, desc } from "drizzle-orm";

async function upgradeExistingUsersToFoundingMembers() {
  try {
    console.log("🔍 Finding existing users who are not yet founding members...");
    
    // Get all users who are not already founding members
    const existingUsers = await db
      .select()
      .from(users)
      .where(
        and(
          or(
            eq(users.isFoundingAuthor, false),
            isNull(users.isFoundingAuthor)
          ),
          or(
            eq(users.isFoundingReader, false),
            isNull(users.isFoundingReader)
          )
        )
      );

    if (existingUsers.length === 0) {
      console.log("✅ All users are already founding members!");
      return;
    }

    console.log(`📊 Found ${existingUsers.length} users to upgrade to founding member status`);

    // Get the highest existing founding member number
    const lastFoundingMember = await db
      .select()
      .from(users)
      .where(isNull(users.foundingMemberNumber) === false)
      .orderBy(users.foundingMemberNumber)
      .limit(1);

    let nextFoundingMemberNumber = 1;
    if (lastFoundingMember.length > 0 && lastFoundingMember[0].foundingMemberNumber) {
      nextFoundingMemberNumber = lastFoundingMember[0].foundingMemberNumber + 1;
    }

    console.log(`🔢 Starting founding member numbers from: ${nextFoundingMemberNumber}`);

    // Upgrade users and create notifications
    for (const user of existingUsers) {
      console.log(`⬆️ Upgrading user: ${user.email} (${user.firstName} ${user.lastName})`);

      // Determine founding member type based on user role
      const isAuthor = user.isAuthor || false;
      const updateData = {
        isFoundingAuthor: isAuthor,
        isFoundingReader: !isAuthor, // Non-authors become founding readers
        foundingMemberNumber: nextFoundingMemberNumber,
        lifetimeMembership: true, // Grant lifetime membership as a founding member benefit
        subscriptionTier: 'premium', // Upgrade to premium tier
        updatedAt: new Date()
      };

      // Update user with founding member status
      await db
        .update(users)
        .set(updateData)
        .where(eq(users.id, user.id));

      // Create a welcome notification for founding member status
      const foundingMemberType = isAuthor ? 'Founding Author' : 'Founding Reader';
      const notificationTitle = `🎉 Welcome to the Founding Members Program!`;
      const notificationMessage = `Congratulations! You've been granted ${foundingMemberType} status with lifetime membership benefits. As founding member #${nextFoundingMemberNumber}, you now have access to exclusive features including AI-powered quote reflections, collaborative tools, and priority support. Thank you for being part of our community from the beginning!`;

      await db.insert(notifications).values({
        userId: user.id,
        title: notificationTitle,
        content: notificationMessage,
        type: 'founding_member_welcome',
        metadata: {
          foundingMemberNumber: nextFoundingMemberNumber,
          foundingMemberType: foundingMemberType,
          benefits: [
            'Lifetime membership access',
            'AI-powered quote reflections',
            'Collaborative writing tools',
            'Priority customer support',
            'Exclusive founding member features'
          ],
          upgradeDate: new Date().toISOString()
        },
        isRead: false
      });

      console.log(`✅ ${user.email} upgraded to ${foundingMemberType} #${nextFoundingMemberNumber}`);
      nextFoundingMemberNumber++;
    }

    console.log(`🎉 Successfully upgraded ${existingUsers.length} users to founding member status!`);
    
    // Create a summary report
    const authorCount = existingUsers.filter(u => u.isAuthor).length;
    const readerCount = existingUsers.length - authorCount;
    
    console.log("\n📈 UPGRADE SUMMARY:");
    console.log(`   👨‍💼 Founding Authors: ${authorCount}`);
    console.log(`   👥 Founding Readers: ${readerCount}`);
    console.log(`   🔢 Total Upgraded: ${existingUsers.length}`);
    console.log(`   🎁 All granted lifetime membership`);
    console.log(`   📧 Welcome notifications created for all users`);

  } catch (error) {
    console.error("❌ Error upgrading users to founding members:", error);
    throw error;
  }
}

// Run the upgrade if called directly
if (require.main === module) {
  upgradeExistingUsersToFoundingMembers()
    .then(() => {
      console.log("\n🚀 Founding member upgrade completed successfully!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("\n💥 Founding member upgrade failed:", error);
      process.exit(1);
    });
}

module.exports = { upgradeExistingUsersToFoundingMembers };