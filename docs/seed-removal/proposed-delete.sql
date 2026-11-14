-- PROPOSAL ONLY. Never executed by the agent.
-- Snapshot 2026-11-14T12:45:40.884189+00:00; user-uploads/production/backups/seed-removal/2026-11-14/manifest.json
-- Default is fail-closed AND ROLLBACK. Obtain separate approval first.
-- To execute after approval: uncomment SET LOCAL below and replace final ROLLBACK
-- with COMMIT only after reviewing the verification results in the same session.
-- Any drift requires a refreshed audit/export, not bypassing assertions.
-- First block is read-only and can be run by itself.
SELECT 'ab_test_variants' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ab_test_variants
UNION ALL
SELECT 'achievements' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,36 AS planned_keep,0 AS planned_reassign FROM public.achievements
UNION ALL
SELECT 'activity_logs' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19','20','21','22','23','24','25','26','27','28','29','30','31','32','33','34','35','36','37','38','39','40','41','42','43','44','45','46','47','48','49','50','51','52','53','54','55','56','57','58','59','60','61','62','63','64','65','66','67','68','69','70','71','72','73','74','75','76','77','78','79','80','81','82','83','84','85','86','87','88','89','90','91','92','93','94','95','96','97','98','99')) AS actual_candidates,96 AS planned_delete,3 AS planned_keep,0 AS planned_reassign FROM public.activity_logs
UNION ALL
SELECT 'advance_reader_copies' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.advance_reader_copies
UNION ALL
SELECT 'ai_assistant_favorites' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,2 AS planned_keep,0 AS planned_reassign FROM public.ai_assistant_favorites
UNION ALL
SELECT 'ai_content_analytics' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_analytics
UNION ALL
SELECT 'ai_content_assets' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_assets
UNION ALL
SELECT 'ai_content_categories' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_categories
UNION ALL
SELECT 'ai_content_collection_items' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_collection_items
UNION ALL
SELECT 'ai_content_collections' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_collections
UNION ALL
SELECT 'ai_content_creator_followers' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_creator_followers
UNION ALL
SELECT 'ai_content_creators' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_creators
UNION ALL
SELECT 'ai_content_favorites' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_favorites
UNION ALL
SELECT 'ai_content_item_categories' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_item_categories
UNION ALL
SELECT 'ai_content_item_tags' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_item_tags
UNION ALL
SELECT 'ai_content_items' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_items
UNION ALL
SELECT 'ai_content_listings' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_listings
UNION ALL
SELECT 'ai_content_moderation_queue' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_moderation_queue
UNION ALL
SELECT 'ai_content_payouts' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_payouts
UNION ALL
SELECT 'ai_content_purchases' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_purchases
UNION ALL
SELECT 'ai_content_review_votes' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_review_votes
UNION ALL
SELECT 'ai_content_reviews' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_reviews
UNION ALL
SELECT 'ai_content_subscriptions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_subscriptions
UNION ALL
SELECT 'ai_content_tags' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_tags
UNION ALL
SELECT 'ai_content_versions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_content_versions
UNION ALL
SELECT 'ai_conversations' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_conversations
UNION ALL
SELECT 'ai_custom_fields' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,1 AS planned_keep,0 AS planned_reassign FROM public.ai_custom_fields
UNION ALL
SELECT 'ai_editing_suggestions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_editing_suggestions
UNION ALL
SELECT 'ai_favorites' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,2 AS planned_keep,0 AS planned_reassign FROM public.ai_favorites
UNION ALL
SELECT 'ai_generated_metadata' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_generated_metadata
UNION ALL
SELECT 'ai_messages' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_messages
UNION ALL
SELECT 'ai_quote_suggestions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_quote_suggestions
UNION ALL
SELECT 'ai_usage_logs' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.ai_usage_logs
UNION ALL
SELECT 'annotation_likes' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.annotation_likes
UNION ALL
SELECT 'audience_segments' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.audience_segments
UNION ALL
SELECT 'author_notification_settings' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,1 AS planned_keep,0 AS planned_reassign FROM public.author_notification_settings
UNION ALL
SELECT 'author_publisher_relationships' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.author_publisher_relationships
UNION ALL
SELECT 'book_annotations' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,2 AS planned_keep,0 AS planned_reassign FROM public.book_annotations
UNION ALL
SELECT 'book_club_activities' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,1 AS planned_keep,0 AS planned_reassign FROM public.book_club_activities
UNION ALL
SELECT 'book_club_discussions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,3 AS planned_keep,0 AS planned_reassign FROM public.book_club_discussions
UNION ALL
SELECT 'book_club_event_attendees' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,11 AS planned_keep,0 AS planned_reassign FROM public.book_club_event_attendees
UNION ALL
SELECT 'book_club_events' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,6 AS planned_keep,0 AS planned_reassign FROM public.book_club_events
UNION ALL
SELECT 'book_club_memberships' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,16 AS planned_keep,0 AS planned_reassign FROM public.book_club_memberships
UNION ALL
SELECT 'book_club_replies' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.book_club_replies
UNION ALL
SELECT 'book_clubs' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,6 AS planned_keep,0 AS planned_reassign FROM public.book_clubs
UNION ALL
SELECT 'book_distribution_submissions' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('1')) AS actual_candidates,1 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.book_distribution_submissions
UNION ALL
SELECT 'book_distributions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.book_distributions
UNION ALL
SELECT 'book_instructions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.book_instructions
UNION ALL
SELECT 'book_ownerships' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.book_ownerships
UNION ALL
SELECT 'book_sales' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.book_sales
UNION ALL
SELECT 'book_wishlist' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.book_wishlist
UNION ALL
SELECT 'books' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('76','77','78')) AS actual_candidates,3 AS planned_delete,5 AS planned_keep,0 AS planned_reassign FROM public.books
UNION ALL
SELECT 'bullet_journal_entries' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('7','8','9')) AS actual_candidates,3 AS planned_delete,2 AS planned_keep,0 AS planned_reassign FROM public.bullet_journal_entries
UNION ALL
SELECT 'bullet_journal_goals' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.bullet_journal_goals
UNION ALL
SELECT 'bullet_journal_prompts' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,1 AS planned_keep,0 AS planned_reassign FROM public.bullet_journal_prompts
UNION ALL
SELECT 'campaign_analytics' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.campaign_analytics
UNION ALL
SELECT 'campaign_conversions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.campaign_conversions
UNION ALL
SELECT 'campaign_recipients' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.campaign_recipients
UNION ALL
SELECT 'campaign_templates' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,6 AS planned_keep,0 AS planned_reassign FROM public.campaign_templates
UNION ALL
SELECT 'challenge_participants' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.challenge_participants
UNION ALL
SELECT 'chapters' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,9 AS planned_keep,0 AS planned_reassign FROM public.chapters
UNION ALL
SELECT 'co_reading_messages' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.co_reading_messages
UNION ALL
SELECT 'co_reading_participants' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.co_reading_participants
UNION ALL
SELECT 'co_reading_sessions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.co_reading_sessions
UNION ALL
SELECT 'communication_styles' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,12 AS planned_keep,0 AS planned_reassign FROM public.communication_styles
UNION ALL
SELECT 'content_tags' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,12 AS planned_keep,0 AS planned_reassign FROM public.content_tags
UNION ALL
SELECT 'custom_dashboards' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.custom_dashboards
UNION ALL
SELECT 'cv_compile_events' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,9 AS planned_keep,0 AS planned_reassign FROM public.cv_compile_events
UNION ALL
SELECT 'cv_documents' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,2 AS planned_keep,0 AS planned_reassign FROM public.cv_documents
UNION ALL
SELECT 'cv_generation_logs' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,2 AS planned_keep,0 AS planned_reassign FROM public.cv_generation_logs
UNION ALL
SELECT 'cv_saves' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.cv_saves
UNION ALL
SELECT 'cv_templates' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,6 AS planned_keep,0 AS planned_reassign FROM public.cv_templates
UNION ALL
SELECT 'dashboard_shares' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.dashboard_shares
UNION ALL
SELECT 'dashboard_views' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.dashboard_views
UNION ALL
SELECT 'dashboard_widgets' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.dashboard_widgets
UNION ALL
SELECT 'demo_sessions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.demo_sessions
UNION ALL
SELECT 'distribution_partner_credentials' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('1','2','3')) AS actual_candidates,3 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.distribution_partner_credentials
UNION ALL
SELECT 'document_comments' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.document_comments
UNION ALL
SELECT 'educational_tutor_sessions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.educational_tutor_sessions
UNION ALL
SELECT 'email_deliveries' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,2 AS planned_keep,0 AS planned_reassign FROM public.email_deliveries
UNION ALL
SELECT 'emoji_reactions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.emoji_reactions
UNION ALL
SELECT 'family_accounts' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('1')) AS actual_candidates,1 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.family_accounts
UNION ALL
SELECT 'family_ai_credit_usage' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.family_ai_credit_usage
UNION ALL
SELECT 'family_invitations' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.family_invitations
UNION ALL
SELECT 'family_members' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('1','2')) AS actual_candidates,2 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.family_members
UNION ALL
SELECT 'family_quote_exports' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,2 AS planned_keep,0 AS planned_reassign FROM public.family_quote_exports
UNION ALL
SELECT 'family_reading_activity' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.family_reading_activity
UNION ALL
SELECT 'forum_posts' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.forum_posts
UNION ALL
SELECT 'forum_replies' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.forum_replies
UNION ALL
SELECT 'founder_analytics' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.founder_analytics
UNION ALL
SELECT 'founder_points' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.founder_points
UNION ALL
SELECT 'generation_jobs' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.generation_jobs
UNION ALL
SELECT 'goal_progress_updates' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.goal_progress_updates
UNION ALL
SELECT 'journal_blog_posts' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.journal_blog_posts
UNION ALL
SELECT 'live_sessions' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('5','6','7')) AS actual_candidates,3 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.live_sessions
UNION ALL
SELECT 'marketing_campaigns' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.marketing_campaigns
UNION ALL
SELECT 'messages' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.messages
UNION ALL
SELECT 'motivation_content' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,4 AS planned_keep,0 AS planned_reassign FROM public.motivation_content
UNION ALL
SELECT 'notifications' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,35 AS planned_keep,0 AS planned_reassign FROM public.notifications
UNION ALL
SELECT 'onboarding_reminders' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,7 AS planned_keep,0 AS planned_reassign FROM public.onboarding_reminders
UNION ALL
SELECT 'onboarding_steps' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,7 AS planned_keep,0 AS planned_reassign FROM public.onboarding_steps
UNION ALL
SELECT 'organization_memberships' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,1 AS planned_keep,0 AS planned_reassign FROM public.organization_memberships
UNION ALL
SELECT 'organizations' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,5 AS planned_keep,0 AS planned_reassign FROM public.organizations
UNION ALL
SELECT 'parental_controls' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.parental_controls
UNION ALL
SELECT 'partner_publish_digest_queue' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.partner_publish_digest_queue
UNION ALL
SELECT 'password_reset_tokens' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,10 AS planned_keep,0 AS planned_reassign FROM public.password_reset_tokens
UNION ALL
SELECT 'payment_history' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.payment_history
UNION ALL
SELECT 'persona_traits' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,24 AS planned_keep,0 AS planned_reassign FROM public.persona_traits
UNION ALL
SELECT 'photo_comments' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.photo_comments
UNION ALL
SELECT 'photo_stories' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,2 AS planned_keep,0 AS planned_reassign FROM public.photo_stories
UNION ALL
SELECT 'platform_settings' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,5 AS planned_keep,0 AS planned_reassign FROM public.platform_settings
UNION ALL
SELECT 'published_photo_stories' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.published_photo_stories
UNION ALL
SELECT 'published_story_views' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.published_story_views
UNION ALL
SELECT 'publisher_organizations' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,1 AS planned_keep,0 AS planned_reassign FROM public.publisher_organizations
UNION ALL
SELECT 'qa_participants' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.qa_participants
UNION ALL
SELECT 'qa_questions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.qa_questions
UNION ALL
SELECT 'qa_sessions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.qa_sessions
UNION ALL
SELECT 'quote_comments' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.quote_comments
UNION ALL
SELECT 'quote_reactions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,10 AS planned_keep,0 AS planned_reassign FROM public.quote_reactions
UNION ALL
SELECT 'reader_onboarding_progress' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,2 AS planned_keep,0 AS planned_reassign FROM public.reader_onboarding_progress
UNION ALL
SELECT 'reading_achievements' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,2 AS planned_keep,0 AS planned_reassign FROM public.reading_achievements
UNION ALL
SELECT 'reading_bookmarks' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.reading_bookmarks
UNION ALL
SELECT 'reading_challenges' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('1','2','3','4')) AS actual_candidates,4 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.reading_challenges
UNION ALL
SELECT 'reading_goals' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,2 AS planned_keep,0 AS planned_reassign FROM public.reading_goals
UNION ALL
SELECT 'reading_heatmaps' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.reading_heatmaps
UNION ALL
SELECT 'reading_mood_tracking' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.reading_mood_tracking
UNION ALL
SELECT 'reading_progress' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.reading_progress
UNION ALL
SELECT 'reading_sessions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,1 AS planned_keep,0 AS planned_reassign FROM public.reading_sessions
UNION ALL
SELECT 'reading_stats' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.reading_stats
UNION ALL
SELECT 'referral_analytics' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.referral_analytics
UNION ALL
SELECT 'referral_codes' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,2 AS planned_keep,0 AS planned_reassign FROM public.referral_codes
UNION ALL
SELECT 'referral_conversions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.referral_conversions
UNION ALL
SELECT 'referral_invitations' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.referral_invitations
UNION ALL
SELECT 'referral_rewards' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.referral_rewards
UNION ALL
SELECT 'referrals' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.referrals
UNION ALL
SELECT 'self_publishing_analytics' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.self_publishing_analytics
UNION ALL
SELECT 'self_publishing_plans' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,3 AS planned_keep,0 AS planned_reassign FROM public.self_publishing_plans
UNION ALL
SELECT 'self_publishing_subscriptions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.self_publishing_subscriptions
UNION ALL
SELECT 'sessions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,3 AS planned_keep,0 AS planned_reassign FROM public.sessions
UNION ALL
SELECT 'stripe_events' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.stripe_events
UNION ALL
SELECT 'subscription_plans' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,10 AS planned_keep,0 AS planned_reassign FROM public.subscription_plans
UNION ALL
SELECT 'tag_analytics' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.tag_analytics
UNION ALL
SELECT 'tag_relationships' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.tag_relationships
UNION ALL
SELECT 'tags' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,133 AS planned_keep,0 AS planned_reassign FROM public.tags
UNION ALL
SELECT 'usage_tracking' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.usage_tracking
UNION ALL
SELECT 'user_achievements' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,36 AS planned_keep,0 AS planned_reassign FROM public.user_achievements
UNION ALL
SELECT 'user_analytics' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,112 AS planned_keep,0 AS planned_reassign FROM public.user_analytics
UNION ALL
SELECT 'user_custom_themes' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.user_custom_themes
UNION ALL
SELECT 'user_follows' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.user_follows
UNION ALL
SELECT 'user_motivation_history' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.user_motivation_history
UNION ALL
SELECT 'user_motivation_settings' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.user_motivation_settings
UNION ALL
SELECT 'user_personas' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,3 AS planned_keep,0 AS planned_reassign FROM public.user_personas
UNION ALL
SELECT 'user_points' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,1 AS planned_keep,0 AS planned_reassign FROM public.user_points
UNION ALL
SELECT 'user_reading_challenges' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.user_reading_challenges
UNION ALL
SELECT 'user_streaks' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,1 AS planned_keep,0 AS planned_reassign FROM public.user_streaks
UNION ALL
SELECT 'user_subscriptions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.user_subscriptions
UNION ALL
SELECT 'user_weekly_challenges' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.user_weekly_challenges
UNION ALL
SELECT 'user_writing_rewards' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,2 AS planned_keep,0 AS planned_reassign FROM public.user_writing_rewards
UNION ALL
SELECT 'user_writing_stats' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('7','8','9','10','11')) AS actual_candidates,5 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.user_writing_stats
UNION ALL
SELECT 'users' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('dist-test-5o7jrw','dist-test-76z0aw','dist-test-ljsxxm','seed_author_1','seed_author_2','seed_author_3','seed_author_4','seed_author_5','seed_reader_1','seed_reader_2','seed_reader_3','seed_reader_4','seed_reader_5','seed_reader_6','seed_reader_7','seed_reader_8','seed_user_1000','seed_user_1001','seed_user_1002','seed_user_1003','seed_user_1004','seed_user_1005','seed_user_1006','seed_user_1007','seed_user_1008','seed_user_1009','seed_user_1010','seed_user_1011','seed_user_1012','seed_user_1013','seed_user_1018','seed_user_1019','seed_user_1020','seed_user_1021','seed_user_1022','seed_user_1023','seed_user_1024','seed_user_1025','seed_user_1026','seed_user_1027','seed_user_1028','seed_user_1029','seed_user_1030','seed_user_1031','seed_user_1032','seed_user_1033','seed_user_1034','seed_user_1035','seed_user_1036','seed_user_1037','seed_user_1038','seed_user_1039','seed_user_1040','seed_user_1041','seed_user_1042','seed_user_1043','seed_user_1044','seed_user_1045','seed_user_1046','seed_user_1047','seed_user_1048','seed_user_1049','seed_user_1050','seed_user_1051','seed_user_1052','seed_user_1053','seed_user_1054','seed_user_1055','seed_user_1056','seed_user_1057','seed_user_1058','seed_user_1059','seed_user_1060','seed_user_1061','seed_user_1062','seed_user_1063','seed_user_1064','seed_user_1065','seed_user_1066','seed_user_1067','seed_user_1068','seed_user_1069','seed_user_1070','seed_user_1071','seed_user_1072','seed_user_1073','seed_user_1074','seed_user_1075','seed_user_1076','seed_user_1077','seed_user_1078','seed_user_1079','seed_user_1080','seed_user_1081','seed_user_1082','seed_user_1083','seed_user_1084','seed_user_1085','seed_user_1086','seed_user_1087','seed_user_1088','seed_user_1089','seed_user_1090','seed_user_1091','seed_user_1092','seed_user_1093','seed_user_1094','seed_user_1095','seed_user_1096','seed_user_1097','seed_user_1098','seed_user_1099','seed_user_1100','seed_user_1101','seed_user_1102','seed_user_1103','seed_user_1104','seed_user_1105','seed_user_1106','seed_user_1107','seed_user_1108','seed_user_1109','seed_user_1110','seed_user_1111','seed_user_1112','seed_user_1113','seed_user_1114','seed_user_1115','seed_user_1116','seed_user_1117','seed_user_1118','seed_user_1119','seed_user_1120','seed_user_1121','seed_user_1122','seed_user_1123','seed_user_1124','seed_user_1125','seed_user_1126','seed_user_1127','seed_user_1128','seed_user_1129','seed_user_1130','seed_user_1131','seed_user_1132','seed_user_1133','seed_user_1134','seed_user_1135','seed_user_1136','seed_user_1137','seed_user_1138','seed_user_1139','seed_user_1140','seed_user_1141','seed_user_1142','seed_user_1143','seed_user_1144','seed_user_1145','seed_user_1146','seed_user_1147','seed_user_1148','seed_user_1149')) AS actual_candidates,162 AS planned_delete,24 AS planned_keep,0 AS planned_reassign FROM public.users
UNION ALL
SELECT 'weekly_challenges' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('1','2','3','4','5')) AS actual_candidates,5 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.weekly_challenges
UNION ALL
SELECT 'word_count_snapshots' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.word_count_snapshots
UNION ALL
SELECT 'workflow_definitions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.workflow_definitions
UNION ALL
SELECT 'workflow_executions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.workflow_executions
UNION ALL
SELECT 'workflow_steps' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.workflow_steps
UNION ALL
SELECT 'writing_challenges' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('1','2','3')) AS actual_candidates,3 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.writing_challenges
UNION ALL
SELECT 'writing_goals' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.writing_goals
UNION ALL
SELECT 'writing_mood_entries' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,23 AS planned_keep,0 AS planned_reassign FROM public.writing_mood_entries
UNION ALL
SELECT 'writing_rewards' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,10 AS planned_keep,0 AS planned_reassign FROM public.writing_rewards
UNION ALL
SELECT 'writing_session_timers' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,7 AS planned_keep,0 AS planned_reassign FROM public.writing_session_timers
UNION ALL
SELECT 'writing_sessions' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,186 AS planned_keep,0 AS planned_reassign FROM public.writing_sessions;

BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '120s';
-- SET LOCAL bookbridge.seed_removal_approved = '291-row-reviewed-plan';
DO $approval$
BEGIN
 IF current_setting('bookbridge.seed_removal_approved',true) IS DISTINCT FROM '291-row-reviewed-plan'
 THEN RAISE EXCEPTION 'Deletion is NOT approved. This script is a dry-run proposal.'; END IF;
END $approval$;
-- Short maintenance window: block concurrent writes while checking and deleting.
LOCK TABLE public.ab_test_variants,public.achievements,public.activity_logs,public.advance_reader_copies,public.ai_assistant_favorites,public.ai_content_analytics,public.ai_content_assets,public.ai_content_categories,public.ai_content_collection_items,public.ai_content_collections,public.ai_content_creator_followers,public.ai_content_creators,public.ai_content_favorites,public.ai_content_item_categories,public.ai_content_item_tags,public.ai_content_items,public.ai_content_listings,public.ai_content_moderation_queue,public.ai_content_payouts,public.ai_content_purchases,public.ai_content_review_votes,public.ai_content_reviews,public.ai_content_subscriptions,public.ai_content_tags,public.ai_content_versions,public.ai_conversations,public.ai_custom_fields,public.ai_editing_suggestions,public.ai_favorites,public.ai_generated_metadata,public.ai_messages,public.ai_quote_suggestions,public.ai_usage_logs,public.annotation_likes,public.audience_segments,public.author_notification_settings,public.author_publisher_relationships,public.book_annotations,public.book_club_activities,public.book_club_discussions,public.book_club_event_attendees,public.book_club_events,public.book_club_memberships,public.book_club_replies,public.book_clubs,public.book_distribution_submissions,public.book_distributions,public.book_instructions,public.book_ownerships,public.book_sales,public.book_wishlist,public.books,public.bullet_journal_entries,public.bullet_journal_goals,public.bullet_journal_prompts,public.campaign_analytics,public.campaign_conversions,public.campaign_recipients,public.campaign_templates,public.challenge_participants,public.chapters,public.co_reading_messages,public.co_reading_participants,public.co_reading_sessions,public.communication_styles,public.content_tags,public.custom_dashboards,public.cv_compile_events,public.cv_documents,public.cv_generation_logs,public.cv_saves,public.cv_templates,public.dashboard_shares,public.dashboard_views,public.dashboard_widgets,public.demo_sessions,public.distribution_partner_credentials,public.document_comments,public.educational_tutor_sessions,public.email_deliveries,public.emoji_reactions,public.family_accounts,public.family_ai_credit_usage,public.family_invitations,public.family_members,public.family_quote_exports,public.family_reading_activity,public.forum_posts,public.forum_replies,public.founder_analytics,public.founder_points,public.generation_jobs,public.goal_progress_updates,public.journal_blog_posts,public.live_sessions,public.marketing_campaigns,public.messages,public.motivation_content,public.notifications,public.onboarding_reminders,public.onboarding_steps,public.organization_memberships,public.organizations,public.parental_controls,public.partner_publish_digest_queue,public.password_reset_tokens,public.payment_history,public.persona_traits,public.photo_comments,public.photo_stories,public.platform_settings,public.published_photo_stories,public.published_story_views,public.publisher_organizations,public.qa_participants,public.qa_questions,public.qa_sessions,public.quote_comments,public.quote_reactions,public.reader_onboarding_progress,public.reading_achievements,public.reading_bookmarks,public.reading_challenges,public.reading_goals,public.reading_heatmaps,public.reading_mood_tracking,public.reading_progress,public.reading_sessions,public.reading_stats,public.referral_analytics,public.referral_codes,public.referral_conversions,public.referral_invitations,public.referral_rewards,public.referrals,public.self_publishing_analytics,public.self_publishing_plans,public.self_publishing_subscriptions,public.sessions,public.stripe_events,public.subscription_plans,public.tag_analytics,public.tag_relationships,public.tags,public.usage_tracking,public.user_achievements,public.user_analytics,public.user_custom_themes,public.user_follows,public.user_motivation_history,public.user_motivation_settings,public.user_personas,public.user_points,public.user_reading_challenges,public.user_streaks,public.user_subscriptions,public.user_weekly_challenges,public.user_writing_rewards,public.user_writing_stats,public.users,public.weekly_challenges,public.word_count_snapshots,public.workflow_definitions,public.workflow_executions,public.workflow_steps,public.writing_challenges,public.writing_goals,public.writing_mood_entries,public.writing_rewards,public.writing_session_timers,public.writing_sessions IN SHARE ROW EXCLUSIVE MODE;
DO $preflight$
BEGIN
 IF (SELECT count(*) FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE') <> 171
 THEN RAISE EXCEPTION 'Table inventory changed'; END IF;
 IF (SELECT md5(string_agg(conname||':'||pg_get_constraintdef(oid),E'\n' ORDER BY conname COLLATE "C")) FROM pg_constraint WHERE connamespace='public'::regnamespace AND contype='f') <> 'b43e82df928099cdc86fc1618f6eb58e'
 THEN RAISE EXCEPTION 'Foreign keys changed'; END IF;
 IF EXISTS (SELECT 1 FROM pg_trigger WHERE NOT tgisinternal AND tgrelid IN (SELECT oid FROM pg_class WHERE relnamespace='public'::regnamespace))
 THEN RAISE EXCEPTION 'Unexpected user triggers'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ab_test_variants r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ab_test_variants'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.achievements r) <> '51e7c67f7508387c1903b08e607a6584' THEN RAISE EXCEPTION 'Data drift or unexpected change: achievements'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.activity_logs r) <> '9dfb41e0c44972cac5416f426d611f9a' THEN RAISE EXCEPTION 'Data drift or unexpected change: activity_logs'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.advance_reader_copies r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: advance_reader_copies'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_assistant_favorites r) <> 'f469c42c68d4e17fe1c8b592cb434f16' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_assistant_favorites'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_analytics r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_analytics'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_assets r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_assets'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_categories r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_categories'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_collection_items r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_collection_items'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_collections r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_collections'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_creator_followers r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_creator_followers'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_creators r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_creators'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_favorites r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_favorites'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_item_categories r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_item_categories'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_item_tags r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_item_tags'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_items r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_items'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_listings r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_listings'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_moderation_queue r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_moderation_queue'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_payouts r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_payouts'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_purchases r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_purchases'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_review_votes r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_review_votes'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_reviews r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_reviews'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_subscriptions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_subscriptions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_tags r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_tags'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_versions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_versions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_conversations r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_conversations'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_custom_fields r) <> '244d40580adc8e7bc39d18a859353da2' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_custom_fields'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_editing_suggestions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_editing_suggestions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_favorites r) <> '095ee949fb6fd8a5624d3ccbe4aee38f' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_favorites'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_generated_metadata r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_generated_metadata'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_messages r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_messages'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_quote_suggestions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_quote_suggestions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_usage_logs r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_usage_logs'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.annotation_likes r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: annotation_likes'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.audience_segments r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: audience_segments'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.author_notification_settings r) <> '3d53eed0b5a8dc82d1aa46c12b7a3203' THEN RAISE EXCEPTION 'Data drift or unexpected change: author_notification_settings'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.author_publisher_relationships r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: author_publisher_relationships'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_annotations r) <> '9f7e096ac8e50a0f6c03fd8112a41b8f' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_annotations'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_club_activities r) <> 'd1dec45d879ad9ed0988d53f5362c566' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_club_activities'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_club_discussions r) <> 'ec97e0967dcf3e26aa1d85792fd158e9' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_club_discussions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_club_event_attendees r) <> '130ca466ad806a8279b411fd51937bb5' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_club_event_attendees'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_club_events r) <> '4188c329e4c85d198a7d07dfa8e82c46' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_club_events'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_club_memberships r) <> '2784ce7e7d8163089ea5841deb707dd9' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_club_memberships'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_club_replies r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_club_replies'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_clubs r) <> '16a5caf901e02cf285790dc0a56d98f1' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_clubs'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_distribution_submissions r) <> '0fd70bdd84389ee04a0662de1436e3d4' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_distribution_submissions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_distributions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_distributions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_instructions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_instructions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_ownerships r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_ownerships'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_sales r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_sales'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_wishlist r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_wishlist'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.books r) <> 'fedffba6dbfad79b457371b2048c73eb' THEN RAISE EXCEPTION 'Data drift or unexpected change: books'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.bullet_journal_entries r) <> 'a1dc7d21ec1026e5ec9cc7a2003554ab' THEN RAISE EXCEPTION 'Data drift or unexpected change: bullet_journal_entries'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.bullet_journal_goals r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: bullet_journal_goals'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.bullet_journal_prompts r) <> 'f1f188482906883fdf2a921ac7709bcc' THEN RAISE EXCEPTION 'Data drift or unexpected change: bullet_journal_prompts'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.campaign_analytics r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: campaign_analytics'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.campaign_conversions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: campaign_conversions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.campaign_recipients r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: campaign_recipients'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.campaign_templates r) <> '49820fb56d884fcd248cc1757c332f06' THEN RAISE EXCEPTION 'Data drift or unexpected change: campaign_templates'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.challenge_participants r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: challenge_participants'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.chapters r) <> '318ba042cfd274d7cb6fe1111c598db0' THEN RAISE EXCEPTION 'Data drift or unexpected change: chapters'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.co_reading_messages r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: co_reading_messages'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.co_reading_participants r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: co_reading_participants'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.co_reading_sessions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: co_reading_sessions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.communication_styles r) <> 'cfa1b61c149b201b3a5d5d37caa30a1d' THEN RAISE EXCEPTION 'Data drift or unexpected change: communication_styles'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.content_tags r) <> '8915165eb6334221d73fc1d800157197' THEN RAISE EXCEPTION 'Data drift or unexpected change: content_tags'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.custom_dashboards r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: custom_dashboards'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.cv_compile_events r) <> 'c7c36ee74f3d13d215312e55e716bedb' THEN RAISE EXCEPTION 'Data drift or unexpected change: cv_compile_events'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.cv_documents r) <> '0819f4100057820c305da7251d86e5fd' THEN RAISE EXCEPTION 'Data drift or unexpected change: cv_documents'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.cv_generation_logs r) <> 'f275ef0bd9de442b36a86339932ecb09' THEN RAISE EXCEPTION 'Data drift or unexpected change: cv_generation_logs'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.cv_saves r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: cv_saves'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.cv_templates r) <> '5e04a73d6f703d0e376aff734721fbf6' THEN RAISE EXCEPTION 'Data drift or unexpected change: cv_templates'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.dashboard_shares r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: dashboard_shares'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.dashboard_views r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: dashboard_views'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.dashboard_widgets r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: dashboard_widgets'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.demo_sessions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: demo_sessions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.distribution_partner_credentials r) <> '4695a88f97a22a294c294cb8c120d76f' THEN RAISE EXCEPTION 'Data drift or unexpected change: distribution_partner_credentials'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.document_comments r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: document_comments'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.educational_tutor_sessions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: educational_tutor_sessions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.email_deliveries r) <> '8f9a211cfb3017c705097440995588d0' THEN RAISE EXCEPTION 'Data drift or unexpected change: email_deliveries'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.emoji_reactions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: emoji_reactions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.family_accounts r) <> '03cdae3670272cf60b5b012ff8ba6b98' THEN RAISE EXCEPTION 'Data drift or unexpected change: family_accounts'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.family_ai_credit_usage r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: family_ai_credit_usage'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.family_invitations r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: family_invitations'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.family_members r) <> 'd824cb02c8a936907721c6188dc93af0' THEN RAISE EXCEPTION 'Data drift or unexpected change: family_members'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.family_quote_exports r) <> '55600adc5c541971b0fef93464c57075' THEN RAISE EXCEPTION 'Data drift or unexpected change: family_quote_exports'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.family_reading_activity r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: family_reading_activity'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.forum_posts r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: forum_posts'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.forum_replies r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: forum_replies'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.founder_analytics r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: founder_analytics'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.founder_points r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: founder_points'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.generation_jobs r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: generation_jobs'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.goal_progress_updates r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: goal_progress_updates'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.journal_blog_posts r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: journal_blog_posts'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.live_sessions r) <> '70a2090577beaae5c0370bf5dc19e84f' THEN RAISE EXCEPTION 'Data drift or unexpected change: live_sessions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.marketing_campaigns r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: marketing_campaigns'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.messages r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: messages'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.motivation_content r) <> '84833eaf0395cce6d890f875a8353e74' THEN RAISE EXCEPTION 'Data drift or unexpected change: motivation_content'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.notifications r) <> '93004308d07df72c4122fe5f806625fd' THEN RAISE EXCEPTION 'Data drift or unexpected change: notifications'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.onboarding_reminders r) <> '0db380ebc28844102abbd31a5d59130e' THEN RAISE EXCEPTION 'Data drift or unexpected change: onboarding_reminders'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.onboarding_steps r) <> '93933f975396f69be3ad0dd22fac83d1' THEN RAISE EXCEPTION 'Data drift or unexpected change: onboarding_steps'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.organization_memberships r) <> '07b325dda5841307e98b9ae3ad9b5f30' THEN RAISE EXCEPTION 'Data drift or unexpected change: organization_memberships'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.organizations r) <> '3e61ee2f2d6e8f4b5a47f29a650cd266' THEN RAISE EXCEPTION 'Data drift or unexpected change: organizations'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.parental_controls r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: parental_controls'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.partner_publish_digest_queue r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: partner_publish_digest_queue'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.password_reset_tokens r) <> 'e23088c7f4f97b2657dfb4e4c482c179' THEN RAISE EXCEPTION 'Data drift or unexpected change: password_reset_tokens'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.payment_history r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: payment_history'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.persona_traits r) <> 'cdb1afff3d7d05a12b21728beabf5cb9' THEN RAISE EXCEPTION 'Data drift or unexpected change: persona_traits'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.photo_comments r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: photo_comments'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.photo_stories r) <> '8e714ae2cfa714288d892f6e3b7e36aa' THEN RAISE EXCEPTION 'Data drift or unexpected change: photo_stories'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.platform_settings r) <> '28abe0d2e7f9723ab6e018b78d550959' THEN RAISE EXCEPTION 'Data drift or unexpected change: platform_settings'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.published_photo_stories r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: published_photo_stories'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.published_story_views r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: published_story_views'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.publisher_organizations r) <> 'bd58377cd98abe1d301a8606fc50631e' THEN RAISE EXCEPTION 'Data drift or unexpected change: publisher_organizations'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.qa_participants r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: qa_participants'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.qa_questions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: qa_questions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.qa_sessions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: qa_sessions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.quote_comments r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: quote_comments'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.quote_reactions r) <> 'a726dc78b13bf1f57244d80abbb839ba' THEN RAISE EXCEPTION 'Data drift or unexpected change: quote_reactions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reader_onboarding_progress r) <> 'f83982b4082b2506dfd3dc08bae9940e' THEN RAISE EXCEPTION 'Data drift or unexpected change: reader_onboarding_progress'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_achievements r) <> '3c7632a010d3271562a62eda065e809a' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_achievements'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_bookmarks r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_bookmarks'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_challenges r) <> '6349a5601fb01afe8d9a04e3fed49b7b' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_challenges'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_goals r) <> '983608148f9c2e54d64643eefe6aace8' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_goals'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_heatmaps r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_heatmaps'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_mood_tracking r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_mood_tracking'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_progress r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_progress'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_sessions r) <> '68f208fd6f8719a1a73dcd2360eb68d9' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_sessions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_stats r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_stats'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.referral_analytics r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: referral_analytics'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.referral_codes r) <> '37aa6d7e9d980fd1bb2cccd7b37c6d1d' THEN RAISE EXCEPTION 'Data drift or unexpected change: referral_codes'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.referral_conversions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: referral_conversions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.referral_invitations r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: referral_invitations'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.referral_rewards r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: referral_rewards'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.referrals r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: referrals'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.self_publishing_analytics r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: self_publishing_analytics'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.self_publishing_plans r) <> '58f851e1352fde0037174bfe79ae346c' THEN RAISE EXCEPTION 'Data drift or unexpected change: self_publishing_plans'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.self_publishing_subscriptions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: self_publishing_subscriptions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.sessions r) <> 'bb2827e51667251670f0aadcf05abb2e' THEN RAISE EXCEPTION 'Data drift or unexpected change: sessions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.stripe_events r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: stripe_events'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.subscription_plans r) <> '5223d1ecc1cce446cd9d5ee5eebd6d73' THEN RAISE EXCEPTION 'Data drift or unexpected change: subscription_plans'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.tag_analytics r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: tag_analytics'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.tag_relationships r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: tag_relationships'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.tags r) <> '109d821782cb38fcf1b0bdb44e03b26b' THEN RAISE EXCEPTION 'Data drift or unexpected change: tags'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.usage_tracking r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: usage_tracking'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_achievements r) <> '46ac61530e798f5497f830d30d081d59' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_achievements'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_analytics r) <> '57d1c32fd847f1c8c00f4f57f5170ded' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_analytics'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_custom_themes r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_custom_themes'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_follows r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_follows'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_motivation_history r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_motivation_history'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_motivation_settings r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_motivation_settings'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_personas r) <> 'c40e4b5a6191ae0da438e30e7e126c69' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_personas'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_points r) <> 'ef62fff9f457149e756e21cfed2eacc2' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_points'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_reading_challenges r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_reading_challenges'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_streaks r) <> '75dba2db9f94af1eddc1089399785b0f' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_streaks'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_subscriptions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_subscriptions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_weekly_challenges r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_weekly_challenges'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_writing_rewards r) <> '20afcdd3a1ec9e407941c42fba6e25a4' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_writing_rewards'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_writing_stats r) <> 'c1d041c6644ebd2a4213ae20d1ac174d' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_writing_stats'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.users r) <> '0826d2f2f9074ef7b7db8f3794e41155' THEN RAISE EXCEPTION 'Data drift or unexpected change: users'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.weekly_challenges r) <> 'dcfd8f0e0a60116525af8cc1996b4f40' THEN RAISE EXCEPTION 'Data drift or unexpected change: weekly_challenges'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.word_count_snapshots r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: word_count_snapshots'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.workflow_definitions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: workflow_definitions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.workflow_executions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: workflow_executions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.workflow_steps r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: workflow_steps'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.writing_challenges r) <> '3fe96c75e0579e3bcf77949725068062' THEN RAISE EXCEPTION 'Data drift or unexpected change: writing_challenges'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.writing_goals r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: writing_goals'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.writing_mood_entries r) <> 'adffcd9a9d24936c2550824de7d0a431' THEN RAISE EXCEPTION 'Data drift or unexpected change: writing_mood_entries'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.writing_rewards r) <> 'f31dd8ea3494937a3cb484166353a156' THEN RAISE EXCEPTION 'Data drift or unexpected change: writing_rewards'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.writing_session_timers r) <> '342ce7520175ab89cc3b37dae18bfb08' THEN RAISE EXCEPTION 'Data drift or unexpected change: writing_session_timers'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.writing_sessions r) <> 'e4f416930b7ee27ed583fb5c840444a5' THEN RAISE EXCEPTION 'Data drift or unexpected change: writing_sessions'; END IF;
