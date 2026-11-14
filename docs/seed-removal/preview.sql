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
SELECT 'book_club_discussions' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('1','2','3')) AS actual_candidates,3 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.book_club_discussions
UNION ALL
SELECT 'book_club_event_attendees' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('2','3','4','6','7','8','9','10','11','1','5')) AS actual_candidates,11 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.book_club_event_attendees
UNION ALL
SELECT 'book_club_events' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('1','2','3','4','5','6')) AS actual_candidates,6 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.book_club_events
UNION ALL
SELECT 'book_club_memberships' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('3','4','5','6','7','8','9','10','11','12','13','14','15','16','1','2')) AS actual_candidates,16 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.book_club_memberships
UNION ALL
SELECT 'book_club_replies' AS table_name,count(*) AS actual_before,0 AS actual_candidates,0 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.book_club_replies
UNION ALL
SELECT 'book_clubs' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('1','2','3','4','5')) AS actual_candidates,5 AS planned_delete,1 AS planned_keep,0 AS planned_reassign FROM public.book_clubs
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
SELECT 'organizations' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('4','5','6','9')) AS actual_candidates,4 AS planned_delete,1 AS planned_keep,0 AS planned_reassign FROM public.organizations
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
SELECT 'publisher_organizations' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('1')) AS actual_candidates,1 AS planned_delete,0 AS planned_keep,0 AS planned_reassign FROM public.publisher_organizations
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
SELECT 'users' AS table_name,count(*) AS actual_before,count(*) FILTER (WHERE id::text IN ('dist-test-5o7jrw','dist-test-76z0aw','dist-test-ljsxxm','intruder-001','seed_author_1','seed_author_2','seed_author_3','seed_author_4','seed_author_5','seed_reader_1','seed_reader_2','seed_reader_3','seed_reader_4','seed_reader_5','seed_reader_6','seed_reader_7','seed_reader_8','seed_user_1000','seed_user_1001','seed_user_1002','seed_user_1003','seed_user_1004','seed_user_1005','seed_user_1006','seed_user_1007','seed_user_1008','seed_user_1009','seed_user_1010','seed_user_1011','seed_user_1012','seed_user_1013','seed_user_1014','seed_user_1015','seed_user_1016','seed_user_1017','seed_user_1018','seed_user_1019','seed_user_1020','seed_user_1021','seed_user_1022','seed_user_1023','seed_user_1024','seed_user_1025','seed_user_1026','seed_user_1027','seed_user_1028','seed_user_1029','seed_user_1030','seed_user_1031','seed_user_1032','seed_user_1033','seed_user_1034','seed_user_1035','seed_user_1036','seed_user_1037','seed_user_1038','seed_user_1039','seed_user_1040','seed_user_1041','seed_user_1042','seed_user_1043','seed_user_1044','seed_user_1045','seed_user_1046','seed_user_1047','seed_user_1048','seed_user_1049','seed_user_1050','seed_user_1051','seed_user_1052','seed_user_1053','seed_user_1054','seed_user_1055','seed_user_1056','seed_user_1057','seed_user_1058','seed_user_1059','seed_user_1060','seed_user_1061','seed_user_1062','seed_user_1063','seed_user_1064','seed_user_1065','seed_user_1066','seed_user_1067','seed_user_1068','seed_user_1069','seed_user_1070','seed_user_1071','seed_user_1072','seed_user_1073','seed_user_1074','seed_user_1075','seed_user_1076','seed_user_1077','seed_user_1078','seed_user_1079','seed_user_1080','seed_user_1081','seed_user_1082','seed_user_1083','seed_user_1084','seed_user_1085','seed_user_1086','seed_user_1087','seed_user_1088','seed_user_1089','seed_user_1090','seed_user_1091','seed_user_1092','seed_user_1093','seed_user_1094','seed_user_1095','seed_user_1096','seed_user_1097','seed_user_1098','seed_user_1099','seed_user_1100','seed_user_1101','seed_user_1102','seed_user_1103','seed_user_1104','seed_user_1105','seed_user_1106','seed_user_1107','seed_user_1108','seed_user_1109','seed_user_1110','seed_user_1111','seed_user_1112','seed_user_1113','seed_user_1114','seed_user_1115','seed_user_1116','seed_user_1117','seed_user_1118','seed_user_1119','seed_user_1120','seed_user_1121','seed_user_1122','seed_user_1123','seed_user_1124','seed_user_1125','seed_user_1126','seed_user_1127','seed_user_1128','seed_user_1129','seed_user_1130','seed_user_1131','seed_user_1132','seed_user_1133','seed_user_1134','seed_user_1135','seed_user_1136','seed_user_1137','seed_user_1138','seed_user_1139','seed_user_1140','seed_user_1141','seed_user_1142','seed_user_1143','seed_user_1144','seed_user_1145','seed_user_1146','seed_user_1147','seed_user_1148','seed_user_1149','test-user-email-1750207452.261500','trend-test-001','trend-test-jao7cw','trend-test-tu4qpe')) AS actual_candidates,171 AS planned_delete,15 AS planned_keep,0 AS planned_reassign FROM public.users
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
