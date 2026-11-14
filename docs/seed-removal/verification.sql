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
SELECT 'book_club_discussions' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.book_club_discussions
UNION ALL
SELECT 'book_club_event_attendees' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.book_club_event_attendees
UNION ALL
SELECT 'book_club_events' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.book_club_events
UNION ALL
SELECT 'book_club_memberships' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.book_club_memberships
UNION ALL
SELECT 'book_club_replies' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.book_club_replies
UNION ALL
SELECT 'book_clubs' AS table_name,count(*) AS actual_remaining,1 AS expected_remaining FROM public.book_clubs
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
SELECT 'organizations' AS table_name,count(*) AS actual_remaining,1 AS expected_remaining FROM public.organizations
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
SELECT 'publisher_organizations' AS table_name,count(*) AS actual_remaining,0 AS expected_remaining FROM public.publisher_organizations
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
SELECT 'users' AS table_name,count(*) AS actual_remaining,15 AS expected_remaining FROM public.users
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
SELECT id FROM public.users WHERE id='9023199';
SELECT id,title FROM public.books WHERE id IN (13,22,25,26,27) ORDER BY id;