END $preflight$;

-- 96 rows; explicit audited IDs only
DELETE FROM public.activity_logs WHERE id::text IN ('4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19','20','21','22','23','24','25','26','27','28','29','30','31','32','33','34','35','36','37','38','39','40','41','42','43','44','45','46','47','48','49','50','51','52','53','54','55','56','57','58','59','60','61','62','63','64','65','66','67','68','69','70','71','72','73','74','75','76','77','78','79','80','81','82','83','84','85','86','87','88','89','90','91','92','93','94','95','96','97','98','99');

-- 3 rows; explicit audited IDs only
DELETE FROM public.live_sessions WHERE id::text IN ('5','6','7');

-- 2 rows; explicit audited IDs only
DELETE FROM public.family_members WHERE id::text IN ('1','2');

-- 1 rows; explicit audited IDs only
DELETE FROM public.family_accounts WHERE id::text IN ('1');

-- 5 rows; explicit audited IDs only
DELETE FROM public.user_writing_stats WHERE id::text IN ('7','8','9','10','11');

-- 3 rows; explicit audited IDs only
DELETE FROM public.bullet_journal_entries WHERE id::text IN ('7','8','9');

-- 1 rows; explicit audited IDs only
DELETE FROM public.book_distribution_submissions WHERE id::text IN ('1');

-- 3 rows; explicit audited IDs only
DELETE FROM public.distribution_partner_credentials WHERE id::text IN ('1','2','3');

-- 3 rows; explicit audited IDs only
DELETE FROM public.books WHERE id::text IN ('76','77','78');

-- 4 rows; explicit audited IDs only
DELETE FROM public.reading_challenges WHERE id::text IN ('1','2','3','4');

-- 5 rows; explicit audited IDs only
DELETE FROM public.weekly_challenges WHERE id::text IN ('1','2','3','4','5');

-- 3 rows; explicit audited IDs only
DELETE FROM public.writing_challenges WHERE id::text IN ('1','2','3');

-- 162 rows; explicit audited IDs only
DELETE FROM public.users WHERE id::text IN ('dist-test-5o7jrw','dist-test-76z0aw','dist-test-ljsxxm','seed_author_1','seed_author_2','seed_author_3','seed_author_4','seed_author_5','seed_reader_1','seed_reader_2','seed_reader_3','seed_reader_4','seed_reader_5','seed_reader_6','seed_reader_7','seed_reader_8','seed_user_1000','seed_user_1001','seed_user_1002','seed_user_1003','seed_user_1004','seed_user_1005','seed_user_1006','seed_user_1007','seed_user_1008','seed_user_1009','seed_user_1010','seed_user_1011','seed_user_1012','seed_user_1013','seed_user_1018','seed_user_1019','seed_user_1020','seed_user_1021','seed_user_1022','seed_user_1023','seed_user_1024','seed_user_1025','seed_user_1026','seed_user_1027','seed_user_1028','seed_user_1029','seed_user_1030','seed_user_1031','seed_user_1032','seed_user_1033','seed_user_1034','seed_user_1035','seed_user_1036','seed_user_1037','seed_user_1038','seed_user_1039','seed_user_1040','seed_user_1041','seed_user_1042','seed_user_1043','seed_user_1044','seed_user_1045','seed_user_1046','seed_user_1047','seed_user_1048','seed_user_1049','seed_user_1050','seed_user_1051','seed_user_1052','seed_user_1053','seed_user_1054','seed_user_1055','seed_user_1056','seed_user_1057','seed_user_1058','seed_user_1059','seed_user_1060','seed_user_1061','seed_user_1062','seed_user_1063','seed_user_1064','seed_user_1065','seed_user_1066','seed_user_1067','seed_user_1068','seed_user_1069','seed_user_1070','seed_user_1071','seed_user_1072','seed_user_1073','seed_user_1074','seed_user_1075','seed_user_1076','seed_user_1077','seed_user_1078','seed_user_1079','seed_user_1080','seed_user_1081','seed_user_1082','seed_user_1083','seed_user_1084','seed_user_1085','seed_user_1086','seed_user_1087','seed_user_1088','seed_user_1089','seed_user_1090','seed_user_1091','seed_user_1092','seed_user_1093','seed_user_1094','seed_user_1095','seed_user_1096','seed_user_1097','seed_user_1098','seed_user_1099','seed_user_1100','seed_user_1101','seed_user_1102','seed_user_1103','seed_user_1104','seed_user_1105','seed_user_1106','seed_user_1107','seed_user_1108','seed_user_1109','seed_user_1110','seed_user_1111','seed_user_1112','seed_user_1113','seed_user_1114','seed_user_1115','seed_user_1116','seed_user_1117','seed_user_1118','seed_user_1119','seed_user_1120','seed_user_1121','seed_user_1122','seed_user_1123','seed_user_1124','seed_user_1125','seed_user_1126','seed_user_1127','seed_user_1128','seed_user_1129','seed_user_1130','seed_user_1131','seed_user_1132','seed_user_1133','seed_user_1134','seed_user_1135','seed_user_1136','seed_user_1137','seed_user_1138','seed_user_1139','seed_user_1140','seed_user_1141','seed_user_1142','seed_user_1143','seed_user_1144','seed_user_1145','seed_user_1146','seed_user_1147','seed_user_1148','seed_user_1149');

DO $verify$
BEGIN
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ab_test_variants r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ab_test_variants'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.achievements r) <> '51e7c67f7508387c1903b08e607a6584' THEN RAISE EXCEPTION 'Data drift or unexpected change: achievements'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.activity_logs r) <> '1b849f921ebfcddee53020b6db072181' THEN RAISE EXCEPTION 'Data drift or unexpected change: activity_logs'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.advance_reader_copies r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: advance_reader_copies'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_assistant_favorites r) <> 'f469c42c68d4e17fe1c8b592cb434f16' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_assistant_favorites'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_analytics r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_analytics'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_assets r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_assets'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_categories r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_categories'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_collection_items r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_collection_items'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_collections r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_collections'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_creator_followers r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_creator_followers'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_creators r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_creators'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_favorites r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_favorites'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_item_categories r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_item_categories'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_item_tags r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_item_tags'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_items r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_items'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_listings r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_listings'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_moderation_queue r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_moderation_queue'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_payouts r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_payouts'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_purchases r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_purchases'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_review_votes r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_review_votes'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_reviews r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_reviews'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_subscriptions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_subscriptions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_tags r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_tags'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_content_versions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_content_versions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_conversations r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_conversations'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_custom_fields r) <> '244d40580adc8e7bc39d18a859353da2' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_custom_fields'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_editing_suggestions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_editing_suggestions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_favorites r) <> '095ee949fb6fd8a5624d3ccbe4aee38f' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_favorites'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_generated_metadata r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_generated_metadata'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_messages r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_messages'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_quote_suggestions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_quote_suggestions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.ai_usage_logs r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: ai_usage_logs'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.annotation_likes r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: annotation_likes'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.audience_segments r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: audience_segments'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.author_notification_settings r) <> '3d53eed0b5a8dc82d1aa46c12b7a3203' THEN RAISE EXCEPTION 'Data drift or unexpected change: author_notification_settings'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.author_publisher_relationships r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: author_publisher_relationships'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_annotations r) <> '9f7e096ac8e50a0f6c03fd8112a41b8f' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_annotations'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_club_activities r) <> 'd1dec45d879ad9ed0988d53f5362c566' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_club_activities'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_club_discussions r) <> 'ec97e0967dcf3e26aa1d85792fd158e9' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_club_discussions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_club_event_attendees r) <> '130ca466ad806a8279b411fd51937bb5' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_club_event_attendees'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_club_events r) <> '4188c329e4c85d198a7d07dfa8e82c46' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_club_events'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_club_memberships r) <> '2784ce7e7d8163089ea5841deb707dd9' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_club_memberships'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_club_replies r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_club_replies'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_clubs r) <> '16a5caf901e02cf285790dc0a56d98f1' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_clubs'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_distribution_submissions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_distribution_submissions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_distributions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_distributions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_instructions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_instructions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_ownerships r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_ownerships'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_sales r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_sales'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.book_wishlist r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: book_wishlist'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.books r) <> '57b64a52150fd11add8f409041da163d' THEN RAISE EXCEPTION 'Data drift or unexpected change: books'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.bullet_journal_entries r) <> 'd0e6c75541037a784c21d464a1fa1d78' THEN RAISE EXCEPTION 'Data drift or unexpected change: bullet_journal_entries'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.bullet_journal_goals r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: bullet_journal_goals'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.bullet_journal_prompts r) <> 'f1f188482906883fdf2a921ac7709bcc' THEN RAISE EXCEPTION 'Data drift or unexpected change: bullet_journal_prompts'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.campaign_analytics r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: campaign_analytics'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.campaign_conversions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: campaign_conversions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.campaign_recipients r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: campaign_recipients'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.campaign_templates r) <> '49820fb56d884fcd248cc1757c332f06' THEN RAISE EXCEPTION 'Data drift or unexpected change: campaign_templates'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.challenge_participants r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: challenge_participants'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.chapters r) <> '318ba042cfd274d7cb6fe1111c598db0' THEN RAISE EXCEPTION 'Data drift or unexpected change: chapters'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.co_reading_messages r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: co_reading_messages'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.co_reading_participants r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: co_reading_participants'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.co_reading_sessions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: co_reading_sessions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.communication_styles r) <> 'cfa1b61c149b201b3a5d5d37caa30a1d' THEN RAISE EXCEPTION 'Data drift or unexpected change: communication_styles'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.content_tags r) <> '8915165eb6334221d73fc1d800157197' THEN RAISE EXCEPTION 'Data drift or unexpected change: content_tags'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.custom_dashboards r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: custom_dashboards'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.cv_compile_events r) <> 'c7c36ee74f3d13d215312e55e716bedb' THEN RAISE EXCEPTION 'Data drift or unexpected change: cv_compile_events'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.cv_documents r) <> '0819f4100057820c305da7251d86e5fd' THEN RAISE EXCEPTION 'Data drift or unexpected change: cv_documents'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.cv_generation_logs r) <> 'f275ef0bd9de442b36a86339932ecb09' THEN RAISE EXCEPTION 'Data drift or unexpected change: cv_generation_logs'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.cv_saves r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: cv_saves'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.cv_templates r) <> '5e04a73d6f703d0e376aff734721fbf6' THEN RAISE EXCEPTION 'Data drift or unexpected change: cv_templates'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.dashboard_shares r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: dashboard_shares'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.dashboard_views r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: dashboard_views'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.dashboard_widgets r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: dashboard_widgets'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.demo_sessions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: demo_sessions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.distribution_partner_credentials r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: distribution_partner_credentials'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.document_comments r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: document_comments'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.educational_tutor_sessions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: educational_tutor_sessions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.email_deliveries r) <> '8f9a211cfb3017c705097440995588d0' THEN RAISE EXCEPTION 'Data drift or unexpected change: email_deliveries'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.emoji_reactions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: emoji_reactions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.family_accounts r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: family_accounts'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.family_ai_credit_usage r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: family_ai_credit_usage'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.family_invitations r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: family_invitations'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.family_members r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: family_members'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.family_quote_exports r) <> '55600adc5c541971b0fef93464c57075' THEN RAISE EXCEPTION 'Data drift or unexpected change: family_quote_exports'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.family_reading_activity r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: family_reading_activity'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.forum_posts r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: forum_posts'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.forum_replies r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: forum_replies'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.founder_analytics r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: founder_analytics'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.founder_points r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: founder_points'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.generation_jobs r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: generation_jobs'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.goal_progress_updates r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: goal_progress_updates'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.journal_blog_posts r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: journal_blog_posts'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.live_sessions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: live_sessions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.marketing_campaigns r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: marketing_campaigns'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.messages r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: messages'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.motivation_content r) <> '84833eaf0395cce6d890f875a8353e74' THEN RAISE EXCEPTION 'Data drift or unexpected change: motivation_content'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.notifications r) <> '93004308d07df72c4122fe5f806625fd' THEN RAISE EXCEPTION 'Data drift or unexpected change: notifications'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.onboarding_reminders r) <> '0db380ebc28844102abbd31a5d59130e' THEN RAISE EXCEPTION 'Data drift or unexpected change: onboarding_reminders'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.onboarding_steps r) <> '93933f975396f69be3ad0dd22fac83d1' THEN RAISE EXCEPTION 'Data drift or unexpected change: onboarding_steps'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.organization_memberships r) <> '07b325dda5841307e98b9ae3ad9b5f30' THEN RAISE EXCEPTION 'Data drift or unexpected change: organization_memberships'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.organizations r) <> '3e61ee2f2d6e8f4b5a47f29a650cd266' THEN RAISE EXCEPTION 'Data drift or unexpected change: organizations'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.parental_controls r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: parental_controls'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.partner_publish_digest_queue r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: partner_publish_digest_queue'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.password_reset_tokens r) <> 'e23088c7f4f97b2657dfb4e4c482c179' THEN RAISE EXCEPTION 'Data drift or unexpected change: password_reset_tokens'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.payment_history r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: payment_history'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.persona_traits r) <> 'cdb1afff3d7d05a12b21728beabf5cb9' THEN RAISE EXCEPTION 'Data drift or unexpected change: persona_traits'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.photo_comments r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: photo_comments'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.photo_stories r) <> '8e714ae2cfa714288d892f6e3b7e36aa' THEN RAISE EXCEPTION 'Data drift or unexpected change: photo_stories'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.platform_settings r) <> '28abe0d2e7f9723ab6e018b78d550959' THEN RAISE EXCEPTION 'Data drift or unexpected change: platform_settings'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.published_photo_stories r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: published_photo_stories'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.published_story_views r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: published_story_views'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.publisher_organizations r) <> 'bd58377cd98abe1d301a8606fc50631e' THEN RAISE EXCEPTION 'Data drift or unexpected change: publisher_organizations'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.qa_participants r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: qa_participants'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.qa_questions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: qa_questions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.qa_sessions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: qa_sessions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.quote_comments r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: quote_comments'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.quote_reactions r) <> 'a726dc78b13bf1f57244d80abbb839ba' THEN RAISE EXCEPTION 'Data drift or unexpected change: quote_reactions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reader_onboarding_progress r) <> 'f83982b4082b2506dfd3dc08bae9940e' THEN RAISE EXCEPTION 'Data drift or unexpected change: reader_onboarding_progress'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_achievements r) <> '3c7632a010d3271562a62eda065e809a' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_achievements'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_bookmarks r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_bookmarks'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_challenges r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_challenges'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_goals r) <> '983608148f9c2e54d64643eefe6aace8' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_goals'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_heatmaps r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_heatmaps'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_mood_tracking r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_mood_tracking'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_progress r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_progress'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_sessions r) <> '68f208fd6f8719a1a73dcd2360eb68d9' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_sessions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.reading_stats r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: reading_stats'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.referral_analytics r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: referral_analytics'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.referral_codes r) <> '37aa6d7e9d980fd1bb2cccd7b37c6d1d' THEN RAISE EXCEPTION 'Data drift or unexpected change: referral_codes'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.referral_conversions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: referral_conversions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.referral_invitations r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: referral_invitations'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.referral_rewards r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: referral_rewards'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.referrals r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: referrals'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.self_publishing_analytics r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: self_publishing_analytics'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.self_publishing_plans r) <> '58f851e1352fde0037174bfe79ae346c' THEN RAISE EXCEPTION 'Data drift or unexpected change: self_publishing_plans'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.self_publishing_subscriptions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: self_publishing_subscriptions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.sessions r) <> 'bb2827e51667251670f0aadcf05abb2e' THEN RAISE EXCEPTION 'Data drift or unexpected change: sessions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.stripe_events r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: stripe_events'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.subscription_plans r) <> '5223d1ecc1cce446cd9d5ee5eebd6d73' THEN RAISE EXCEPTION 'Data drift or unexpected change: subscription_plans'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.tag_analytics r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: tag_analytics'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.tag_relationships r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: tag_relationships'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.tags r) <> '109d821782cb38fcf1b0bdb44e03b26b' THEN RAISE EXCEPTION 'Data drift or unexpected change: tags'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.usage_tracking r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: usage_tracking'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_achievements r) <> '46ac61530e798f5497f830d30d081d59' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_achievements'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_analytics r) <> '57d1c32fd847f1c8c00f4f57f5170ded' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_analytics'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_custom_themes r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_custom_themes'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_follows r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_follows'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_motivation_history r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_motivation_history'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_motivation_settings r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_motivation_settings'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_personas r) <> 'c40e4b5a6191ae0da438e30e7e126c69' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_personas'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_points r) <> 'ef62fff9f457149e756e21cfed2eacc2' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_points'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_reading_challenges r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_reading_challenges'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_streaks r) <> '75dba2db9f94af1eddc1089399785b0f' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_streaks'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_subscriptions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_subscriptions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_weekly_challenges r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_weekly_challenges'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_writing_rewards r) <> '20afcdd3a1ec9e407941c42fba6e25a4' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_writing_rewards'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.user_writing_stats r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: user_writing_stats'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.users r) <> 'f5e252b7e59beefb262efebb06eedc98' THEN RAISE EXCEPTION 'Data drift or unexpected change: users'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.weekly_challenges r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: weekly_challenges'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.word_count_snapshots r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: word_count_snapshots'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.workflow_definitions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: workflow_definitions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.workflow_executions r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: workflow_executions'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.workflow_steps r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: workflow_steps'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.writing_challenges r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: writing_challenges'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.writing_goals r) <> 'd41d8cd98f00b204e9800998ecf8427e' THEN RAISE EXCEPTION 'Data drift or unexpected change: writing_goals'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.writing_mood_entries r) <> 'adffcd9a9d24936c2550824de7d0a431' THEN RAISE EXCEPTION 'Data drift or unexpected change: writing_mood_entries'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.writing_rewards r) <> 'f31dd8ea3494937a3cb484166353a156' THEN RAISE EXCEPTION 'Data drift or unexpected change: writing_rewards'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.writing_session_timers r) <> '342ce7520175ab89cc3b37dae18bfb08' THEN RAISE EXCEPTION 'Data drift or unexpected change: writing_session_timers'; END IF;
  IF (SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.writing_sessions r) <> 'e4f416930b7ee27ed583fb5c840444a5' THEN RAISE EXCEPTION 'Data drift or unexpected change: writing_sessions'; END IF;
END $verify$;
-- Human-readable verification block; assertions above also preserve every kept row.
SELECT 'ab_test_variants' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ab_test_variants
UNION ALL
SELECT 'achievements' AS table_name,count(*) AS actual_remaining,36 AS expected_remaining FROM public.achievements
UNION ALL
SELECT 'activity_logs' AS table_name,count(*) AS actual_remaining,3 AS expected_remaining FROM public.activity_logs
UNION ALL
SELECT 'advance_reader_copies' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.advance_reader_copies
UNION ALL
SELECT 'ai_assistant_favorites' AS table_name,count(*) AS actual_remaining,2 AS expected_remaining FROM public.ai_assistant_favorites
UNION ALL
SELECT 'ai_content_analytics' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_analytics
UNION ALL
SELECT 'ai_content_assets' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_assets
UNION ALL
SELECT 'ai_content_categories' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_categories
UNION ALL
SELECT 'ai_content_collection_items' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_collection_items
UNION ALL
SELECT 'ai_content_collections' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_collections
UNION ALL
SELECT 'ai_content_creator_followers' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_creator_followers
UNION ALL
SELECT 'ai_content_creators' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_creators
UNION ALL
SELECT 'ai_content_favorites' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_favorites
UNION ALL
SELECT 'ai_content_item_categories' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_item_categories
UNION ALL
SELECT 'ai_content_item_tags' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_item_tags
UNION ALL
SELECT 'ai_content_items' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_items
UNION ALL
SELECT 'ai_content_listings' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_listings
UNION ALL
SELECT 'ai_content_moderation_queue' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_moderation_queue
UNION ALL
SELECT 'ai_content_payouts' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_payouts
UNION ALL
SELECT 'ai_content_purchases' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_purchases
UNION ALL
SELECT 'ai_content_review_votes' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_review_votes
UNION ALL
SELECT 'ai_content_reviews' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_reviews
UNION ALL
SELECT 'ai_content_subscriptions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_subscriptions
UNION ALL
SELECT 'ai_content_tags' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_tags
UNION ALL
SELECT 'ai_content_versions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_content_versions
UNION ALL
SELECT 'ai_conversations' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_conversations
UNION ALL
SELECT 'ai_custom_fields' AS table_name,count(*) AS actual_remaining,1 AS expected_remaining FROM public.ai_custom_fields
UNION ALL
SELECT 'ai_editing_suggestions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_editing_suggestions
UNION ALL
SELECT 'ai_favorites' AS table_name,count(*) AS actual_remaining,2 AS expected_remaining FROM public.ai_favorites
UNION ALL
SELECT 'ai_generated_metadata' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_generated_metadata
UNION ALL
SELECT 'ai_messages' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_messages
UNION ALL
SELECT 'ai_quote_suggestions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_quote_suggestions
UNION ALL
SELECT 'ai_usage_logs' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.ai_usage_logs
UNION ALL
SELECT 'annotation_likes' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.annotation_likes
UNION ALL
SELECT 'audience_segments' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.audience_segments
UNION ALL
SELECT 'author_notification_settings' AS table_name,count(*) AS actual_remaining,1 AS expected_remaining FROM public.author_notification_settings
UNION ALL
SELECT 'author_publisher_relationships' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.author_publisher_relationships
UNION ALL
SELECT 'book_annotations' AS table_name,count(*) AS actual_remaining,2 AS expected_remaining FROM public.book_annotations
UNION ALL
SELECT 'book_club_activities' AS table_name,count(*) AS actual_remaining,1 AS expected_remaining FROM public.book_club_activities
UNION ALL
SELECT 'book_club_discussions' AS table_name,count(*) AS actual_remaining,3 AS expected_remaining FROM public.book_club_discussions
UNION ALL
SELECT 'book_club_event_attendees' AS table_name,count(*) AS actual_remaining,11 AS expected_remaining FROM public.book_club_event_attendees
UNION ALL
SELECT 'book_club_events' AS table_name,count(*) AS actual_remaining,6 AS expected_remaining FROM public.book_club_events
UNION ALL
SELECT 'book_club_memberships' AS table_name,count(*) AS actual_remaining,16 AS expected_remaining FROM public.book_club_memberships
UNION ALL
SELECT 'book_club_replies' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.book_club_replies
UNION ALL
SELECT 'book_clubs' AS table_name,count(*) AS actual_remaining,6 AS expected_remaining FROM public.book_clubs
UNION ALL
SELECT 'book_distribution_submissions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.book_distribution_submissions
UNION ALL
SELECT 'book_distributions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.book_distributions
UNION ALL
SELECT 'book_instructions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.book_instructions
UNION ALL
SELECT 'book_ownerships' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.book_ownerships
UNION ALL
SELECT 'book_sales' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.book_sales
UNION ALL
SELECT 'book_wishlist' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.book_wishlist
UNION ALL
SELECT 'books' AS table_name,count(*) AS actual_remaining,5 AS expected_remaining FROM public.books
UNION ALL
SELECT 'bullet_journal_entries' AS table_name,count(*) AS actual_remaining,2 AS expected_remaining FROM public.bullet_journal_entries
UNION ALL
SELECT 'bullet_journal_goals' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.bullet_journal_goals
UNION ALL
SELECT 'bullet_journal_prompts' AS table_name,count(*) AS actual_remaining,1 AS expected_remaining FROM public.bullet_journal_prompts
UNION ALL
SELECT 'campaign_analytics' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.campaign_analytics
UNION ALL
SELECT 'campaign_conversions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.campaign_conversions
UNION ALL
SELECT 'campaign_recipients' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.campaign_recipients
UNION ALL
SELECT 'campaign_templates' AS table_name,count(*) AS actual_remaining,6 AS expected_remaining FROM public.campaign_templates
UNION ALL
SELECT 'challenge_participants' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.challenge_participants
UNION ALL
SELECT 'chapters' AS table_name,count(*) AS actual_remaining,9 AS expected_remaining FROM public.chapters
UNION ALL
SELECT 'co_reading_messages' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.co_reading_messages
UNION ALL
SELECT 'co_reading_participants' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.co_reading_participants
UNION ALL
SELECT 'co_reading_sessions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.co_reading_sessions
UNION ALL
SELECT 'communication_styles' AS table_name,count(*) AS actual_remaining,12 AS expected_remaining FROM public.communication_styles
UNION ALL
SELECT 'content_tags' AS table_name,count(*) AS actual_remaining,12 AS expected_remaining FROM public.content_tags
UNION ALL
SELECT 'custom_dashboards' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.custom_dashboards
UNION ALL
SELECT 'cv_compile_events' AS table_name,count(*) AS actual_remaining,9 AS expected_remaining FROM public.cv_compile_events
UNION ALL
SELECT 'cv_documents' AS table_name,count(*) AS actual_remaining,2 AS expected_remaining FROM public.cv_documents
UNION ALL
SELECT 'cv_generation_logs' AS table_name,count(*) AS actual_remaining,2 AS expected_remaining FROM public.cv_generation_logs
UNION ALL
SELECT 'cv_saves' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.cv_saves
UNION ALL
SELECT 'cv_templates' AS table_name,count(*) AS actual_remaining,6 AS expected_remaining FROM public.cv_templates
UNION ALL
SELECT 'dashboard_shares' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.dashboard_shares
UNION ALL
SELECT 'dashboard_views' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.dashboard_views
UNION ALL
SELECT 'dashboard_widgets' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.dashboard_widgets
UNION ALL
SELECT 'demo_sessions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.demo_sessions
UNION ALL
SELECT 'distribution_partner_credentials' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.distribution_partner_credentials
UNION ALL
SELECT 'document_comments' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.document_comments
UNION ALL
SELECT 'educational_tutor_sessions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.educational_tutor_sessions
UNION ALL
SELECT 'email_deliveries' AS table_name,count(*) AS actual_remaining,2 AS expected_remaining FROM public.email_deliveries
UNION ALL
SELECT 'emoji_reactions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.emoji_reactions
UNION ALL
SELECT 'family_accounts' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.family_accounts
UNION ALL
SELECT 'family_ai_credit_usage' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.family_ai_credit_usage
UNION ALL
SELECT 'family_invitations' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.family_invitations
UNION ALL
SELECT 'family_members' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.family_members
UNION ALL
SELECT 'family_quote_exports' AS table_name,count(*) AS actual_remaining,2 AS expected_remaining FROM public.family_quote_exports
UNION ALL
SELECT 'family_reading_activity' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.family_reading_activity
UNION ALL
SELECT 'forum_posts' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.forum_posts
UNION ALL
SELECT 'forum_replies' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.forum_replies
UNION ALL
SELECT 'founder_analytics' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.founder_analytics
UNION ALL
SELECT 'founder_points' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.founder_points
UNION ALL
SELECT 'generation_jobs' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.generation_jobs
UNION ALL
SELECT 'goal_progress_updates' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.goal_progress_updates
UNION ALL
SELECT 'journal_blog_posts' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.journal_blog_posts
UNION ALL
SELECT 'live_sessions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.live_sessions
UNION ALL
SELECT 'marketing_campaigns' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.marketing_campaigns
UNION ALL
SELECT 'messages' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.messages
UNION ALL
SELECT 'motivation_content' AS table_name,count(*) AS actual_remaining,4 AS expected_remaining FROM public.motivation_content
UNION ALL
SELECT 'notifications' AS table_name,count(*) AS actual_remaining,35 AS expected_remaining FROM public.notifications
UNION ALL
SELECT 'onboarding_reminders' AS table_name,count(*) AS actual_remaining,7 AS expected_remaining FROM public.onboarding_reminders
UNION ALL
SELECT 'onboarding_steps' AS table_name,count(*) AS actual_remaining,7 AS expected_remaining FROM public.onboarding_steps
UNION ALL
SELECT 'organization_memberships' AS table_name,count(*) AS actual_remaining,1 AS expected_remaining FROM public.organization_memberships
UNION ALL
SELECT 'organizations' AS table_name,count(*) AS actual_remaining,5 AS expected_remaining FROM public.organizations
UNION ALL
SELECT 'parental_controls' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.parental_controls
UNION ALL
SELECT 'partner_publish_digest_queue' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.partner_publish_digest_queue
UNION ALL
SELECT 'password_reset_tokens' AS table_name,count(*) AS actual_remaining,10 AS expected_remaining FROM public.password_reset_tokens
UNION ALL
SELECT 'payment_history' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.payment_history
UNION ALL
SELECT 'persona_traits' AS table_name,count(*) AS actual_remaining,24 AS expected_remaining FROM public.persona_traits
UNION ALL
SELECT 'photo_comments' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.photo_comments
UNION ALL
SELECT 'photo_stories' AS table_name,count(*) AS actual_remaining,2 AS expected_remaining FROM public.photo_stories
UNION ALL
SELECT 'platform_settings' AS table_name,count(*) AS actual_remaining,5 AS expected_remaining FROM public.platform_settings
UNION ALL
SELECT 'published_photo_stories' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.published_photo_stories
UNION ALL
SELECT 'published_story_views' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.published_story_views
UNION ALL
SELECT 'publisher_organizations' AS table_name,count(*) AS actual_remaining,1 AS expected_remaining FROM public.publisher_organizations
UNION ALL
SELECT 'qa_participants' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.qa_participants
UNION ALL
SELECT 'qa_questions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.qa_questions
UNION ALL
SELECT 'qa_sessions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.qa_sessions
UNION ALL
SELECT 'quote_comments' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.quote_comments
UNION ALL
SELECT 'quote_reactions' AS table_name,count(*) AS actual_remaining,10 AS expected_remaining FROM public.quote_reactions
UNION ALL
SELECT 'reader_onboarding_progress' AS table_name,count(*) AS actual_remaining,2 AS expected_remaining FROM public.reader_onboarding_progress
UNION ALL
SELECT 'reading_achievements' AS table_name,count(*) AS actual_remaining,2 AS expected_remaining FROM public.reading_achievements
UNION ALL
SELECT 'reading_bookmarks' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.reading_bookmarks
UNION ALL
SELECT 'reading_challenges' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.reading_challenges
UNION ALL
SELECT 'reading_goals' AS table_name,count(*) AS actual_remaining,2 AS expected_remaining FROM public.reading_goals
UNION ALL
SELECT 'reading_heatmaps' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.reading_heatmaps
UNION ALL
SELECT 'reading_mood_tracking' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.reading_mood_tracking
UNION ALL
SELECT 'reading_progress' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.reading_progress
UNION ALL
SELECT 'reading_sessions' AS table_name,count(*) AS actual_remaining,1 AS expected_remaining FROM public.reading_sessions
UNION ALL
SELECT 'reading_stats' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.reading_stats
UNION ALL
SELECT 'referral_analytics' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.referral_analytics
UNION ALL
SELECT 'referral_codes' AS table_name,count(*) AS actual_remaining,2 AS expected_remaining FROM public.referral_codes
UNION ALL
SELECT 'referral_conversions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.referral_conversions
UNION ALL
SELECT 'referral_invitations' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.referral_invitations
UNION ALL
SELECT 'referral_rewards' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.referral_rewards
UNION ALL
SELECT 'referrals' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.referrals
UNION ALL
SELECT 'self_publishing_analytics' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.self_publishing_analytics
UNION ALL
SELECT 'self_publishing_plans' AS table_name,count(*) AS actual_remaining,3 AS expected_remaining FROM public.self_publishing_plans
UNION ALL
SELECT 'self_publishing_subscriptions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.self_publishing_subscriptions
UNION ALL
SELECT 'sessions' AS table_name,count(*) AS actual_remaining,3 AS expected_remaining FROM public.sessions
UNION ALL
SELECT 'stripe_events' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.stripe_events
UNION ALL
SELECT 'subscription_plans' AS table_name,count(*) AS actual_remaining,10 AS expected_remaining FROM public.subscription_plans
UNION ALL
SELECT 'tag_analytics' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.tag_analytics
UNION ALL
SELECT 'tag_relationships' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.tag_relationships
UNION ALL
SELECT 'tags' AS table_name,count(*) AS actual_remaining,133 AS expected_remaining FROM public.tags
UNION ALL
SELECT 'usage_tracking' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.usage_tracking
UNION ALL
SELECT 'user_achievements' AS table_name,count(*) AS actual_remaining,36 AS expected_remaining FROM public.user_achievements
UNION ALL
SELECT 'user_analytics' AS table_name,count(*) AS actual_remaining,112 AS expected_remaining FROM public.user_analytics
UNION ALL
SELECT 'user_custom_themes' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.user_custom_themes
UNION ALL
SELECT 'user_follows' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.user_follows
UNION ALL
SELECT 'user_motivation_history' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.user_motivation_history
UNION ALL
SELECT 'user_motivation_settings' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.user_motivation_settings
UNION ALL
SELECT 'user_personas' AS table_name,count(*) AS actual_remaining,3 AS expected_remaining FROM public.user_personas
UNION ALL
SELECT 'user_points' AS table_name,count(*) AS actual_remaining,1 AS expected_remaining FROM public.user_points
UNION ALL
SELECT 'user_reading_challenges' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.user_reading_challenges
UNION ALL
SELECT 'user_streaks' AS table_name,count(*) AS actual_remaining,1 AS expected_remaining FROM public.user_streaks
UNION ALL
SELECT 'user_subscriptions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.user_subscriptions
UNION ALL
SELECT 'user_weekly_challenges' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.user_weekly_challenges
UNION ALL
SELECT 'user_writing_rewards' AS table_name,count(*) AS actual_remaining,2 AS expected_remaining FROM public.user_writing_rewards
UNION ALL
SELECT 'user_writing_stats' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.user_writing_stats
UNION ALL
SELECT 'users' AS table_name,count(*) AS actual_remaining,24 AS expected_remaining FROM public.users
UNION ALL
SELECT 'weekly_challenges' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.weekly_challenges
UNION ALL
SELECT 'word_count_snapshots' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.word_count_snapshots
UNION ALL
SELECT 'workflow_definitions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.workflow_definitions
UNION ALL
SELECT 'workflow_executions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.workflow_executions
UNION ALL
SELECT 'workflow_steps' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.workflow_steps
UNION ALL
SELECT 'writing_challenges' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.writing_challenges
UNION ALL
SELECT 'writing_goals' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.writing_goals
UNION ALL
SELECT 'writing_mood_entries' AS table_name,count(*) AS actual_remaining,23 AS expected_remaining FROM public.writing_mood_entries
UNION ALL
SELECT 'writing_rewards' AS table_name,count(*) AS actual_remaining,10 AS expected_remaining FROM public.writing_rewards
UNION ALL
SELECT 'writing_session_timers' AS table_name,count(*) AS actual_remaining,7 AS expected_remaining FROM public.writing_session_timers
UNION ALL
SELECT 'writing_sessions' AS table_name,count(*) AS actual_remaining,186 AS expected_remaining FROM public.writing_sessions;
SELECT id,jsonb_array_length(story_data->'quotes') AS preserved_quotes FROM public.photo_stories WHERE id IN (12,14);
SELECT id,name FROM public.book_clubs WHERE id=6;
ROLLBACK;
