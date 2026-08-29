
# npm run check

> rest-express@1.0.0 check
> tsc

client/src/components/ai-chat.tsx:245:13 - error TS2322: Type 'unknown' is not assignable to type 'ReactNode'.

245             {stats && (
                ~~~~~~~~~~~
246               <div className="flex items-center gap-4 text-sm text-muted-foreground">
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
... 
259               </div>
    ~~~~~~~~~~~~~~~~~~~~
260             ) as React.ReactNode}
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

client/src/components/ai-chat.tsx:389:9 - error TS2322: Type '{ isActive: boolean; origin: { x: number; y: number; }; duration: number; particleCount: number; colors: string[]; }' is not assignable to type 'IntrinsicAttributes & SparkleEffectProps'.
  Property 'origin' does not exist on type 'IntrinsicAttributes & SparkleEffectProps'.

389         origin={sparkleOrigin}
            ~~~~~~

client/src/components/ai-tag-suggestions.tsx:224:11 - error TS2322: Type 'unknown' is not assignable to type 'ReactNode'.

224           {/* Loading State */}
              ~~~~~~~~~~~~~~~~~~~~~

client/src/components/community-engagement.tsx:308:18 - error TS18046: 'posts' is of type 'unknown'.

308                 {posts.map((post: CommunityPost) => (
                     ~~~~~

client/src/components/community-engagement.tsx:416:22 - error TS18046: 'trendingTopics' is of type 'unknown'.

416                     {trendingTopics.map((topic: any, index: number) => (
                         ~~~~~~~~~~~~~~

client/src/components/community-engagement.tsx:456:14 - error TS18046: 'bookClubs' is of type 'unknown'.

456             {bookClubs.map((club: BookClub) => (
                 ~~~~~~~~~

client/src/components/community-engagement.tsx:514:18 - error TS18046: 'leaderboard' is of type 'unknown'.

514                 {leaderboard.map((entry: LeaderboardEntry, index: number) => (
                     ~~~~~~~~~~~

client/src/components/content-authenticity-dashboard.tsx:81:14 - error TS2352: Conversion of type 'Response' to type 'ContentValidation' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.
  Type 'Response' is missing the following properties from type 'ContentValidation': isAuthentic, confidence, flags

81       return response as ContentValidation;
                ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

client/src/components/contextual-upgrade-prompt.tsx:35:32 - error TS2345: Argument of type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }' is not assignable to parameter of type 'User'.
  Types of property 'email' are incompatible.
    Type 'string | null' is not assignable to type 'string'.
      Type 'null' is not assignable to type 'string'.

35   const userTier = getUserTier(user);
                                  ~~~~

client/src/components/enhanced-chapter-creation.tsx:433:33 - error TS2322: Type '{ textAlign: any; fontSize?: "small" | "medium" | "large" | undefined; backgroundColor?: string | undefined; textColor?: string | undefined; }' is not assignable to type '{ textAlign: "center" | "right" | "left"; fontSize: "small" | "medium" | "large"; backgroundColor: string; textColor: string; }'.
  Types of property 'fontSize' are incompatible.
    Type '"small" | "medium" | "large" | undefined' is not assignable to type '"small" | "medium" | "large"'.
      Type 'undefined' is not assignable to type '"small" | "medium" | "large"'.

433                                 style: { ...newChapter.style, textAlign: align.id as any }
                                    ~~~~~

client/src/components/enhanced-chapter-creation.tsx:455:27 - error TS2322: Type '{ fontSize: any; textAlign?: "center" | "right" | "left" | undefined; backgroundColor?: string | undefined; textColor?: string | undefined; }' is not assignable to type '{ textAlign: "center" | "right" | "left"; fontSize: "small" | "medium" | "large"; backgroundColor: string; textColor: string; }'.
  Types of property 'textAlign' are incompatible.
    Type '"center" | "right" | "left" | undefined' is not assignable to type '"center" | "right" | "left"'.
      Type 'undefined' is not assignable to type '"center" | "right" | "left"'.

455                           style: { ...newChapter.style, fontSize: value as any }
                              ~~~~~

client/src/components/enhanced-chapter-creation.tsx:482:29 - error TS2322: Type '{ backgroundColor: string; textAlign?: "center" | "right" | "left" | undefined; fontSize?: "small" | "medium" | "large" | undefined; textColor?: string | undefined; }' is not assignable to type '{ textAlign: "center" | "right" | "left"; fontSize: "small" | "medium" | "large"; backgroundColor: string; textColor: string; }'.
  Types of property 'textAlign' are incompatible.
    Type '"center" | "right" | "left" | undefined' is not assignable to type '"center" | "right" | "left"'.
      Type 'undefined' is not assignable to type '"center" | "right" | "left"'.

482                             style: { ...newChapter.style, backgroundColor: e.target.value }
                                ~~~~~

client/src/components/enhanced-chapter-creation.tsx:490:29 - error TS2322: Type '{ backgroundColor: string; textAlign?: "center" | "right" | "left" | undefined; fontSize?: "small" | "medium" | "large" | undefined; textColor?: string | undefined; }' is not assignable to type '{ textAlign: "center" | "right" | "left"; fontSize: "small" | "medium" | "large"; backgroundColor: string; textColor: string; }'.
  Types of property 'textAlign' are incompatible.
    Type '"center" | "right" | "left" | undefined' is not assignable to type '"center" | "right" | "left"'.
      Type 'undefined' is not assignable to type '"center" | "right" | "left"'.

490                             style: { ...newChapter.style, backgroundColor: e.target.value }
                                ~~~~~

client/src/components/enhanced-chapter-creation.tsx:506:29 - error TS2322: Type '{ textColor: string; textAlign?: "center" | "right" | "left" | undefined; fontSize?: "small" | "medium" | "large" | undefined; backgroundColor?: string | undefined; }' is not assignable to type '{ textAlign: "center" | "right" | "left"; fontSize: "small" | "medium" | "large"; backgroundColor: string; textColor: string; }'.
  Types of property 'textAlign' are incompatible.
    Type '"center" | "right" | "left" | undefined' is not assignable to type '"center" | "right" | "left"'.
      Type 'undefined' is not assignable to type '"center" | "right" | "left"'.

506                             style: { ...newChapter.style, textColor: e.target.value }
                                ~~~~~

client/src/components/enhanced-chapter-creation.tsx:514:29 - error TS2322: Type '{ textColor: string; textAlign?: "center" | "right" | "left" | undefined; fontSize?: "small" | "medium" | "large" | undefined; backgroundColor?: string | undefined; }' is not assignable to type '{ textAlign: "center" | "right" | "left"; fontSize: "small" | "medium" | "large"; backgroundColor: string; textColor: string; }'.
  Types of property 'textAlign' are incompatible.
    Type '"center" | "right" | "left" | undefined' is not assignable to type '"center" | "right" | "left"'.
      Type 'undefined' is not assignable to type '"center" | "right" | "left"'.

514                             style: { ...newChapter.style, textColor: e.target.value }
                                ~~~~~

client/src/components/founding-club-initializer.tsx:26:78 - error TS2345: Argument of type '{ method: string; }' is not assignable to parameter of type 'string'.

26     mutationFn: () => apiRequest('/api/book-clubs/initialize-founding-club', {
                                                                                ~
27       method: 'POST'
   ~~~~~~~~~~~~~~~~~~~~
28     }),
   ~~~~~

client/src/components/gamification/NotificationCenter.tsx:115:23 - error TS18046: 'notifications' is of type 'unknown'.

115   const unreadCount = notifications.filter((n: NotificationData) => !n.isRead).length;
                          ~~~~~~~~~~~~~

client/src/components/gamification/NotificationCenter.tsx:241:19 - error TS18046: 'notifications' is of type 'unknown'.

241               ) : notifications.length === 0 ? (
                      ~~~~~~~~~~~~~

client/src/components/gamification/NotificationCenter.tsx:249:20 - error TS18046: 'notifications' is of type 'unknown'.

249                   {notifications.map((notification: NotificationData) => {
                       ~~~~~~~~~~~~~

client/src/components/live-session.tsx:208:27 - error TS2339: Property 'title' does not exist on type '{}'.

208                 {session?.title || "Live Session"}
                              ~~~~~

client/src/components/mobile/mobile-notification-system.tsx:62:20 - error TS2554: Expected 2-3 arguments, but got 1.

62     queryFn: () => apiRequest('/api/notifications/settings')
                      ~~~~~~~~~~

  client/src/lib/queryClient.ts:12:3
    12   url: string,
         ~~~~~~~~~~~
    An argument for 'url' was not provided.

client/src/components/mobile/mobile-notification-system.tsx:68:49 - error TS2345: Argument of type '{ method: string; body: string; }' is not assignable to parameter of type 'string'.

68       apiRequest('/api/notifications/settings', {
                                                   ~
69         method: 'PUT',
   ~~~~~~~~~~~~~~~~~~~~~~
70         body: JSON.stringify(newSettings)
   ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
71       }),
   ~~~~~~~

client/src/components/mobile/mobile-notification-system.tsx:102:9 - error TS2322: Type 'Response | { pushEnabled: false; soundEnabled: true; vibrationEnabled: true; badgeEnabled: true; quietHours: { enabled: false; start: string; end: string; }; categories: { writing: true; reading: true; social: true; updates: true; marketing: false; }; }' is not assignable to type 'NotificationSettings'.
  Type 'Response' is missing the following properties from type 'NotificationSettings': pushEnabled, soundEnabled, vibrationEnabled, badgeEnabled, and 2 more.

102   const currentSettings: NotificationSettings = settings || {
            ~~~~~~~~~~~~~~~

client/src/components/mobile/mobile-optimized-pages.tsx:69:26 - error TS2339: Property 'totalWords' does not exist on type '{}'.

69             value={stats.totalWords?.toLocaleString() || '0'}
                            ~~~~~~~~~~

client/src/components/mobile/mobile-optimized-pages.tsx:76:26 - error TS2339: Property 'booksPublished' does not exist on type '{}'.

76             value={stats.booksPublished?.toString() || '0'}
                            ~~~~~~~~~~~~~~

client/src/components/mobile/mobile-optimized-pages.tsx:83:29 - error TS2339: Property 'currentStreak' does not exist on type '{}'.

83             value={`${stats.currentStreak || 0} days`}
                               ~~~~~~~~~~~~~

client/src/components/mobile/mobile-optimized-pages.tsx:90:30 - error TS2339: Property 'totalRevenue' does not exist on type '{}'.

90             value={`$${stats.totalRevenue?.toFixed(2) || '0.00'}`}
                                ~~~~~~~~~~~~

client/src/components/mobile/mobile-optimized-pages.tsx:177:34 - error TS2339: Property 'filter' does not exist on type '{}'.

177   const filteredBooks = bookList.filter(book => {
                                     ~~~~~~

client/src/components/mobile/mobile-optimized-pages.tsx:177:41 - error TS7006: Parameter 'book' implicitly has an 'any' type.

177   const filteredBooks = bookList.filter(book => {
                                            ~~~~

client/src/components/mobile/mobile-optimized-pages.tsx:190:7 - error TS2322: Type 'Dispatch<SetStateAction<"list" | "grid" | "card">>' is not assignable to type '(mode: string) => void'.
  Types of parameters 'value' and 'mode' are incompatible.
    Type 'string' is not assignable to type 'SetStateAction<"list" | "grid" | "card">'.

190       onViewModeChange={setViewMode}
          ~~~~~~~~~~~~~~~~

  client/src/components/mobile/mobile-responsive-layout.tsx:33:3
    33   onViewModeChange?: (mode: string) => void;
         ~~~~~~~~~~~~~~~~
    The expected type comes from property 'onViewModeChange' which is declared here on type 'IntrinsicAttributes & MobileResponsiveLayoutProps'

client/src/components/mobile/mobile-optimized-pages.tsx:212:33 - error TS7006: Parameter 'book' implicitly has an 'any' type.

212             {filteredBooks.map((book) => (
                                    ~~~~

client/src/components/mobile/mobile-optimized-pages.tsx:281:25 - error TS2339: Property 'totalWords' does not exist on type '{}'.

281             value={data.totalWords?.toLocaleString() || '0'}
                            ~~~~~~~~~~

client/src/components/mobile/mobile-optimized-pages.tsx:288:25 - error TS2339: Property 'sessionsCount' does not exist on type '{}'.

288             value={data.sessionsCount?.toString() || '0'}
                            ~~~~~~~~~~~~~

client/src/components/mobile/mobile-optimized-pages.tsx:305:23 - error TS2339: Property 'currentStreak' does not exist on type '{}'.

305                 {data.currentStreak || 0}
                          ~~~~~~~~~~~~~

client/src/components/mobile/mobile-optimized-pages.tsx:321:21 - error TS2339: Property 'weeklyData' does not exist on type '{}'.

321               {data.weeklyData?.slice(0, 5).map((day: any, index: number) => (
                        ~~~~~~~~~~

client/src/components/notification-system.tsx:126:23 - error TS18046: 'notifications' is of type 'unknown'.

126   const unreadCount = notifications.filter((n: Notification) => !n.isRead).length;
                          ~~~~~~~~~~~~~

client/src/components/notification-system.tsx:127:31 - error TS18046: 'notifications' is of type 'unknown'.

127   const recentNotifications = notifications.slice(0, 10); // Show last 10 notifications
                                  ~~~~~~~~~~~~~

client/src/components/notification-system.tsx:247:10 - error TS18046: 'notifications' is of type 'unknown'.

247         {notifications.length > 10 && (
             ~~~~~~~~~~~~~

client/src/components/notification-system.tsx:272:40 - error TS2339: Property 'filter' does not exist on type '{}'.

272     unreadCount: (notifications || []).filter((n: Notification) => !n.isRead).length
                                           ~~~~~~

client/src/components/persistent-continue-reading.tsx:351:7 - error TS2322: Type 'unknown' is not assignable to type 'ReactNode'.

351       {/* Today's Progress Indicator */}
          ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

client/src/components/persistent-continue-reading.tsx:401:30 - error TS2339: Property 'todayGoalMinutes' does not exist on type '{}'.

401               {todayProgress.todayGoalMinutes > 0 && (
                                 ~~~~~~~~~~~~~~~~

client/src/components/quick-journal-search.tsx:158:76 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.

158       window.location.href = getEditorUrl(story.template || 'photo_story', story.id);
                                                                               ~~~~~~~~

client/src/components/reading-break-reminders.tsx:13:3 - error TS2305: Module '"lucide-react"' has no exported member 'Stretch'.

13   Stretch,
     ~~~~~~~

client/src/components/session-summary-achievements.tsx:245:7 - error TS2322: Type 'unknown' is not assignable to type 'ReactNode'.

245       <motion.div
          ~~~~~~~~~~~
246         initial={{ opacity: 0, y: 20 }}
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
... 
313         </Card>
    ~~~~~~~~~~~~~~~
314       </motion.div>
    ~~~~~~~~~~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:257:32 - error TS2339: Property 'bookTitle' does not exist on type '{}'.

257               "{currentSession.bookTitle}" by {currentSession.bookAuthor}
                                   ~~~~~~~~~

client/src/components/session-summary-achievements.tsx:257:63 - error TS2339: Property 'bookAuthor' does not exist on type '{}'.

257               "{currentSession.bookTitle}" by {currentSession.bookAuthor}
                                                                  ~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:265:50 - error TS2339: Property 'duration' does not exist on type '{}'.

265                   {formatDuration(currentSession.duration)}
                                                     ~~~~~~~~

client/src/components/session-summary-achievements.tsx:272:35 - error TS2339: Property 'pagesRead' does not exist on type '{}'.

272                   {currentSession.pagesRead}
                                      ~~~~~~~~~

client/src/components/session-summary-achievements.tsx:279:35 - error TS2339: Property 'wordsRead' does not exist on type '{}'.

279                   {currentSession.wordsRead?.toLocaleString() || '—'}
                                      ~~~~~~~~~

client/src/components/session-summary-achievements.tsx:286:35 - error TS2339: Property 'averageWPM' does not exist on type '{}'.

286                   {currentSession.averageWPM || '—'}
                                      ~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:293:29 - error TS2339: Property 'goalMet' does not exist on type '{}'.

293             {currentSession.goalMet && (
                                ~~~~~~~

client/src/components/session-summary-achievements.tsx:303:29 - error TS2339: Property 'chapterProgress' does not exist on type '{}'.

303             {currentSession.chapterProgress > 0 && (
                                ~~~~~~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:307:52 - error TS2339: Property 'chapterProgress' does not exist on type '{}'.

307                   <span>{Math.round(currentSession.chapterProgress)}%</span>
                                                       ~~~~~~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:309:49 - error TS2339: Property 'chapterProgress' does not exist on type '{}'.

309                 <Progress value={currentSession.chapterProgress} className="h-2" />
                                                    ~~~~~~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:318:10 - error TS18046: 'newAchievements' is of type 'unknown'.

318         {newAchievements.length > 0 && (
             ~~~~~~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:332:34 - error TS18046: 'newAchievements' is of type 'unknown'.

332                   You've earned {newAchievements.length} new achievement{newAchievements.length > 1 ? 's' : ''}
                                     ~~~~~~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:332:74 - error TS18046: 'newAchievements' is of type 'unknown'.

332                   You've earned {newAchievements.length} new achievement{newAchievements.length > 1 ? 's' : ''}
                                                                             ~~~~~~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:337:18 - error TS18046: 'newAchievements' is of type 'unknown'.

337                 {newAchievements.map((achievement, index) => {
                     ~~~~~~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:337:39 - error TS7006: Parameter 'achievement' implicitly has an 'any' type.

337                 {newAchievements.map((achievement, index) => {
                                          ~~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:337:52 - error TS7006: Parameter 'index' implicitly has an 'any' type.

337                 {newAchievements.map((achievement, index) => {
                                                       ~~~~~

client/src/components/session-summary-achievements.tsx:390:28 - error TS2339: Property 'totalSessions' does not exist on type '{}'.

390                     {stats.totalSessions}
                               ~~~~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:398:28 - error TS2339: Property 'currentStreak' does not exist on type '{}'.

398                     {stats.currentStreak}
                               ~~~~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:405:43 - error TS2339: Property 'averageSessionLength' does not exist on type '{}'.

405                     {formatDuration(stats.averageSessionLength)}
                                              ~~~~~~~~~~~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:412:28 - error TS2339: Property 'totalPages' does not exist on type '{}'.

412                     {stats.totalPages}
                               ~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:419:22 - error TS2339: Property 'weeklyGoalProgress' does not exist on type '{}'.

419               {stats.weeklyGoalProgress && (
                         ~~~~~~~~~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:423:45 - error TS2339: Property 'weeklyGoalProgress' does not exist on type '{}'.

423                     <span>{Math.round(stats.weeklyGoalProgress)}% complete</span>
                                                ~~~~~~~~~~~~~~~~~~

client/src/components/session-summary-achievements.tsx:425:42 - error TS2339: Property 'weeklyGoalProgress' does not exist on type '{}'.

425                   <Progress value={stats.weeklyGoalProgress} className="h-2" />
                                             ~~~~~~~~~~~~~~~~~~

client/src/components/submission-workflow-ui.tsx:82:5 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(options: DefinedInitialDataOptions<unknown, Error, unknown, string[]>, queryClient?: QueryClient | undefined): DefinedUseQueryResult<unknown, Error>', gave the following error.
    Type 'boolean | null | undefined' is not assignable to type 'Enabled<unknown, Error, unknown, string[]> | undefined'.
      Type 'null' is not assignable to type 'Enabled<unknown, Error, unknown, string[]> | undefined'.
  Overload 2 of 3, '(options: UndefinedInitialDataOptions<unknown, Error, unknown, string[]>, queryClient?: QueryClient | undefined): UseQueryResult<unknown, Error>', gave the following error.
    Type 'boolean | null | undefined' is not assignable to type 'Enabled<unknown, Error, unknown, string[]> | undefined'.
      Type 'null' is not assignable to type 'Enabled<unknown, Error, unknown, string[]> | undefined'.
  Overload 3 of 3, '(options: UseQueryOptions<unknown, Error, unknown, string[]>, queryClient?: QueryClient | undefined): UseQueryResult<unknown, Error>', gave the following error.
    Type 'boolean | null | undefined' is not assignable to type 'Enabled<unknown, Error, unknown, string[]> | undefined'.
      Type 'null' is not assignable to type 'Enabled<unknown, Error, unknown, string[]> | undefined'.

82     enabled: user?.isAuthor,
       ~~~~~~~

  node_modules/@tanstack/query-core/build/modern/hydration-mKPlgzt9.d.ts:627:5
    627     enabled?: Enabled<TQueryFnData, TError, TQueryData, TQueryKey>;
            ~~~~~~~
    The expected type comes from property 'enabled' which is declared here on type 'DefinedInitialDataOptions<unknown, Error, unknown, string[]>'
  node_modules/@tanstack/query-core/build/modern/hydration-mKPlgzt9.d.ts:627:5
    627     enabled?: Enabled<TQueryFnData, TError, TQueryData, TQueryKey>;
            ~~~~~~~
    The expected type comes from property 'enabled' which is declared here on type 'UndefinedInitialDataOptions<unknown, Error, unknown, string[]>'
  node_modules/@tanstack/query-core/build/modern/hydration-mKPlgzt9.d.ts:627:5
    627     enabled?: Enabled<TQueryFnData, TError, TQueryData, TQueryKey>;
            ~~~~~~~
    The expected type comes from property 'enabled' which is declared here on type 'UseQueryOptions<unknown, Error, unknown, string[]>'

client/src/components/submission-workflow-ui.tsx:187:8 - error TS18046: 'authorBooks' is of type 'unknown'.

187       {authorBooks.length === 0 ? (
           ~~~~~~~~~~~

client/src/components/submission-workflow-ui.tsx:386:16 - error TS18046: 'submissionHistory' is of type 'unknown'.

386               {submissionHistory.length === 0 ? (
                   ~~~~~~~~~~~~~~~~~

client/src/components/submission-workflow.tsx:223:7 - error TS2322: Type 'unknown' is not assignable to type 'ReactNode'.

223       {/* Submission History */}
          ~~~~~~~~~~~~~~~~~~~~~~~~~~

client/src/components/submission-workflow.tsx:224:47 - error TS2339: Property 'length' does not exist on type '{}'.

224       {submissionHistory && submissionHistory.length > 0 && (
                                                  ~~~~~~

client/src/components/submission-workflow.tsx:234:34 - error TS2339: Property 'map' does not exist on type '{}'.

234               {submissionHistory.map((entry: any, index: number) => (
                                     ~~~

client/src/components/subscription-status-card.tsx:44:32 - error TS2345: Argument of type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }' is not assignable to parameter of type 'User'.
  Types of property 'email' are incompatible.
    Type 'string | null' is not assignable to type 'string'.
      Type 'null' is not assignable to type 'string'.

44   const userTier = getUserTier(user);
                                  ~~~~

client/src/components/subscription-status-card.tsx:71:15 - error TS2322: Type 'unknown' is not assignable to type 'ReactNode'.

 71               {subscription && (subscription as any).status === 'active' && (
                  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 72                 <Badge variant="default" className="h-5">
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
... 
 75                 </Badge>
    ~~~~~~~~~~~~~~~~~~~~~~~~
 76               )}
    ~~~~~~~~~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:85:56 - error TS2345: Argument of type '{ method: string; body: string; }' is not assignable to parameter of type 'string'.

 85     queryFn: () => apiRequest('/api/tags/suggestions', {
                                                           ~
 86       method: 'POST',
    ~~~~~~~~~~~~~~~~~~~~~
... 
 91       })
    ~~~~~~~~
 92     }),
    ~~~~~

client/src/components/tag-intelligence-panel.tsx:99:20 - error TS2554: Expected 2-3 arguments, but got 1.

99     queryFn: () => apiRequest('/api/tags/recommendations?limit=15')
                      ~~~~~~~~~~

  client/src/lib/queryClient.ts:12:3
    12   url: string,
         ~~~~~~~~~~~
    An argument for 'url' was not provided.

client/src/components/tag-intelligence-panel.tsx:105:60 - error TS2345: Argument of type '{ method: string; body: string; }' is not assignable to parameter of type 'string'.

105     queryFn: () => apiRequest('/api/tags/analyze-content', {
                                                               ~
106       method: 'POST',
    ~~~~~~~~~~~~~~~~~~~~~
107       body: JSON.stringify({ contentId, contentType })
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
108     }),
    ~~~~~

client/src/components/tag-intelligence-panel.tsx:115:20 - error TS2554: Expected 2-3 arguments, but got 1.

115     queryFn: () => apiRequest('/api/tags/analytics')
                       ~~~~~~~~~~

  client/src/lib/queryClient.ts:12:3
    12   url: string,
         ~~~~~~~~~~~
    An argument for 'url' was not provided.

client/src/components/tag-intelligence-panel.tsx:121:20 - error TS2554: Expected 2-3 arguments, but got 1.

121     queryFn: () => apiRequest('/api/tags/clusters')
                       ~~~~~~~~~~

  client/src/lib/queryClient.ts:12:3
    12   url: string,
         ~~~~~~~~~~~
    An argument for 'url' was not provided.

client/src/components/tag-intelligence-panel.tsx:126:56 - error TS2345: Argument of type '{ method: string; body: string; }' is not assignable to parameter of type 'string'.

126     mutationFn: () => apiRequest('/api/tags/auto-tag', {
                                                           ~
127       method: 'POST',
    ~~~~~~~~~~~~~~~~~~~~~
... 
132       })
    ~~~~~~~~
133     }),
    ~~~~~

client/src/components/tag-intelligence-panel.tsx:137:38 - error TS2339: Property 'appliedTags' does not exist on type 'Response'.

137         description: `Applied ${data.appliedTags.length} tags automatically`
                                         ~~~~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:139:28 - error TS2339: Property 'appliedTags' does not exist on type 'Response'.

139       onTagsUpdated?.(data.appliedTags);
                               ~~~~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:312:32 - error TS2339: Property 'suggestions' does not exist on type 'Response'.

312               ) : suggestions?.suggestions?.length > 0 ? (
                                   ~~~~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:328:22 - error TS18048: 'suggestions' is possibly 'undefined'.

328                     {suggestions.suggestions.map((suggestion: TagSuggestion, index: number) => (
                         ~~~~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:328:34 - error TS2339: Property 'suggestions' does not exist on type 'Response'.

328                     {suggestions.suggestions.map((suggestion: TagSuggestion, index: number) => (
                                     ~~~~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:398:36 - error TS2339: Property 'recommendations' does not exist on type 'Response'.

398               ) : recommendations?.recommendations?.length > 0 ? (
                                       ~~~~~~~~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:400:20 - error TS18048: 'recommendations' is possibly 'undefined'.

400                   {recommendations.recommendations.map((rec: TagRecommendation, index: number) => (
                       ~~~~~~~~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:400:36 - error TS2339: Property 'recommendations' does not exist on type 'Response'.

400                   {recommendations.recommendations.map((rec: TagRecommendation, index: number) => (
                                       ~~~~~~~~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:453:40 - error TS2352: Conversion of type 'Response' to type 'ContentAnalysis' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.
  Type 'Response' is missing the following properties from type 'ContentAnalysis': suggestedTags, existingTags, semanticSimilarity, trendingTags, personalizationScore

453                           {Math.round((analysis as ContentAnalysis).personalizationScore * 100)}%
                                           ~~~~~~~~~~~~~~~~~~~~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:457:33 - error TS2352: Conversion of type 'Response' to type 'ContentAnalysis' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.
  Type 'Response' is missing the following properties from type 'ContentAnalysis': suggestedTags, existingTags, semanticSimilarity, trendingTags, personalizationScore

457                         value={(analysis as ContentAnalysis).personalizationScore * 100}
                                    ~~~~~~~~~~~~~~~~~~~~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:472:27 - error TS2352: Conversion of type 'Response' to type 'ContentAnalysis' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.
  Type 'Response' is missing the following properties from type 'ContentAnalysis': suggestedTags, existingTags, semanticSimilarity, trendingTags, personalizationScore

472                         {(analysis as ContentAnalysis).trendingTags.map((tag, index) => (
                              ~~~~~~~~~~~~~~~~~~~~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:481:23 - error TS2352: Conversion of type 'Response' to type 'ContentAnalysis' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.
  Type 'Response' is missing the following properties from type 'ContentAnalysis': suggestedTags, existingTags, semanticSimilarity, trendingTags, personalizationScore

481                     {(analysis as ContentAnalysis).semanticSimilarity.length > 0 && (
                          ~~~~~~~~~~~~~~~~~~~~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:488:29 - error TS2352: Conversion of type 'Response' to type 'ContentAnalysis' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.
  Type 'Response' is missing the following properties from type 'ContentAnalysis': suggestedTags, existingTags, semanticSimilarity, trendingTags, personalizationScore

488                           {(analysis as ContentAnalysis).semanticSimilarity.slice(0, 3).map((similar, index) => (
                                ~~~~~~~~~~~~~~~~~~~~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:544:30 - error TS2339: Property 'length' does not exist on type 'Response'.

544               ) : analytics?.length > 0 ? (
                                 ~~~~~~

client/src/components/tag-intelligence-panel.tsx:547:22 - error TS18048: 'analytics' is possibly 'undefined'.

547                     {analytics.slice(0, 10).map((tag: any, index: number) => (
                         ~~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:547:32 - error TS2339: Property 'slice' does not exist on type 'Response'.

547                     {analytics.slice(0, 10).map((tag: any, index: number) => (
                                   ~~~~~

client/src/components/tag-intelligence-panel.tsx:601:29 - error TS2339: Property 'clusters' does not exist on type 'Response'.

601               ) : clusters?.clusters?.length > 0 ? (
                                ~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:603:20 - error TS18048: 'clusters' is possibly 'undefined'.

603                   {clusters.clusters.map((cluster: any, index: number) => (
                       ~~~~~~~~

client/src/components/tag-intelligence-panel.tsx:603:29 - error TS2339: Property 'clusters' does not exist on type 'Response'.

603                   {clusters.clusters.map((cluster: any, index: number) => (
                                ~~~~~~~~

client/src/components/tag-manager.tsx:140:40 - error TS2339: Property 'tags' does not exist on type '{}'.

140   const currentTags = contentTagsData?.tags || existingTags;
                                           ~~~~

client/src/components/tag-manager.tsx:141:40 - error TS2339: Property 'suggestions' does not exist on type '{}'.

141   const suggestions = suggestionsData?.suggestions || [];
                                           ~~~~~~~~~~~

client/src/components/tag-manager.tsx:142:37 - error TS2339: Property 'tags' does not exist on type '{}'.

142   const searchTags = searchResults?.tags || [];
                                        ~~~~

client/src/components/tag-manager.tsx:155:39 - error TS7006: Parameter 'tag' implicitly has an 'any' type.

155     onTagsChange?.(currentTags.filter(tag => tag.id !== tagId));
                                          ~~~

client/src/components/tag-manager.tsx:163:50 - error TS7006: Parameter 'suggestion' implicitly has an 'any' type.

163   const filteredSuggestions = suggestions.filter(suggestion =>
                                                     ~~~~~~~~~~

client/src/components/tag-manager.tsx:164:23 - error TS7006: Parameter 'current' implicitly has an 'any' type.

164     !currentTags.some(current => current.id === suggestion.id)
                          ~~~~~~~

client/src/components/tag-manager.tsx:176:30 - error TS7006: Parameter 'tag' implicitly has an 'any' type.

176             currentTags.map((tag) => (
                                 ~~~

client/src/components/tag-manager.tsx:237:27 - error TS7006: Parameter 'tag' implicitly has an 'any' type.

237                   .filter(tag => !currentTags.some(current => current.id === tag.id))
                              ~~~

client/src/components/tag-manager.tsx:237:52 - error TS7006: Parameter 'current' implicitly has an 'any' type.

237                   .filter(tag => !currentTags.some(current => current.id === tag.id))
                                                       ~~~~~~~

client/src/components/tag-manager.tsx:238:25 - error TS7006: Parameter 'tag' implicitly has an 'any' type.

238                   .map((tag) => (
                            ~~~

client/src/components/tag-manager.tsx:266:51 - error TS7006: Parameter 'tag' implicitly has an 'any' type.

266             {filteredSuggestions.slice(0, 6).map((tag) => (
                                                      ~~~

client/src/components/tag-recommendation-carousel.tsx:42:20 - error TS2554: Expected 2-3 arguments, but got 1.

42     queryFn: () => apiRequest(`/api/tags/recommendations?contentType=${contentType}${contentId ? `&contentId=${contentId}` : ''}`),
                      ~~~~~~~~~~

  client/src/lib/queryClient.ts:12:3
    12   url: string,
         ~~~~~~~~~~~
    An argument for 'url' was not provided.

client/src/components/tag-recommendation-carousel.tsx:49:37 - error TS2345: Argument of type '{ method: string; body: string; }' is not assignable to parameter of type 'string'.

 49       apiRequest('/api/tags/apply', {
                                        ~
 50         method: 'POST',
    ~~~~~~~~~~~~~~~~~~~~~~~
... 
 55         })
    ~~~~~~~~~~
 56       }),
    ~~~~~~~

client/src/components/tag-recommendation-carousel.tsx:75:26 - error TS2339: Property 'recommendations' does not exist on type 'Response'.

75     if (recommendations?.recommendations) {
                            ~~~~~~~~~~~~~~~

client/src/components/tag-recommendation-carousel.tsx:77:50 - error TS2339: Property 'recommendations' does not exist on type 'Response'.

77         prev === 0 ? Math.max(0, recommendations.recommendations.length - maxVisible) : prev - 1
                                                    ~~~~~~~~~~~~~~~

client/src/components/tag-recommendation-carousel.tsx:83:26 - error TS2339: Property 'recommendations' does not exist on type 'Response'.

83     if (recommendations?.recommendations) {
                            ~~~~~~~~~~~~~~~

client/src/components/tag-recommendation-carousel.tsx:85:33 - error TS2339: Property 'recommendations' does not exist on type 'Response'.

85         prev >= recommendations.recommendations.length - maxVisible ? 0 : prev + 1
                                   ~~~~~~~~~~~~~~~

client/src/components/tag-recommendation-carousel.tsx:150:25 - error TS2339: Property 'recommendations' does not exist on type 'Response'.

150   if (!recommendations?.recommendations || recommendations.recommendations.length === 0) {
                            ~~~~~~~~~~~~~~~

client/src/components/tag-recommendation-carousel.tsx:150:60 - error TS2339: Property 'recommendations' does not exist on type 'Response'.

150   if (!recommendations?.recommendations || recommendations.recommendations.length === 0) {
                                                               ~~~~~~~~~~~~~~~

client/src/components/tag-recommendation-carousel.tsx:166:50 - error TS2339: Property 'recommendations' does not exist on type 'Response'.

166   const visibleRecommendations = recommendations.recommendations.slice(
                                                     ~~~~~~~~~~~~~~~

client/src/components/tag-recommendation-carousel.tsx:182:28 - error TS2339: Property 'recommendations' does not exist on type 'Response'.

182           {recommendations.recommendations.length > maxVisible && (
                               ~~~~~~~~~~~~~~~

client/src/components/tag-recommendation-carousel.tsx:197:59 - error TS2339: Property 'recommendations' does not exist on type 'Response'.

197                 disabled={currentIndex >= recommendations.recommendations.length - maxVisible}
                                                              ~~~~~~~~~~~~~~~

client/src/components/tag-recommendation-carousel.tsx:274:26 - error TS2339: Property 'recommendations' does not exist on type 'Response'.

274         {recommendations.recommendations.length > maxVisible && (
                             ~~~~~~~~~~~~~~~

client/src/components/tag-recommendation-carousel.tsx:278:51 - error TS2339: Property 'recommendations' does not exist on type 'Response'.

278                 length: Math.ceil(recommendations.recommendations.length / maxVisible)
                                                      ~~~~~~~~~~~~~~~

client/src/components/theme-status-indicator.tsx:25:78 - error TS2339: Property 'replace' does not exist on type 'string | ThemeOption'.
  Property 'replace' does not exist on type 'ThemeOption'.

25         Active Theme: <span className="font-medium capitalize">{currentTheme.replace('-', ' ')}</span>
                                                                                ~~~~~~~

client/src/components/theme-test-panel.tsx:201:70 - error TS2339: Property 'replace' does not exist on type 'string | ThemeOption'.
  Property 'replace' does not exist on type 'ThemeOption'.

201               <span className="font-medium capitalize">{currentTheme.replace('-', ' ')}</span>
                                                                         ~~~~~~~

client/src/components/tier-celebration.tsx:32:71 - error TS2345: Argument of type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }' is not assignable to parameter of type 'User'.
  Types of property 'email' are incompatible.
    Type 'string | null' is not assignable to type 'string'.
      Type 'null' is not assignable to type 'string'.

32     const celebrationKey = `tier-celebration-${user.id}-${getUserTier(user)}`;
                                                                         ~~~~

client/src/components/tier-celebration.tsx:37:66 - error TS2345: Argument of type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }' is not assignable to parameter of type 'User'.
  Types of property 'email' are incompatible.
    Type 'string | null' is not assignable to type 'string'.
      Type 'null' is not assignable to type 'string'.

37       console.log('🎉 Showing tier celebration for', getUserTier(user));
                                                                    ~~~~

client/src/components/tier-celebration.tsx:42:39 - error TS2345: Argument of type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }' is not assignable to parameter of type 'User'.
  Types of property 'email' are incompatible.
    Type 'string | null' is not assignable to type 'string'.
      Type 'null' is not assignable to type 'string'.

42       const currentTier = getUserTier(user);
                                         ~~~~

client/src/components/tier-celebration.tsx:118:35 - error TS2345: Argument of type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }' is not assignable to parameter of type 'User'.
  Types of property 'email' are incompatible.
    Type 'string | null' is not assignable to type 'string'.
      Type 'null' is not assignable to type 'string'.

118   const currentTier = getUserTier(user);
                                      ~~~~

client/src/components/upgrade-prompt.tsx:82:25 - error TS2339: Property 'description' does not exist on type '{ name: string; price: string; level: number; features: string[]; }'.

82               {tierInfo.description}
                           ~~~~~~~~~~~

client/src/hooks/useCollaborationRewards.ts:61:16 - error TS2339: Property 'newAchievements' does not exist on type 'Response'.

61       if (data.newAchievements && data.newAchievements.length > 0) {
                  ~~~~~~~~~~~~~~~

client/src/hooks/useCollaborationRewards.ts:61:40 - error TS2339: Property 'newAchievements' does not exist on type 'Response'.

61       if (data.newAchievements && data.newAchievements.length > 0) {
                                          ~~~~~~~~~~~~~~~

client/src/hooks/useCollaborationRewards.ts:62:14 - error TS2339: Property 'newAchievements' does not exist on type 'Response'.

62         data.newAchievements.forEach((achievement: Achievement) => {
                ~~~~~~~~~~~~~~~

client/src/hooks/useCollaborationRewards.ts:69:37 - error TS2339: Property 'newAchievements' does not exist on type 'Response'.

69         setPendingAchievements(data.newAchievements);
                                       ~~~~~~~~~~~~~~~

client/src/hooks/useCollaborationRewards.ts:73:16 - error TS2339: Property 'contribution' does not exist on type 'Response'.

73       if (data.contribution?.pointsEarned) {
                  ~~~~~~~~~~~~

client/src/hooks/useCollaborationRewards.ts:76:43 - error TS2339: Property 'contribution' does not exist on type 'Response'.

76           description: `You earned ${data.contribution.pointsEarned} collaboration points!`,
                                             ~~~~~~~~~~~~

client/src/pages/PlatformOwnerDashboard.tsx:108:20 - error TS2352: Conversion of type 'Promise<Response>' to type 'Promise<{ data: DashboardSummary; }>' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.
  Property 'data' is missing in type 'Response' but required in type '{ data: DashboardSummary; }'.

108     queryFn: () => apiRequest('GET', '/api/platform-admin/dashboard/summary') as Promise<{ data: DashboardSummary }>,
                       ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  client/src/pages/PlatformOwnerDashboard.tsx:108:92
    108     queryFn: () => apiRequest('GET', '/api/platform-admin/dashboard/summary') as Promise<{ data: DashboardSummary }>,
                                                                                                   ~~~~
    'data' is declared here.

client/src/pages/PlatformOwnerDashboard.tsx:116:20 - error TS2352: Conversion of type 'Promise<Response>' to type 'Promise<{ data: UserAnalytics; }>' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.
  Property 'data' is missing in type 'Response' but required in type '{ data: UserAnalytics; }'.

116     queryFn: () => apiRequest('GET', '/api/platform-admin/metrics/users/active') as Promise<{ data: UserAnalytics }>,
                       ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  client/src/pages/PlatformOwnerDashboard.tsx:116:95
    116     queryFn: () => apiRequest('GET', '/api/platform-admin/metrics/users/active') as Promise<{ data: UserAnalytics }>,
                                                                                                      ~~~~
    'data' is declared here.

client/src/pages/PlatformOwnerDashboard.tsx:123:20 - error TS2352: Conversion of type 'Promise<Response>' to type 'Promise<{ data: ContentAnalytics; }>' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.
  Property 'data' is missing in type 'Response' but required in type '{ data: ContentAnalytics; }'.

123     queryFn: () => apiRequest('GET', '/api/platform-admin/metrics/content/live') as Promise<{ data: ContentAnalytics }>,
                       ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  client/src/pages/PlatformOwnerDashboard.tsx:123:95
    123     queryFn: () => apiRequest('GET', '/api/platform-admin/metrics/content/live') as Promise<{ data: ContentAnalytics }>,
                                                                                                      ~~~~
    'data' is declared here.

client/src/pages/PlatformOwnerDashboard.tsx:130:20 - error TS2352: Conversion of type 'Promise<Response>' to type 'Promise<{ data: SystemHealth; }>' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.
  Property 'data' is missing in type 'Response' but required in type '{ data: SystemHealth; }'.

130     queryFn: () => apiRequest('GET', '/api/platform-admin/metrics/system/health') as Promise<{ data: SystemHealth }>,
                       ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  client/src/pages/PlatformOwnerDashboard.tsx:130:96
    130     queryFn: () => apiRequest('GET', '/api/platform-admin/metrics/system/health') as Promise<{ data: SystemHealth }>,
                                                                                                       ~~~~
    'data' is declared here.

client/src/pages/achievements-dashboard.tsx:111:22 - error TS2339: Property 'newAchievements' does not exist on type '{}'.

111     if (result.data?.newAchievements?.length > 0) {
                         ~~~~~~~~~~~~~~~

client/src/pages/achievements-dashboard.tsx:112:33 - error TS18046: 'result.data' is of type 'unknown'.

112       setCelebrationAchievement(result.data.newAchievements[0]);
                                    ~~~~~~~~~~~

client/src/pages/achievements-dashboard.tsx:116:32 - error TS18046: 'userAchievements' is of type 'unknown'.

116   const filteredAchievements = userAchievements.filter((ua: UserAchievement) =>
                                   ~~~~~~~~~~~~~~~~

client/src/pages/achievements-dashboard.tsx:210:93 - error TS2339: Property 'totalEarned' does not exist on type '{}'.

210             <div className="text-lg sm:text-2xl font-bold text-gray-900">{achievementStats?.totalEarned || 0}</div>
                                                                                                ~~~~~~~~~~~

client/src/pages/achievements-dashboard.tsx:217:93 - error TS2339: Property 'totalPoints' does not exist on type '{}'.

217             <div className="text-lg sm:text-2xl font-bold text-gray-900">{achievementStats?.totalPoints || 0}</div>
                                                                                                ~~~~~~~~~~~

client/src/pages/achievements-dashboard.tsx:224:93 - error TS2339: Property 'inProgress' does not exist on type '{}'.

224             <div className="text-lg sm:text-2xl font-bold text-gray-900">{achievementStats?.inProgress || 0}</div>
                                                                                                ~~~~~~~~~~

client/src/pages/achievements-dashboard.tsx:231:93 - error TS2339: Property 'thisWeek' does not exist on type '{}'.

231             <div className="text-lg sm:text-2xl font-bold text-gray-900">{achievementStats?.thisWeek || 0}</div>
                                                                                                ~~~~~~~~

client/src/pages/achievements-dashboard.tsx:274:45 - error TS7006: Parameter 'ua' implicitly has an 'any' type.

274                 {completedAchievements.map((ua) => (
                                                ~~

client/src/pages/achievements-dashboard.tsx:287:46 - error TS7006: Parameter 'ua' implicitly has an 'any' type.

287                 {inProgressAchievements.map((ua) => (
                                                 ~~

client/src/pages/achievements-dashboard.tsx:300:42 - error TS7006: Parameter 'ua' implicitly has an 'any' type.

300                 {lockedAchievements.map((ua) => (
                                             ~~

client/src/pages/achievements-dashboard.tsx:315:26 - error TS2339: Property 'recentAchievements' does not exist on type '{}'.

315       {achievementStats?.recentAchievements?.length > 0 && (
                             ~~~~~~~~~~~~~~~~~~

client/src/pages/achievements-dashboard.tsx:325:16 - error TS18046: 'achievementStats' is of type 'unknown'.

325               {achievementStats.recentAchievements.map((recent, index) => (
                   ~~~~~~~~~~~~~~~~

client/src/pages/achievements-dashboard.tsx:325:57 - error TS7006: Parameter 'recent' implicitly has an 'any' type.

325               {achievementStats.recentAchievements.map((recent, index) => (
                                                            ~~~~~~

client/src/pages/achievements-dashboard.tsx:325:65 - error TS7006: Parameter 'index' implicitly has an 'any' type.

325               {achievementStats.recentAchievements.map((recent, index) => (
                                                                    ~~~~~

client/src/pages/achievements-dashboard.tsx:336:62 - error TS7053: Element implicitly has an 'any' type because expression of type 'any' can't be used to index type '{ bronze: string; silver: string; gold: string; platinum: string; diamond: string; }'.

336                   <Badge className={`text-xs flex-shrink-0 ${tierColors[recent.achievement.tier]}`}>
                                                                 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/ai-personalities.tsx:216:25 - error TS2345: Argument of type 'Response' is not assignable to parameter of type 'SetStateAction<CollaborationProject[]>'.

216       setCollaborations(response);
                            ~~~~~~~~

client/src/pages/ai-testing-zone.tsx:51:24 - error TS18046: 'error' is of type 'unknown'.

51         throw { error: error.message, processingTime: Date.now() - startTime };
                          ~~~~~

client/src/pages/ai-testing-zone.tsx:97:24 - error TS18046: 'error' is of type 'unknown'.

97         throw { error: error.message, processingTime: Date.now() - startTime };
                          ~~~~~

client/src/pages/ai-testing-zone.tsx:143:24 - error TS18046: 'error' is of type 'unknown'.

143         throw { error: error.message, processingTime: Date.now() - startTime };
                           ~~~~~

client/src/pages/author-management.tsx:206:36 - error TS2339: Property 'filter' does not exist on type '{}'.

206   const filteredAuthors = authors?.filter((author: Author) => {
                                       ~~~~~~

client/src/pages/author-management.tsx:255:9 - error TS2322: Type 'unknown' is not assignable to type 'ReactNode'.

255         <div className="mb-6 md:mb-8">
            ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
256           <div className="flex items-center justify-between">
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
... 
421           </div>
    ~~~~~~~~~~~~~~~~
422         </div>
    ~~~~~~~~~~~~~~

client/src/pages/author-management.tsx:435:66 - error TS2339: Property 'totalAuthors' does not exist on type '{}'.

435                     <p className="text-2xl font-bold">{analytics.totalAuthors || 0}</p>
                                                                     ~~~~~~~~~~~~

client/src/pages/author-management.tsx:449:66 - error TS2339: Property 'activeProjects' does not exist on type '{}'.

449                     <p className="text-2xl font-bold">{analytics.activeProjects || 0}</p>
                                                                     ~~~~~~~~~~~~~~

client/src/pages/author-management.tsx:463:66 - error TS2339: Property 'averagePerformance' does not exist on type '{}'.

463                     <p className="text-2xl font-bold">{analytics.averagePerformance || 0}%</p>
                                                                     ~~~~~~~~~~~~~~~~~~

client/src/pages/author-management.tsx:477:66 - error TS2339: Property 'totalCollaborations' does not exist on type '{}'.

477                     <p className="text-2xl font-bold">{analytics.totalCollaborations || 0}</p>
                                                                     ~~~~~~~~~~~~~~~~~~~

client/src/pages/book-collaboration.tsx:109:54 - error TS2339: Property 'isCollaborationEnabled' does not exist on type '{}'.

109       isCollaborationEnabled: collaborationSettings?.isCollaborationEnabled ?? false,
                                                         ~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/book-collaboration.tsx:110:55 - error TS2339: Property 'allowChapterInvitations' does not exist on type '{}'.

110       allowChapterInvitations: collaborationSettings?.allowChapterInvitations ?? true,
                                                          ~~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/book-collaboration.tsx:111:55 - error TS2339: Property 'requireApprovalForEdits' does not exist on type '{}'.

111       requireApprovalForEdits: collaborationSettings?.requireApprovalForEdits ?? false,
                                                          ~~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/book-collaboration.tsx:112:48 - error TS2339: Property 'maxCollaborators' does not exist on type '{}'.

112       maxCollaborators: collaborationSettings?.maxCollaborators ?? 10,
                                                   ~~~~~~~~~~~~~~~~

client/src/pages/book-collaboration.tsx:113:46 - error TS2339: Property 'deadlinePolicy' does not exist on type '{}'.

113       deadlinePolicy: collaborationSettings?.deadlinePolicy ?? "flexible",
                                                 ~~~~~~~~~~~~~~

client/src/pages/book-collaboration.tsx:114:49 - error TS2339: Property 'revenueShareModel' does not exist on type '{}'.

114       revenueShareModel: collaborationSettings?.revenueShareModel ?? "equal",
                                                    ~~~~~~~~~~~~~~~~~

client/src/pages/book-collaboration.tsx:115:47 - error TS2339: Property 'authorCrediting' does not exist on type '{}'.

115       authorCrediting: collaborationSettings?.authorCrediting ?? "chapter_based",
                                                  ~~~~~~~~~~~~~~~

client/src/pages/book-collaboration.tsx:116:45 - error TS2339: Property 'editingRights' does not exist on type '{}'.

116       editingRights: collaborationSettings?.editingRights ?? "own_chapter_only",
                                                ~~~~~~~~~~~~~

client/src/pages/book-collaboration.tsx:485:57 - error TS2339: Property 'isCollaborationEnabled' does not exist on type '{}'.

485               <Button disabled={!collaborationSettings?.isCollaborationEnabled}>
                                                            ~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/book-collaboration.tsx:740:41 - error TS2339: Property 'isCollaborationEnabled' does not exist on type '{}'.

740                 {collaborationSettings?.isCollaborationEnabled ? 'Enabled' : 'Disabled'}
                                            ~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/book-collaboration.tsx:745:65 - error TS2339: Property 'length' does not exist on type '{}'.

745               <div className="text-2xl font-bold">{invitations?.length || 0}</div>
                                                                    ~~~~~~

client/src/pages/book-collaboration.tsx:750:31 - error TS2339: Property 'filter' does not exist on type '{}'.

750                 {invitations?.filter((inv: any) => inv.status === 'accepted').length || 0}
                                  ~~~~~~

client/src/pages/book-collaboration.tsx:755:62 - error TS2339: Property 'length' does not exist on type '{}'.

755               <div className="text-2xl font-bold">{chapters?.length || 0}</div>
                                                                 ~~~~~~

client/src/pages/book-collaboration.tsx:771:39 - error TS2339: Property 'length' does not exist on type '{}'.

771           {invitations && invitations.length > 0 ? (
                                          ~~~~~~

client/src/pages/book-collaboration.tsx:773:28 - error TS2339: Property 'map' does not exist on type '{}'.

773               {invitations.map((invitation: any) => (
                               ~~~

client/src/pages/book-collaboration.tsx:820:39 - error TS2339: Property 'isCollaborationEnabled' does not exist on type '{}'.

820               {collaborationSettings?.isCollaborationEnabled ? (
                                          ~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/book-reader.tsx:488:39 - error TS7006: Parameter 'chapter' implicitly has an 'any' type.

488                   {book.chapters.map((chapter, index) => (
                                          ~~~~~~~

client/src/pages/book-reader.tsx:488:48 - error TS7006: Parameter 'index' implicitly has an 'any' type.

488                   {book.chapters.map((chapter, index) => (
                                                   ~~~~~

client/src/pages/book-verification.tsx:308:97 - error TS2339: Property 'title' does not exist on type 'Response'.

308                         <h4 className="font-semibold text-neutral-900">{isbnLookupMutation.data.title}</h4>
                                                                                                    ~~~~~

client/src/pages/book-verification.tsx:309:90 - error TS2339: Property 'author' does not exist on type 'Response'.

309                         <p className="text-sm text-gray-600">by {isbnLookupMutation.data.author}</p>
                                                                                             ~~~~~~

client/src/pages/book-verification.tsx:310:98 - error TS2339: Property 'isbn' does not exist on type 'Response'.

310                         <p className="text-xs text-gray-500 mt-1">ISBN: {isbnLookupMutation.data.isbn}</p>
                                                                                                     ~~~~

client/src/pages/book-viewer.tsx:44:32 - error TS2339: Property 'title' does not exist on type '{}'.

44           a.download = `${book.title || 'book'}.html`;
                                  ~~~~~

client/src/pages/book-viewer.tsx:67:30 - error TS2339: Property 'title' does not exist on type '{}'.

67         a.download = `${book.title || 'book'}${downloadFormat === 'astro-pdf' ? '-astro' : ''}.pdf`;
                                ~~~~~

client/src/pages/book-viewer.tsx:77:30 - error TS2339: Property 'title' does not exist on type '{}'.

77         description: `${book.title || 'Book'} downloaded as ${downloadFormat.toUpperCase()}`,
                                ~~~~~

client/src/pages/book-viewer.tsx:170:26 - error TS2339: Property 'title' does not exist on type '{}'.

170                   {book?.title || "Book Preview"}
                             ~~~~~

client/src/pages/books.tsx:76:24 - error TS2488: Type 'unknown' must have a '[Symbol.iterator]()' method that returns an iterator.

76   const allBooks = [...books, ...userOwnedBooks];
                          ~~~~~

client/src/pages/books.tsx:76:34 - error TS2488: Type 'unknown' must have a '[Symbol.iterator]()' method that returns an iterator.

76   const allBooks = [...books, ...userOwnedBooks];
                                    ~~~~~~~~~~~~~~

client/src/pages/books.tsx:88:22 - error TS18046: 'userBooks' is of type 'unknown'.

88     const progress = userBooks.find((ub: any) => ub.bookId === book.id);
                        ~~~~~~~~~

client/src/pages/books.tsx:99:53 - error TS2769: No overload matches this call.
  Overload 1 of 2, '(predicate: (value: { readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string | undefined; collaborators?: number | undefined; totalChapters?: number | undefined; }, index: number, array: { ...; }[]) => value is { ...; }, thisArg?: any): { ...; }[]', gave the following error.
    Argument of type '(book: Book) => boolean | undefined' is not assignable to parameter of type '(value: { readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string | undefined; collaborators?: number | undefined; totalChapters?: number | undefined; }, inde...'.
      Types of parameters 'book' and 'value' are incompatible.
        Type '{ readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string; collaborators?: number; totalChapters?: number; }' is not assignable to type 'Book'.
          Types of property 'readingProgress' are incompatible.
            Type '{ progressPercentage: any; lastReadAt: any; } | null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.
              Type 'null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.
  Overload 2 of 2, '(predicate: (value: { readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string | undefined; collaborators?: number | undefined; totalChapters?: number | undefined; }, index: number, array: { ...; }[]) => unknown, thisArg?: any): { ...; }[]', gave the following error.
    Argument of type '(book: Book) => boolean | undefined' is not assignable to parameter of type '(value: { readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string | undefined; collaborators?: number | undefined; totalChapters?: number | undefined; }, inde...'.
      Types of parameters 'book' and 'value' are incompatible.
        Type '{ readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string; collaborators?: number; totalChapters?: number; }' is not assignable to type 'Book'.
          Types of property 'readingProgress' are incompatible.
            Type '{ progressPercentage: any; lastReadAt: any; } | null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.
              Type 'null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.

 99   const currentlyReading = booksWithProgress.filter((book: Book) =>
                                                        ~~~~~~~~~~~~~~~
100     book.readingProgress && book.readingProgress.progressPercentage > 0 && book.readingProgress.progressPercentage < 100
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~


client/src/pages/books.tsx:102:51 - error TS2769: No overload matches this call.
  Overload 1 of 2, '(predicate: (value: { readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string | undefined; collaborators?: number | undefined; totalChapters?: number | undefined; }, index: number, array: { ...; }[]) => value is { ...; }, thisArg?: any): { ...; }[]', gave the following error.
    Argument of type '(book: Book) => boolean' is not assignable to parameter of type '(value: { readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string | undefined; collaborators?: number | undefined; totalChapters?: number | undefined; }, inde...'.
      Types of parameters 'book' and 'value' are incompatible.
        Type '{ readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string; collaborators?: number; totalChapters?: number; }' is not assignable to type 'Book'.
          Types of property 'readingProgress' are incompatible.
            Type '{ progressPercentage: any; lastReadAt: any; } | null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.
              Type 'null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.
  Overload 2 of 2, '(predicate: (value: { readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string | undefined; collaborators?: number | undefined; totalChapters?: number | undefined; }, index: number, array: { ...; }[]) => unknown, thisArg?: any): { ...; }[]', gave the following error.
    Argument of type '(book: Book) => boolean' is not assignable to parameter of type '(value: { readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string | undefined; collaborators?: number | undefined; totalChapters?: number | undefined; }, inde...'.
      Types of parameters 'book' and 'value' are incompatible.
        Type '{ readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string; collaborators?: number; totalChapters?: number; }' is not assignable to type 'Book'.
          Types of property 'readingProgress' are incompatible.
            Type '{ progressPercentage: any; lastReadAt: any; } | null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.
              Type 'null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.

102   const availableBooks = booksWithProgress.filter((book: Book) =>
                                                      ~~~~~~~~~~~~~~~
103     !book.readingProgress || book.readingProgress.progressPercentage === 0
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~


client/src/pages/books.tsx:105:51 - error TS2769: No overload matches this call.
  Overload 1 of 2, '(predicate: (value: { readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string | undefined; collaborators?: number | undefined; totalChapters?: number | undefined; }, index: number, array: { ...; }[]) => value is { ...; }, thisArg?: any): { ...; }[]', gave the following error.
    Argument of type '(book: Book) => boolean | undefined' is not assignable to parameter of type '(value: { readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string | undefined; collaborators?: number | undefined; totalChapters?: number | undefined; }, inde...'.
      Types of parameters 'book' and 'value' are incompatible.
        Type '{ readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string; collaborators?: number; totalChapters?: number; }' is not assignable to type 'Book'.
          Types of property 'readingProgress' are incompatible.
            Type '{ progressPercentage: any; lastReadAt: any; } | null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.
              Type 'null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.
  Overload 2 of 2, '(predicate: (value: { readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string | undefined; collaborators?: number | undefined; totalChapters?: number | undefined; }, index: number, array: { ...; }[]) => unknown, thisArg?: any): { ...; }[]', gave the following error.
    Argument of type '(book: Book) => boolean | undefined' is not assignable to parameter of type '(value: { readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string | undefined; collaborators?: number | undefined; totalChapters?: number | undefined; }, inde...'.
      Types of parameters 'book' and 'value' are incompatible.
        Type '{ readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string; collaborators?: number; totalChapters?: number; }' is not assignable to type 'Book'.
          Types of property 'readingProgress' are incompatible.
            Type '{ progressPercentage: any; lastReadAt: any; } | null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.
              Type 'null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.

105   const completedBooks = booksWithProgress.filter((book: Book) =>
                                                      ~~~~~~~~~~~~~~~
106     book.readingProgress && book.readingProgress.progressPercentage === 100
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~


client/src/pages/books.tsx:140:39 - error TS2339: Property 'authorName' does not exist on type 'Book'.

140               by {book.author || book.authorName || 'Unknown Author'}
                                          ~~~~~~~~~~

client/src/pages/books.tsx:255:54 - error TS18046: 'books' is of type 'unknown'.

255                   <p className="text-2xl font-bold">{books.length}</p>
                                                         ~~~~~

client/src/pages/books.tsx:328:35 - error TS2345: Argument of type '(book: Book) => React.JSX.Element' is not assignable to parameter of type '(value: { readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string | undefined; collaborators?: number | undefined; totalChapters?: number | undefined; }, inde...'.
  Types of parameters 'book' and 'value' are incompatible.
    Type '{ readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string; collaborators?: number; totalChapters?: number; }' is not assignable to type 'Book'.
      Types of property 'readingProgress' are incompatible.
        Type '{ progressPercentage: any; lastReadAt: any; } | null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.
          Type 'null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.

328             {currentlyReading.map((book: Book) => (
                                      ~~~~~~~~~~~~~~~~~
329               <BookCard key={book.id} book={book} />
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
330             ))}
    ~~~~~~~~~~~~~

client/src/pages/books.tsx:343:33 - error TS2345: Argument of type '(book: Book) => React.JSX.Element' is not assignable to parameter of type '(value: { readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string | undefined; collaborators?: number | undefined; totalChapters?: number | undefined; }, inde...'.
  Types of parameters 'book' and 'value' are incompatible.
    Type '{ readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string; collaborators?: number; totalChapters?: number; }' is not assignable to type 'Book'.
      Types of property 'readingProgress' are incompatible.
        Type '{ progressPercentage: any; lastReadAt: any; } | null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.
          Type 'null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.

343             {availableBooks.map((book: Book) => (
                                    ~~~~~~~~~~~~~~~~~
344               <BookCard key={book.id} book={book} />
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
345             ))}
    ~~~~~~~~~~~~~

client/src/pages/books.tsx:351:33 - error TS2345: Argument of type '(book: Book) => React.JSX.Element' is not assignable to parameter of type '(value: { readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string | undefined; collaborators?: number | undefined; totalChapters?: number | undefined; }, inde...'.
  Types of parameters 'book' and 'value' are incompatible.
    Type '{ readingProgress: { progressPercentage: any; lastReadAt: any; } | null; id: number; title: string; author: string; description: string; category: string; publishedYear: number; status: string; coverImageUrl?: string; collaborators?: number; totalChapters?: number; }' is not assignable to type 'Book'.
      Types of property 'readingProgress' are incompatible.
        Type '{ progressPercentage: any; lastReadAt: any; } | null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.
          Type 'null' is not assignable to type '{ progressPercentage: number; lastReadAt: string; } | undefined'.

351             {completedBooks.map((book: Book) => (
                                    ~~~~~~~~~~~~~~~~~
352               <BookCard key={book.id} book={book} />
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
353             ))}
    ~~~~~~~~~~~~~

client/src/pages/bullet-journal.tsx:71:39 - error TS2345: Argument of type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }' is not assignable to parameter of type 'User'.
  Types of property 'email' are incompatible.
    Type 'string | null' is not assignable to type 'string'.
      Type 'null' is not assignable to type 'string'.

71   const userTier = user ? getUserTier(user) : 'free';
                                         ~~~~

client/src/pages/bullet-journal.tsx:143:16 - error TS2339: Property 'aiReflection' does not exist on type 'Response'.

143       if (data.aiReflection) {
                   ~~~~~~~~~~~~

client/src/pages/bullet-journal.tsx:144:9 - error TS2304: Cannot find name 'toast'.

144         toast({
            ~~~~~

client/src/pages/bullet-journal.tsx:146:29 - error TS2339: Property 'aiReflection' does not exist on type 'Response'.

146           description: data.aiReflection,
                                ~~~~~~~~~~~~

client/src/pages/chapter-collaboration.tsx:275:20 - error TS2339: Property 'map' does not exist on type '{}'.

275         {chapters?.map((chapter: ChapterWithColors) => (
                       ~~~

client/src/pages/chapter-collaboration.tsx:396:11 - error TS2322: Type 'unknown' is not assignable to type 'ReactNode'.

396           {/* Chapter Controls */}
              ~~~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/chapter-collaboration.tsx:502:28 - error TS2339: Property 'map' does not exist on type '{}'.

502                   {history.map((entry: CollaborationHistory) => (
                               ~~~

client/src/pages/collaboration-rewards.tsx:109:34 - error TS2322: Type 'string | null | undefined' is not assignable to type 'string | undefined'.
  Type 'null' is not assignable to type 'string | undefined'.

109                     <AvatarImage src={user?.profileImageUrl} />
                                     ~~~

  node_modules/@types/react/index.d.ts:3259:9
    3259         src?: string | undefined;
                 ~~~
    The expected type comes from property 'src' which is declared here on type 'IntrinsicAttributes & Omit<AvatarImageProps & RefAttributes<HTMLImageElement>, "ref"> & RefAttributes<...>'

client/src/pages/community.tsx:191:25 - error TS2339: Property 'title' does not exist on type '{}'.

191                   {book.title}
                            ~~~~~

client/src/pages/community.tsx:193:60 - error TS2339: Property 'author' does not exist on type '{}'.

193                 <p className="text-gray-600 mb-2">by {book.author}</p>
                                                               ~~~~~~

client/src/pages/community.tsx:197:28 - error TS18046: 'posts' is of type 'unknown'.

197                     <span>{posts.length} discussions</span>
                               ~~~~~

client/src/pages/community.tsx:202:24 - error TS18046: 'posts' is of type 'unknown'.

202                       {posts.reduce((sum: number, post: any) => sum + (post.replyCount || 0), 0)} replies
                           ~~~~~

client/src/pages/community.tsx:220:78 - error TS2339: Property 'title' does not exist on type '{}'.

220                     Share your thoughts, questions, or insights about "{book.title}"
                                                                                 ~~~~~

client/src/pages/community.tsx:286:21 - error TS18046: 'posts' is of type 'unknown'.

286                 ) : posts.length === 0 ? (
                        ~~~~~

client/src/pages/community.tsx:301:22 - error TS18046: 'posts' is of type 'unknown'.

301                     {posts.map((post: any) => (
                         ~~~~~

client/src/pages/community.tsx:364:23 - error TS2339: Property 'description' does not exist on type '{}'.

364                 {book.description && (
                          ~~~~~~~~~~~

client/src/pages/community.tsx:365:67 - error TS2339: Property 'description' does not exist on type '{}'.

365                   <p className="text-sm text-gray-600 mb-4">{book.description}</p>
                                                                      ~~~~~~~~~~~

client/src/pages/community.tsx:368:25 - error TS2339: Property 'publishedYear' does not exist on type '{}'.

368                   {book.publishedYear && (
                            ~~~~~~~~~~~~~

client/src/pages/community.tsx:371:59 - error TS2339: Property 'publishedYear' does not exist on type '{}'.

371                       <span className="font-medium">{book.publishedYear}</span>
                                                              ~~~~~~~~~~~~~

client/src/pages/community.tsx:374:25 - error TS2339: Property 'category' does not exist on type '{}'.

374                   {book.category && (
                            ~~~~~~~~

client/src/pages/community.tsx:377:54 - error TS2339: Property 'category' does not exist on type '{}'.

377                       <Badge variant="outline">{book.category}</Badge>
                                                         ~~~~~~~~

client/src/pages/community.tsx:382:52 - error TS18046: 'posts' is of type 'unknown'.

382                     <span className="font-medium">{posts.length}</span>
                                                       ~~~~~

client/src/pages/community.tsx:416:23 - error TS2339: Property 'authorUserId' does not exist on type '{}'.

416                 {book.authorUserId && (
                          ~~~~~~~~~~~~

client/src/pages/community.tsx:420:73 - error TS2339: Property 'authorUserId' does not exist on type '{}'.

420                     onClick={() => window.location.href = `/chat/${book.authorUserId}/${book.id}`}
                                                                            ~~~~~~~~~~~~

client/src/pages/community.tsx:420:94 - error TS2339: Property 'id' does not exist on type '{}'.

420                     onClick={() => window.location.href = `/chat/${book.authorUserId}/${book.id}`}
                                                                                                 ~~

client/src/pages/community.tsx:454:31 - error TS18046: 'selectedPostReplies' is of type 'unknown'.

454                     Replies ({selectedPostReplies.length})
                                  ~~~~~~~~~~~~~~~~~~~

client/src/pages/community.tsx:458:22 - error TS18046: 'selectedPostReplies' is of type 'unknown'.

458                     {selectedPostReplies.map((reply: any) => (
                         ~~~~~~~~~~~~~~~~~~~

client/src/pages/custom-reporting-dashboard.tsx:160:55 - error TS2345: Argument of type '{ method: string; body: { dataSource: string; timeRange: string; filters?: any; }; }' is not assignable to parameter of type 'string'.

160       return apiRequest('/api/dashboard/widget-data', {
                                                          ~
161         method: 'POST',
    ~~~~~~~~~~~~~~~~~~~~~~~
162         body: params
    ~~~~~~~~~~~~~~~~~~~~
163       });
    ~~~~~~~

client/src/pages/custom-reporting-dashboard.tsx:205:45 - error TS2339: Property 'dataSource' does not exist on type '{ xAxis?: string | undefined; yAxis?: string | undefined; groupBy?: string | undefined; aggregation?: "max" | "min" | "count" | "sum" | "avg" | undefined; timeRange?: string | undefined; filters?: Record<...> | undefined; colors?: string[] | undefined; size?: "small" | ... 2 more ... | undefined; }'.

205           dataSource: widget.configuration?.dataSource || widget.dataSource || 'platform_analytics',
                                                ~~~~~~~~~~

client/src/pages/custom-reporting-dashboard.tsx:210:45 - error TS2339: Property 'data' does not exist on type 'Response'.

210         newWidgetData[widget.id] = response.data;
                                                ~~~~

client/src/pages/custom-reporting-dashboard.tsx:231:43 - error TS2339: Property 'dataSource' does not exist on type '{ xAxis?: string | undefined; yAxis?: string | undefined; groupBy?: string | undefined; aggregation?: "max" | "min" | "count" | "sum" | "avg" | undefined; timeRange?: string | undefined; filters?: Record<...> | undefined; colors?: string[] | undefined; size?: "small" | ... 2 more ... | undefined; }'.

231         dataSource: widget.configuration?.dataSource || widget.dataSource || 'platform_analytics',
                                              ~~~~~~~~~~

client/src/pages/custom-reporting-dashboard.tsx:238:31 - error TS2339: Property 'data' does not exist on type 'Response'.

238         [widget.id]: response.data
                                  ~~~~

client/src/pages/custom-reporting-dashboard.tsx:374:17 - error TS2304: Cannot find name 'CHART_COLORS'.

374         colors: CHART_COLORS,
                    ~~~~~~~~~~~~

client/src/pages/custom-reporting-dashboard.tsx:409:18 - error TS18046: 'dashboardData' is of type 'unknown'.

409     const data = dashboardData[widget.id] || [];
                     ~~~~~~~~~~~~~

client/src/pages/custom-reporting-dashboard.tsx:410:51 - error TS2304: Cannot find name 'CHART_COLORS'.

410     const colors = widget.configuration.colors || CHART_COLORS;
                                                      ~~~~~~~~~~~~

client/src/pages/custom-reporting-dashboard.tsx:534:18 - error TS2304: Cannot find name 'RefreshCw'.

534                 <RefreshCw className={`w-4 h-4 mr-2 ${fetchWidgetDataMutation.isPending ? 'animate-spin' : ''}`} />
                     ~~~~~~~~~

client/src/pages/custom-reporting-dashboard.tsx:653:16 - error TS18046: 'dashboards' is of type 'unknown'.

653               {dashboards.map((dashboard: CustomDashboard) => (
                   ~~~~~~~~~~

client/src/pages/custom-reporting-dashboard.tsx:712:14 - error TS18046: 'sharedDashboards' is of type 'unknown'.

712             {sharedDashboards.map((dashboard: CustomDashboard) => (
                 ~~~~~~~~~~~~~~~~

client/src/pages/data-export-center.tsx:541:39 - error TS2339: Property 'map' does not exist on type '{}'.

541                   {(exportJobs || []).map((job: ExportJob) => (
                                          ~~~

client/src/pages/data-export-center.tsx:586:39 - error TS2339: Property 'length' does not exist on type '{}'.

586                   {(exportJobs || []).length === 0 && (
                                          ~~~~~~

client/src/pages/data-export-center.tsx:658:49 - error TS2339: Property 'map' does not exist on type '{}'.

658                       {(scheduledReports || []).map((report: ScheduledReport) => (
                                                    ~~~

client/src/pages/data-export-center.tsx:682:49 - error TS2339: Property 'length' does not exist on type '{}'.

682                       {(scheduledReports || []).length === 0 && (
                                                    ~~~~~~

client/src/pages/effects-showcase.tsx:35:5 - error TS2349: This expression is not callable.
  Type '{ isConfettiActive: boolean; triggerConfetti: () => void; }' has no call signatures.

35     triggerConfetti();
       ~~~~~~~~~~~~~~~

client/src/pages/effects-showcase.tsx:43:5 - error TS2349: This expression is not callable.
  Type '{ isConfettiActive: boolean; triggerConfetti: () => void; }' has no call signatures.

43     triggerConfetti();
       ~~~~~~~~~~~~~~~

client/src/pages/enhanced-predictive-analytics-test.tsx:19:53 - error TS2345: Argument of type '{ method: string; }' is not assignable to parameter of type 'string'.

19       return apiRequest('/api/seed-analytics-data', {
                                                       ~
20         method: 'POST'
   ~~~~~~~~~~~~~~~~~~~~~~
21       });
   ~~~~~~~

client/src/pages/enhanced-predictive-analytics-test.tsx:38:63 - error TS2345: Argument of type '{ method: string; body: { type: string; timeframe: string; }; }' is not assignable to parameter of type 'string'.

38       return apiRequest('/api/predictive-analytics/enhanced', {
                                                                 ~
39         method: 'POST',
   ~~~~~~~~~~~~~~~~~~~~~~~
40         body: { type: 'revenue', timeframe: '6months' }
   ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
41       });
   ~~~~~~~

client/src/pages/enhanced-predictive-analytics-test.tsx:48:22 - error TS7006: Parameter 'prev' implicitly has an 'any' type.

48       setTestResults(prev => ({ ...prev, prediction: data }));
                        ~~~~

client/src/pages/enhanced-predictive-analytics.tsx:546:39 - error TS2339: Property 'predictions' does not exist on type '{}'.

546                       ${analyticsData.predictions?.revenue?.toLocaleString() || '0'}
                                          ~~~~~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:551:41 - error TS2339: Property 'growth' does not exist on type '{}'.

551                         +{analyticsData.growth?.revenue || 0}% projected growth
                                            ~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:554:52 - error TS2339: Property 'confidence' does not exist on type '{}'.

554                     <Progress value={analyticsData.confidence?.revenue || 0} className="w-full" />
                                                       ~~~~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:556:38 - error TS2339: Property 'confidence' does not exist on type '{}'.

556                       {analyticsData.confidence?.revenue || 0}% confidence
                                         ~~~~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:734:64 - error TS2339: Property 'updated' does not exist on type '{}'.

734                       <Badge variant="outline">{validationData.updated}</Badge>
                                                                   ~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:739:52 - error TS2339: Property 'accuracy' does not exist on type '{}'.

739                         {Math.round(validationData.accuracy * 100)}%
                                                       ~~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:742:53 - error TS2339: Property 'accuracy' does not exist on type '{}'.

742                     <Progress value={validationData.accuracy * 100} className="w-full" />
                                                        ~~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:771:31 - error TS2339: Property 'activeCount' does not exist on type '{}'.

771               ) : modelsData?.activeCount > 0 ? (
                                  ~~~~~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:775:24 - error TS18046: 'modelsData' is of type 'unknown'.

775                       {modelsData.activeCount} AI model{modelsData.activeCount > 1 ? 's' : ''} configured
                           ~~~~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:775:57 - error TS18046: 'modelsData' is of type 'unknown'.

775                       {modelsData.activeCount} AI model{modelsData.activeCount > 1 ? 's' : ''} configured
                                                            ~~~~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:777:22 - error TS18046: 'modelsData' is of type 'unknown'.

777                     {modelsData.ensembleEnabled && (
                         ~~~~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:784:20 - error TS18046: 'modelsData' is of type 'unknown'.

784                   {modelsData.models.map((model: any) => (
                       ~~~~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:833:53 - error TS2339: Property 'activeCount' does not exist on type '{}'.

833                     Debug: activeCount={modelsData?.activeCount}, models={modelsData?.models?.length}
                                                        ~~~~~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:833:87 - error TS2339: Property 'models' does not exist on type '{}'.

833                     Debug: activeCount={modelsData?.activeCount}, models={modelsData?.models?.length}
                                                                                          ~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:840:24 - error TS2339: Property 'activeCount' does not exist on type '{}'.

840           {modelsData?.activeCount > 0 && (
                           ~~~~~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:852:24 - error TS18046: 'modelsData' is of type 'unknown'.

852                       {modelsData.activeCount}
                           ~~~~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:858:35 - error TS18046: 'modelsData' is of type 'unknown'.

858                       {Math.round(modelsData.models.filter((m: any) => m.isActive).reduce((acc: number, m: any) => acc + m.accuracy, 0) / modelsData.activeCount * 100)}%
                                      ~~~~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:858:139 - error TS18046: 'modelsData' is of type 'unknown'.

858                       {Math.round(modelsData.models.filter((m: any) => m.isActive).reduce((acc: number, m: any) => acc + m.accuracy, 0) / modelsData.activeCount * 100)}%
                                                                                                                                              ~~~~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:864:26 - error TS18046: 'modelsData' is of type 'unknown'.

864                       ${(modelsData.models.filter((m: any) => m.isActive).reduce((acc: number, m: any) => acc + m.cost, 0) / modelsData.activeCount).toFixed(3)}
                             ~~~~~~~~~~

client/src/pages/enhanced-predictive-analytics.tsx:864:126 - error TS18046: 'modelsData' is of type 'unknown'.

864                       ${(modelsData.models.filter((m: any) => m.isActive).reduce((acc: number, m: any) => acc + m.cost, 0) / modelsData.activeCount).toFixed(3)}
                                                                                                                                 ~~~~~~~~~~

client/src/pages/founding-members.tsx:205:30 - error TS2339: Property 'authorsCount' does not exist on type '{}'.

205             ) : eligibility?.authorsCount >= 100 ? (
                                 ~~~~~~~~~~~~

client/src/pages/founding-members.tsx:233:37 - error TS2339: Property 'readersCount' does not exist on type '{}'.

233                 <span>{eligibility?.readersCount || 0}/100</span>
                                        ~~~~~~~~~~~~

client/src/pages/founding-members.tsx:236:39 - error TS2339: Property 'readersCount' does not exist on type '{}'.

236                 value={((eligibility?.readersCount || 0) / 100) * 100}
                                          ~~~~~~~~~~~~

client/src/pages/founding-members.tsx:240:31 - error TS2339: Property 'readersRemaining' does not exist on type '{}'.

240                 {eligibility?.readersRemaining || 0} spots remaining
                                  ~~~~~~~~~~~~~~~~

client/src/pages/founding-members.tsx:262:30 - error TS2339: Property 'readersCount' does not exist on type '{}'.

262             ) : eligibility?.readersCount >= 100 ? (
                                 ~~~~~~~~~~~~

client/src/pages/founding-members.tsx:330:44 - error TS2339: Property 'authors' does not exist on type '{}'.

330       {foundingMembers && (foundingMembers.authors?.length > 0 || foundingMembers.readers?.length > 0) && (
                                               ~~~~~~~

client/src/pages/founding-members.tsx:330:83 - error TS2339: Property 'readers' does not exist on type '{}'.

330       {foundingMembers && (foundingMembers.authors?.length > 0 || foundingMembers.readers?.length > 0) && (
                                                                                      ~~~~~~~

client/src/pages/founding-members.tsx:344:32 - error TS2339: Property 'authors' does not exist on type '{}'.

344               {foundingMembers.authors?.length > 0 && (
                                   ~~~~~~~

client/src/pages/founding-members.tsx:348:62 - error TS2339: Property 'authors' does not exist on type '{}'.

348                     <span>Founding Authors ({foundingMembers.authors.length})</span>
                                                                 ~~~~~~~

client/src/pages/founding-members.tsx:351:38 - error TS2339: Property 'authors' does not exist on type '{}'.

351                     {foundingMembers.authors.map((author) => (
                                         ~~~~~~~

client/src/pages/founding-members.tsx:351:51 - error TS7006: Parameter 'author' implicitly has an 'any' type.

351                     {foundingMembers.authors.map((author) => (
                                                      ~~~~~~

client/src/pages/founding-members.tsx:369:32 - error TS2339: Property 'readers' does not exist on type '{}'.

369               {foundingMembers.readers?.length > 0 && (
                                   ~~~~~~~

client/src/pages/founding-members.tsx:373:62 - error TS2339: Property 'readers' does not exist on type '{}'.

373                     <span>Founding Readers ({foundingMembers.readers.length})</span>
                                                                 ~~~~~~~

client/src/pages/founding-members.tsx:376:38 - error TS2339: Property 'readers' does not exist on type '{}'.

376                     {foundingMembers.readers.map((reader) => (
                                         ~~~~~~~

client/src/pages/founding-members.tsx:376:51 - error TS7006: Parameter 'reader' implicitly has an 'any' type.

376                     {foundingMembers.readers.map((reader) => (
                                                      ~~~~~~

client/src/pages/learning-center.tsx:114:19 - error TS2345: Argument of type 'Response' is not assignable to parameter of type 'SetStateAction<LearningProgress | null>'.

114       setProgress(response);
                      ~~~~~~~~

client/src/pages/learning-center.tsx:123:19 - error TS2345: Argument of type 'Response' is not assignable to parameter of type 'SetStateAction<LearningSession[]>'.

123       setSessions(response);
                      ~~~~~~~~

client/src/pages/learning-center.tsx:137:22 - error TS2345: Argument of type '() => Promise<string>' is not assignable to parameter of type 'SetStateAction<string>'.
  Type '() => Promise<string>' is not assignable to type '(prevState: string) => string'.
    Type 'Promise<string>' is not assignable to type 'string'.

137       setCurrentText(response.text);
                         ~~~~~~~~~~~~~

client/src/pages/learning-center.tsx:240:25 - error TS2339: Property 'score' does not exist on type 'Response'.

240         score: response.score,
                            ~~~~~

client/src/pages/learning-center.tsx:241:28 - error TS2339: Property 'feedback' does not exist on type 'Response'.

241         feedback: response.feedback
                               ~~~~~~~~

client/src/pages/learning-center.tsx:247:35 - error TS2339: Property 'score' does not exist on type 'Response'.

247         title: `Score: ${response.score}%`,
                                      ~~~~~

client/src/pages/learning-center.tsx:248:31 - error TS2339: Property 'feedback' does not exist on type 'Response'.

248         description: response.feedback || "Great pronunciation practice!"
                                  ~~~~~~~~

client/src/pages/mobile-gamification-demo.tsx:93:24 - error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ achievement: { type: string; title: string; description: string; points: number; tier: string; iconName: string; }; level_up: { type: string; title: string; description: string; level: number; points: number; tier: string; }; milestone: { ...; }; streak: { ...; }; }'.
  No index signature with a parameter of type 'string' was found on type '{ achievement: { type: string; title: string; description: string; points: number; tier: string; iconName: string; }; level_up: { type: string; title: string; description: string; level: number; points: number; tier: string; }; milestone: { ...; }; streak: { ...; }; }'.

93     setCelebrationData(celebrations[type]);
                          ~~~~~~~~~~~~~~~~~~

client/src/pages/offline-library.tsx:73:25 - error TS2345: Argument of type 'OfflineBook[]' is not assignable to parameter of type 'SetStateAction<OfflineBook[]>'.
  Type 'OfflineBook[]' is not assignable to type 'OfflineBook[]'. Two different types with this name exist, but they are unrelated.
    Type 'OfflineBook' is missing the following properties from type 'OfflineBook': progress, size

73         setOfflineBooks(books);
                           ~~~~~

client/src/pages/offline-library.tsx:76:66 - error TS2339: Property 'size' does not exist on type 'OfflineBook'.

76         const size = books.reduce((total, book) => total + (book.size || 0), 0);
                                                                    ~~~~

client/src/pages/offline-library.tsx:95:35 - error TS2339: Property 'removeBook' does not exist on type 'OfflineContentManager'.

95       await offlineContentManager.removeBook(bookId);
                                     ~~~~~~~~~~

client/src/pages/offline-library.tsx:120:35 - error TS2339: Property 'clearAllBooks' does not exist on type 'OfflineContentManager'.

120       await offlineContentManager.clearAllBooks();
                                      ~~~~~~~~~~~~~

client/src/pages/offline-library.tsx:149:35 - error TS2339: Property 'syncReadingProgress' does not exist on type 'OfflineContentManager'.

149       await offlineContentManager.syncReadingProgress();
                                      ~~~~~~~~~~~~~~~~~~~

client/src/pages/offline-library.tsx:322:51 - error TS2322: Type 'string | undefined' is not assignable to type 'string'.
  Type 'undefined' is not assignable to type 'string'.

322                           <SelectItem key={genre} value={genre}>
                                                      ~~~~~

  node_modules/@radix-ui/react-select/dist/index.d.mts:91:5
    91     value: string;
           ~~~~~
    The expected type comes from property 'value' which is declared here on type 'IntrinsicAttributes & Omit<SelectItemProps & RefAttributes<HTMLDivElement>, "ref"> & RefAttributes<...>'

client/src/pages/payment-analytics.tsx:25:32 - error TS2345: Argument of type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; ... 17 more ...; emailNotifications: boolean | null; } | undefined' is not assignable to parameter of type 'User | null'.
  Type 'undefined' is not assignable to type 'User | null'.

25   const userTier = getUserTier(user);
                                  ~~~~

client/src/pages/photo-books.tsx:518:7 - error TS2322: Type 'null' is not assignable to type '{ allowContributions: boolean; requireApproval: boolean; maxCollaborators: number; permissions: { canAddPhotos: boolean; canEditPhotos: boolean; canDeletePhotos: boolean; canEditBook: boolean; }; }'.

518       collaborationSettings: null,
          ~~~~~~~~~~~~~~~~~~~~~

  client/src/pages/photo-books.tsx:70:3
    70   collaborationSettings: {
         ~~~~~~~~~~~~~~~~~~~~~
    The expected type comes from property 'collaborationSettings' which is declared here on type 'PhotoBook'

client/src/pages/photo-books.tsx:536:7 - error TS2322: Type 'null' is not assignable to type '{ allowContributions: boolean; requireApproval: boolean; maxCollaborators: number; permissions: { canAddPhotos: boolean; canEditPhotos: boolean; canDeletePhotos: boolean; canEditBook: boolean; }; }'.

536       collaborationSettings: null,
          ~~~~~~~~~~~~~~~~~~~~~

  client/src/pages/photo-books.tsx:70:3
    70   collaborationSettings: {
         ~~~~~~~~~~~~~~~~~~~~~
    The expected type comes from property 'collaborationSettings' which is declared here on type 'PhotoBook'

client/src/pages/photo-books.tsx:542:5 - error TS2740: Type '{ id: number; photoBookId: number; filename: string; url: string; thumbnail: string; title: string; description: string; dateTaken: string; location: { latitude: number; longitude: number; address: string; city: string; country: string; }; ... 4 more ...; metadata: { ...; }; }' is missing the following properties from type 'Photo': contributor, uploadedAt, approvalStatus, comments, and 3 more.

542     {
        ~
543       id: 1,
    ~~~~~~~~~~~~
... 
569       }
    ~~~~~~~
570     },
    ~~~~~

client/src/pages/photo-books.tsx:571:5 - error TS2740: Type '{ id: number; photoBookId: number; filename: string; url: string; thumbnail: string; title: string; description: string; dateTaken: string; location: { latitude: number; longitude: number; address: string; city: string; country: string; }; ... 4 more ...; metadata: { ...; }; }' is missing the following properties from type 'Photo': contributor, uploadedAt, approvalStatus, comments, and 3 more.

571     {
        ~
572       id: 2,
    ~~~~~~~~~~~~
... 
598       }
    ~~~~~~~
599     }
    ~~~~~

client/src/pages/photo-books.tsx:807:31 - error TS2339: Property 'foundingMemberBenefits' does not exist on type '{}'.

807                 {storageInfo?.foundingMemberBenefits && (
                                  ~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/photo-books.tsx:819:41 - error TS2339: Property 'used' does not exist on type '{}'.

819                     <span>{storageInfo?.used || mockStorageInfo.used}GB used of {storageInfo?.total || mockStorageInfo.total}GB</span>
                                            ~~~~

client/src/pages/photo-books.tsx:819:95 - error TS2339: Property 'total' does not exist on type '{}'.

819                     <span>{storageInfo?.used || mockStorageInfo.used}GB used of {storageInfo?.total || mockStorageInfo.total}GB</span>
                                                                                                  ~~~~~

client/src/pages/photo-books.tsx:820:41 - error TS2339: Property 'percentage' does not exist on type '{}'.

820                     <span>{storageInfo?.percentage || mockStorageInfo.percentage}%</span>
                                            ~~~~~~~~~~

client/src/pages/photo-books.tsx:822:49 - error TS2339: Property 'percentage' does not exist on type '{}'.

822                   <Progress value={storageInfo?.percentage || mockStorageInfo.percentage} className="w-full" />
                                                    ~~~~~~~~~~

client/src/pages/photo-books.tsx:825:31 - error TS2339: Property 'foundingMemberBenefits' does not exist on type '{}'.

825                 {storageInfo?.foundingMemberBenefits ? (
                                  ~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/photo-books.tsx:833:45 - error TS2339: Property 'foundingMemberBenefits' does not exist on type '{}'.

833                         <div>✓ {storageInfo.foundingMemberBenefits.storage}</div>
                                                ~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/photo-books.tsx:834:45 - error TS2339: Property 'foundingMemberBenefits' does not exist on type '{}'.

834                         <div>✓ {storageInfo.foundingMemberBenefits.formats}</div>
                                                ~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/photo-books.tsx:841:44 - error TS2339: Property 'plan' does not exist on type '{}'.

841                         Plan: {storageInfo.plan}
                                               ~~~~

client/src/pages/photo-books.tsx:849:107 - error TS2339: Property 'plan' does not exist on type '{}'.

849                       <p className="text-sm text-gray-600 dark:text-gray-400">Current plan: {storageInfo?.plan || mockStorageInfo.plan}</p>
                                                                                                              ~~~~

client/src/pages/photo-books.tsx:850:37 - error TS2339: Property 'nextPlan' does not exist on type '{}'.

850                       {storageInfo?.nextPlan && (
                                        ~~~~~~~~

client/src/pages/photo-books.tsx:851:86 - error TS2339: Property 'nextPlan' does not exist on type '{}'.

851                         <p className="text-xs text-gray-500">Upgrade to {storageInfo.nextPlan} for more storage</p>
                                                                                         ~~~~~~~~

client/src/pages/photo-books.tsx:854:35 - error TS2339: Property 'upgradePrice' does not exist on type '{}'.

854                     {storageInfo?.upgradePrice && (
                                      ~~~~~~~~~~~~

client/src/pages/photo-books.tsx:856:47 - error TS2339: Property 'upgradePrice' does not exist on type '{}'.

856                         Upgrade ({storageInfo.upgradePrice})
                                                  ~~~~~~~~~~~~

client/src/pages/photo-books.tsx:1184:25 - error TS2322: Type 'Date | null' is not assignable to type 'Matcher | Matcher[] | undefined'.
  Type 'null' is not assignable to type 'Matcher | Matcher[] | undefined'.

1184                         selected={dateRange.start}
                             ~~~~~~~~

  node_modules/react-day-picker/dist/index.d.ts:678:5
    678     selected?: Matcher | Matcher[] | undefined;
            ~~~~~~~~
    The expected type comes from property 'selected' which is declared here on type 'IntrinsicAttributes & (DayPickerDefaultProps | DayPickerSingleProps | DayPickerMultipleProps | DayPickerRangeProps)'

client/src/pages/photo-books.tsx:1200:25 - error TS2322: Type 'Date | null' is not assignable to type 'Matcher | Matcher[] | undefined'.
  Type 'null' is not assignable to type 'Matcher | Matcher[] | undefined'.

1200                         selected={dateRange.end}
                             ~~~~~~~~

  node_modules/react-day-picker/dist/index.d.ts:678:5
    678     selected?: Matcher | Matcher[] | undefined;
            ~~~~~~~~
    The expected type comes from property 'selected' which is declared here on type 'IntrinsicAttributes & (DayPickerDefaultProps | DayPickerSingleProps | DayPickerMultipleProps | DayPickerRangeProps)'

client/src/pages/platform-admin.tsx:1093:45 - error TS2339: Property 'engagement' does not exist on type '{}'.

1093                       {foundingMembersData?.engagement?.recentLogins?.slice(0, 2).map((login: any) => (
                                                 ~~~~~~~~~~

client/src/pages/platform-admin.tsx:1114:37 - error TS2339: Property 'allMembers' does not exist on type '{}'.

1114               {foundingMembersData?.allMembers?.length > 0 ? (
                                         ~~~~~~~~~~

client/src/pages/platform-admin.tsx:1128:22 - error TS18046: 'foundingMembersData' is of type 'unknown'.

1128                     {foundingMembersData.allMembers.map((member: any) => (
                          ~~~~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1182:40 - error TS2339: Property 'totalReactions' does not exist on type '{}'.

1182                       {emojiAnalytics?.totalReactions?.toLocaleString() || '0'}
                                            ~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1197:40 - error TS2339: Property 'activeReactors' does not exist on type '{}'.

1197                       {emojiAnalytics?.activeReactors || '0'}
                                            ~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1212:40 - error TS2339: Property 'engagementRate' does not exist on type '{}'.

1212                       {emojiAnalytics?.engagementRate || '0'}%
                                            ~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1227:40 - error TS2339: Property 'dailyAverage' does not exist on type '{}'.

1227                       {emojiAnalytics?.dailyAverage || '0'}
                                            ~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1245:34 - error TS2339: Property 'topEmojis' does not exist on type '{}'.

1245                 {emojiAnalytics?.topEmojis?.length ? (
                                      ~~~~~~~~~

client/src/pages/platform-admin.tsx:1247:52 - error TS2339: Property 'topEmojis' does not exist on type '{}'.

1247                     <BarChart data={emojiAnalytics.topEmojis}>
                                                        ~~~~~~~~~

client/src/pages/platform-admin.tsx:1269:34 - error TS2339: Property 'dailyTrends' does not exist on type '{}'.

1269                 {emojiAnalytics?.dailyTrends?.length ? (
                                      ~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1271:53 - error TS2339: Property 'dailyTrends' does not exist on type '{}'.

1271                     <LineChart data={emojiAnalytics.dailyTrends}>
                                                         ~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1297:34 - error TS2339: Property 'topQuotes' does not exist on type '{}'.

1297                 {emojiAnalytics?.topQuotes?.length ? (
                                      ~~~~~~~~~

client/src/pages/platform-admin.tsx:1299:37 - error TS2339: Property 'topQuotes' does not exist on type '{}'.

1299                     {emojiAnalytics.topQuotes.map((quote: any, index: number) => (
                                         ~~~~~~~~~

client/src/pages/platform-admin.tsx:1330:34 - error TS2339: Property 'topReactors' does not exist on type '{}'.

1330                 {emojiAnalytics?.topReactors?.length ? (
                                      ~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1332:37 - error TS2339: Property 'topReactors' does not exist on type '{}'.

1332                     {emojiAnalytics.topReactors.map((reactor: any, index: number) => (
                                         ~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1363:32 - error TS2339: Property 'emojiDistribution' does not exist on type '{}'.

1363               {emojiAnalytics?.emojiDistribution?.length ? (
                                    ~~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1368:46 - error TS2339: Property 'emojiDistribution' does not exist on type '{}'.

1368                         data={emojiAnalytics.emojiDistribution}
                                                  ~~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1377:41 - error TS2339: Property 'emojiDistribution' does not exist on type '{}'.

1377                         {emojiAnalytics.emojiDistribution.map((entry: any, index: number) => (
                                             ~~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1387:37 - error TS2339: Property 'emojiDistribution' does not exist on type '{}'.

1387                     {emojiAnalytics.emojiDistribution.map((emoji: any, index: number) => (
                                         ~~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1426:46 - error TS2339: Property 'features' does not exist on type '{}'.

1426                       {platformEnhancements?.features?.count || 0}
                                                  ~~~~~~~~

client/src/pages/platform-admin.tsx:1442:46 - error TS2339: Property 'bugFixes' does not exist on type '{}'.

1442                       {platformEnhancements?.bugFixes?.count || 0}
                                                  ~~~~~~~~

client/src/pages/platform-admin.tsx:1458:46 - error TS2339: Property 'performance' does not exist on type '{}'.

1458                       {platformEnhancements?.performance?.improvements || 0}
                                                  ~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1474:46 - error TS2339: Property 'security' does not exist on type '{}'.

1474                       {platformEnhancements?.security?.updates || 0}
                                                  ~~~~~~~~

client/src/pages/platform-admin.tsx:1496:42 - error TS2339: Property 'features' does not exist on type '{}'.

1496                   {platformEnhancements?.features?.recent?.map((feature: any, index: number) => (
                                              ~~~~~~~~

client/src/pages/platform-admin.tsx:1520:42 - error TS2339: Property 'bugFixes' does not exist on type '{}'.

1520                   {platformEnhancements?.bugFixes?.recent?.map((fix: any, index: number) => (
                                              ~~~~~~~~

client/src/pages/platform-admin.tsx:1554:44 - error TS2339: Property 'health' does not exist on type '{}'.

1554                     {platformEnhancements?.health?.uptime || '99.9%'}
                                                ~~~~~~

client/src/pages/platform-admin.tsx:1561:44 - error TS2339: Property 'health' does not exist on type '{}'.

1561                     {platformEnhancements?.health?.responseTime || '120ms'}
                                                ~~~~~~

client/src/pages/platform-admin.tsx:1568:44 - error TS2339: Property 'health' does not exist on type '{}'.

1568                     {platformEnhancements?.health?.errorRate || '0.1%'}
                                                ~~~~~~

client/src/pages/platform-admin.tsx:1590:39 - error TS2339: Property 'totalRevenue' does not exist on type '{}'.

1590                   ${revenueAnalytics?.totalRevenue?.toLocaleString() || '0'}
                                           ~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1603:38 - error TS2339: Property 'totalActiveSubscriptions' does not exist on type '{}'.

1603                   {revenueAnalytics?.totalActiveSubscriptions || 0}
                                          ~~~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1616:38 - error TS2339: Property 'monthlyRevenue' does not exist on type '{}'.

1616                   {revenueAnalytics?.monthlyRevenue?.length >= 2
                                          ~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1617:29 - error TS18046: 'revenueAnalytics' is of type 'unknown'.

1617                     ? `${(((revenueAnalytics.monthlyRevenue[revenueAnalytics.monthlyRevenue.length - 1]?.revenue || 0) -
                                 ~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1617:61 - error TS18046: 'revenueAnalytics' is of type 'unknown'.

1617                     ? `${(((revenueAnalytics.monthlyRevenue[revenueAnalytics.monthlyRevenue.length - 1]?.revenue || 0) -
                                                                 ~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1618:28 - error TS18046: 'revenueAnalytics' is of type 'unknown'.

1618                           (revenueAnalytics.monthlyRevenue[revenueAnalytics.monthlyRevenue.length - 2]?.revenue || 0)) /
                                ~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1618:60 - error TS18046: 'revenueAnalytics' is of type 'unknown'.

1618                           (revenueAnalytics.monthlyRevenue[revenueAnalytics.monthlyRevenue.length - 2]?.revenue || 0)) /
                                                                ~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1619:39 - error TS18046: 'revenueAnalytics' is of type 'unknown'.

1619                           Math.max(1, revenueAnalytics.monthlyRevenue[revenueAnalytics.monthlyRevenue.length - 2]?.revenue || 1) * 100).toFixed(1)}%`
                                           ~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1619:71 - error TS18046: 'revenueAnalytics' is of type 'unknown'.

1619                           Math.max(1, revenueAnalytics.monthlyRevenue[revenueAnalytics.monthlyRevenue.length - 2]?.revenue || 1) * 100).toFixed(1)}%`
                                                                           ~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1634:39 - error TS2339: Property 'totalActiveSubscriptions' does not exist on type '{}'.

1634                   ${revenueAnalytics?.totalActiveSubscriptions
                                           ~~~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1635:42 - error TS2339: Property 'totalRevenue' does not exist on type '{}'.

1635                     ? ((revenueAnalytics.totalRevenue || 0) / revenueAnalytics.totalActiveSubscriptions).toFixed(2)
                                              ~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1635:80 - error TS2339: Property 'totalActiveSubscriptions' does not exist on type '{}'.

1635                     ? ((revenueAnalytics.totalRevenue || 0) / revenueAnalytics.totalActiveSubscriptions).toFixed(2)
                                                                                    ~~~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1650:36 - error TS2339: Property 'monthlyRevenue' does not exist on type '{}'.

1650                 {revenueAnalytics?.monthlyRevenue?.length ? (
                                        ~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1652:55 - error TS2339: Property 'monthlyRevenue' does not exist on type '{}'.

1652                     <LineChart data={revenueAnalytics.monthlyRevenue}>
                                                           ~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1680:36 - error TS2339: Property 'subscriptionBreakdown' does not exist on type '{}'.

1680                 {revenueAnalytics?.subscriptionBreakdown?.length ? (
                                        ~~~~~~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1684:48 - error TS2339: Property 'subscriptionBreakdown' does not exist on type '{}'.

1684                         data={revenueAnalytics.subscriptionBreakdown.filter(item => item.tier !== 'free')}
                                                    ~~~~~~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1684:77 - error TS7006: Parameter 'item' implicitly has an 'any' type.

1684                         data={revenueAnalytics.subscriptionBreakdown.filter(item => item.tier !== 'free')}
                                                                                 ~~~~

client/src/pages/platform-admin.tsx:1693:43 - error TS2339: Property 'subscriptionBreakdown' does not exist on type '{}'.

1693                         {revenueAnalytics.subscriptionBreakdown.map((entry, index) => (
                                               ~~~~~~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1693:70 - error TS7006: Parameter 'entry' implicitly has an 'any' type.

1693                         {revenueAnalytics.subscriptionBreakdown.map((entry, index) => (
                                                                          ~~~~~

client/src/pages/platform-admin.tsx:1693:77 - error TS7006: Parameter 'index' implicitly has an 'any' type.

1693                         {revenueAnalytics.subscriptionBreakdown.map((entry, index) => (
                                                                                 ~~~~~

client/src/pages/platform-admin.tsx:1714:34 - error TS2339: Property 'subscriptionBreakdown' does not exist on type '{}'.

1714               {revenueAnalytics?.subscriptionBreakdown?.length ? (
                                      ~~~~~~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1725:39 - error TS2339: Property 'subscriptionBreakdown' does not exist on type '{}'.

1725                     {revenueAnalytics.subscriptionBreakdown.map((tier: any) => {
                                           ~~~~~~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1726:65 - error TS2339: Property 'subscriptionBreakdown' does not exist on type '{}'.

1726                       const totalSubscribers = revenueAnalytics.subscriptionBreakdown.reduce((sum: number, t: any) => sum + (t.count || 0), 0);
                                                                     ~~~~~~~~~~~~~~~~~~~~~

client/src/pages/platform-admin.tsx:1832:87 - error TS2339: Property 'totalUsers' does not exist on type '{}'.

1832                     <p className="text-sm font-medium">New user registration: {stats?.totalUsers || 0} total users</p>
                                                                                           ~~~~~~~~~~

client/src/pages/platform-settings.tsx:5056:29 - error TS2367: This comparison appears to be unintentional because the types 'boolean' and 'string' have no overlap.

5056                   disabled={loading === 'favorites'}
                                 ~~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/platform-settings.tsx:5059:20 - error TS2367: This comparison appears to be unintentional because the types 'boolean' and 'string' have no overlap.

5059                   {loading === 'favorites' ? (
                        ~~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/predictive-analytics.tsx:145:52 - error TS2339: Property 'forecastData' does not exist on type '{}'.

145                     <LineChart data={salesForecast.forecastData || []}>
                                                       ~~~~~~~~~~~~

client/src/pages/predictive-analytics.tsx:167:38 - error TS2339: Property 'insights' does not exist on type '{}'.

167                       {salesForecast.insights?.growthRate || "15.2%"}
                                         ~~~~~~~~

client/src/pages/predictive-analytics.tsx:173:38 - error TS2339: Property 'insights' does not exist on type '{}'.

173                       {salesForecast.insights?.confidence || "87%"}
                                         ~~~~~~~~

client/src/pages/predictive-analytics.tsx:179:38 - error TS2339: Property 'insights' does not exist on type '{}'.

179                       {salesForecast.insights?.peakMonth || "March 2025"}
                                         ~~~~~~~~

client/src/pages/predictive-analytics.tsx:184:38 - error TS2339: Property 'insights' does not exist on type '{}'.

184                       {salesForecast.insights?.summary || "AI analysis suggests steady growth with seasonal peaks in spring months."}
                                         ~~~~~~~~

client/src/pages/predictive-analytics.tsx:233:52 - error TS2339: Property 'patterns' does not exist on type '{}'.

233                     <BarChart data={readerBehavior.patterns || []}>
                                                       ~~~~~~~~

client/src/pages/predictive-analytics.tsx:253:39 - error TS2339: Property 'insights' does not exist on type '{}'.

253                       {readerBehavior.insights?.primaryTime || "Evening (7-9 PM)"}
                                          ~~~~~~~~

client/src/pages/predictive-analytics.tsx:259:39 - error TS2339: Property 'insights' does not exist on type '{}'.

259                       {readerBehavior.insights?.preferredGenre || "Fiction"}
                                          ~~~~~~~~

client/src/pages/predictive-analytics.tsx:265:39 - error TS2339: Property 'insights' does not exist on type '{}'.

265                       {readerBehavior.insights?.engagementScore || "92/100"}
                                          ~~~~~~~~

client/src/pages/predictive-analytics.tsx:270:39 - error TS2339: Property 'insights' does not exist on type '{}'.

270                       {readerBehavior.insights?.recommendation || "Readers show highest engagement with serialized content released on weekdays."}
                                          ~~~~~~~~

client/src/pages/predictive-analytics.tsx:324:43 - error TS2339: Property 'predictions' does not exist on type '{}'.

324                       {contentPerformance.predictions?.views || "2.4K"}
                                              ~~~~~~~~~~~

client/src/pages/predictive-analytics.tsx:330:43 - error TS2339: Property 'predictions' does not exist on type '{}'.

330                       {contentPerformance.predictions?.engagement || "15.7%"}
                                              ~~~~~~~~~~~

client/src/pages/predictive-analytics.tsx:336:43 - error TS2339: Property 'predictions' does not exist on type '{}'.

336                       {contentPerformance.predictions?.successProbability || "78%"}
                                              ~~~~~~~~~~~

client/src/pages/predictive-analytics.tsx:349:42 - error TS2339: Property 'suggestions' does not exist on type '{}'.

349                     {(contentPerformance.suggestions || [
                                             ~~~~~~~~~~~

client/src/pages/predictive-analytics.tsx:353:29 - error TS7006: Parameter 'suggestion' implicitly has an 'any' type.

353                     ]).map((suggestion, index) => (
                                ~~~~~~~~~~

client/src/pages/predictive-analytics.tsx:353:41 - error TS7006: Parameter 'index' implicitly has an 'any' type.

353                     ]).map((suggestion, index) => (
                                            ~~~~~

client/src/pages/predictive-analytics.tsx:421:51 - error TS2339: Property 'trendData' does not exist on type '{}'.

421                     <LineChart data={marketTrends.trendData || []}>
                                                      ~~~~~~~~~

client/src/pages/predictive-analytics.tsx:442:37 - error TS2339: Property 'insights' does not exist on type '{}'.

442                       {marketTrends.insights?.sentiment || "Positive"}
                                        ~~~~~~~~

client/src/pages/predictive-analytics.tsx:448:37 - error TS2339: Property 'insights' does not exist on type '{}'.

448                       {marketTrends.insights?.growthPotential || "High"}
                                        ~~~~~~~~

client/src/pages/predictive-analytics.tsx:454:37 - error TS2339: Property 'insights' does not exist on type '{}'.

454                       {marketTrends.insights?.competition || "Medium"}
                                        ~~~~~~~~

client/src/pages/predictive-analytics.tsx:459:37 - error TS2339: Property 'insights' does not exist on type '{}'.

459                       {marketTrends.insights?.recommendation || "Market shows strong growth potential with moderate competition. Consider targeting emerging sub-genres."}
                                        ~~~~~~~~

client/src/pages/predictive-analytics.tsx:490:32 - error TS2339: Property 'activeCount' does not exist on type '{}'.

490           ) : models && models.activeCount > 0 ? (
                                   ~~~~~~~~~~~

client/src/pages/predictive-analytics.tsx:494:27 - error TS2339: Property 'activeCount' does not exist on type '{}'.

494                   {models.activeCount} AI model{models.activeCount > 1 ? 's' : ''} configured
                              ~~~~~~~~~~~

client/src/pages/predictive-analytics.tsx:494:56 - error TS2339: Property 'activeCount' does not exist on type '{}'.

494                   {models.activeCount} AI model{models.activeCount > 1 ? 's' : ''} configured
                                                           ~~~~~~~~~~~

client/src/pages/predictive-analytics.tsx:496:25 - error TS2339: Property 'ensembleEnabled' does not exist on type '{}'.

496                 {models.ensembleEnabled && (
                            ~~~~~~~~~~~~~~~

client/src/pages/predictive-analytics.tsx:503:25 - error TS2339: Property 'models' does not exist on type '{}'.

503                 {models.models.map((model: any) => (
                            ~~~~~~

client/src/pages/profile-settings.tsx:123:33 - error TS2339: Property 'firstName' does not exist on type '{}'.

123         firstName: userSettings.firstName || "",
                                    ~~~~~~~~~

client/src/pages/profile-settings.tsx:124:32 - error TS2339: Property 'lastName' does not exist on type '{}'.

124         lastName: userSettings.lastName || "",
                                   ~~~~~~~~

client/src/pages/profile-settings.tsx:125:29 - error TS2339: Property 'email' does not exist on type '{}'.

125         email: userSettings.email || "",
                                ~~~~~

client/src/pages/profile-settings.tsx:126:27 - error TS2339: Property 'bio' does not exist on type '{}'.

126         bio: userSettings.bio || "",
                              ~~~

client/src/pages/profile-settings.tsx:130:42 - error TS2339: Property 'emailNotifications' does not exist on type '{}'.

130         emailNotifications: userSettings.emailNotifications ?? true,
                                             ~~~~~~~~~~~~~~~~~~

client/src/pages/profile-settings.tsx:138:43 - error TS2339: Property 'preferredAiProvider' does not exist on type '{}'.

138         preferredAiProvider: userSettings.preferredAiProvider || "openai",
                                              ~~~~~~~~~~~~~~~~~~~

client/src/pages/profile-settings.tsx:145:36 - error TS2339: Property 'openaiApiKey' does not exist on type '{}'.

145         openaiApiKey: userSettings.openaiApiKey ? "••••••••••••••••" : "",
                                       ~~~~~~~~~~~~

client/src/pages/profile-settings.tsx:146:39 - error TS2339: Property 'anthropicApiKey' does not exist on type '{}'.

146         anthropicApiKey: userSettings.anthropicApiKey ? "••••••••••••••••" : "",
                                          ~~~~~~~~~~~~~~~

client/src/pages/profile-settings.tsx:147:38 - error TS2339: Property 'deepseekApiKey' does not exist on type '{}'.

147         deepseekApiKey: userSettings.deepseekApiKey ? "••••••••••••••••" : "",
                                         ~~~~~~~~~~~~~~

client/src/pages/profile-settings.tsx:150:24 - error TS2339: Property 'profileImageUrl' does not exist on type '{}'.

150       if (userSettings.profileImageUrl) {
                           ~~~~~~~~~~~~~~~

client/src/pages/profile-settings.tsx:151:36 - error TS2339: Property 'profileImageUrl' does not exist on type '{}'.

151         setPreviewUrl(userSettings.profileImageUrl);
                                       ~~~~~~~~~~~~~~~

client/src/pages/profile-settings.tsx:823:81 - error TS2339: Property 'preferredAiProvider' does not exist on type '{}'.

823                     <Badge variant="secondary">Current Provider: {userSettings?.preferredAiProvider || "openai"}</Badge>
                                                                                    ~~~~~~~~~~~~~~~~~~~

client/src/pages/publishing-dashboard.tsx:168:37 - error TS2339: Property 'totalRevenue' does not exist on type '{}'.

168               {publishingAnalytics?.totalRevenue ? formatCurrency(publishingAnalytics.totalRevenue) : '$0'}
                                        ~~~~~~~~~~~~

client/src/pages/publishing-dashboard.tsx:168:87 - error TS2339: Property 'totalRevenue' does not exist on type '{}'.

168               {publishingAnalytics?.totalRevenue ? formatCurrency(publishingAnalytics.totalRevenue) : '$0'}
                                                                                          ~~~~~~~~~~~~

client/src/pages/publishing-dashboard.tsx:187:37 - error TS2339: Property 'totalBooksPublished' does not exist on type '{}'.

187               {publishingAnalytics?.totalBooksPublished || 0}
                                        ~~~~~~~~~~~~~~~~~~~

client/src/pages/publishing-dashboard.tsx:206:35 - error TS2339: Property 'totalReaders' does not exist on type '{}'.

206               {engagementMetrics?.totalReaders ? formatNumber(engagementMetrics.totalReaders) : '0'}
                                      ~~~~~~~~~~~~

client/src/pages/publishing-dashboard.tsx:206:81 - error TS2339: Property 'totalReaders' does not exist on type '{}'.

206               {engagementMetrics?.totalReaders ? formatNumber(engagementMetrics.totalReaders) : '0'}
                                                                                    ~~~~~~~~~~~~

client/src/pages/publishing-dashboard.tsx:225:37 - error TS2339: Property 'averageRating' does not exist on type '{}'.

225               {publishingAnalytics?.averageRating?.toFixed(1) || '0.0'}
                                        ~~~~~~~~~~~~~

client/src/pages/publishing-dashboard.tsx:270:30 - error TS2740: Type '{}' is missing the following properties from type 'any[]': length, pop, push, concat, and 35 more.

270                   <AreaChart data={revenueData || []}>
                                 ~~~~

  node_modules/recharts/types/chart/generateCategoricalChart.d.ts:62:5
    62     data?: any[];
           ~~~~
    The expected type comes from property 'data' which is declared here on type 'IntrinsicAttributes & CategoricalChartProps & RefAttributes<{ readonly eventEmitterSymbol: Symbol; clipPathId: string; accessibilityManager: AccessibilityManager; ... 65 more ...; UNSAFE_componentWillUpdate?(nextProps: Readonly<...>, nextState: Readonly<...>, nextContext: any): void; }>'

client/src/pages/publishing-dashboard.tsx:297:35 - error TS2339: Property 'slice' does not exist on type '{}'.

297                 {bookPerformance?.slice(0, 5).map((book: BookPerformance, index: number) => (
                                      ~~~~~

client/src/pages/publishing-dashboard.tsx:338:43 - error TS2339: Property 'completionRate' does not exist on type '{}'.

338                       {engagementMetrics?.completionRate?.toFixed(1) || '0'}%
                                              ~~~~~~~~~~~~~~

client/src/pages/publishing-dashboard.tsx:341:55 - error TS2339: Property 'completionRate' does not exist on type '{}'.

341                   <Progress value={engagementMetrics?.completionRate || 0} />
                                                          ~~~~~~~~~~~~~~

client/src/pages/publishing-dashboard.tsx:347:43 - error TS2339: Property 'retentionRate' does not exist on type '{}'.

347                       {engagementMetrics?.retentionRate?.toFixed(1) || '0'}%
                                              ~~~~~~~~~~~~~

client/src/pages/publishing-dashboard.tsx:350:55 - error TS2339: Property 'retentionRate' does not exist on type '{}'.

350                   <Progress value={engagementMetrics?.retentionRate || 0} />
                                                          ~~~~~~~~~~~~~

client/src/pages/publishing-dashboard.tsx:356:43 - error TS2339: Property 'interactionRate' does not exist on type '{}'.

356                       {engagementMetrics?.interactionRate?.toFixed(1) || '0'}%
                                              ~~~~~~~~~~~~~~~

client/src/pages/publishing-dashboard.tsx:359:55 - error TS2339: Property 'interactionRate' does not exist on type '{}'.

359                   <Progress value={engagementMetrics?.interactionRate || 0} />
                                                          ~~~~~~~~~~~~~~~

client/src/pages/publishing-dashboard.tsx:374:41 - error TS2339: Property 'averageReadingTime' does not exist on type '{}'.

374                     {engagementMetrics?.averageReadingTime || 0}
                                            ~~~~~~~~~~~~~~~~~~

client/src/pages/publishing-dashboard.tsx:383:56 - error TS2339: Property 'activeReaders' does not exist on type '{}'.

383                       {formatNumber(engagementMetrics?.activeReaders || 0)}
                                                           ~~~~~~~~~~~~~

client/src/pages/publishing-dashboard.tsx:461:29 - error TS2740: Type '{}' is missing the following properties from type 'any[]': length, pop, push, concat, and 35 more.

461                   <BarChart data={revenueData || []}>
                                ~~~~

  node_modules/recharts/types/chart/generateCategoricalChart.d.ts:62:5
    62     data?: any[];
           ~~~~
    The expected type comes from property 'data' which is declared here on type 'IntrinsicAttributes & CategoricalChartProps & RefAttributes<{ readonly eventEmitterSymbol: Symbol; clipPathId: string; accessibilityManager: AccessibilityManager; ... 65 more ...; UNSAFE_componentWillUpdate?(nextProps: Readonly<...>, nextState: Readonly<...>, nextContext: any): void; }>'

client/src/pages/publishing-dashboard.tsx:529:35 - error TS2339: Property 'map' does not exist on type '{}'.

529                 {bookPerformance?.map((book: BookPerformance) => (
                                      ~~~

client/src/pages/quick-quotes-backup.tsx:56:5 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(options: DefinedInitialDataOptions<any, Error, any, string[]>, queryClient?: QueryClient | undefined): DefinedUseQueryResult<any, Error>', gave the following error.
    Type 'boolean | null | undefined' is not assignable to type 'Enabled<any, Error, any, string[]> | undefined'.
      Type 'null' is not assignable to type 'Enabled<any, Error, any, string[]> | undefined'.
  Overload 2 of 3, '(options: UndefinedInitialDataOptions<any, Error, any, string[]>, queryClient?: QueryClient | undefined): UseQueryResult<any, Error>', gave the following error.
    Type 'boolean | null | undefined' is not assignable to type 'Enabled<any, Error, any, string[]> | undefined'.
      Type 'null' is not assignable to type 'Enabled<any, Error, any, string[]> | undefined'.
  Overload 3 of 3, '(options: UseQueryOptions<any, Error, any, string[]>, queryClient?: QueryClient | undefined): UseQueryResult<any, Error>', gave the following error.
    Type 'boolean | null | undefined' is not assignable to type 'Enabled<any, Error, any, string[]> | undefined'.
      Type 'null' is not assignable to type 'Enabled<any, Error, any, string[]> | undefined'.

56     enabled: !!user && isFoundingMember,
       ~~~~~~~

  node_modules/@tanstack/query-core/build/modern/hydration-mKPlgzt9.d.ts:627:5
    627     enabled?: Enabled<TQueryFnData, TError, TQueryData, TQueryKey>;
            ~~~~~~~
    The expected type comes from property 'enabled' which is declared here on type 'DefinedInitialDataOptions<any, Error, any, string[]>'
  node_modules/@tanstack/query-core/build/modern/hydration-mKPlgzt9.d.ts:627:5
    627     enabled?: Enabled<TQueryFnData, TError, TQueryData, TQueryKey>;
            ~~~~~~~
    The expected type comes from property 'enabled' which is declared here on type 'UndefinedInitialDataOptions<any, Error, any, string[]>'
  node_modules/@tanstack/query-core/build/modern/hydration-mKPlgzt9.d.ts:627:5
    627     enabled?: Enabled<TQueryFnData, TError, TQueryData, TQueryKey>;
            ~~~~~~~
    The expected type comes from property 'enabled' which is declared here on type 'UseQueryOptions<any, Error, any, string[]>'

client/src/pages/quick-quotes-backup.tsx:401:14 - error TS2741: Property 'streakData' is missing in type '{}' but required in type 'DynamicStreakCelebrationProps'.

401             <DynamicStreakCelebration />
                 ~~~~~~~~~~~~~~~~~~~~~~~~

  client/src/components/dynamic-streak-celebration.tsx:18:3
    18   streakData: StreakData;
         ~~~~~~~~~~
    'streakData' is declared here.

client/src/pages/reader-dashboard.tsx:180:31 - error TS2339: Property 'length' does not exist on type '{}'.

180             {readingProgress?.length > 0 ? (
                                  ~~~~~~

client/src/pages/reader-dashboard.tsx:181:15 - error TS18046: 'readingProgress' is of type 'unknown'.

181               readingProgress.map((progress: any) => (
                  ~~~~~~~~~~~~~~~

client/src/pages/reader-dashboard.tsx:226:30 - error TS2339: Property 'length' does not exist on type '{}'.

226             {recentMessages?.length > 0 ? (
                                 ~~~~~~

client/src/pages/reader-dashboard.tsx:227:15 - error TS18046: 'recentMessages' is of type 'unknown'.

227               recentMessages.map((message: any) => (
                  ~~~~~~~~~~~~~~

client/src/pages/reader-motivation-dashboard.tsx:894:28 - error TS2304: Cannot find name 'EmojiPicker'.

894                           <EmojiPicker
                               ~~~~~~~~~~~

client/src/pages/reader-motivation-dashboard.tsx:895:45 - error TS7006: Parameter 'emoji' implicitly has an 'any' type.

895                             onEmojiSelect={(emoji) => handleEmojiReaction(post.id, emoji)}
                                                ~~~~~

client/src/pages/reader-motivation-dashboard.tsx:1079:12 - error TS2304: Cannot find name 'AchievementCelebration'.

1079           <AchievementCelebration
                ~~~~~~~~~~~~~~~~~~~~~~

client/src/pages/reader-onboarding.tsx:129:25 - error TS2339: Property 'onboardingCompleted' does not exist on type '{}'.

129     enabled: !progress?.onboardingCompleted
                            ~~~~~~~~~~~~~~~~~~~

client/src/pages/reader-onboarding.tsx:162:16 - error TS2339: Property 'onboardingCompleted' does not exist on type 'Response'.

162       if (data.onboardingCompleted) {
                   ~~~~~~~~~~~~~~~~~~~

client/src/pages/reader-onboarding.tsx:202:19 - error TS2339: Property 'readingPreferences' does not exist on type '{}'.

202     if (progress?.readingPreferences) {
                      ~~~~~~~~~~~~~~~~~~

client/src/pages/reader-onboarding.tsx:203:30 - error TS2339: Property 'readingPreferences' does not exist on type '{}'.

203       const prefs = progress.readingPreferences as any;
                                 ~~~~~~~~~~~~~~~~~~

client/src/pages/reader-onboarding.tsx:206:29 - error TS2339: Property 'dailyReadingGoal' does not exist on type '{}'.

206       setDailyGoal(progress.dailyReadingGoal || 15);
                                ~~~~~~~~~~~~~~~~

client/src/pages/reader-onboarding.tsx:207:30 - error TS2339: Property 'weeklyReadingGoal' does not exist on type '{}'.

207       setWeeklyGoal(progress.weeklyReadingGoal || 2);
                                 ~~~~~~~~~~~~~~~~~

client/src/pages/reader-onboarding.tsx:209:34 - error TS2339: Property 'reminderSettings' does not exist on type '{}'.

209       const reminders = progress.reminderSettings as any || {};
                                     ~~~~~~~~~~~~~~~~

client/src/pages/reader-onboarding.tsx:668:17 - error TS2339: Property 'onboardingCompleted' does not exist on type '{}'.

668   if (progress?.onboardingCompleted) {
                    ~~~~~~~~~~~~~~~~~~~

client/src/pages/reader-onboarding.tsx:718:51 - error TS2339: Property 'currentStep' does not exist on type '{}'.

718   const progressPercentage = progress ? (progress.currentStep / 7) * 100 : 0;
                                                      ~~~~~~~~~~~

client/src/pages/reader-onboarding.tsx:719:38 - error TS2339: Property 'filter' does not exist on type '{}'.

719   const completedStepsCount = steps?.filter(step => step.completed).length || 0;
                                         ~~~~~~

client/src/pages/reader-onboarding.tsx:719:45 - error TS7006: Parameter 'step' implicitly has an 'any' type.

719   const completedStepsCount = steps?.filter(step => step.completed).length || 0;
                                                ~~~~

client/src/pages/reader-onboarding.tsx:731:59 - error TS2339: Property 'day' does not exist on type '{}'.

731               <Badge variant="secondary">Day {currentStep.day} of 7</Badge>
                                                              ~~~

client/src/pages/reader-onboarding.tsx:732:58 - error TS2339: Property 'week' does not exist on type '{}'.

732               <Badge variant="outline">Week {currentStep.week}</Badge>
                                                             ~~~~

client/src/pages/reader-onboarding.tsx:736:73 - error TS2339: Property 'estimatedDuration' does not exist on type '{}'.

736               {completedStepsCount} of 7 steps completed • {currentStep.estimatedDuration} min remaining
                                                                            ~~~~~~~~~~~~~~~~~

client/src/pages/reader-onboarding.tsx:743:19 - error TS2339: Property 'map' does not exist on type '{}'.

743           {steps?.map((step, index) => (
                      ~~~

client/src/pages/reader-onboarding.tsx:743:24 - error TS7006: Parameter 'step' implicitly has an 'any' type.

743           {steps?.map((step, index) => (
                           ~~~~

client/src/pages/reader-onboarding.tsx:743:30 - error TS7006: Parameter 'index' implicitly has an 'any' type.

743           {steps?.map((step, index) => (
                                 ~~~~~

client/src/pages/reader-onboarding.tsx:749:46 - error TS2339: Property 'day' does not exist on type '{}'.

749                   : step.day === currentStep.day
                                                 ~~~

client/src/pages/reader-onboarding.tsx:755:66 - error TS2339: Property 'day' does not exist on type '{}'.

755                 {step.completed ? "✅" : step.day === currentStep.day ? "📍" : "⭕"}
                                                                     ~~~

client/src/pages/reader-onboarding.tsx:766:59 - error TS2339: Property 'title' does not exist on type '{}'.

766               <CardTitle className="text-xl">{currentStep.title}</CardTitle>
                                                              ~~~~~

client/src/pages/reader-onboarding.tsx:767:76 - error TS2339: Property 'description' does not exist on type '{}'.

767               <p className="text-gray-600 dark:text-gray-300">{currentStep.description}</p>
                                                                               ~~~~~~~~~~~

client/src/pages/reader-onboarding.tsx:771:32 - error TS2345: Argument of type '{}' is not assignable to parameter of type 'OnboardingStep'.
  Type '{}' is missing the following properties from type 'OnboardingStep': day, week, stepKey, title, and 5 more.

771             {renderStepContent(currentStep)}
                                   ~~~~~~~~~~~

client/src/pages/reading-stats.tsx:194:19 - error TS18046: 'readingProgress' is of type 'unknown'.

194               ) : readingProgress.length === 0 ? (
                      ~~~~~~~~~~~~~~~

client/src/pages/reading-stats.tsx:202:20 - error TS18046: 'readingProgress' is of type 'unknown'.

202                   {readingProgress.map((progress: any) => (
                       ~~~~~~~~~~~~~~~

client/src/pages/settings.tsx:108:5 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(options: DefinedInitialDataOptions<unknown, Error, unknown, string[]>, queryClient?: QueryClient | undefined): DefinedUseQueryResult<unknown, Error>', gave the following error.
    Object literal may only specify known properties, and 'onSuccess' does not exist in type 'DefinedInitialDataOptions<unknown, Error, unknown, string[]>'.
  Overload 2 of 3, '(options: UndefinedInitialDataOptions<unknown, Error, unknown, string[]>, queryClient?: QueryClient | undefined): UseQueryResult<unknown, Error>', gave the following error.
    Object literal may only specify known properties, and 'onSuccess' does not exist in type 'UndefinedInitialDataOptions<unknown, Error, unknown, string[]>'.
  Overload 3 of 3, '(options: UseQueryOptions<unknown, Error, unknown, string[]>, queryClient?: QueryClient | undefined): UseQueryResult<unknown, Error>', gave the following error.
    Object literal may only specify known properties, and 'onSuccess' does not exist in type 'UseQueryOptions<unknown, Error, unknown, string[]>'.

108     onSuccess: (data) => {
        ~~~~~~~~~


client/src/pages/settings.tsx:108:17 - error TS7006: Parameter 'data' implicitly has an 'any' type.

108     onSuccess: (data) => {
                    ~~~~

client/src/pages/settings.tsx:388:29 - error TS2339: Property 'map' does not exist on type '{}'.

388                 {providers?.map((provider: any) => (
                                ~~~

client/src/pages/settings.tsx:421:46 - error TS2339: Property 'find' does not exist on type '{}'.

421                   <Badge variant={providers?.find((p: any) => p.name === 'OpenAI')?.isConfigured ? "default" : "outline"}>
                                                 ~~~~

client/src/pages/settings.tsx:422:33 - error TS2339: Property 'find' does not exist on type '{}'.

422                     {providers?.find((p: any) => p.name === 'OpenAI')?.isConfigured ? "Configured" : "Not Configured"}
                                    ~~~~

client/src/pages/settings.tsx:462:46 - error TS2339: Property 'find' does not exist on type '{}'.

462                   <Badge variant={providers?.find((p: any) => p.name === 'Anthropic')?.isConfigured ? "default" : "outline"}>
                                                 ~~~~

client/src/pages/settings.tsx:463:33 - error TS2339: Property 'find' does not exist on type '{}'.

463                     {providers?.find((p: any) => p.name === 'Anthropic')?.isConfigured ? "Configured" : "Not Configured"}
                                    ~~~~

client/src/pages/settings.tsx:527:24 - error TS2339: Property 'lifetimeMembership' does not exist on type '{}'.

527                 {user?.lifetimeMembership && (
                           ~~~~~~~~~~~~~~~~~~

client/src/pages/settings.tsx:659:75 - error TS2339: Property 'planName' does not exist on type '{}'.

659                       <h4 className="font-semibold text-lg">{subscription.planName || "Current Plan"}</h4>
                                                                              ~~~~~~~~

client/src/pages/settings.tsx:661:62 - error TS2339: Property 'status' does not exist on type '{}'.

661                         Status: <Badge variant={subscription.status === 'active' ? 'default' : 'destructive'}>
                                                                 ~~~~~~

client/src/pages/settings.tsx:662:41 - error TS2339: Property 'status' does not exist on type '{}'.

662                           {subscription.status || 'Unknown'}
                                            ~~~~~~

client/src/pages/settings.tsx:667:72 - error TS2339: Property 'amount' does not exist on type '{}'.

667                       <p className="text-2xl font-bold">${subscription.amount || 0}/month</p>
                                                                           ~~~~~~

client/src/pages/settings.tsx:668:37 - error TS2339: Property 'nextBillingDate' does not exist on type '{}'.

668                       {subscription.nextBillingDate && (
                                        ~~~~~~~~~~~~~~~

client/src/pages/settings.tsx:670:64 - error TS2339: Property 'nextBillingDate' does not exist on type '{}'.

670                           Next billing: {new Date(subscription.nextBillingDate).toLocaleDateString()}
                                                                   ~~~~~~~~~~~~~~~

client/src/pages/subscription-management.tsx:93:38 - error TS2339: Property 'data' does not exist on type '{}'.

93   const userTier = userTierResponse?.data;
                                        ~~~~

client/src/pages/subscription-management.tsx:94:32 - error TS2339: Property 'data' does not exist on type '{}'.

94   const usage = usageResponse?.data;
                                  ~~~~

client/src/pages/subscription-management.tsx:101:50 - error TS2339: Property 'data' does not exist on type '{}'.

101   const paymentHistory = paymentHistoryResponse?.data || [];
                                                     ~~~~

client/src/pages/subscription-management.tsx:247:44 - error TS7006: Parameter 'sum' implicitly has an 'any' type.

247                   ${paymentHistory.reduce((sum, payment) => sum + payment.amount, 0).toFixed(2)}
                                               ~~~

client/src/pages/subscription-management.tsx:247:49 - error TS7006: Parameter 'payment' implicitly has an 'any' type.

247                   ${paymentHistory.reduce((sum, payment) => sum + payment.amount, 0).toFixed(2)}
                                                    ~~~~~~~

client/src/pages/subscription-management.tsx:401:40 - error TS7006: Parameter 'payment' implicitly has an 'any' type.

401                   {paymentHistory.map((payment) => (
                                           ~~~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:38:20 - error TS2554: Expected 2-3 arguments, but got 1.

38     queryFn: () => apiRequest(`/api/tags/analytics?timeRange=${selectedTimeRange}`)
                      ~~~~~~~~~~

  client/src/lib/queryClient.ts:12:3
    12   url: string,
         ~~~~~~~~~~~
    An argument for 'url' was not provided.

client/src/pages/tag-intelligence-dashboard.tsx:44:20 - error TS2554: Expected 2-3 arguments, but got 1.

44     queryFn: () => apiRequest('/api/tags/recommendations?limit=10')
                      ~~~~~~~~~~

  client/src/lib/queryClient.ts:12:3
    12   url: string,
         ~~~~~~~~~~~
    An argument for 'url' was not provided.

client/src/pages/tag-intelligence-dashboard.tsx:50:20 - error TS2554: Expected 2-3 arguments, but got 1.

50     queryFn: () => apiRequest('/api/tags/clusters')
                      ~~~~~~~~~~

  client/src/lib/queryClient.ts:12:3
    12   url: string,
         ~~~~~~~~~~~
    An argument for 'url' was not provided.

client/src/pages/tag-intelligence-dashboard.tsx:56:20 - error TS2554: Expected 2-3 arguments, but got 1.

56     queryFn: () => apiRequest('/api/tags')
                      ~~~~~~~~~~

  client/src/lib/queryClient.ts:12:3
    12   url: string,
         ~~~~~~~~~~~
    An argument for 'url' was not provided.

client/src/pages/tag-intelligence-dashboard.tsx:59:33 - error TS2339: Property 'filter' does not exist on type 'Response'.

59   const filteredTags = allTags?.filter((tag: any) =>
                                   ~~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:113:59 - error TS2339: Property 'length' does not exist on type 'Response'.

113             <div className="text-2xl font-bold">{allTags?.length || 0}</div>
                                                              ~~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:127:27 - error TS2339: Property 'filter' does not exist on type 'Response'.

127               {analytics?.filter((tag: any) => tag.trendingScore > 10).length || 0}
                              ~~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:141:60 - error TS2339: Property 'clusters' does not exist on type 'Response'.

141             <div className="text-2xl font-bold">{clusters?.clusters?.length || 0}</div>
                                                               ~~~~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:154:67 - error TS2339: Property 'recommendations' does not exist on type 'Response'.

154             <div className="text-2xl font-bold">{recommendations?.recommendations?.length || 0}</div>
                                                                      ~~~~~~~~~~~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:189:32 - error TS2339: Property 'length' does not exist on type 'Response'.

189                 ) : analytics?.length > 0 ? (
                                   ~~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:191:22 - error TS18048: 'analytics' is possibly 'undefined'.

191                     {analytics.slice(0, 8).map((tag: any, index: number) => (
                         ~~~~~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:191:32 - error TS2339: Property 'slice' does not exist on type 'Response'.

191                     {analytics.slice(0, 8).map((tag: any, index: number) => (
                                   ~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:233:38 - error TS2339: Property 'recommendations' does not exist on type 'Response'.

233                 ) : recommendations?.recommendations?.length > 0 ? (
                                         ~~~~~~~~~~~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:235:22 - error TS18048: 'recommendations' is possibly 'undefined'.

235                     {recommendations.recommendations.slice(0, 8).map((rec: any, index: number) => (
                         ~~~~~~~~~~~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:235:38 - error TS2339: Property 'recommendations' does not exist on type 'Response'.

235                     {recommendations.recommendations.slice(0, 8).map((rec: any, index: number) => (
                                         ~~~~~~~~~~~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:277:29 - error TS2339: Property 'clusters' does not exist on type 'Response'.

277               ) : clusters?.clusters?.length > 0 ? (
                                ~~~~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:279:20 - error TS18048: 'clusters' is possibly 'undefined'.

279                   {clusters.clusters.slice(0, 6).map((cluster: any, index: number) => (
                       ~~~~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:279:29 - error TS2339: Property 'clusters' does not exist on type 'Response'.

279                   {clusters.clusters.slice(0, 6).map((cluster: any, index: number) => (
                                ~~~~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:365:32 - error TS2339: Property 'length' does not exist on type 'Response'.

365                 ) : analytics?.length > 0 ? (
                                   ~~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:374:22 - error TS18048: 'analytics' is possibly 'undefined'.

374                     {analytics.map((tag: any, index: number) => (
                         ~~~~~~~~~

client/src/pages/tag-intelligence-dashboard.tsx:374:32 - error TS2339: Property 'map' does not exist on type 'Response'.

374                     {analytics.map((tag: any, index: number) => (
                                   ~~~

client/src/pages/tag-management.tsx:45:33 - error TS2339: Property 'platformRole' does not exist on type '{}'.

45   const isPlatformOwner = user?.platformRole === 'platform_owner';
                                   ~~~~~~~~~~~~

client/src/pages/tag-management.tsx:131:26 - error TS2339: Property 'tags' does not exist on type '{}'.

131   const tags = tagsData?.tags || [];
                             ~~~~

client/src/pages/tag-management.tsx:434:47 - error TS18046: 'categoryTags' is of type 'unknown'.

434                   <Badge variant="secondary">{categoryTags.length}</Badge>
                                                  ~~~~~~~~~~~~

client/src/pages/tag-management.tsx:439:20 - error TS18046: 'categoryTags' is of type 'unknown'.

439                   {categoryTags.map((tag: Tag) => (
                       ~~~~~~~~~~~~

client/src/pages/workflow-automation.tsx:355:26 - error TS2345: Argument of type 'Response' is not assignable to parameter of type 'SetStateAction<ActiveWorkflow[]>'.

355       setActiveWorkflows(response);
                             ~~~~~~~~

client/src/pages/writer-dashboard.tsx:29:32 - error TS2345: Argument of type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; ... 17 more ...; emailNotifications: boolean | null; } | undefined' is not assignable to parameter of type 'User | null'.
  Type 'undefined' is not assignable to type 'User | null'.

29   const userTier = getUserTier(user);
                                  ~~~~

client/src/pages/writer-dashboard.tsx:73:23 - error TS18046: 'books' is of type 'unknown'.

73   const recentBooks = books.slice(0, 3);
                         ~~~~~

client/src/pages/writer-dashboard.tsx:74:40 - error TS2339: Property 'totalWords' does not exist on type '{}'.

74   const totalWordCount = writingStats?.totalWords || 0;
                                          ~~~~~~~~~~

client/src/pages/writer-dashboard.tsx:75:27 - error TS18046: 'books' is of type 'unknown'.

75   const booksInProgress = books.filter((book: any) => book.status === 'draft').length;
                             ~~~~~

client/src/pages/writer-dashboard.tsx:76:26 - error TS18046: 'books' is of type 'unknown'.

76   const completedBooks = books.filter((book: any) => book.status === 'published').length;
                            ~~~~~

client/src/pages/writer-dashboard.tsx:113:52 - error TS18046: 'books' is of type 'unknown'.

113                 <p className="text-2xl font-bold">{books.length}</p>
                                                       ~~~~~

client/src/pages/writer-dashboard.tsx:319:40 - error TS2339: Property 'currentStreak' does not exist on type '{}'.

319                   <span>{writingStats?.currentStreak || 0} days</span>
                                           ~~~~~~~~~~~~~

client/src/pages/writer-dashboard.tsx:321:58 - error TS2339: Property 'currentStreak' does not exist on type '{}'.

321                 <Progress value={Math.min((writingStats?.currentStreak || 0) * 10, 100)} />
                                                             ~~~~~~~~~~~~~

client/src/pages/writer-dashboard.tsx:327:53 - error TS2339: Property 'wordsThisMonth' does not exist on type '{}'.

327                   <span>{Math.round(((writingStats?.wordsThisMonth || 0) / 50000) * 100)}%</span>
                                                        ~~~~~~~~~~~~~~

client/src/pages/writer-dashboard.tsx:329:59 - error TS2339: Property 'wordsThisMonth' does not exist on type '{}'.

329                 <Progress value={Math.min(((writingStats?.wordsThisMonth || 0) / 50000) * 100, 100)} />
                                                              ~~~~~~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:276:20 - error TS2304: Cannot find name 'mockStats'.

276             Level {mockStats.level}
                       ~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:279:14 - error TS2304: Cannot find name 'mockStats'.

279             {mockStats.experiencePoints} XP
                 ~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:288:70 - error TS2304: Cannot find name 'mockStats'.

288             <span className="text-sm font-medium">Progress to Level {mockStats.level + 1}</span>
                                                                         ~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:290:16 - error TS2304: Cannot find name 'mockStats'.

290               {mockStats.experiencePoints}/{mockStats.experiencePoints + mockStats.pointsToNextLevel} XP
                   ~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:290:45 - error TS2304: Cannot find name 'mockStats'.

290               {mockStats.experiencePoints}/{mockStats.experiencePoints + mockStats.pointsToNextLevel} XP
                                                ~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:290:74 - error TS2304: Cannot find name 'mockStats'.

290               {mockStats.experiencePoints}/{mockStats.experiencePoints + mockStats.pointsToNextLevel} XP
                                                                             ~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:294:21 - error TS2304: Cannot find name 'mockStats'.

294             value={(mockStats.experiencePoints / (mockStats.experiencePoints + mockStats.pointsToNextLevel)) * 100}
                        ~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:294:51 - error TS2304: Cannot find name 'mockStats'.

294             value={(mockStats.experiencePoints / (mockStats.experiencePoints + mockStats.pointsToNextLevel)) * 100}
                                                      ~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:294:80 - error TS2304: Cannot find name 'mockStats'.

294             value={(mockStats.experiencePoints / (mockStats.experiencePoints + mockStats.pointsToNextLevel)) * 100}
                                                                                   ~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:318:54 - error TS2304: Cannot find name 'mockStats'.

318                 <div className="text-2xl font-bold">{mockStats.totalWritingSessions}</div>
                                                         ~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:320:24 - error TS2304: Cannot find name 'mockStats'.

320                   Avg {mockStats.averageSessionLength} min/session
                           ~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:331:54 - error TS2304: Cannot find name 'mockStats'.

331                 <div className="text-2xl font-bold">{mockStats.totalWordsWritten.toLocaleString()}</div>
                                                         ~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:344:54 - error TS2304: Cannot find name 'mockStats'.

344                 <div className="text-2xl font-bold">{mockStats.currentStreak}</div>
                                                         ~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:346:26 - error TS2304: Cannot find name 'mockStats'.

346                   Best: {mockStats.longestStreak} days
                             ~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:357:54 - error TS2304: Cannot find name 'mockStats'.

357                 <div className="text-2xl font-bold">{mockStats.completedGoals}</div>
                                                         ~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:376:31 - error TS2304: Cannot find name 'mockAchievements'.

376                 achievements={mockAchievements.filter(a => a.isCompleted).slice(0, 8)}
                                  ~~~~~~~~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:376:55 - error TS7006: Parameter 'a' implicitly has an 'any' type.

376                 achievements={mockAchievements.filter(a => a.isCompleted).slice(0, 8)}
                                                          ~

client/src/pages/writer-motivation-dashboard.tsx:387:14 - error TS2304: Cannot find name 'mockGoals'.

387             {mockGoals.map((goal) => (
                 ~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:387:29 - error TS7006: Parameter 'goal' implicitly has an 'any' type.

387             {mockGoals.map((goal) => (
                                ~~~~

client/src/pages/writer-motivation-dashboard.tsx:418:14 - error TS2304: Cannot find name 'mockAchievements'.

418             {mockAchievements.map((achievement) => (
                 ~~~~~~~~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:418:36 - error TS7006: Parameter 'achievement' implicitly has an 'any' type.

418             {mockAchievements.map((achievement) => (
                                       ~~~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:439:16 - error TS2304: Cannot find name 'mockMotivationFeed'.

439               {mockMotivationFeed.map((post) => (
                   ~~~~~~~~~~~~~~~~~~

client/src/pages/writer-motivation-dashboard.tsx:439:40 - error TS7006: Parameter 'post' implicitly has an 'any' type.

439               {mockMotivationFeed.map((post) => (
                                           ~~~~

client/src/pages/writing-session-timer.tsx:171:25 - error TS2345: Argument of type 'Response' is not assignable to parameter of type 'SetStateAction<Partial<WritingSession> | null>'.
  Type 'Response' is not assignable to type 'Partial<WritingSession>'.
    Types of property 'status' are incompatible.
      Type 'number' is not assignable to type '"active" | "completed" | "cancelled" | undefined'.

171       setCurrentSession(response);
                            ~~~~~~~~

server/ai-personalities-engine.ts:211:56 - error TS18046: 'error' is of type 'unknown'.

211       throw new Error(`Failed to create personality: ${error.message}`);
                                                           ~~~~~

server/ai-personalities-engine.ts:239:70 - error TS18046: 'error' is of type 'unknown'.

239       throw new Error(`Failed to create personality from template: ${error.message}`);
                                                                         ~~~~~

server/ai-personalities-engine.ts:283:53 - error TS2339: Property 'text' does not exist on type 'ContentBlock'.
  Property 'text' does not exist on type 'ToolUseBlock'.

283       const assistantResponse = response.content[0].text;
                                                        ~~~~

server/ai-personalities-engine.ts:306:55 - error TS18046: 'error' is of type 'unknown'.

306       throw new Error(`Failed to generate response: ${error.message}`);
                                                          ~~~~~

server/ai-personalities-engine.ts:347:59 - error TS2339: Property 'text' does not exist on type 'ContentBlock'.
  Property 'text' does not exist on type 'ToolUseBlock'.

347       const improvements = JSON.parse(response.content[0].text);
                                                              ~~~~

server/ai-personalities-engine.ts:392:17 - error TS7006: Parameter 'c' implicitly has an 'any' type.

392         .filter(c => c.satisfactionScore)
                    ~

server/ai-personalities-engine.ts:393:14 - error TS7006: Parameter 'c' implicitly has an 'any' type.

393         .map(c => c.satisfactionScore);
                 ~

server/ai-personalities-engine.ts:396:39 - error TS7006: Parameter 'a' implicitly has an 'any' type.

396         ? satisfactionRatings.reduce((a, b) => a! + b!, 0)! / satisfactionRatings.length
                                          ~

server/ai-personalities-engine.ts:396:42 - error TS7006: Parameter 'b' implicitly has an 'any' type.

396         ? satisfactionRatings.reduce((a, b) => a! + b!, 0)! / satisfactionRatings.length
                                             ~

server/ai-personalities-engine.ts:399:50 - error TS7006: Parameter 'acc' implicitly has an 'any' type.

399       const contextTypes = conversations.reduce((acc, conv) => {
                                                     ~~~

server/ai-personalities-engine.ts:399:55 - error TS7006: Parameter 'conv' implicitly has an 'any' type.

399       const contextTypes = conversations.reduce((acc, conv) => {
                                                          ~~~~

server/ai-personalities-engine.ts:404:49 - error TS7006: Parameter 'ld' implicitly has an 'any' type.

404       const learningInsights = learningData.map(ld => ({
                                                    ~~

server/ai-service.ts:1638:9 - error TS2393: Duplicate function implementation.

1638   async generateContextAwareContent(user: User, request: ContextAwareContentRequest): Promise<ContextAwareContentResponse> {
             ~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/ai-service.ts:1802:9 - error TS2393: Duplicate function implementation.

1802   async performAdvancedGrammarCheckForUser(user: User, text: string): Promise<any> {
             ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/ai-service.ts:1876:9 - error TS2393: Duplicate function implementation.

1876   async generateContextAwareContent(user: User, request: any): Promise<any> {
             ~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/ai-service.ts:1952:9 - error TS2393: Duplicate function implementation.

1952   async performAdvancedGrammarCheckForUser(user: User, request: { text: string; level: string }): Promise<any> {
             ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/ai-service.ts:2030:9 - error TS2393: Duplicate function implementation.

2030   async generateContextAwareContent(user: User, request: any): Promise<any> {
             ~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/analytics-performance-optimizer.ts:1:10 - error TS2459: Module '"./storage"' declares 'db' locally, but it is not exported.

1 import { db } from './storage';
           ~~

  server/storage.ts:233:10
    233 import { db } from "./db";
                 ~~
    'db' is declared here.

server/auto-tag-service.ts:116:11 - error TS1345: An expression of type 'void' cannot be tested for truthiness.

116       if (tag) createdTags.push({ tag, field: 'theme' });
              ~~~

server/auto-tag-service.ts:122:11 - error TS1345: An expression of type 'void' cannot be tested for truthiness.

122       if (tag) createdTags.push({ tag, field: 'author' });
              ~~~

server/community-content-seeder.ts:95:50 - error TS7006: Parameter 's' implicitly has an 'any' type.

95     const pastSessions = insertedSessions.filter(s => s.status === 'ended');
                                                    ~

server/complete-book-clubs-service.ts:93:27 - error TS7006: Parameter 'club' implicitly has an 'any' type.

93       return clubs.filter(club => {
                             ~~~~

server/comprehensive-analytics-service.ts:166:28 - error TS2339: Property 'lastLoginAt' does not exist on type 'PgTableWithColumns<{ name: "users"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "users"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; ... 6 more ...; generated: undefined; }, {}, { ...; }>; ... 23 more ...; updatedAt: PgColu...'.

166           .where(gte(users.lastLoginAt, last24Hours));
                               ~~~~~~~~~~~

server/cross-platform-achievement-notifications.ts:3:3 - error TS2305: Module '"@shared/schema"' has no exported member 'enhancedNotifications'.

3   enhancedNotifications,
    ~~~~~~~~~~~~~~~~~~~~~

server/cross-platform-achievement-notifications.ts:8:3 - error TS2724: '"@shared/schema"' has no exported member named 'bookClubMembers'. Did you mean 'BookClubMembership'?

8   bookClubMembers,
    ~~~~~~~~~~~~~~~

server/cross-platform-achievement-notifications.ts:256:39 - error TS2339: Property 'createNotification' does not exist on type 'EnhancedNotificationService'.

256     await enhancedNotificationService.createNotification(userId, {
                                          ~~~~~~~~~~~~~~~~~~

server/cross-platform-achievement-notifications.ts:296:41 - error TS2339: Property 'createNotification' does not exist on type 'EnhancedNotificationService'.

296       await enhancedNotificationService.createNotification(notification.userId, {
                                            ~~~~~~~~~~~~~~~~~~

server/cross-platform-achievement-notifications.ts:447:5 - error TS2322: Type 'string' is not assignable to type '"high" | "low" | "medium" | "urgent"'.

447     return tierPriority[achievementData.tier as keyof typeof tierPriority] || 'medium';
        ~~~~~~

server/cross-platform-achievement-notifications.ts:573:28 - error TS7006: Parameter 'm' implicitly has an 'any' type.

573     return memberships.map(m => m.bookClubId.toString());
                               ~

server/cross-platform-achievement-notifications.ts:582:29 - error TS7006: Parameter 'p' implicitly has an 'any' type.

582     return partnerships.map(p => p.authorId === userId ? p.partnerId : p.authorId);
                                ~

server/cross-platform-achievement-notifications.ts:594:43 - error TS2339: Property 'createNotification' does not exist on type 'EnhancedNotificationService'.

594         await enhancedNotificationService.createNotification(member.userId, {
                                              ~~~~~~~~~~~~~~~~~~

server/cross-platform-achievement-notifications.ts:606:39 - error TS2339: Property 'createNotification' does not exist on type 'EnhancedNotificationService'.

606     await enhancedNotificationService.createNotification(partnerId, {
                                          ~~~~~~~~~~~~~~~~~~

server/dashboard-data-service.ts:102:28 - error TS7006: Parameter 'item' implicitly has an 'any' type.

102       ...monthlyGrowth.map(item => ({
                               ~~~~

server/dashboard-data-service.ts:146:31 - error TS7006: Parameter 'item' implicitly has an 'any' type.

146       ...tierDistribution.map(item => ({
                                  ~~~~

server/dashboard-data-service.ts:151:24 - error TS7006: Parameter 'item' implicitly has an 'any' type.

151       ...userTypes.map(item => ({
                           ~~~~

server/dashboard-data-service.ts:218:28 - error TS7006: Parameter 'item' implicitly has an 'any' type.

218       ...revenueByTier.map(item => ({
                               ~~~~

server/dashboard-data-service.ts:224:29 - error TS7006: Parameter 'item' implicitly has an 'any' type.

224       ...monthlyRevenue.map(item => ({
                                ~~~~

server/dashboard-data-service.ts:283:28 - error TS7006: Parameter 'item' implicitly has an 'any' type.

283       ...booksByStatus.map(item => ({
                               ~~~~

server/dashboard-data-service.ts:293:26 - error TS7006: Parameter 'book' implicitly has an 'any' type.

293       ...recentBooks.map(book => ({
                             ~~~~

server/dashboard-data-service.ts:360:28 - error TS7006: Parameter 'item' implicitly has an 'any' type.

360       ...authorsByTier.map(item => ({
                               ~~~~

server/dashboard-data-service.ts:439:40 - error TS7006: Parameter 'item' implicitly has an 'any' type.

439     const data = subscriptionStats.map(item => ({
                                           ~~~~

server/data-authenticity-validator.ts:215:30 - error TS2339: Property 'memberCount' does not exist on type 'PgTableWithColumns<{ name: "book_clubs"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "book_clubs"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; notNull: true; hasDefault: true; ... 6 more ...; generated: undefined; }, {}, {}>; ... 11 more ...; updatedAt: PgCo...'.

215       .where(sql`${bookClubs.memberCount} = 0 OR ${bookClubs.status} = 'inactive'`);
                                 ~~~~~~~~~~~

server/data-consistency-service.ts:15:35 - error TS2551: Property 'getFoundingMembersStats' does not exist on type 'DatabaseStorage'. Did you mean 'getFoundingMembers'?

15       const stats = await storage.getFoundingMembersStats();
                                     ~~~~~~~~~~~~~~~~~~~~~~~

  server/storage.ts:5224:14
    5224     const foundingReaders = await db
                      ~~~~~~~~~~~~~~~~~~
    'getFoundingMembers' is declared here.

server/data-consistency-service.ts:28:41 - error TS2339: Property 'getUserCount' does not exist on type 'DatabaseStorage'.

28         const userCount = await storage.getUserCount?.() || 0;
                                           ~~~~~~~~~~~~

server/enhanced-collaboration-ai.ts:113:53 - error TS18046: 'error' is of type 'unknown'.

113       throw new Error(`Failed to analyze session: ${error.message}`);
                                                        ~~~~~

server/enhanced-collaboration-ai.ts:162:56 - error TS2339: Property 'text' does not exist on type 'ContentBlock'.
  Property 'text' does not exist on type 'ToolUseBlock'.

162       const conflicts = JSON.parse(response.content[0].text);
                                                           ~~~~

server/enhanced-collaboration-ai.ts:220:58 - error TS2339: Property 'text' does not exist on type 'ContentBlock'.
  Property 'text' does not exist on type 'ToolUseBlock'.

220       const suggestions = JSON.parse(response.content[0].text);
                                                             ~~~~

server/enhanced-collaboration-ai.ts:280:62 - error TS2339: Property 'text' does not exist on type 'ContentBlock'.
  Property 'text' does not exist on type 'ToolUseBlock'.

280       const recommendations = JSON.parse(response.content[0].text);
                                                                 ~~~~

server/enhanced-collaboration-ai.ts:319:17 - error TS7006: Parameter 'i' implicitly has an 'any' type.

319         .filter(i => i.insightType === 'conflict_resolution')
                    ~

server/enhanced-collaboration-ai.ts:320:14 - error TS7006: Parameter 'i' implicitly has an 'any' type.

320         .map(i => ({
                 ~

server/enhanced-collaboration-ai.ts:327:17 - error TS7006: Parameter 'i' implicitly has an 'any' type.

327         .filter(i => i.insightType === 'style_analysis')
                    ~

server/enhanced-collaboration-ai.ts:328:14 - error TS7006: Parameter 'i' implicitly has an 'any' type.

328         .map(i => ({
                 ~

server/enhanced-collaboration-ai.ts:335:17 - error TS7006: Parameter 'i' implicitly has an 'any' type.

335         .filter(i => i.insightType === 'suggestion')
                    ~

server/enhanced-collaboration-ai.ts:336:14 - error TS7006: Parameter 'i' implicitly has an 'any' type.

336         .map(i => ({
                 ~

server/enhanced-collaboration-ai.ts:342:56 - error TS7006: Parameter 'insight' implicitly has an 'any' type.

342       const recentActivity = insights.slice(0, 10).map(insight => ({
                                                           ~~~~~~~

server/enhanced-notification-service.ts:452:11 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(left: PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>, right: string | SQLWrapper): SQL<...>', gave the following error.
    Argument of type 'Date' is not assignable to parameter of type 'string | SQLWrapper'.
  Overload 2 of 3, '(left: Aliased<Date>, right: Date | SQLWrapper): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is not assignable to parameter of type 'Aliased<Date>'.
      Type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is missing the following properties from type 'Aliased<Date>': sql, fieldAlias
  Overload 3 of 3, '(left: never, right: unknown): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is not assignable to parameter of type 'never'.

452           gte(userAnalytics.date, thirtyDaysAgo)
              ~~~


server/enhanced-notification-service.ts:480:17 - error TS2393: Duplicate function implementation.

480   private async calculateWeeklyGoalProgress(userId: string): Promise<number> {
                    ~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/enhanced-notification-service.ts:492:11 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(left: PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>, right: string | SQLWrapper): SQL<...>', gave the following error.
    Argument of type 'Date' is not assignable to parameter of type 'string | SQLWrapper'.
  Overload 2 of 3, '(left: Aliased<Date>, right: Date | SQLWrapper): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is not assignable to parameter of type 'Aliased<Date>'.
      Type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is missing the following properties from type 'Aliased<Date>': sql, fieldAlias
  Overload 3 of 3, '(left: never, right: unknown): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is not assignable to parameter of type 'never'.

492           gte(userAnalytics.date, weekAgo)
              ~~~


server/enhanced-notification-service.ts:505:17 - error TS2393: Duplicate function implementation.

505   private async generateNextWeekGoal(userId: string, thisWeekWords: number): Promise<string> {
                    ~~~~~~~~~~~~~~~~~~~~

server/enhanced-notification-service.ts:695:17 - error TS2393: Duplicate function implementation.

695   private async calculateWeeklyGoalProgress(userId: string): Promise<number> {
                    ~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/enhanced-notification-service.ts:717:11 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(left: PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>, right: string | SQLWrapper): SQL<...>', gave the following error.
    Argument of type 'Date' is not assignable to parameter of type 'string | SQLWrapper'.
  Overload 2 of 3, '(left: Aliased<Date>, right: Date | SQLWrapper): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is not assignable to parameter of type 'Aliased<Date>'.
      Type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is missing the following properties from type 'Aliased<Date>': sql, fieldAlias
  Overload 3 of 3, '(left: never, right: unknown): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is not assignable to parameter of type 'never'.

717           gte(userAnalytics.date, weekAgo)
              ~~~


server/enhanced-notification-service.ts:732:60 - error TS2345: Argument of type 'string | null' is not assignable to parameter of type 'string'.
  Type 'null' is not assignable to type 'string'.

732     if (!user || !['self_publisher', 'publisher'].includes(user.subscriptionTier)) {
                                                               ~~~~~~~~~~~~~~~~~~~~~

server/enhanced-notification-service.ts:779:60 - error TS2345: Argument of type 'string | null' is not assignable to parameter of type 'string'.
  Type 'null' is not assignable to type 'string'.

779     if (!user || !['self_publisher', 'publisher'].includes(user.subscriptionTier)) {
                                                               ~~~~~~~~~~~~~~~~~~~~~

server/enhanced-notification-service.ts:833:60 - error TS2345: Argument of type 'string | null' is not assignable to parameter of type 'string'.
  Type 'null' is not assignable to type 'string'.

833     if (!user || !['self_publisher', 'publisher'].includes(user.subscriptionTier)) {
                                                               ~~~~~~~~~~~~~~~~~~~~~

server/enhanced-notification-service.ts:881:12 - error TS7053: Element implicitly has an 'any' type because expression of type 'number' can't be used to index type '{ 100: string; 500: string; 1000: string; 2500: string; 5000: string; 10000: string; }'.
  No index signature with a parameter of type 'number' was found on type '{ 100: string; 500: string; 1000: string; 2500: string; 5000: string; 10000: string; }'.

881     return achievements[milestone] || "Outstanding revenue milestone reached!";
               ~~~~~~~~~~~~~~~~~~~~~~~

server/enhanced-notification-service.ts:910:17 - error TS2393: Duplicate function implementation.

910   private async generateNextWeekGoal(userId: string, currentWeekWords: number): Promise<string> {
                    ~~~~~~~~~~~~~~~~~~~~

server/enhanced-notification-service.ts:931:11 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(left: PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>, right: string | SQLWrapper): SQL<...>', gave the following error.
    Argument of type 'Date' is not assignable to parameter of type 'string | SQLWrapper'.
  Overload 2 of 3, '(left: Aliased<Date>, right: Date | SQLWrapper): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is not assignable to parameter of type 'Aliased<Date>'.
      Type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is missing the following properties from type 'Aliased<Date>': sql, fieldAlias
  Overload 3 of 3, '(left: never, right: unknown): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is not assignable to parameter of type 'never'.

931           gte(userAnalytics.date, thisMonth),
              ~~~


server/enhanced-notification-service.ts:932:11 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(left: PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>, right: string | SQLWrapper): SQL<...>', gave the following error.
    Argument of type 'Date' is not assignable to parameter of type 'string | SQLWrapper'.
  Overload 2 of 3, '(left: Aliased<Date>, right: Date | SQLWrapper): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is not assignable to parameter of type 'Aliased<Date>'.
      Type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is missing the following properties from type 'Aliased<Date>': sql, fieldAlias
  Overload 3 of 3, '(left: never, right: unknown): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is not assignable to parameter of type 'never'.

932           lte(userAnalytics.date, thisMonthEnd)
              ~~~


server/enhanced-notification-service.ts:938:11 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(left: PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>, right: string | SQLWrapper): SQL<...>', gave the following error.
    Argument of type 'Date' is not assignable to parameter of type 'string | SQLWrapper'.
  Overload 2 of 3, '(left: Aliased<Date>, right: Date | SQLWrapper): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is not assignable to parameter of type 'Aliased<Date>'.
      Type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is missing the following properties from type 'Aliased<Date>': sql, fieldAlias
  Overload 3 of 3, '(left: never, right: unknown): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is not assignable to parameter of type 'never'.

938           gte(userAnalytics.date, lastMonth),
              ~~~


server/enhanced-notification-service.ts:939:11 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(left: PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>, right: string | SQLWrapper): SQL<...>', gave the following error.
    Argument of type 'Date' is not assignable to parameter of type 'string | SQLWrapper'.
  Overload 2 of 3, '(left: Aliased<Date>, right: Date | SQLWrapper): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is not assignable to parameter of type 'Aliased<Date>'.
      Type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is missing the following properties from type 'Aliased<Date>': sql, fieldAlias
  Overload 3 of 3, '(left: never, right: unknown): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "date"; tableName: "user_analytics"; dataType: "string"; columnType: "PgDateString"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, {}>' is not assignable to parameter of type 'never'.

939           lte(userAnalytics.date, thisMonth)
              ~~~


server/enhanced-notification-service.ts:954:57 - error TS2339: Property 'notificationId' does not exist on type 'PgTableWithColumns<{ name: "notification_delivery"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "notification_delivery"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; ... 8 more ...; generated: undefined; }, {}, {}>; ... 9 more ...; createdAt: PgColumn<...>; }...'.

954       .innerJoin(notifications, eq(notificationDelivery.notificationId, notifications.id))
                                                            ~~~~~~~~~~~~~~

server/enhanced-notification-service.ts:958:36 - error TS2339: Property 'deliveredAt' does not exist on type 'PgTableWithColumns<{ name: "notification_delivery"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "notification_delivery"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; ... 8 more ...; generated: undefined; }, {}, {}>; ... 9 more ...; createdAt: PgColumn<...>; }...'.

958           gte(notificationDelivery.deliveredAt, monthStart)
                                       ~~~~~~~~~~~

server/enhanced-notification-service.ts:1113:39 - error TS18004: No value exists in scope for the shorthand property 'revenue'. Either declare one or provide an initializer.

1113               <div class="revenue">${{revenue}}</div>
                                           ~~~~~~~

server/enhanced-notification-service.ts:1117:35 - error TS18004: No value exists in scope for the shorthand property 'nextMilestone'. Either declare one or provide an initializer.

1117             <p>Next milestone: ${{nextMilestone}} - You're on track to achieve it!</p>
                                       ~~~~~~~~~~~~~

server/enhanced-predictive-analytics-service.ts:189:9 - error TS2554: Expected 3 arguments, but got 4.

189         user
            ~~~~

server/enhanced-predictive-analytics-service.ts:239:11 - error TS2353: Object literal may only specify known properties, and 'totalPredictions' does not exist in type '{ averageAccuracy: number; recentAccuracy: number; modelReliability: number; validationHistory: HistoricalValidation[]; }'.

239           totalPredictions: 247,
              ~~~~~~~~~~~~~~~~

  server/enhanced-predictive-analytics-service.ts:40:3
    40   historicalValidation: {
         ~~~~~~~~~~~~~~~~~~~~
    The expected type comes from property 'historicalValidation' which is declared here on type 'EnhancedPrediction'

server/enhanced-predictive-analytics-service.ts:242:9 - error TS2739: Type '{ shortTerm: { trend: string; strength: number; duration: number; }; mediumTerm: { trend: string; strength: number; duration: number; }; longTerm: { trend: string; strength: number; duration: number; }; }' is missing the following properties from type 'TrendAnalysis': breakpoints, correlations

242         trendAnalysis: {
            ~~~~~~~~~~~~~

  server/enhanced-predictive-analytics-service.ts:46:3
    46   trendAnalysis: TrendAnalysis;
         ~~~~~~~~~~~~~
    The expected type comes from property 'trendAnalysis' which is declared here on type 'EnhancedPrediction'

server/enhanced-predictive-analytics-service.ts:263:11 - error TS2353: Object literal may only specify known properties, and 'recommendations' does not exist in type '{ keyDrivers: string[]; riskFactors: string[]; opportunities: string[]; actionableRecommendations: string[]; }'.

263           recommendations: [
              ~~~~~~~~~~~~~~~

  server/enhanced-predictive-analytics-service.ts:47:3
    47   businessInsights: {
         ~~~~~~~~~~~~~~~~
    The expected type comes from property 'businessInsights' which is declared here on type 'EnhancedPrediction'

server/enhanced-predictive-analytics-service.ts:436:37 - error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ free: number; reader: number; author: number; self_publisher: number; publisher: number; }'.
  No index signature with a parameter of type 'string' was found on type '{ free: number; reader: number; author: number; self_publisher: number; publisher: number; }'.

436         const tierRev = tierUsers * tierPricing[tier];
                                        ~~~~~~~~~~~~~~~~~

server/enhanced-predictive-analytics-service.ts:437:9 - error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{}'.
  No index signature with a parameter of type 'string' was found on type '{}'.

437         tierRevenue[tier] = tierRev;
            ~~~~~~~~~~~~~~~~~

server/enhanced-predictive-analytics-service.ts:579:24 - error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ '1month': number; '3months': number; '6months': number; '1year': number; }'.
  No index signature with a parameter of type 'string' was found on type '{ '1month': number; '3months': number; '6months': number; '1year': number; }'.

579     const multiplier = timeMultipliers[timeframe] || 1.1;
                           ~~~~~~~~~~~~~~~~~~~~~~~~~~

server/enhanced-predictive-analytics-service.ts:765:11 - error TS2393: Duplicate function implementation.

765   private calculateStatisticalFallback(trainingData: any, type: string, timeframe: string): MLModelPrediction {
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/enhanced-predictive-analytics-service.ts:1013:11 - error TS2393: Duplicate function implementation.

1013   private calculateStatisticalFallback(trainingData: any, type: string, timeframe: string): MLModelPrediction {
               ~~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/enhanced-publishing-api.ts:104:74 - error TS2345: Argument of type '{ userId: string; pathType: "self_publishing" | "hybrid"; budget: number; bookId?: number | undefined; timeline?: any; marketingPlan?: any; }' is not assignable to parameter of type '{ userId: string; bookId?: number | undefined; pathType: "self_publishing" | "hybrid"; budget: number; timeline: any; marketingPlan?: any; }'.
  Property 'timeline' is optional in type '{ userId: string; pathType: "self_publishing" | "hybrid"; budget: number; bookId?: number | undefined; timeline?: any; marketingPlan?: any; }' but required in type '{ userId: string; bookId?: number | undefined; pathType: "self_publishing" | "hybrid"; budget: number; timeline: any; marketingPlan?: any; }'.

104       const result = await publishingService.createSelfPublishingProject(data);
                                                                             ~~~~

server/enhanced-publishing-api.ts:154:58 - error TS2345: Argument of type '{ description: string; deadline: Date; serviceType: string; projectId: number; providerId: number; clientId: string; requirements?: any; }' is not assignable to parameter of type '{ projectId: number; providerId: number; clientId: string; serviceType: string; description: string; deadline: Date; requirements: any; }'.
  Property 'requirements' is optional in type '{ description: string; deadline: Date; serviceType: string; projectId: number; providerId: number; clientId: string; requirements?: any; }' but required in type '{ projectId: number; providerId: number; clientId: string; serviceType: string; description: string; deadline: Date; requirements: any; }'.

154       const result = await publishingService.bookService(data);
                                                             ~~~~

server/enhanced-publishing-api.ts:371:38 - error TS2339: Property 'getUserPublishingProjects' does not exist on type 'DatabaseStorage'.

371       const projects = await storage.getUserPublishingProjects(userId);
                                         ~~~~~~~~~~~~~~~~~~~~~~~~~

server/enhanced-publishing-api.ts:372:42 - error TS2551: Property 'getUserSelfPublishingSubscription' does not exist on type 'DatabaseStorage'. Did you mean 'getSelfPublishingSubscription'?

372       const subscription = await storage.getUserSelfPublishingSubscription(userId);
                                             ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  server/storage.ts:3508:58
    3508       .where(eq(selfPublishingSubscriptions.userId, userId));
                                                                  ~~~~
    3509     return subscription;
         ~~~~~~~~~~~~~~~~~~~~~~~~
    'getSelfPublishingSubscription' is declared here.

server/enhanced-publishing-service.ts:80:49 - error TS7006: Parameter 's' implicitly has an 'any' type.

80           activeSubmissions: submissions.filter(s => s.status === 'submitted').length,
                                                   ~

server/enhanced-publishing-service.ts:105:42 - error TS2339: Property 'createPublishingProject' does not exist on type 'DatabaseStorage'.

105       const project = await this.storage.createPublishingProject({
                                             ~~~~~~~~~~~~~~~~~~~~~~~

server/enhanced-publishing-service.ts:133:44 - error TS2339: Property 'findServiceProviders' does not exist on type 'DatabaseStorage'.

133       const providers = await this.storage.findServiceProviders(criteria);
                                               ~~~~~~~~~~~~~~~~~~~~

server/enhanced-publishing-service.ts:136:45 - error TS7006: Parameter 'provider' implicitly has an 'any' type.

136       const rankedProviders = providers.map(provider => ({
                                                ~~~~~~~~

server/enhanced-publishing-service.ts:140:17 - error TS7006: Parameter 'a' implicitly has an 'any' type.

140       })).sort((a, b) => b.matchScore - a.matchScore);
                    ~

server/enhanced-publishing-service.ts:140:20 - error TS7006: Parameter 'b' implicitly has an 'any' type.

140       })).sort((a, b) => b.matchScore - a.matchScore);
                       ~

server/enhanced-publishing-service.ts:159:42 - error TS2339: Property 'createServiceBooking' does not exist on type 'DatabaseStorage'.

159       const booking = await this.storage.createServiceBooking({
                                             ~~~~~~~~~~~~~~~~~~~~

server/enhanced-publishing-service.ts:194:46 - error TS2339: Property 'createQueryLetter' does not exist on type 'DatabaseStorage'.

194       const queryLetter = await this.storage.createQueryLetter({
                                                 ~~~~~~~~~~~~~~~~~

server/enhanced-publishing-service.ts:214:41 - error TS2339: Property 'findLiteraryAgents' does not exist on type 'DatabaseStorage'.

214       const agents = await this.storage.findLiteraryAgents(criteria);
                                            ~~~~~~~~~~~~~~~~~~

server/enhanced-publishing-service.ts:217:39 - error TS7006: Parameter 'agent' implicitly has an 'any' type.

217       const rankedAgents = agents.map(agent => ({
                                          ~~~~~

server/enhanced-publishing-service.ts:220:17 - error TS7006: Parameter 'a' implicitly has an 'any' type.

220       })).sort((a, b) => b.matchScore - a.matchScore);
                    ~

server/enhanced-publishing-service.ts:220:20 - error TS7006: Parameter 'b' implicitly has an 'any' type.

220       })).sort((a, b) => b.matchScore - a.matchScore);
                       ~

server/enhanced-publishing-service.ts:238:45 - error TS2339: Property 'createQuerySubmission' does not exist on type 'DatabaseStorage'.

238       const submission = await this.storage.createQuerySubmission({
                                                ~~~~~~~~~~~~~~~~~~~~~

server/enhanced-publishing-service.ts:261:47 - error TS2339: Property 'getMarketIntelligence' does not exist on type 'DatabaseStorage'.

261       const intelligence = await this.storage.getMarketIntelligence(genre, subgenre);
                                                  ~~~~~~~~~~~~~~~~~~~~~

server/enhanced-publishing-service.ts:278:44 - error TS2551: Property 'getPublishingAnalytics' does not exist on type 'DatabaseStorage'. Did you mean 'getSelfPublishingAnalytics'?

278       const analytics = await this.storage.getPublishingAnalytics(userId, timeframe);
                                               ~~~~~~~~~~~~~~~~~~~~~~

  server/storage.ts:3055:9
    3055   async getSelfPublishingAnalytics(userId: string, bookId?: number, period?: string): Promise<SelfPublishingAnalytics[]> {
                 ~~~~~~~~~~~~~~~~~~~~~~~~~~
    'getSelfPublishingAnalytics' is declared here.

server/enhanced-publishing-service.ts:279:45 - error TS2339: Property 'getUserMarketData' does not exist on type 'DatabaseStorage'.

279       const marketData = await this.storage.getUserMarketData(userId);
                                                ~~~~~~~~~~~~~~~~~

server/enhanced-publishing-service.ts:303:45 - error TS2339: Property 'getBookMarketData' does not exist on type 'DatabaseStorage'.

303       const marketData = await this.storage.getBookMarketData(bookId);
                                                ~~~~~~~~~~~~~~~~~

server/enhanced-publishing-service.ts:304:47 - error TS2339: Property 'getBookSalesHistory' does not exist on type 'DatabaseStorage'.

304       const salesHistory = await this.storage.getBookSalesHistory(bookId);
                                                  ~~~~~~~~~~~~~~~~~~~

server/enhanced-publishing-service.ts:326:45 - error TS2339: Property 'getUserMarketData' does not exist on type 'DatabaseStorage'.

326       const marketData = await this.storage.getUserMarketData(userId);
                                                ~~~~~~~~~~~~~~~~~

server/enhanced-publishing-service.ts:374:12 - error TS7053: Element implicitly has an 'any' type because expression of type '"low_budget" | "medium_budget" | "high_budget"' can't be used to index type '{ low_budget: string[]; medium_budget: string[]; high_budget: string[]; } | { all_budgets: string[]; }'.
  Property 'low_budget' does not exist on type '{ low_budget: string[]; medium_budget: string[]; high_budget: string[]; } | { all_budgets: string[]; }'.

374     return templates[pathType as keyof typeof templates]?.[budgetCategory] || templates.self_publishing.low_budget;
               ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/enhanced-publishing-service.ts:410:49 - error TS7006: Parameter 'g' implicitly has an 'any' type.

410     const genreMatches = criteria.genres.filter(g => agent.genres.includes(g)).length;
                                                    ~

server/enhanced-reading-achievement-service.ts:194:34 - error TS2339: Property 'createdAt' does not exist on type 'PgTableWithColumns<{ name: "reading_mood_entries"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "reading_mood_entries"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; ... 8 more ...; generated: undefined; }, {}, {}>; ... 14 more ...; date: PgColumn<...>; }; dial...'.

194           gte(readingMoodEntries.createdAt, new Date(Date.now() - 24 * 60 * 60 * 1000))
                                     ~~~~~~~~~

server/enhanced-reading-achievement-service.ts:276:32 - error TS2339: Property 'createdAt' does not exist on type 'PgTableWithColumns<{ name: "reading_mood_entries"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "reading_mood_entries"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; ... 8 more ...; generated: undefined; }, {}, {}>; ... 14 more ...; date: PgColumn<...>; }; dial...'.

276         gte(readingMoodEntries.createdAt, new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
                                   ~~~~~~~~~

server/enhanced-reading-achievement-service.ts:281:43 - error TS7006: Parameter 'sum' implicitly has an 'any' type.

281       ? Math.round(recentSessions.reduce((sum, s) => sum + (s.pagesRead || 0), 0) / recentSessions.length)
                                              ~~~

server/enhanced-reading-achievement-service.ts:281:48 - error TS7006: Parameter 's' implicitly has an 'any' type.

281       ? Math.round(recentSessions.reduce((sum, s) => sum + (s.pagesRead || 0), 0) / recentSessions.length)
                                                   ~

server/enhanced-reading-achievement-service.ts:285:43 - error TS7006: Parameter 'sum' implicitly has an 'any' type.

285       ? Math.round(recentSessions.reduce((sum, s) => sum + (s.timeSpent || 0), 0) / recentSessions.length / 60)
                                              ~~~

server/enhanced-reading-achievement-service.ts:285:48 - error TS7006: Parameter 's' implicitly has an 'any' type.

285       ? Math.round(recentSessions.reduce((sum, s) => sum + (s.timeSpent || 0), 0) / recentSessions.length / 60)
                                                   ~

server/enhanced-reading-achievement-service.ts:290:52 - error TS7006: Parameter 'm' implicitly has an 'any' type.

290     const emotionalRange = new Set(moodEntries.map(m => m.mood)).size;
                                                       ~

server/enhanced-reading-achievement-service.ts:292:29 - error TS7006: Parameter 'sum' implicitly has an 'any' type.

292       ? moodEntries.reduce((sum, m) => sum + m.intensity, 0) / moodEntries.length
                                ~~~

server/enhanced-reading-achievement-service.ts:292:34 - error TS7006: Parameter 'm' implicitly has an 'any' type.

292       ? moodEntries.reduce((sum, m) => sum + m.intensity, 0) / moodEntries.length
                                     ~

server/enhanced-reading-achievement-service.ts:367:85 - error TS2554: Expected 2 arguments, but got 3.

367       const response = await aiService.generateContent(prompt, 'Claude-3-5-Sonnet', 'system');
                                                                                        ~~~~~~~~

server/enhanced-reading-achievement-service.ts:368:25 - error TS2345: Argument of type 'ContentGenerationResponse' is not assignable to parameter of type 'string'.

368       return JSON.parse(response);
                            ~~~~~~~~

server/enhanced-reading-achievement-service.ts:417:18 - error TS2538: Type 'null' cannot be used as an index type.

417       moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
                     ~~~~~~~~~~

server/enhanced-reading-achievement-service.ts:417:44 - error TS2538: Type 'null' cannot be used as an index type.

417       moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
                                               ~~~~~~~~~~

server/gamification-service.ts:332:41 - error TS2339: Property 'points' does not exist on type 'PgTableWithColumns<{ name: "user_points"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "user_points"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; notNull: true; hasDefault: true; ... 6 more ...; generated: undefined; }, {}, {}>; ... 10 more ...; updatedAt: Pg...'.

332         .select({ total: sum(userPoints.points) })
                                            ~~~~~~

server/gamification-service.ts:352:41 - error TS2339: Property 'points' does not exist on type 'PgTableWithColumns<{ name: "user_points"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "user_points"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; notNull: true; hasDefault: true; ... 6 more ...; generated: undefined; }, {}, {}>; ... 10 more ...; updatedAt: Pg...'.

352         .select({ total: sum(userPoints.points) })
                                            ~~~~~~

server/gamification-service.ts:375:41 - error TS2339: Property 'points' does not exist on type 'PgTableWithColumns<{ name: "user_points"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "user_points"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; notNull: true; hasDefault: true; ... 6 more ...; generated: undefined; }, {}, {}>; ... 10 more ...; updatedAt: Pg...'.

375         .select({ total: sum(userPoints.points) })
                                            ~~~~~~

server/googleAuth.ts:27:63 - error TS2345: Argument of type 'null' is not assignable to parameter of type 'false | User | undefined'.

27         return done(new Error("No email provided by Google"), null);
                                                                 ~~~~

server/googleAuth.ts:52:26 - error TS2345: Argument of type 'null' is not assignable to parameter of type 'false | User | undefined'.

52       return done(error, null);
                            ~~~~

server/notification-service.ts:134:14 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(left: PgColumn<{ name: "user_id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>, right: string | SQLWrapper): SQL<...>', gave the following error.
    Argument of type 'number' is not assignable to parameter of type 'string | SQLWrapper'.
  Overload 2 of 3, '(left: Aliased<number>, right: number | SQLWrapper): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "user_id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'Aliased<number>'.
      Type 'PgColumn<{ name: "user_id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is missing the following properties from type 'Aliased<number>': sql, fieldAlias
  Overload 3 of 3, '(left: never, right: unknown): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "user_id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'never'.

134       .where(eq(notifications.userId, parseInt(userId.toString())))
                 ~~


server/notification-service.ts:157:39 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

157     const result = await this.storage.db
                                          ~~

server/notification-service.ts:160:56 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(left: PgColumn<{ name: "user_id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>, right: string | SQLWrapper): SQL<...>', gave the following error.
    Argument of type 'number' is not assignable to parameter of type 'string | SQLWrapper'.
  Overload 2 of 3, '(left: Aliased<number>, right: number | SQLWrapper): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "user_id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'Aliased<number>'.
      Type 'PgColumn<{ name: "user_id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is missing the following properties from type 'Aliased<number>': sql, fieldAlias
  Overload 3 of 3, '(left: never, right: unknown): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "user_id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'never'.

160       .where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)));
                                                           ~~


server/notification-service.ts:169:39 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

169     const result = await this.storage.db
                                          ~~

server/notification-service.ts:172:14 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(left: PgColumn<{ name: "user_id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>, right: string | SQLWrapper): SQL<...>', gave the following error.
    Argument of type 'number' is not assignable to parameter of type 'string | SQLWrapper'.
  Overload 2 of 3, '(left: Aliased<number>, right: number | SQLWrapper): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "user_id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'Aliased<number>'.
      Type 'PgColumn<{ name: "user_id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is missing the following properties from type 'Aliased<number>': sql, fieldAlias
  Overload 3 of 3, '(left: never, right: unknown): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "user_id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'never'.

172       .where(eq(notifications.userId, userId));
                 ~~


server/notification-service.ts:181:41 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

181     const settings = await this.storage.db
                                            ~~

server/notification-service.ts:184:14 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(left: PgColumn<{ name: "user_id"; tableName: "user_notification_settings"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; ... 5 more ...; generated: undefined; }, {}, { ...; }>, right: string | SQLWrapper): SQL<...>', gave the following error.
    Argument of type 'number' is not assignable to parameter of type 'string | SQLWrapper'.
  Overload 2 of 3, '(left: Aliased<number>, right: number | SQLWrapper): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "user_id"; tableName: "user_notification_settings"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; ... 5 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'Aliased<number>'.
      Type 'PgColumn<{ name: "user_id"; tableName: "user_notification_settings"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; ... 5 more ...; generated: undefined; }, {}, { ...; }>' is missing the following properties from type 'Aliased<number>': sql, fieldAlias
  Overload 3 of 3, '(left: never, right: unknown): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "user_id"; tableName: "user_notification_settings"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; ... 5 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'never'.

184       .where(eq(userNotificationSettings.userId, userId))
                 ~~


server/notification-service.ts:221:26 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

221       await this.storage.db
                             ~~

server/notification-service.ts:460:39 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

460     const result = await this.storage.db
                                          ~~

server/notification-service.ts:464:9 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(left: PgColumn<{ name: "user_id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>, right: string | SQLWrapper): SQL<...>', gave the following error.
    Argument of type 'number' is not assignable to parameter of type 'string | SQLWrapper'.
  Overload 2 of 3, '(left: Aliased<number>, right: number | SQLWrapper): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "user_id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'Aliased<number>'.
      Type 'PgColumn<{ name: "user_id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is missing the following properties from type 'Aliased<number>': sql, fieldAlias
  Overload 3 of 3, '(left: never, right: unknown): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "user_id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'never'.

464         eq(notifications.userId, userId),
            ~~


server/notification-service.ts:491:42 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

491     const scheduled = await this.storage.db
                                             ~~

server/notification-service.ts:504:28 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

504         await this.storage.db
                               ~~

server/payment-management-service.ts:15:3 - error TS2322: Type '"2023-10-16"' is not assignable to type '"2025-07-30.basil"'.

15   apiVersion: '2023-10-16',
     ~~~~~~~~~~

server/payment-management-service.ts:112:7 - error TS2353: Object literal may only specify known properties, and 'billingCycle' does not exist in type '{ userId: string; planId: number; id?: number | undefined; stripeCustomerId?: string | null | undefined; stripeSubscriptionId?: string | null | undefined; createdAt?: Date | null | undefined; ... 6 more ...; trialEnd?: Date | ... 1 more ... | undefined; }'.

112       billingCycle,
          ~~~~~~~~~~~~

server/payment-management-service.ts:113:55 - error TS2339: Property 'current_period_start' does not exist on type 'Response<Subscription>'.

113       currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
                                                          ~~~~~~~~~~~~~~~~~~~~

server/payment-management-service.ts:114:53 - error TS2339: Property 'current_period_end' does not exist on type 'Response<Subscription>'.

114       currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000)
                                                        ~~~~~~~~~~~~~~~~~~

server/payment-management-service.ts:118:42 - error TS2339: Property 'payment_intent' does not exist on type 'Invoice'.

118     const paymentIntent = latestInvoice?.payment_intent as Stripe.PaymentIntent;
                                             ~~~~~~~~~~~~~~

server/payment-management-service.ts:149:19 - error TS2769: No overload matches this call.
  Overload 1 of 2, '(userId: string, tier: string, stripeCustomerId?: string | undefined, stripeSubscriptionId?: string | undefined): Promise<{ id: string; email: string | null; password: string | null; ... 21 more ...; emailNotifications: boolean | null; }>', gave the following error.
    Argument of type '{ planId: number; billingCycle: "monthly" | "yearly"; }' is not assignable to parameter of type 'string'.
  Overload 2 of 2, '(userId: string, updates: Partial<{ userId: string; planId: number; id?: number | undefined; stripeCustomerId?: string | null | undefined; stripeSubscriptionId?: string | null | undefined; createdAt?: Date | ... 1 more ... | undefined; ... 6 more ...; trialEnd?: Date | ... 1 more ... | undefined; }>): Promise<...>', gave the following error.
    Object literal may only specify known properties, and 'billingCycle' does not exist in type 'Partial<{ userId: string; planId: number; id?: number | undefined; stripeCustomerId?: string | null | undefined; stripeSubscriptionId?: string | null | undefined; createdAt?: Date | null | undefined; ... 6 more ...; trialEnd?: Date | ... 1 more ... | undefined; }>'.

149     await storage.updateUserSubscription(userId, {
                      ~~~~~~~~~~~~~~~~~~~~~~


server/payment-management-service.ts:191:19 - error TS2769: No overload matches this call.
  Overload 1 of 2, '(userId: string, tier: string, stripeCustomerId?: string | undefined, stripeSubscriptionId?: string | undefined): Promise<{ id: string; email: string | null; password: string | null; ... 21 more ...; emailNotifications: boolean | null; }>', gave the following error.
    Argument of type '{ planId: number; billingCycle: "monthly" | "yearly"; pendingDowngrade: boolean; }' is not assignable to parameter of type 'string'.
  Overload 2 of 2, '(userId: string, updates: Partial<{ userId: string; planId: number; id?: number | undefined; stripeCustomerId?: string | null | undefined; stripeSubscriptionId?: string | null | undefined; createdAt?: Date | ... 1 more ... | undefined; ... 6 more ...; trialEnd?: Date | ... 1 more ... | undefined; }>): Promise<...>', gave the following error.
    Object literal may only specify known properties, and 'billingCycle' does not exist in type 'Partial<{ userId: string; planId: number; id?: number | undefined; stripeCustomerId?: string | null | undefined; stripeSubscriptionId?: string | null | undefined; createdAt?: Date | null | undefined; ... 6 more ...; trialEnd?: Date | ... 1 more ... | undefined; }>'.

191     await storage.updateUserSubscription(userId, {
                      ~~~~~~~~~~~~~~~~~~~~~~


server/payment-management-service.ts:227:19 - error TS2769: No overload matches this call.
  Overload 1 of 2, '(userId: string, tier: string, stripeCustomerId?: string | undefined, stripeSubscriptionId?: string | undefined): Promise<{ id: string; email: string | null; password: string | null; ... 21 more ...; emailNotifications: boolean | null; }>', gave the following error.
    Argument of type '{ status: string; cancellationReason: string | undefined; }' is not assignable to parameter of type 'string'.
  Overload 2 of 2, '(userId: string, updates: Partial<{ userId: string; planId: number; id?: number | undefined; stripeCustomerId?: string | null | undefined; stripeSubscriptionId?: string | null | undefined; createdAt?: Date | ... 1 more ... | undefined; ... 6 more ...; trialEnd?: Date | ... 1 more ... | undefined; }>): Promise<...>', gave the following error.
    Object literal may only specify known properties, and 'cancellationReason' does not exist in type 'Partial<{ userId: string; planId: number; id?: number | undefined; stripeCustomerId?: string | null | undefined; stripeSubscriptionId?: string | null | undefined; createdAt?: Date | null | undefined; ... 6 more ...; trialEnd?: Date | ... 1 more ... | undefined; }>'.

227     await storage.updateUserSubscription(userId, {
                      ~~~~~~~~~~~~~~~~~~~~~~


server/payment-management-service.ts:312:5 - error TS2322: Type '{ id: string | undefined; date: Date; amount: number; status: string; description: string; invoiceUrl: string | undefined; }[]' is not assignable to type 'BillingHistory[]'.
  Type '{ id: string | undefined; date: Date; amount: number; status: string; description: string; invoiceUrl: string | undefined; }' is not assignable to type 'BillingHistory'.
    Types of property 'id' are incompatible.
      Type 'string | undefined' is not assignable to type 'string'.
        Type 'undefined' is not assignable to type 'string'.

312     return invoices.data.map(invoice => ({
        ~~~~~~

server/payment-management-service.ts:334:78 - error TS2554: Expected 2 arguments, but got 4.

334     const aiUsage = await storage.getUsageTracking(userId, 'ai_generations', 'monthly', currentPeriodStart);
                                                                                 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/payment-management-service.ts:335:28 - error TS2339: Property 'usage' does not exist on type '{ id: number; userId: string; period: string; lastUpdated: Date | null; booksPublished: number | null; storageUsed: number | null; subscriptionId: number; periodStart: Date; periodEnd: Date; aiQueriesUsed: number | null; readerEngagements: number | null; }'.

335     if (aiUsage && aiUsage.usage > plan.usageLimits.aiGenerations) {
                               ~~~~~

server/payment-management-service.ts:336:31 - error TS2339: Property 'usage' does not exist on type '{ id: number; userId: string; period: string; lastUpdated: Date | null; booksPublished: number | null; storageUsed: number | null; subscriptionId: number; periodStart: Date; periodEnd: Date; aiQueriesUsed: number | null; readerEngagements: number | null; }'.

336       const overage = aiUsage.usage - plan.usageLimits.aiGenerations;
                                  ~~~~~

server/payment-management-service.ts:340:24 - error TS2339: Property 'usage' does not exist on type '{ id: number; userId: string; period: string; lastUpdated: Date | null; booksPublished: number | null; storageUsed: number | null; subscriptionId: number; periodStart: Date; periodEnd: Date; aiQueriesUsed: number | null; readerEngagements: number | null; }'.

340         usage: aiUsage.usage,
                           ~~~~~

server/payment-management-service.ts:347:79 - error TS2554: Expected 2 arguments, but got 4.

347     const storageUsage = await storage.getUsageTracking(userId, 'storage_gb', 'monthly', currentPeriodStart);
                                                                                  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/payment-management-service.ts:348:38 - error TS2339: Property 'usage' does not exist on type '{ id: number; userId: string; period: string; lastUpdated: Date | null; booksPublished: number | null; storageUsed: number | null; subscriptionId: number; periodStart: Date; periodEnd: Date; aiQueriesUsed: number | null; readerEngagements: number | null; }'.

348     if (storageUsage && storageUsage.usage > plan.usageLimits.storageGB) {
                                         ~~~~~

server/payment-management-service.ts:349:36 - error TS2339: Property 'usage' does not exist on type '{ id: number; userId: string; period: string; lastUpdated: Date | null; booksPublished: number | null; storageUsed: number | null; subscriptionId: number; periodStart: Date; periodEnd: Date; aiQueriesUsed: number | null; readerEngagements: number | null; }'.

349       const overage = storageUsage.usage - plan.usageLimits.storageGB;
                                       ~~~~~

server/payment-management-service.ts:353:29 - error TS2339: Property 'usage' does not exist on type '{ id: number; userId: string; period: string; lastUpdated: Date | null; booksPublished: number | null; storageUsed: number | null; subscriptionId: number; periodStart: Date; periodEnd: Date; aiQueriesUsed: number | null; readerEngagements: number | null; }'.

353         usage: storageUsage.usage,
                                ~~~~~

server/payment-management-service.ts:385:43 - error TS2769: No overload matches this call.
  Overload 1 of 2, '(id: string, params?: InvoiceFinalizeInvoiceParams | undefined, options?: RequestOptions | undefined): Promise<Response<Invoice>>', gave the following error.
    Argument of type 'string | undefined' is not assignable to parameter of type 'string'.
      Type 'undefined' is not assignable to type 'string'.
  Overload 2 of 2, '(id: string, options?: RequestOptions | undefined): Promise<Response<Invoice>>', gave the following error.
    Argument of type 'string | undefined' is not assignable to parameter of type 'string'.
      Type 'undefined' is not assignable to type 'string'.

385     await stripe.invoices.finalizeInvoice(invoice.id);
                                              ~~~~~~~~~~


server/payment-management-service.ts:434:9 - error TS2353: Object literal may only specify known properties, and 'promotion_code' does not exist in type 'SubscriptionUpdateParams'.

434         promotion_code: promotionCodes.data[0].id,
            ~~~~~~~~~~~~~~

server/platform-analytics-api.ts:39:47 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response, next: any) => Response<any, Record<string, any>> | undefined' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response, next: any) => Response<any, Record<string, any>> | undefined' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string; platformRole?: string | undefined; subscriptionTier?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string; platformRole?: string | undefined; subscriptionTier?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.

39   app.get('/api/platform-admin/metrics/live', requirePlatformOwner, async (req: AuthenticatedRequest, res: Response) => {
                                                 ~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/platform-analytics-api.ts:57:55 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response, next: any) => Response<any, Record<string, any>> | undefined' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response, next: any) => Response<any, Record<string, any>> | undefined' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string; platformRole?: string | undefined; subscriptionTier?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string; platformRole?: string | undefined; subscriptionTier?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.

57   app.get('/api/platform-admin/metrics/users/active', requirePlatformOwner, async (req: AuthenticatedRequest, res: Response) => {
                                                         ~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/platform-analytics-api.ts:75:23 - error TS2551: Property 'isFoundingMember' does not exist on type 'PgTableWithColumns<{ name: "users"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "users"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; ... 6 more ...; generated: undefined; }, {}, { ...; }>; ... 23 more ...; updatedAt: PgColu...'. Did you mean 'isFoundingReader'?

75           sql`${users.isFoundingMember} = true OR ${users.isFoundingAuthor} = true OR ${users.isFoundingReader} = true`
                         ~~~~~~~~~~~~~~~~

server/platform-analytics-api.ts:94:38 - error TS7006: Parameter 'tier' implicitly has an 'any' type.

94         usersByTier: usersByTier.map(tier => ({
                                        ~~~~

server/platform-analytics-api.ts:114:55 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response, next: any) => Response<any, Record<string, any>> | undefined' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response, next: any) => Response<any, Record<string, any>> | undefined' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string; platformRole?: string | undefined; subscriptionTier?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string; platformRole?: string | undefined; subscriptionTier?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.

114   app.get('/api/platform-admin/metrics/revenue/live', requirePlatformOwner, async (req: AuthenticatedRequest, res: Response) => {
                                                          ~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/platform-analytics-api.ts:144:55 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response, next: any) => Response<any, Record<string, any>> | undefined' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response, next: any) => Response<any, Record<string, any>> | undefined' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string; platformRole?: string | undefined; subscriptionTier?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string; platformRole?: string | undefined; subscriptionTier?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.

144   app.get('/api/platform-admin/metrics/content/live', requirePlatformOwner, async (req: AuthenticatedRequest, res: Response) => {
                                                          ~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/platform-analytics-api.ts:196:42 - error TS7006: Parameter 'status' implicitly has an 'any' type.

196         booksByStatus: booksByStatus.map(status => ({
                                             ~~~~~~

server/platform-analytics-api.ts:201:36 - error TS7006: Parameter 'author' implicitly has an 'any' type.

201         topAuthors: topAuthors.map(author => ({
                                       ~~~~~~

server/platform-analytics-api.ts:222:56 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response, next: any) => Response<any, Record<string, any>> | undefined' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response, next: any) => Response<any, Record<string, any>> | undefined' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string; platformRole?: string | undefined; subscriptionTier?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string; platformRole?: string | undefined; subscriptionTier?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.

222   app.get('/api/platform-admin/metrics/system/health', requirePlatformOwner, async (req: AuthenticatedRequest, res: Response) => {
                                                           ~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/platform-analytics-api.ts:272:52 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response, next: any) => Response<any, Record<string, any>> | undefined' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response, next: any) => Response<any, Record<string, any>> | undefined' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string; platformRole?: string | undefined; subscriptionTier?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string; platformRole?: string | undefined; subscriptionTier?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.

272   app.get('/api/platform-admin/dashboard/summary', requirePlatformOwner, async (req: AuthenticatedRequest, res: Response) => {
                                                       ~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/platform-analytics-api.ts:282:27 - error TS2551: Property 'isFoundingMember' does not exist on type 'PgTableWithColumns<{ name: "users"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "users"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; ... 6 more ...; generated: undefined; }, {}, { ...; }>; ... 23 more ...; updatedAt: PgColu...'. Did you mean 'isFoundingReader'?

282               sql`${users.isFoundingMember} = true OR ${users.isFoundingAuthor} = true OR ${users.isFoundingReader} = true`
                              ~~~~~~~~~~~~~~~~

server/platform-analytics-api.ts:389:54 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response, next: any) => Response<any, Record<string, any>> | undefined' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response, next: any) => Response<any, Record<string, any>> | undefined' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string; platformRole?: string | undefined; subscriptionTier?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string; platformRole?: string | undefined; subscriptionTier?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.

389   app.get('/api/platform-admin/analytics/subscribe', requirePlatformOwner, (req: AuthenticatedRequest, res: Response) => {
                                                         ~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/predictive-achievement-analytics.ts:148:11 - error TS7022: 'readingSessions' implicitly has type 'any' because it does not have a type annotation and is referenced directly or indirectly in its own initializer.

148     const readingSessions = await db
              ~~~~~~~~~~~~~~~

server/predictive-achievement-analytics.ts:150:13 - error TS2448: Block-scoped variable 'readingSessions' used before its declaration.

150       .from(readingSessions)
                ~~~~~~~~~~~~~~~

  server/predictive-achievement-analytics.ts:148:11
    148     const readingSessions = await db
                  ~~~~~~~~~~~~~~~
    'readingSessions' is declared here.

server/predictive-achievement-analytics.ts:152:12 - error TS2448: Block-scoped variable 'readingSessions' used before its declaration.

152         eq(readingSessions.userId, userId),
               ~~~~~~~~~~~~~~~

  server/predictive-achievement-analytics.ts:148:11
    148     const readingSessions = await db
                  ~~~~~~~~~~~~~~~
    'readingSessions' is declared here.

server/predictive-achievement-analytics.ts:153:13 - error TS2448: Block-scoped variable 'readingSessions' used before its declaration.

153         gte(readingSessions.sessionStart, new Date(Date.now() - 60 * 24 * 60 * 60 * 1000)) // 60 days
                ~~~~~~~~~~~~~~~

  server/predictive-achievement-analytics.ts:148:11
    148     const readingSessions = await db
                  ~~~~~~~~~~~~~~~
    'readingSessions' is declared here.

server/predictive-achievement-analytics.ts:157:11 - error TS7022: 'writingSessions' implicitly has type 'any' because it does not have a type annotation and is referenced directly or indirectly in its own initializer.

157     const writingSessions = await db
              ~~~~~~~~~~~~~~~

server/predictive-achievement-analytics.ts:159:13 - error TS2448: Block-scoped variable 'writingSessions' used before its declaration.

159       .from(writingSessions)
                ~~~~~~~~~~~~~~~

  server/predictive-achievement-analytics.ts:157:11
    157     const writingSessions = await db
                  ~~~~~~~~~~~~~~~
    'writingSessions' is declared here.

server/predictive-achievement-analytics.ts:161:12 - error TS2448: Block-scoped variable 'writingSessions' used before its declaration.

161         eq(writingSessions.userId, userId),
               ~~~~~~~~~~~~~~~

  server/predictive-achievement-analytics.ts:157:11
    157     const writingSessions = await db
                  ~~~~~~~~~~~~~~~
    'writingSessions' is declared here.

server/predictive-achievement-analytics.ts:162:13 - error TS2448: Block-scoped variable 'writingSessions' used before its declaration.

162         gte(writingSessions.startTime, new Date(Date.now() - 60 * 24 * 60 * 60 * 1000))
                ~~~~~~~~~~~~~~~

  server/predictive-achievement-analytics.ts:157:11
    157     const writingSessions = await db
                  ~~~~~~~~~~~~~~~
    'writingSessions' is declared here.

server/predictive-achievement-analytics.ts:177:70 - error TS7006: Parameter 's' implicitly has an 'any' type.

177       preferredTimes: this.analyzePreferredTimes(readingSessions.map(s => s.sessionStart)),
                                                                         ~

server/predictive-achievement-analytics.ts:178:76 - error TS7006: Parameter 's' implicitly has an 'any' type.

178       consistencyScore: this.calculateConsistencyScore(readingSessions.map(s => s.sessionStart)),
                                                                               ~

server/predictive-achievement-analytics.ts:186:73 - error TS7006: Parameter 's' implicitly has an 'any' type.

186       productivityTimes: this.analyzePreferredTimes(writingSessions.map(s => s.startTime)),
                                                                            ~

server/predictive-achievement-analytics.ts:187:72 - error TS7006: Parameter 's' implicitly has an 'any' type.

187       streakTendency: this.calculateStreakTendency(writingSessions.map(s => s.startTime)),
                                                                           ~

server/predictive-achievement-analytics.ts:280:83 - error TS2554: Expected 2 arguments, but got 3.

280     const response = await aiService.generateContent(prompt, 'Claude-3-5-Sonnet', 'system');
                                                                                      ~~~~~~~~

server/predictive-achievement-analytics.ts:281:37 - error TS2345: Argument of type 'ContentGenerationResponse' is not assignable to parameter of type 'string'.

281     const aiPrediction = JSON.parse(response);
                                        ~~~~~~~~

server/predictive-analytics-service.ts:80:42 - error TS2304: Cannot find name 'predictions'.

80     const [prediction] = await db.insert(predictions).values({
                                            ~~~~~~~~~~~

server/predictive-analytics-service.ts:110:47 - error TS2304: Cannot find name 'readerBehaviorPatterns'.

110     const [behaviorPattern] = await db.insert(readerBehaviorPatterns).values({
                                                  ~~~~~~~~~~~~~~~~~~~~~~

server/predictive-analytics-service.ts:141:48 - error TS2304: Cannot find name 'contentPerformanceScores'.

141     const [performanceScore] = await db.insert(contentPerformanceScores).values({
                                                   ~~~~~~~~~~~~~~~~~~~~~~~~

server/predictive-analytics-service.ts:177:47 - error TS2304: Cannot find name 'marketTrendAnalysis'.

177       const [trendAnalysis] = await db.insert(marketTrendAnalysis).values({
                                                  ~~~~~~~~~~~~~~~~~~~

server/predictive-analytics-service.ts:355:13 - error TS2304: Cannot find name 'predictiveModels'.

355       .from(predictiveModels)
                ~~~~~~~~~~~~~~~~

server/predictive-analytics-service.ts:356:17 - error TS2304: Cannot find name 'predictiveModels'.

356       .where(eq(predictiveModels.modelType, modelType))
                    ~~~~~~~~~~~~~~~~

server/predictive-analytics-service.ts:363:40 - error TS2304: Cannot find name 'predictiveModels'.

363     const [newModel] = await db.insert(predictiveModels).values({
                                           ~~~~~~~~~~~~~~~~

server/predictive-analytics-service.ts:441:13 - error TS2304: Cannot find name 'readingProgress'.

441       .from(readingProgress)
                ~~~~~~~~~~~~~~~

server/predictive-analytics-service.ts:443:12 - error TS2304: Cannot find name 'readingProgress'.

443         eq(readingProgress.userId, userId),
               ~~~~~~~~~~~~~~~

server/predictive-analytics-service.ts:444:13 - error TS2304: Cannot find name 'readingProgress'.

444         gte(readingProgress.lastReadAt, cutoffDate)
                ~~~~~~~~~~~~~~~

server/predictive-analytics-service.ts:474:13 - error TS2304: Cannot find name 'contentPerformanceScores'.

474       .from(contentPerformanceScores)
                ~~~~~~~~~~~~~~~~~~~~~~~~

server/predictive-analytics-service.ts:475:17 - error TS2304: Cannot find name 'contentPerformanceScores'.

475       .where(eq(contentPerformanceScores.contentType, contentType))
                    ~~~~~~~~~~~~~~~~~~~~~~~~

server/predictive-analytics-service.ts:476:21 - error TS2304: Cannot find name 'contentPerformanceScores'.

476       .orderBy(desc(contentPerformanceScores.performanceScore))
                        ~~~~~~~~~~~~~~~~~~~~~~~~

server/publishing-ecosystem-service.ts:24:9 - error TS2353: Object literal may only specify known properties, and 'ownerId' does not exist in type '{ name: string; type: string; slug: string; billingEmail: string; domain?: string | null | undefined; subscriptionTier?: string | undefined; subscriptionStatus?: string | undefined; stripeCustomerId?: string | ... 1 more ... | undefined; stripeSubscriptionId?: string | ... 1 more ... | undefined; settings?: Json | u...'.

24         ownerId: data.ownerId,
           ~~~~~~~

server/publishing-ecosystem-service.ts:161:57 - error TS2339: Property 'content' does not exist on type '{ id: number; createdAt: Date | null; title: string; visibility: string | null; description: string | null; status: string | null; submittedAt: Date | null; author: string; ... 19 more ...; marketplaceStatus: string | null; }'.

161           lengthFactor: this.calculateLengthFactor(book.content?.length || 0),
                                                            ~~~~~~~

server/publishing-ecosystem-service.ts:285:12 - error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ romance: { peak: string; low: string; }; mystery: { peak: string; low: string; }; fantasy: { peak: string; low: string; }; business: { peak: string; low: string; }; }'.
  No index signature with a parameter of type 'string' was found on type '{ romance: { peak: string; low: string; }; mystery: { peak: string; low: string; }; fantasy: { peak: string; low: string; }; business: { peak: string; low: string; }; }'.

285     return seasonalData[genre.toLowerCase()] || { peak: 'Variable', low: 'Variable' };
               ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/publishing-ecosystem-service.ts:298:12 - error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ romance: number; mystery: number; fantasy: number; science_fiction: number; business: number; self_help: number; biography: number; }'.
  No index signature with a parameter of type 'string' was found on type '{ romance: number; mystery: number; fantasy: number; science_fiction: number; business: number; self_help: number; biography: number; }'.

298     return genrePricing[genre.toLowerCase()] || 4.99;
               ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/quote-streak-service.ts:17:61 - error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.

17       const userStories = await storage.getUserPhotoStories(userId);
                                                               ~~~~~~

server/realtime-collaboration-service.ts:218:21 - error TS2339: Property 'updateDocumentCollaboratorStatus' does not exist on type 'DatabaseStorage'.

218       await storage.updateDocumentCollaboratorStatus(
                        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/realtime-collaboration-service.ts:226:38 - error TS2339: Property 'getCollaborativeDocument' does not exist on type 'DatabaseStorage'.

226       const document = await storage.getCollaborativeDocument(message.documentId);
                                         ~~~~~~~~~~~~~~~~~~~~~~~~

server/realtime-collaboration-service.ts:263:21 - error TS2339: Property 'updateDocumentCollaboratorStatus' does not exist on type 'DatabaseStorage'.

263       await storage.updateDocumentCollaboratorStatus(
                        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/realtime-collaboration-service.ts:294:40 - error TS2339: Property 'applyDocumentEdit' does not exist on type 'DatabaseStorage'.

294       const newVersion = await storage.applyDocumentEdit({
                                           ~~~~~~~~~~~~~~~~~

server/realtime-collaboration-service.ts:339:21 - error TS2339: Property 'updateCollaboratorCursor' does not exist on type 'DatabaseStorage'.

339       await storage.updateCollaboratorCursor(
                        ~~~~~~~~~~~~~~~~~~~~~~~~

server/realtime-collaboration-service.ts:396:37 - error TS2339: Property 'createDocumentComment' does not exist on type 'DatabaseStorage'.

396       const comment = await storage.createDocumentComment({
                                        ~~~~~~~~~~~~~~~~~~~~~

server/realtime-collaboration-service.ts:441:21 - error TS2551: Property 'joinReadingSession' does not exist on type 'DatabaseStorage'. Did you mean 'endReadingSession'?

441       await storage.joinReadingSession(message.sessionId, client.userId, client.displayName);
                        ~~~~~~~~~~~~~~~~~~

  server/storage.ts:9723:58
    9723   async createDiscussionThread(data: any): Promise<any> {

    9724     return { id: 1, ...data };
         ~~~~~~~~~~~~~~~~
    'endReadingSession' is declared here.

server/realtime-collaboration-service.ts:444:37 - error TS2551: Property 'getLiveReadingSession' does not exist on type 'DatabaseStorage'. Did you mean 'getReadingSessions'?

444       const session = await storage.getLiveReadingSession(message.sessionId);
                                        ~~~~~~~~~~~~~~~~~~~~~

  server/storage.ts:9729:3
    9729   }
           ~
    9730 

    9731   async addDiscussionComment(threadId: number, comment: any): Promise<any> {
         ~~~~~~~~~~~~~~~
    'getReadingSessions' is declared here.

server/realtime-collaboration-service.ts:477:9 - error TS2554: Expected 1-3 arguments, but got 4.

477         message.readingProgress
            ~~~~~~~~~~~~~~~~~~~~~~~

server/realtime-collaboration-service.ts:541:43 - error TS2551: Property 'getDocumentCollaborators' does not exist on type 'DatabaseStorage'. Did you mean 'getProjectCollaborators'?

541       const collaborators = await storage.getDocumentCollaborators(documentId);
                                              ~~~~~~~~~~~~~~~~~~~~~~~~

  server/storage.ts:10377:27
    10377   async getProjectContributions(projectId: number): Promise<any[]> {
                                    ~~~~~~~~~~~~~~~~~~~~~~~
    'getProjectCollaborators' is declared here.

server/realtime-collaboration-service.ts:543:17 - error TS7006: Parameter 'c' implicitly has an 'any' type.

543         .filter(c => c.isOnline)
                    ~

server/realtime-collaboration-service.ts:544:14 - error TS7006: Parameter 'c' implicitly has an 'any' type.

544         .map(c => ({
                 ~

server/realtime-collaboration-service.ts:591:17 - error TS2339: Property 'updateDocumentCollaboratorStatus' does not exist on type 'DatabaseStorage'.

591         storage.updateDocumentCollaboratorStatus(documentId, client.userId, false)
                    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/realtime-collaboration-service.ts:592:18 - error TS7006: Parameter 'error' implicitly has an 'any' type.

592           .catch(error => console.error('Error updating collaborator status:', error));
                     ~~~~~

server/realtime-manager.ts:651:9 - error TS2353: Object literal may only specify known properties, and 'content' does not exist in type '{ type: string; title: string; message: string; userId: string; data?: string | null | undefined; metadata?: Json | undefined; organizationId?: number | null | undefined; isRead?: boolean | null | undefined; priority?: string | ... 1 more ... | undefined; actionUrl?: string | ... 1 more ... | undefined; scheduledFor...'.

651         content: notification.message,
            ~~~~~~~

server/replitAuth.ts:85:53 - error TS2345: Argument of type '{ id: string; email: string; firstName: string | undefined; lastName: string | undefined; isFoundingAuthor: boolean; foundingMemberNumber: number | undefined; }' is not assignable to parameter of type 'number'.

 85       await notificationService.notifyNewUserSignup({
                                                        ~
 86         id: user.id,
    ~~~~~~~~~~~~~~~~~~~~
... 
 91         foundingMemberNumber: user.foundingMemberNumber || undefined
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 92       }, 'platform_owner');
    ~~~~~~~

server/routes.ts:2177:75 - error TS2339: Property 'isActive' does not exist on type 'PgTableWithColumns<{ name: "reading_sessions"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "reading_sessions"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; notNull: true; ... 7 more ...; generated: undefined; }, {}, {}>; ... 11 more ...; createdAt: PgColumn<....'.

2177         .where(and(eq(readingSessions.userId, userId), eq(readingSessions.isActive, true)));
                                                                               ~~~~~~~~

server/routes.ts:2204:75 - error TS2339: Property 'isActive' does not exist on type 'PgTableWithColumns<{ name: "reading_sessions"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "reading_sessions"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; notNull: true; ... 7 more ...; generated: undefined; }, {}, {}>; ... 11 more ...; createdAt: PgColumn<....'.

2204         .where(and(eq(readingSessions.userId, userId), eq(readingSessions.isActive, true)));
                                                                               ~~~~~~~~

server/routes.ts:5542:59 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response<any, Record<string, any>, number>) => Promise<void>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response<any, Record<string, any>, number>) => Promise<void>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type 'AuthenticatedUser'.
                Type 'undefined' is not assignable to type 'AuthenticatedUser'.

5542   app.get('/api/subscription/user-tier', isAuthenticated, async (req: AuthenticatedRequest, res) => {
                                                               ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes.ts:5561:66 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response<any, Record<string, any>, number>) => Promise<Response<any, Record<string, any>, number> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response<any, Record<string, any>, number>) => Promise<Response<any, Record<string, any>, number> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type 'AuthenticatedUser'.
                Type 'undefined' is not assignable to type 'AuthenticatedUser'.

5561   app.post('/api/subscription/increment-usage', isAuthenticated, async (req: AuthenticatedRequest, res) => {
                                                                      ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes.ts:5583:69 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response<any, Record<string, any>, number>) => Promise<void>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response<any, Record<string, any>, number>) => Promise<void>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type 'AuthenticatedUser'.
                Type 'undefined' is not assignable to type 'AuthenticatedUser'.

5583   app.get('/api/subscription/usage/:resourceType', isAuthenticated, async (req: AuthenticatedRequest, res) => {
                                                                         ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes.ts:5627:64 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response<any, Record<string, any>, number>) => Promise<Response<any, Record<string, any>, number> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response<any, Record<string, any>, number>) => Promise<Response<any, Record<string, any>, number> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type 'AuthenticatedUser'.
                Type 'undefined' is not assignable to type 'AuthenticatedUser'.

5627   app.post('/api/stripe/create-subscription', isAuthenticated, async (req: AuthenticatedRequest, res) => {
                                                                    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes.ts:5655:19 - error TS2322: Type 'string | null' is not assignable to type 'string | undefined'.
  Type 'null' is not assignable to type 'string | undefined'.

5655         items: [{ price: plan.stripePriceIdMonthly }],
                       ~~~~~

  node_modules/stripe/types/SubscriptionsResource.d.ts:424:9
    424         price?: string;
                ~~~~~
    The expected type comes from property 'price' which is declared here on type 'Item'

server/routes.ts:5680:64 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response<any, Record<string, any>, number>) => Promise<Response<any, Record<string, any>, number> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response<any, Record<string, any>, number>) => Promise<Response<any, Record<string, any>, number> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type 'AuthenticatedUser'.
                Type 'undefined' is not assignable to type 'AuthenticatedUser'.

5680   app.post('/api/stripe/cancel-subscription', isAuthenticated, async (req: AuthenticatedRequest, res) => {
                                                                    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes.ts:6922:11 - error TS18046: 'error' is of type 'unknown'.

6922       if (error.message.includes('Already a member')) {
               ~~~~~

server/routes.ts:6923:46 - error TS18046: 'error' is of type 'unknown'.

6923         return res.status(400).json({ error: error.message });
                                                  ~~~~~

server/routes.ts:6925:11 - error TS18046: 'error' is of type 'unknown'.

6925       if (error.message.includes('maximum capacity')) {
               ~~~~~

server/routes.ts:10211:11 - error TS2769: No overload matches this call.
  Overload 1 of 2, '(params?: CustomerCreateParams | undefined, options?: RequestOptions | undefined): Promise<Response<Customer>>', gave the following error.
    Type 'string | null' is not assignable to type 'string | undefined'.
      Type 'null' is not assignable to type 'string | undefined'.
  Overload 2 of 2, '(options?: RequestOptions | undefined): Promise<Response<Customer>>', gave the following error.
    Object literal may only specify known properties, and 'email' does not exist in type 'RequestOptions'.

10211           email: user.email,
                ~~~~~


server/routes.ts:10212:22 - error TS2339: Property 'username' does not exist on type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }'.

10212           name: user.username,
                           ~~~~~~~~

server/routes.ts:10274:12 - error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ reader: string; author: string; self_publisher: string; publisher: string; }'.
  No index signature with a parameter of type 'string' was found on type '{ reader: string; author: string; self_publisher: string; publisher: string; }'.

10274     return priceIds[tier] || 'price_reader_monthly';
                 ~~~~~~~~~~~~~~

server/routes.ts:16824:9 - error TS2353: Object literal may only specify known properties, and 'id' does not exist in type '{ type: string; userId: string; title: string; message: string; data?: string | null | undefined; priority?: string | null | undefined; isRead?: boolean | null | undefined; actionUrl?: string | null | undefined; scheduledFor?: Date | ... 1 more ... | undefined; metadata?: Json | undefined; organizationId?: number | ...'.

16824         id: `realtime_${targetUserId}_${Date.now()}`,
              ~~

server/routes.ts:16862:37 - error TS2554: Expected 3 arguments, but got 1.

16862           await notificationService.notifyPlatformEvent(eventData);
                                          ~~~~~~~~~~~~~~~~~~~

  server/notification-service.ts:534:45
    534   async notifyPlatformEvent(userId: number, eventType: string, eventData: any): Promise<void> {
                                                    ~~~~~~~~~~~~~~~~~
    An argument for 'eventType' was not provided.

server/routes.ts:18017:41 - error TS2551: Property 'getUserNotificationSettings' does not exist on type 'DatabaseStorage'. Did you mean 'getUserMotivationSettings'?

18017       const preferences = await storage.getUserNotificationSettings(user.id);
                                              ~~~~~~~~~~~~~~~~~~~~~~~~~~~

  server/storage.ts:7235:9
    7235   async getUserMotivationSettings(userId: string): Promise<any> {
                 ~~~~~~~~~~~~~~~~~~~~~~~~~
    'getUserMotivationSettings' is declared here.

server/routes.ts:18038:21 - error TS2551: Property 'updateUserNotificationSettings' does not exist on type 'DatabaseStorage'. Did you mean 'updateUserMotivationSettings'?

18038       await storage.updateUserNotificationSettings(user.id, preferences);
                          ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  server/storage.ts:7261:9
    7261   async updateUserMotivationSettings(userId: string, settings: any): Promise<any> {
                 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    'updateUserMotivationSettings' is declared here.

server/routes.ts:18386:62 - error TS2345: Argument of type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; ... 17 more ...; emailNotifications: boolean | null; } | undefined' is not assignable to parameter of type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }'.
  Type 'undefined' is not assignable to type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }'.

18386         const aiReflection = await aiService.generateContent(user, {
                                                                   ~~~~

server/routes.ts:18398:63 - error TS2339: Property 'content' does not exist on type 'ContentGenerationResponse'.

18398         res.json({ ...newEntry[0], aiReflection: aiReflection.content });
                                                                    ~~~~~~~

server/routes.ts:20026:13 - error TS2304: Cannot find name 'activeConnections'.

20026             activeConnections.set(userId, ws);
                  ~~~~~~~~~~~~~~~~~

server/routes.ts:20070:9 - error TS2304: Cannot find name 'activeConnections'.

20070         activeConnections.delete(userId);
              ~~~~~~~~~~~~~~~~~

server/routes.ts:20080:9 - error TS2304: Cannot find name 'activeConnections'.

20080         activeConnections.delete(userId);
              ~~~~~~~~~~~~~~~~~

server/routes.ts:20884:73 - error TS2345: Argument of type '{ draftText: string; expansionType: "enhance_description"; targetLength: "same"; styleOptions: { tone: "maintain_original"; perspective: "maintain_original"; voice: "maintain_original"; }; }' is not assignable to parameter of type 'ContentGenerationRequest'.
  Types of property 'targetLength' are incompatible.
    Type '"same"' is not assignable to type '"double" | "triple" | "specific_word_count"'.

20884         const aiResponse = await aiService.generateContent(user as any, contentRequest);
                                                                              ~~~~~~~~~~~~~~

server/routes.ts:21044:73 - error TS2345: Argument of type '{ draftText: any; expansionType: "enhance_description"; targetLength: "double"; styleOptions: { tone: "improve"; perspective: "maintain_original"; voice: "strengthen"; }; }' is not assignable to parameter of type 'ContentGenerationRequest'.
  The types of 'styleOptions.tone' are incompatible between these types.
    Type '"improve"' is not assignable to type '"formal" | "casual" | "maintain_original" | "dramatic" | "humorous" | "suspenseful" | "romantic"'.

21044         const aiResponse = await aiService.generateContent(user as any, contentRequest);
                                                                              ~~~~~~~~~~~~~~

server/routes.ts:21130:73 - error TS2345: Argument of type '{ draftText: string; expansionType: "enhance_description"; targetLength: "double"; styleOptions: { tone: "collaborative"; perspective: "maintain_original"; voice: "maintain_original"; }; }' is not assignable to parameter of type 'ContentGenerationRequest'.
  The types of 'styleOptions.tone' are incompatible between these types.
    Type '"collaborative"' is not assignable to type '"formal" | "casual" | "maintain_original" | "dramatic" | "humorous" | "suspenseful" | "romantic"'.

21130         const aiResponse = await aiService.generateContent(user as any, contentRequest);
                                                                              ~~~~~~~~~~~~~~

server/routes.ts:22011:62 - error TS2345: Argument of type 'undefined' is not assignable to parameter of type 'string'.

22011       const favorites = await storage.getAiFavorites(userId, undefined, 10);
                                                                   ~~~~~~~~~

server/routes.ts:22186:65 - error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.

22186       const customFields = await storage.getAiCustomFields('1', 5);
                                                                      ~

server/routes.ts:22187:59 - error TS2345: Argument of type 'undefined' is not assignable to parameter of type 'string'.

22187       const favorites = await storage.getAiFavorites('1', undefined, 5);
                                                                ~~~~~~~~~

server/routes/ai-systems-routes.ts:20:51 - error TS18046: 'error' is of type 'unknown'.

20     res.status(500).json({ success: false, error: error.message });
                                                     ~~~~~

server/routes/ai-systems-routes.ts:29:73 - error TS2554: Expected 0 arguments, but got 1.

29     res.json({ success: true, data: { audioBuffer: audioBuffer.toString('base64') } });
                                                                           ~~~~~~~~

server/routes/ai-systems-routes.ts:31:51 - error TS18046: 'error' is of type 'unknown'.

31     res.status(500).json({ success: false, error: error.message });
                                                     ~~~~~

server/routes/ai-systems-routes.ts:42:51 - error TS18046: 'error' is of type 'unknown'.

42     res.status(500).json({ success: false, error: error.message });
                                                     ~~~~~

server/routes/ai-systems-routes.ts:53:51 - error TS18046: 'error' is of type 'unknown'.

53     res.status(500).json({ success: false, error: error.message });
                                                     ~~~~~

server/routes/ai-systems-routes.ts:65:51 - error TS18046: 'error' is of type 'unknown'.

65     res.status(500).json({ success: false, error: error.message });
                                                     ~~~~~

server/routes/ai-systems-routes.ts:77:51 - error TS18046: 'error' is of type 'unknown'.

77     res.status(500).json({ success: false, error: error.message });
                                                     ~~~~~

server/routes/ai-systems-routes.ts:89:51 - error TS18046: 'error' is of type 'unknown'.

89     res.status(500).json({ success: false, error: error.message });
                                                     ~~~~~

server/routes/ai-systems-routes.ts:100:51 - error TS18046: 'error' is of type 'unknown'.

100     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:111:51 - error TS18046: 'error' is of type 'unknown'.

111     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:123:51 - error TS18046: 'error' is of type 'unknown'.

123     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:134:51 - error TS18046: 'error' is of type 'unknown'.

134     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:145:51 - error TS18046: 'error' is of type 'unknown'.

145     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:156:51 - error TS18046: 'error' is of type 'unknown'.

156     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:167:51 - error TS18046: 'error' is of type 'unknown'.

167     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:177:51 - error TS18046: 'error' is of type 'unknown'.

177     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:188:51 - error TS18046: 'error' is of type 'unknown'.

188     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:199:51 - error TS18046: 'error' is of type 'unknown'.

199     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:210:51 - error TS18046: 'error' is of type 'unknown'.

210     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:221:51 - error TS18046: 'error' is of type 'unknown'.

221     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:232:51 - error TS18046: 'error' is of type 'unknown'.

232     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:244:51 - error TS18046: 'error' is of type 'unknown'.

244     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:256:51 - error TS18046: 'error' is of type 'unknown'.

256     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:267:51 - error TS18046: 'error' is of type 'unknown'.

267     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:278:51 - error TS18046: 'error' is of type 'unknown'.

278     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:290:51 - error TS18046: 'error' is of type 'unknown'.

290     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:301:51 - error TS18046: 'error' is of type 'unknown'.

301     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:313:51 - error TS18046: 'error' is of type 'unknown'.

313     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:324:51 - error TS18046: 'error' is of type 'unknown'.

324     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:335:51 - error TS18046: 'error' is of type 'unknown'.

335     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:346:51 - error TS18046: 'error' is of type 'unknown'.

346     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:357:51 - error TS18046: 'error' is of type 'unknown'.

357     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/ai-systems-routes.ts:368:51 - error TS18046: 'error' is of type 'unknown'.

368     res.status(500).json({ success: false, error: error.message });
                                                      ~~~~~

server/routes/gamification-notifications.ts:3:30 - error TS2307: Cannot find module 'uuid' or its corresponding type declarations.

3 import { v4 as uuidv4 } from 'uuid';
                               ~~~~~~

server/routes/gamification-notifications.ts:101:40 - error TS18048: 'celebrationData.achievement' is possibly 'undefined'.

101                `You've unlocked the "${celebrationData.achievement.name}" achievement!` :
                                           ~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/routes/gamification-notifications.ts:103:57 - error TS18048: 'celebrationData.levelInfo' is possibly 'undefined'.

103                `Congratulations! You've reached level ${celebrationData.levelInfo.newLevel}!` :
                                                            ~~~~~~~~~~~~~~~~~~~~~~~~~

server/routes/gamification-notifications.ts:104:47 - error TS18048: 'celebrationData.milestone' is possibly 'undefined'.

104                `Amazing! You've reached the ${celebrationData.milestone.title} milestone!`,
                                                  ~~~~~~~~~~~~~~~~~~~~~~~~~

server/routes/gamification-notifications.ts:113:21 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

113       await storage.db.insert(storage.schema.notifications).values(notification);
                        ~~

server/routes/gamification-notifications.ts:113:39 - error TS2339: Property 'schema' does not exist on type 'DatabaseStorage'.

113       await storage.db.insert(storage.schema.notifications).values(notification);
                                          ~~~~~~

server/routes/notifications.ts:5:30 - error TS2307: Cannot find module 'uuid' or its corresponding type declarations.

5 import { v4 as uuidv4 } from 'uuid';
                               ~~~~~~

server/routes/notifications.ts:21:45 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

21     const userNotifications = await storage.db
                                               ~~

server/routes/notifications.ts:44:34 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

44     let settings = await storage.db
                                    ~~

server/routes/notifications.ts:65:21 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

65       await storage.db.insert(userNotificationSettings).values(defaultSettings);
                       ~~

server/routes/notifications.ts:88:19 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

88     await storage.db
                     ~~

server/routes/notifications.ts:110:19 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

110     await storage.db
                      ~~

server/routes/notifications.ts:133:19 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

133     await storage.db
                      ~~

server/routes/notifications.ts:166:19 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

166     await storage.db.insert(notifications).values(notificationData);
                      ~~

server/routes/notifications.ts:182:34 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

182     const result = await storage.db
                                     ~~

server/routes/organizationRoutes.ts:22:41 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response) => Promise<void>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response) => Promise<void>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

22 router.post('/create', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
                                           ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:55:41 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

55 router.get('/current', isAuthenticated, requireTenantAccess, async (req: AuthenticatedTenantRequest, res: Response) => {
                                           ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:80:52 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response) => Promise<void>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response) => Promise<void>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

80 router.get('/user-organizations', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
                                                      ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:91:42 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

91 router.put('/settings', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: AuthenticatedTenantRequest, res: Response) => {
                                            ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:139:47 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

139 router.put('/core-settings', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: AuthenticatedTenantRequest, res: Response) => {
                                                  ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:167:40 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

167 router.put('/domain', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: AuthenticatedTenantRequest, res: Response) => {
                                           ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:193:41 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

193 router.get('/members', isAuthenticated, requireTenantAccess, requirePermission('members', 'read'), async (req: AuthenticatedTenantRequest, res: Response) => {
                                            ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:204:41 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

204 router.post('/invite', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: AuthenticatedTenantRequest, res: Response) => {
                                            ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:239:52 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

239 router.delete('/members/:userId', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: AuthenticatedTenantRequest, res: Response) => {
                                                       ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:260:54 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

260 router.put('/members/:userId/role', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: AuthenticatedTenantRequest, res: Response) => {
                                                         ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:347:42 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

347 router.get('/api/info', isAuthenticated, requireTenantAccess, requireAPIAccess, async (req: AuthenticatedTenantRequest, res: Response) => {
                                             ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:367:52 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

367 router.post('/webhook/configure', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), requireAPIAccess, async (req: AuthenticatedTenantRequest, res: Response) => {
                                                       ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:422:41 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

422 router.get('/billing', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: AuthenticatedTenantRequest, res: Response) => {
                                            ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:433:52 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

433 router.post('/billing/subscribe', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: AuthenticatedTenantRequest, res: Response) => {
                                                       ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:462:54 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

462 router.put('/billing/subscription', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: AuthenticatedTenantRequest, res: Response) => {
                                                         ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:488:57 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

488 router.delete('/billing/subscription', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), async (req: AuthenticatedTenantRequest, res: Response) => {
                                                            ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:514:47 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

514 router.get('/billing/usage', isAuthenticated, requireTenantAccess, async (req: AuthenticatedTenantRequest, res: Response) => {
                                                  ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:525:52 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

525 router.post('/api-keys/generate', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), requireAPIAccess, async (req: AuthenticatedTenantRequest, res: Response) => {
                                                       ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/organizationRoutes.ts:570:54 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedTenantRequest, res: Response<any, Record<string, any>>, next: NextFunction) => Promise<Response<any, Record<...>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedTenantRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string | null; firstName?: string | null | undefined; lastName?: string | null | undefined; subscriptionTier?: string | null | undefined; platformRole?: string | null | undefined; ... 7 more ...; primaryOrganizationId?: number | ... 1 more ... | undefined; }'.

570 router.delete('/api-keys/:keyName', isAuthenticated, requireTenantAccess, requireRole(['owner', 'admin']), requireAPIAccess, async (req: AuthenticatedTenantRequest, res: Response) => {
                                                         ~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/subscription-routes.ts:32:55 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response) => Promise<void>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response) => Promise<void>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string; subscriptionTier?: string | undefined; platformRole?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string; subscriptionTier?: string | undefined; platformRole?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.

32 subscriptionRoutes.get('/user-tier', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
                                                         ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/subscription-routes.ts:51:62 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string; subscriptionTier?: string | undefined; platformRole?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string; subscriptionTier?: string | undefined; platformRole?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.

51 subscriptionRoutes.post('/increment-usage', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
                                                                ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/subscription-routes.ts:73:65 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response) => Promise<void>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response) => Promise<void>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string; subscriptionTier?: string | undefined; platformRole?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string; subscriptionTier?: string | undefined; platformRole?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.

73 subscriptionRoutes.get('/usage/:resourceType', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
                                                                   ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/subscription-routes.ts:86:51 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response) => Promise<void>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response) => Promise<void>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string; subscriptionTier?: string | undefined; platformRole?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string; subscriptionTier?: string | undefined; platformRole?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.

86 subscriptionRoutes.get('/usage', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
                                                     ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/subscription-routes.ts:97:61 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response) => Promise<void>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response) => Promise<void>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string; subscriptionTier?: string | undefined; platformRole?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string; subscriptionTier?: string | undefined; platformRole?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.

97 subscriptionRoutes.get('/payment-history', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
                                                               ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/subscription-routes.ts:110:55 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response) => Promise<void>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response) => Promise<void>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string; subscriptionTier?: string | undefined; platformRole?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string; subscriptionTier?: string | undefined; platformRole?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.

110 subscriptionRoutes.get('/analytics', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
                                                          ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/subscription-routes.ts:129:66 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string; subscriptionTier?: string | undefined; platformRole?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string; subscriptionTier?: string | undefined; platformRole?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.

129 subscriptionRoutes.post('/create-subscription', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
                                                                     ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/subscription-routes.ts:164:66 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type '(req: AuthenticatedRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>' is not assignable to parameter of type 'RequestHandlerParams<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
      Type '(req: AuthenticatedRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>' is not assignable to type 'RequestHandler<ParamsDictionary, any, any, ParsedQs, Record<string, any>>'.
        Types of parameters 'req' and 'req' are incompatible.
          Type 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>' is not assignable to type 'AuthenticatedRequest'.
            Types of property 'user' are incompatible.
              Type 'User | undefined' is not assignable to type '{ id: string; email: string; subscriptionTier?: string | undefined; platformRole?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.
                Type 'undefined' is not assignable to type '{ id: string; email: string; subscriptionTier?: string | undefined; platformRole?: string | undefined; isPlatformAdmin?: boolean | undefined; }'.

164 subscriptionRoutes.post('/cancel-subscription', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
                                                                     ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  node_modules/@types/express-serve-static-core/index.d.ts:153:5
    153     <
            ~
    154         P = ParamsDictionary,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    162         ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, LocalsObj>>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    163     ): T;
        ~~~~~~~~~
    The last overload is declared here.

server/routes/tag-routes.ts:23:53 - error TS2345: Argument of type '{ limit: number; }' is not assignable to parameter of type 'number'.

23         existingTag = await storage.searchTags(tag, { limit: 1 });
                                                       ~~~~~~~~~~~~

server/routes/tag-routes.ts:26:49 - error TS2345: Argument of type '{ name: any; category: string; createdById: any; }' is not assignable to parameter of type '{ name: string; slug: string; metadata?: Json | undefined; color?: string | null | undefined; description?: string | null | undefined; icon?: string | null | undefined; isPublic?: boolean | ... 1 more ... | undefined; ... 4 more ...; parentTagId?: number | ... 1 more ... | undefined; }'.
  Property 'slug' is missing in type '{ name: any; category: string; createdById: any; }' but required in type '{ name: string; slug: string; metadata?: Json | undefined; color?: string | null | undefined; description?: string | null | undefined; icon?: string | null | undefined; isPublic?: boolean | ... 1 more ... | undefined; ... 4 more ...; parentTagId?: number | ... 1 more ... | undefined; }'.

 26           existingTag = await storage.createTag({
                                                    ~
 27             name: tag,
    ~~~~~~~~~~~~~~~~~~~~~~
... 
 29             createdById: req.user.id
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 30           });
    ~~~~~~~~~~~

  shared/schema.ts:4230:3
    4230   slug: varchar("slug", { length: 100 }).notNull().unique(),
           ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    'slug' is declared here.

server/routes/tag-routes.ts:36:47 - error TS2345: Argument of type '{ name: any; category: string; createdById: any; }' is not assignable to parameter of type '{ name: string; slug: string; metadata?: Json | undefined; color?: string | null | undefined; description?: string | null | undefined; icon?: string | null | undefined; isPublic?: boolean | ... 1 more ... | undefined; ... 4 more ...; parentTagId?: number | ... 1 more ... | undefined; }'.
  Property 'slug' is missing in type '{ name: any; category: string; createdById: any; }' but required in type '{ name: string; slug: string; metadata?: Json | undefined; color?: string | null | undefined; description?: string | null | undefined; icon?: string | null | undefined; isPublic?: boolean | ... 1 more ... | undefined; ... 4 more ...; parentTagId?: number | ... 1 more ... | undefined; }'.

 36         existingTag = await storage.createTag({
                                                  ~
 37           name: tag,
    ~~~~~~~~~~~~~~~~~~~~
... 
 39           createdById: req.user.id
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 40         });
    ~~~~~~~~~

  shared/schema.ts:4230:3
    4230   slug: varchar("slug", { length: 100 }).notNull().unique(),
           ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    'slug' is declared here.

server/routes/tag-routes.ts:46:9 - error TS2345: Argument of type 'number | { id: number; name: string; slug: string; createdAt: Date | null; updatedAt: Date | null; metadata: unknown; color: string | null; description: string | null; icon: string | null; ... 5 more ...; parentTagId: number | null; }' is not assignable to parameter of type 'number'.
  Type '{ id: number; name: string; slug: string; createdAt: Date | null; updatedAt: Date | null; metadata: unknown; color: string | null; description: string | null; icon: string | null; ... 5 more ...; parentTagId: number | null; }' is not assignable to type 'number'.

46         tagId,
           ~~~~~

server/security-route-override.ts:18:43 - error TS2345: Argument of type '(req: any, res: any) => void' is not assignable to parameter of type 'Application<Record<string, any>>'.
  Type '(req: any, res: any) => void' is missing the following properties from type 'Application<Record<string, any>>': init, defaultConfiguration, engine, set, and 63 more.

18       return originalGet.call(this, path, (req: any, res: any) => {
                                             ~~~~~~~~~~~~~~~~~~~~~~~~~

server/security-route-override.ts:25:41 - error TS2556: A spread argument must either have a tuple type or be passed to a rest parameter.

25     return originalGet.call(this, path, ...handlers);
                                           ~~~~~~~~~~~

server/seed-analytics-data.ts:426:39 - error TS7006: Parameter 'sum' implicitly has an 'any' type.

426       totalUsers: usersByTier.reduce((sum, tier) => sum + Number(tier.count), 0),
                                          ~~~

server/seed-analytics-data.ts:426:44 - error TS7006: Parameter 'tier' implicitly has an 'any' type.

426       totalUsers: usersByTier.reduce((sum, tier) => sum + Number(tier.count), 0),
                                               ~~~~

server/seed-analytics-data.ts:439:50 - error TS7006: Parameter 'total' implicitly has an 'any' type.

439     const monthlyRevenue = subscriptions.reduce((total, sub) => {
                                                     ~~~~~

server/seed-analytics-data.ts:439:57 - error TS7006: Parameter 'sub' implicitly has an 'any' type.

439     const monthlyRevenue = subscriptions.reduce((total, sub) => {
                                                            ~~~

server/seed-analytics-data.ts:521:42 - error TS7006: Parameter 'u' implicitly has an 'any' type.

521     const adminUsers = users_data.filter(u => u.isPlatformAdmin);
                                             ~

server/seed-analytics-data.ts:522:47 - error TS7006: Parameter 'u' implicitly has an 'any' type.

522     const foundingMembers = users_data.filter(u => u.isFoundingAuthor || u.isFoundingReader);
                                                  ~

server/seed-analytics-data.ts:561:11 - error TS7034: Variable 'revenueData' implicitly has type 'any[]' in some locations where its type cannot be determined.

561     const revenueData = [];
              ~~~~~~~~~~~

server/seed-analytics-data.ts:570:13 - error TS7022: 'userCount' implicitly has type 'any' because it does not have a type annotation and is referenced directly or indirectly in its own initializer.

570       const userCount = await db.select({ count: sql`count(*)` })
                ~~~~~~~~~

server/seed-analytics-data.ts:571:15 - error TS2448: Block-scoped variable 'users' used before its declaration.

571         .from(users)
                  ~~~~~

  server/seed-analytics-data.ts:574:13
    574       const users = Number(userCount[0]?.count || 0);
                    ~~~~~
    'users' is declared here.

server/seed-analytics-data.ts:571:15 - error TS2454: Variable 'users' is used before being assigned.

571         .from(users)
                  ~~~~~

server/seed-analytics-data.ts:574:13 - error TS7022: 'users' implicitly has type 'any' because it does not have a type annotation and is referenced directly or indirectly in its own initializer.

574       const users = Number(userCount[0]?.count || 0);
                ~~~~~

server/seed-analytics-data.ts:583:40 - error TS7005: Variable 'revenueData' implicitly has an 'any[]' type.

583         growth: month > 0 ? ((users - (revenueData[month - 1]?.users || 0)) / Math.max(revenueData[month - 1]?.users || 1, 1)) * 100 : 0
                                           ~~~~~~~~~~~

server/seed-analytics-data.ts:583:88 - error TS7005: Variable 'revenueData' implicitly has an 'any[]' type.

583         growth: month > 0 ? ((users - (revenueData[month - 1]?.users || 0)) / Math.max(revenueData[month - 1]?.users || 1, 1)) * 100 : 0
                                                                                           ~~~~~~~~~~~

server/seed-book-clubs.ts:97:43 - error TS7006: Parameter 'club' implicitly has an 'any' type.

97     const memberships = insertedClubs.map(club => ({
                                             ~~~~

server/seed-motivation-data.ts:10:3 - error TS2724: '"@shared/schema"' has no exported member named 'weeklyChallenges'. Did you mean 'weeklyChallenge'?

10   weeklyChallenges,
     ~~~~~~~~~~~~~~~~

  shared/schema.ts:3888:14
    3888 export const weeklyChallenge = pgTable("weekly_challenges", {
                      ~~~~~~~~~~~~~~~
    'weeklyChallenge' is declared here.

server/seed-subscription-data.ts:395:13 - error TS7034: Variable 'paymentHistoryData' implicitly has type 'any[]' in some locations where its type cannot be determined.

395       const paymentHistoryData = [];
                ~~~~~~~~~~~~~~~~~~

server/seed-subscription-data.ts:426:73 - error TS7005: Variable 'paymentHistoryData' implicitly has an 'any[]' type.

426         const insertedPayments = await db.insert(paymentHistory).values(paymentHistoryData).returning();
                                                                            ~~~~~~~~~~~~~~~~~~

server/seed-subscription-data.ts:445:13 - error TS7034: Variable 'events' implicitly has type 'any[]' in some locations where its type cannot be determined.

445       const events = [];
                ~~~~~~

server/seed-subscription-data.ts:493:73 - error TS7005: Variable 'events' implicitly has an 'any[]' type.

493       const insertedEvents = await db.insert(subscriptionEvents).values(events).returning();
                                                                            ~~~~~~

server/seed-writing-analytics.ts:132:11 - error TS2322: Type '{ userId: string; date: Date; wordsWritten: number; chaptersCompleted: number; readingTime: number; booksCompleted: number; commentsReceived: number; averageRating: number; readerRetention: number; ... 6 more ...; metadata: string; }[]' is not assignable to type '{ date: string; userId: string; id?: number | undefined; createdAt?: Date | null | undefined; updatedAt?: Date | null | undefined; metadata?: Json | undefined; averageRating?: string | ... 1 more ... | undefined; ... 10 more ...; engagementScore?: string | ... 1 more ... | undefined; }[]'.
  Type '{ userId: string; date: Date; wordsWritten: number; chaptersCompleted: number; readingTime: number; booksCompleted: number; commentsReceived: number; averageRating: number; readerRetention: number; ... 6 more ...; metadata: string; }' is not assignable to type '{ date: string; userId: string; id?: number | undefined; createdAt?: Date | null | undefined; updatedAt?: Date | null | undefined; metadata?: Json | undefined; averageRating?: string | ... 1 more ... | undefined; ... 10 more ...; engagementScore?: string | ... 1 more ... | undefined; }'.
    Types of property 'date' are incompatible.
      Type 'Date' is not assignable to type 'string'.

132     const analyticsEntries: InsertUserAnalytics[] = dailyEntries.map(entry => ({
              ~~~~~~~~~~~~~~~~

server/seed-writing-analytics.ts:231:9 - error TS2353: Object literal may only specify known properties, and 'currentValue' does not exist in type '{ userId: string; targetValue: number; goalType: string; id?: number | undefined; createdAt?: Date | null | undefined; updatedAt?: Date | null | undefined; metadata?: unknown; isActive?: boolean | ... 1 more ... | undefined; currentProgress?: number | ... 1 more ... | undefined; deadline?: Date | ... 1 more ... | un...'.

231         currentValue: Math.round(totalWords / dailyEntries.length),
            ~~~~~~~~~~~~

server/seed-writing-analytics.ts:242:9 - error TS2353: Object literal may only specify known properties, and 'currentValue' does not exist in type '{ userId: string; targetValue: number; goalType: string; id?: number | undefined; createdAt?: Date | null | undefined; updatedAt?: Date | null | undefined; metadata?: unknown; isActive?: boolean | ... 1 more ... | undefined; currentProgress?: number | ... 1 more ... | undefined; deadline?: Date | ... 1 more ... | un...'.

242         currentValue: Math.round(totalSessions / 17), // ~17 weeks of data
            ~~~~~~~~~~~~

server/seed-writing-analytics.ts:253:9 - error TS2353: Object literal may only specify known properties, and 'currentValue' does not exist in type '{ userId: string; targetValue: number; goalType: string; id?: number | undefined; createdAt?: Date | null | undefined; updatedAt?: Date | null | undefined; metadata?: unknown; isActive?: boolean | ... 1 more ... | undefined; currentProgress?: number | ... 1 more ... | undefined; deadline?: Date | ... 1 more ... | un...'.

253         currentValue: Math.round(totalChapters / 4), // 4 months of data
            ~~~~~~~~~~~~

server/seed-writing-analytics.ts:319:7 - error TS2739: Type '{ date: Date; wordsWritten: number; sessionsCount: number; averageSessionLength: number; chaptersCompleted: number; }' is missing the following properties from type 'DayEntry': readingTime, booksCompleted, engagementScore, revenue, salesCount

319       return {
          ~~~~~~

server/services/enterpriseBillingService.ts:9:3 - error TS2322: Type '"2023-10-16"' is not assignable to type '"2025-07-30.basil"'.

9   apiVersion: '2023-10-16',
    ~~~~~~~~~~

server/services/enterpriseBillingService.ts:194:11 - error TS2698: Spread types may only be created from object types.

194           ...organization.settings,
              ~~~~~~~~~~~~~~~~~~~~~~~~

server/services/enterpriseBillingService.ts:201:75 - error TS2339: Property 'payment_intent' does not exist on type 'Invoice'.

201     const clientSecret = (subscription.latest_invoice as Stripe.Invoice)?.payment_intent?.client_secret;
                                                                              ~~~~~~~~~~~~~~

server/services/enterpriseBillingService.ts:259:11 - error TS2698: Spread types may only be created from object types.

259           ...organization.settings,
              ~~~~~~~~~~~~~~~~~~~~~~~~

server/services/enterpriseBillingService.ts:480:30 - error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ authors: number; books: number; readers: number; storage: number; }'.
  No index signature with a parameter of type 'string' was found on type '{ authors: number; books: number; readers: number; storage: number; }'.

480       if (check.limit > 0 && usage[check.key] >= check.limit) {
                                 ~~~~~~~~~~~~~~~~

server/services/enterpriseBillingService.ts:482:55 - error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ authors: number; books: number; readers: number; storage: number; }'.
  No index signature with a parameter of type 'string' was found on type '{ authors: number; books: number; readers: number; storage: number; }'.

482         warnings.push(`${check.key} limit exceeded: ${usage[check.key]}/${check.limit}`);
                                                          ~~~~~~~~~~~~~~~~

server/services/enterpriseBillingService.ts:483:37 - error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ authors: number; books: number; readers: number; storage: number; }'.
  No index signature with a parameter of type 'string' was found on type '{ authors: number; books: number; readers: number; storage: number; }'.

483       } else if (check.limit > 0 && usage[check.key] >= check.limit * 0.8) {
                                        ~~~~~~~~~~~~~~~~

server/services/enterpriseBillingService.ts:484:58 - error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ authors: number; books: number; readers: number; storage: number; }'.
  No index signature with a parameter of type 'string' was found on type '{ authors: number; books: number; readers: number; storage: number; }'.

484         warnings.push(`${check.key} approaching limit: ${usage[check.key]}/${check.limit}`);
                                                             ~~~~~~~~~~~~~~~~

server/simple-notification-service.ts:112:56 - error TS18004: No value exists in scope for the shorthand property 'revenue'. Either declare one or provide an initializer.

112             <li><strong>Revenue Milestone:</strong> ${{revenue}}</li>
                                                           ~~~~~~~

server/simple-notification-service.ts:116:33 - error TS18004: No value exists in scope for the shorthand property 'nextMilestone'. Either declare one or provide an initializer.

116           <p>Next milestone: ${{nextMilestone}}</p>
                                    ~~~~~~~~~~~~~

server/social-achievement-sharing-service.ts:8:3 - error TS2724: '"@shared/schema"' has no exported member named 'bookClubMembers'. Did you mean 'BookClubMembership'?

8   bookClubMembers,
    ~~~~~~~~~~~~~~~

server/social-achievement-sharing-service.ts:128:41 - error TS7006: Parameter 'p' implicitly has an 'any' type.

128     const partnerIds = partnerships.map(p =>
                                            ~

server/social-achievement-sharing-service.ts:157:41 - error TS2339: Property 'createNotification' does not exist on type 'EnhancedNotificationService'.

157       await enhancedNotificationService.createNotification(partnerId, {
                                            ~~~~~~~~~~~~~~~~~~

server/social-achievement-sharing-service.ts:259:41 - error TS2339: Property 'createNotification' does not exist on type 'EnhancedNotificationService'.

259       await enhancedNotificationService.createNotification(participant.userId, {
                                            ~~~~~~~~~~~~~~~~~~

server/social-achievement-sharing-service.ts:290:41 - error TS2339: Property 'createNotification' does not exist on type 'EnhancedNotificationService'.

290       await enhancedNotificationService.createNotification(share.userId, {
                                            ~~~~~~~~~~~~~~~~~~

server/social-achievement-sharing-service.ts:369:43 - error TS2339: Property 'createNotification' does not exist on type 'EnhancedNotificationService'.

369         await enhancedNotificationService.createNotification(member.userId, {
                                              ~~~~~~~~~~~~~~~~~~

server/social-achievement-sharing-service.ts:394:41 - error TS2339: Property 'createNotification' does not exist on type 'EnhancedNotificationService'.

394       await enhancedNotificationService.createNotification(member.userId, {
                                            ~~~~~~~~~~~~~~~~~~

server/social-gamification-service.ts:95:53 - error TS2339: Property 'getFriendship' does not exist on type 'DatabaseStorage'.

95       const existingFriendship = await this.storage.getFriendship(requesterId, recipientId);
                                                       ~~~~~~~~~~~~~

server/social-gamification-service.ts:110:26 - error TS2339: Property 'createFriendship' does not exist on type 'DatabaseStorage'.

110       await this.storage.createFriendship(friendship);
                             ~~~~~~~~~~~~~~~~

server/social-gamification-service.ts:114:9 - error TS2353: Object literal may only specify known properties, and 'id' does not exist in type '{ type: string; title: string; message: string; userId: string; data?: string | null | undefined; metadata?: Json | undefined; organizationId?: number | null | undefined; isRead?: boolean | null | undefined; priority?: string | ... 1 more ... | undefined; actionUrl?: string | ... 1 more ... | undefined; scheduledFor...'.

114         id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            ~~

server/social-gamification-service.ts:132:45 - error TS2339: Property 'getFriendshipById' does not exist on type 'DatabaseStorage'.

132       const friendship = await this.storage.getFriendshipById(friendshipId);
                                                ~~~~~~~~~~~~~~~~~

server/social-gamification-service.ts:137:26 - error TS2339: Property 'updateFriendship' does not exist on type 'DatabaseStorage'.

137       await this.storage.updateFriendship(friendshipId, {
                             ~~~~~~~~~~~~~~~~

server/social-gamification-service.ts:162:46 - error TS2339: Property 'getUserFriendships' does not exist on type 'DatabaseStorage'.

162       const friendships = await this.storage.getUserFriendships(userId);
                                                 ~~~~~~~~~~~~~~~~~~

server/social-gamification-service.ts:170:48 - error TS2551: Property 'getUserGamificationStats' does not exist on type 'DatabaseStorage'. Did you mean 'getGamificationStats'?

170           const userStats = await this.storage.getUserGamificationStats(friendId);
                                                   ~~~~~~~~~~~~~~~~~~~~~~~~

  server/storage.ts:10409:25
    10409   async awardBadge(userId: string, badgeId: string): Promise<any> {
                                  ~~~~~~~~~~~~~~~~~~~~
    'getGamificationStats' is declared here.

server/social-gamification-service.ts:173:34 - error TS2339: Property 'username' does not exist on type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }'.

173             username: friendUser.username || 'Unknown',
                                     ~~~~~~~~

server/social-gamification-service.ts:174:37 - error TS2339: Property 'displayName' does not exist on type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }'.

174             displayName: friendUser.displayName || friendUser.username || 'Unknown',
                                        ~~~~~~~~~~~

server/social-gamification-service.ts:174:63 - error TS2339: Property 'username' does not exist on type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }'.

174             displayName: friendUser.displayName || friendUser.username || 'Unknown',
                                                                  ~~~~~~~~

server/social-gamification-service.ts:175:32 - error TS2339: Property 'avatar' does not exist on type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }'.

175             avatar: friendUser.avatar,
                                   ~~~~~~

server/social-gamification-service.ts:193:45 - error TS2339: Property 'getFriendActivities' does not exist on type 'DatabaseStorage'.

193       const activities = await this.storage.getFriendActivities(userId, limit);
                                                ~~~~~~~~~~~~~~~~~~~

server/social-gamification-service.ts:203:32 - error TS2339: Property 'username' does not exist on type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }'.

203               username: friend.username || 'Unknown',
                                   ~~~~~~~~

server/social-gamification-service.ts:204:35 - error TS2339: Property 'displayName' does not exist on type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }'.

204               displayName: friend.displayName || friend.username || 'Unknown',
                                      ~~~~~~~~~~~

server/social-gamification-service.ts:204:57 - error TS2339: Property 'username' does not exist on type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }'.

204               displayName: friend.displayName || friend.username || 'Unknown',
                                                            ~~~~~~~~

server/social-gamification-service.ts:205:30 - error TS2339: Property 'avatar' does not exist on type '{ id: string; email: string | null; password: string | null; firstName: string | null; lastName: string | null; profileImageUrl: string | null; subscriptionTier: string | null; stripeCustomerId: string | null; ... 16 more ...; emailNotifications: boolean | null; }'.

205               avatar: friend.avatar
                                 ~~~~~~

server/social-gamification-service.ts:234:24 - error TS2339: Property 'createFriendActivity' does not exist on type 'DatabaseStorage'.

234     await this.storage.createFriendActivity(activity);
                           ~~~~~~~~~~~~~~~~~~~~

server/social-gamification-service.ts:262:26 - error TS2339: Property 'createMentorProfile' does not exist on type 'DatabaseStorage'.

262       await this.storage.createMentorProfile(mentorProfile);
                             ~~~~~~~~~~~~~~~~~~~

server/social-gamification-service.ts:272:42 - error TS2339: Property 'getAvailableMentors' does not exist on type 'DatabaseStorage'.

272       const mentors = await this.storage.getAvailableMentors();
                                             ~~~~~~~~~~~~~~~~~~~

server/social-gamification-service.ts:336:45 - error TS2339: Property 'getActiveCommunityLengthes' does not exist on type 'DatabaseStorage'.

336       const challenges = await this.storage.getActiveCommunityLengthes();
                                                ~~~~~~~~~~~~~~~~~~~~~~~~~~

server/social-gamification-service.ts:340:50 - error TS2339: Property 'getChallengeParticipation' does not exist on type 'DatabaseStorage'.

340         const participation = await this.storage.getChallengeParticipation(challenge.id, userId);
                                                     ~~~~~~~~~~~~~~~~~~~~~~~~~

server/social-gamification-service.ts:375:44 - error TS2339: Property 'getCommunityLengthById' does not exist on type 'DatabaseStorage'.

375       const challenge = await this.storage.getCommunityLengthById(challengeId);
                                               ~~~~~~~~~~~~~~~~~~~~~~

server/social-gamification-service.ts:391:26 - error TS2339: Property 'createChallengeParticipant' does not exist on type 'DatabaseStorage'.

391       await this.storage.createChallengeParticipant(participant);
                             ~~~~~~~~~~~~~~~~~~~~~~~~~~

server/social-gamification-service.ts:394:26 - error TS2339: Property 'updateCommunityLengthParticipantCount' does not exist on type 'DatabaseStorage'.

394       await this.storage.updateCommunityLengthParticipantCount(challengeId, 1);
                             ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

server/social-gamification-service.ts:423:37 - error TS2551: Property 'getUserGamificationStats' does not exist on type 'DatabaseStorage'. Did you mean 'getGamificationStats'?

423       userStats: await this.storage.getUserGamificationStats(userId)
                                        ~~~~~~~~~~~~~~~~~~~~~~~~

  server/storage.ts:10409:25
    10409   async awardBadge(userId: string, badgeId: string): Promise<any> {
                                  ~~~~~~~~~~~~~~~~~~~~
    'getGamificationStats' is declared here.

server/social-gamification-service.ts:467:26 - error TS2339: Property 'createSocialShare' does not exist on type 'DatabaseStorage'.

467       await this.storage.createSocialShare(socialShare);
                             ~~~~~~~~~~~~~~~~~

server/social-gamification-service.ts:510:88 - error TS2339: Property 'getInstance' does not exist on type 'typeof DatabaseStorage'.

510 export const socialGamificationService = new SocialGamificationService(DatabaseStorage.getInstance());
                                                                                           ~~~~~~~~~~~

server/storage.ts:1503:70 - error TS2552: Cannot find name 'sessions'. Did you mean 'qaSessions'?

1503         db.select({ count: sql<number>`COUNT(*)`.as('count') }).from(sessions),
                                                                          ~~~~~~~~

server/storage.ts:1650:33 - error TS2304: Cannot find name 'daysSincePublish'.

1650         if (replyCount === 0 && daysSincePublish > 7) {
                                     ~~~~~~~~~~~~~~~~

server/storage.ts:1745:42 - error TS2339: Property 'userId' does not exist on type 'PgTableWithColumns<{ name: "forum_posts"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "forum_posts"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; notNull: true; hasDefault: true; ... 6 more ...; generated: undefined; }, {}, {}>; ... 20 more ...; updatedAt: Pg...'.

1745           .leftJoin(users, eq(forumPosts.userId, users.id))
                                              ~~~~~~

server/storage.ts:1755:32 - error TS7006: Parameter 'book' implicitly has an 'any' type.

1755       booksWithContent.forEach(book => {
                                    ~~~~

server/storage.ts:1772:52 - error TS7006: Parameter 'author' implicitly has an 'any' type.

1772       const topContributors = authorsWithBooks.map(author => ({
                                                        ~~~~~~

server/storage.ts:1805:32 - error TS7006: Parameter 'cat' implicitly has an 'any' type.

1805         ...booksByCategory.map(cat => ({
                                    ~~~

server/storage.ts:1810:29 - error TS7006: Parameter 'topic' implicitly has an 'any' type.

1810         ...postsByTopic.map(topic => ({
                                 ~~~~~

server/storage.ts:1870:9 - error TS2393: Duplicate function implementation.

1870   async getRevenueAnalytics(): Promise<{totalRevenue: number, totalActiveSubscriptions: number, monthlyRevenue: any[], subscriptionBreakdown: any[]}> {
             ~~~~~~~~~~~~~~~~~~~

server/storage.ts:1939:9 - error TS2393: Duplicate function implementation.

1939   async getUserAnalytics(page = 1, limit = 10): Promise<{users: any[], totalUsers: number, usersByType: any[], recentActivity: any[]}> {
             ~~~~~~~~~~~~~~~~

server/storage.ts:1999:9 - error TS2353: Object literal may only specify known properties, and 'authorCount' does not exist in type '{ users: any[]; totalUsers: number; usersByType: any[]; recentActivity: any[]; }'.

1999         authorCount: usersByTypeResult.rows.find((row: any) => row.type === 'professional' || row.type === 'enterprise')?.count || 0,
             ~~~~~~~~~~~

server/storage.ts:2011:9 - error TS2353: Object literal may only specify known properties, and 'authorCount' does not exist in type '{ users: any[]; totalUsers: number; usersByType: any[]; recentActivity: any[]; }'.

2011         authorCount: 0,
             ~~~~~~~~~~~

server/storage.ts:2091:9 - error TS2353: Object literal may only specify known properties, and 'contentMetrics' does not exist in type '{ activeUsers: number; newUsersThisMonth: number; userRetention: number; topContributors: any[]; }'.

2091         contentMetrics: {
             ~~~~~~~~~~~~~~

server/storage.ts:2116:9 - error TS1117: An object literal cannot have multiple properties with the same name.

2116         userRetention: Math.round(retentionRate * 100) / 100
             ~~~~~~~~~~~~~

server/storage.ts:2125:9 - error TS2353: Object literal may only specify known properties, and 'contentMetrics' does not exist in type '{ activeUsers: number; newUsersThisMonth: number; userRetention: number; topContributors: any[]; }'.

2125         contentMetrics: {
             ~~~~~~~~~~~~~~

server/storage.ts:2146:9 - error TS1117: An object literal cannot have multiple properties with the same name.

2146         userRetention: 0
             ~~~~~~~~~~~~~

server/storage.ts:2394:14 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(left: PgColumn<{ name: "id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: true; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>, right: string | SQLWrapper): SQL<...>', gave the following error.
    Argument of type 'number' is not assignable to parameter of type 'string | SQLWrapper'.
  Overload 2 of 3, '(left: Aliased<number>, right: number | SQLWrapper): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: true; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'Aliased<number>'.
      Type 'PgColumn<{ name: "id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: true; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is missing the following properties from type 'Aliased<number>': sql, fieldAlias
  Overload 3 of 3, '(left: never, right: unknown): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "id"; tableName: "notifications"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: true; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'never'.

2394       .where(eq(notifications.id, notificationId));
                  ~~


server/storage.ts:2586:11 - error TS2353: Object literal may only specify known properties, and 'content' does not exist in type '{ type: string; title: string; message: string; userId: string; data?: string | null | undefined; metadata?: Json | undefined; organizationId?: number | null | undefined; isRead?: boolean | null | undefined; priority?: string | ... 1 more ... | undefined; actionUrl?: string | ... 1 more ... | undefined; scheduledFor...'.

2586           content: `"${book.title}" by ${book.author} has been submitted for review`,
               ~~~~~~~

server/storage.ts:4716:9 - error TS2393: Duplicate function implementation.

4716   async getRevenueAnalytics(): Promise<any> {
             ~~~~~~~~~~~~~~~~~~~

server/storage.ts:8340:9 - error TS2393: Duplicate function implementation.

8340   async getUserAnalytics(userId: string, startDate?: Date, endDate?: Date): Promise<UserAnalytics[]> {
             ~~~~~~~~~~~~~~~~

server/storage.ts:8792:13 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(left: PgColumn<{ name: "content_id"; tableName: "content_tags"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>, right: string | SQLWrapper): SQL<...>', gave the following error.
    Argument of type 'number' is not assignable to parameter of type 'string | SQLWrapper'.
  Overload 2 of 3, '(left: Aliased<number>, right: number | SQLWrapper): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "content_id"; tableName: "content_tags"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'Aliased<number>'.
      Type 'PgColumn<{ name: "content_id"; tableName: "content_tags"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is missing the following properties from type 'Aliased<number>': sql, fieldAlias
  Overload 3 of 3, '(left: never, right: unknown): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "content_id"; tableName: "content_tags"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'never'.

8792             eq(contentTags.contentId, contentId)
                 ~~


server/storage.ts:8834:13 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(left: PgColumn<{ name: "content_id"; tableName: "content_tags"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>, right: string | SQLWrapper): SQL<...>', gave the following error.
    Argument of type 'number' is not assignable to parameter of type 'string | SQLWrapper'.
  Overload 2 of 3, '(left: Aliased<number>, right: number | SQLWrapper): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "content_id"; tableName: "content_tags"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'Aliased<number>'.
      Type 'PgColumn<{ name: "content_id"; tableName: "content_tags"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is missing the following properties from type 'Aliased<number>': sql, fieldAlias
  Overload 3 of 3, '(left: never, right: unknown): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "content_id"; tableName: "content_tags"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'never'.

8834             eq(contentTags.contentId, contentId)
                 ~~


server/storage.ts:10278:9 - error TS2393: Duplicate function implementation.

10278   async getUserBookClubs(userId: string): Promise<any[]> {
              ~~~~~~~~~~~~~~~~

server/storage.ts:10326:9 - error TS2393: Duplicate function implementation.

10326   async getUserBookClubs(userId: string): Promise<any[]> {
              ~~~~~~~~~~~~~~~~

server/storage.ts:10498:24 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

10498       let query = this.db
                             ~~

server/storage.ts:10691:24 - error TS2339: Property 'db' does not exist on type 'DatabaseStorage'.

10691       let query = this.db
                             ~~

server/storage.ts:10746:9 - error TS2416: Property 'upvoteQAQuestion' in type 'DatabaseStorage' is not assignable to the same property in base type 'IStorage'.
  Type '(questionId: number) => Promise<boolean>' is not assignable to type '(questionId: number) => Promise<void>'.
    Type 'Promise<boolean>' is not assignable to type 'Promise<void>'.
      Type 'boolean' is not assignable to type 'void'.

10746   async upvoteQAQuestion(questionId: number): Promise<boolean> {
              ~~~~~~~~~~~~~~~~

server/subscription-backend.ts:24:3 - error TS2322: Type '"2023-10-16"' is not assignable to type '"2025-07-30.basil"'.

24   apiVersion: "2023-10-16",
     ~~~~~~~~~~

server/subscription-backend.ts:199:26 - error TS18047: 'usage' is possibly 'null'.

199           currentUsage = usage.aiQueriesUsed || 0;
                             ~~~~~

server/subscription-backend.ts:202:26 - error TS18047: 'usage' is possibly 'null'.

202           currentUsage = usage.booksPublished || 0;
                             ~~~~~

server/subscription-backend.ts:205:26 - error TS18047: 'usage' is possibly 'null'.

205           currentUsage = usage.storageUsed || 0;
                             ~~~~~

server/subscription-backend.ts:208:26 - error TS18047: 'usage' is possibly 'null'.

208           currentUsage = usage.readerEngagements || 0;
                             ~~~~~

server/subscription-backend.ts:246:37 - error TS18047: 'usage' is possibly 'null'.

246         .where(eq(usageTracking.id, usage.id));
                                        ~~~~~

server/subscription-backend.ts:259:27 - error TS2339: Property 'aiQueries' does not exist on type '{}'.

259       aiQueries: features.aiQueries || 0,
                              ~~~~~~~~~

server/subscription-backend.ts:261:52 - error TS2339: Property 'storage' does not exist on type '{}'.

261       storageUsed: this.parseStorageLimit(features.storage) || 1024, // Default 1GB in MB
                                                       ~~~~~~~

server/subscription-backend.ts:262:35 - error TS2339: Property 'readerEngagements' does not exist on type '{}'.

262       readerEngagements: features.readerEngagements || 1000,
                                      ~~~~~~~~~~~~~~~~~

server/subscription-backend.ts:366:7 - error TS2322: Type 'boolean | null' is not assignable to type 'boolean'.
  Type 'null' is not assignable to type 'boolean'.

366       return subscription?.status === 'active' &&
          ~~~~~~

server/subscription-service.ts:25:3 - error TS2322: Type '"2023-10-16"' is not assignable to type '"2025-07-30.basil"'.

25   apiVersion: "2023-10-16",
     ~~~~~~~~~~

server/subscription-service.ts:56:55 - error TS2339: Property 'current_period_start' does not exist on type 'Subscription'.

56       currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
                                                         ~~~~~~~~~~~~~~~~~~~~

server/subscription-service.ts:57:53 - error TS2339: Property 'current_period_end' does not exist on type 'Subscription'.

57       currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
                                                       ~~~~~~~~~~~~~~~~~~

server/subscription-service.ts:59:7 - error TS2353: Object literal may only specify known properties, and 'trialStart' does not exist in type '{ userId: string; planId: number; id?: number | undefined; stripeCustomerId?: string | null | undefined; stripeSubscriptionId?: string | null | undefined; createdAt?: Date | null | undefined; ... 6 more ...; trialEnd?: Date | ... 1 more ... | undefined; }'.

59       trialStart: stripeSubscription.trial_start ? new Date(stripeSubscription.trial_start * 1000) : null,
         ~~~~~~~~~~

server/subscription-service.ts:101:55 - error TS2339: Property 'current_period_start' does not exist on type 'Subscription'.

101       currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
                                                          ~~~~~~~~~~~~~~~~~~~~

server/subscription-service.ts:102:53 - error TS2339: Property 'current_period_end' does not exist on type 'Subscription'.

102       currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
                                                        ~~~~~~~~~~~~~~~~~~

server/subscription-service.ts:138:7 - error TS2353: Object literal may only specify known properties, and 'canceledAt' does not exist in type 'Partial<{ userId: string; planId: number; id?: number | undefined; stripeCustomerId?: string | null | undefined; stripeSubscriptionId?: string | null | undefined; createdAt?: Date | null | undefined; ... 6 more ...; trialEnd?: Date | ... 1 more ... | undefined; }>'.

138       canceledAt: new Date(),
          ~~~~~~~~~~

server/subscription-service.ts:143:41 - error TS2339: Property 'gracePeriodEnd' does not exist on type '{ id: number; stripeCustomerId: string | null; stripeSubscriptionId: string | null; createdAt: Date | null; updatedAt: Date | null; status: string | null; userId: string; ... 5 more ...; trialEnd: Date | null; }'.

143     const gracePeriodEnd = subscription.gracePeriodEnd;
                                            ~~~~~~~~~~~~~~

server/subscription-service.ts:190:9 - error TS2353: Object literal may only specify known properties, and 'lastPaymentDate' does not exist in type 'Partial<{ userId: string; planId: number; id?: number | undefined; stripeCustomerId?: string | null | undefined; stripeSubscriptionId?: string | null | undefined; createdAt?: Date | null | undefined; ... 6 more ...; trialEnd?: Date | ... 1 more ... | undefined; }>'.

190         lastPaymentDate: new Date(),
            ~~~~~~~~~~~~~~~

server/subscription-service.ts:222:39 - error TS2339: Property 'failedPaymentCount' does not exist on type '{ id: number; stripeCustomerId: string | null; stripeSubscriptionId: string | null; createdAt: Date | null; updatedAt: Date | null; status: string | null; userId: string; ... 5 more ...; trialEnd: Date | null; }'.

222     const failedCount = (subscription.failedPaymentCount || 0) + 1;
                                          ~~~~~~~~~~~~~~~~~~

server/subscription-service.ts:228:7 - error TS2353: Object literal may only specify known properties, and 'failedPaymentCount' does not exist in type 'Partial<{ userId: string; planId: number; id?: number | undefined; stripeCustomerId?: string | null | undefined; stripeSubscriptionId?: string | null | undefined; createdAt?: Date | null | undefined; ... 6 more ...; trialEnd?: Date | ... 1 more ... | undefined; }>'.

228       failedPaymentCount: failedCount,
          ~~~~~~~~~~~~~~~~~~

server/subscription-service.ts:284:70 - error TS2554: Expected 2 arguments, but got 4.

284     let usage = await storage.getUsageTracking(userId, resourceType, "monthly", currentMonth);
                                                                         ~~~~~~~~~~~~~~~~~~~~~~~

server/subscription-service.ts:293:9 - error TS2353: Object literal may only specify known properties, and 'resourceType' does not exist in type '{ userId: string; period: string; subscriptionId: number; periodStart: Date; periodEnd: Date; id?: number | undefined; lastUpdated?: Date | null | undefined; booksPublished?: number | ... 1 more ... | undefined; storageUsed?: number | ... 1 more ... | undefined; aiQueriesUsed?: number | ... 1 more ... | undefined; r...'.

293         resourceType,
            ~~~~~~~~~~~~

server/subscription-service.ts:304:32 - error TS2339: Property 'currentUsage' does not exist on type '{ id: number; userId: string; period: string; lastUpdated: Date | null; booksPublished: number | null; storageUsed: number | null; subscriptionId: number; periodStart: Date; periodEnd: Date; aiQueriesUsed: number | null; readerEngagements: number | null; }'.

304     const currentUsage = usage.currentUsage || 0;
                                   ~~~~~~~~~~~~

server/subscription-service.ts:305:25 - error TS2339: Property 'limit' does not exist on type '{ id: number; userId: string; period: string; lastUpdated: Date | null; booksPublished: number | null; storageUsed: number | null; subscriptionId: number; periodStart: Date; periodEnd: Date; aiQueriesUsed: number | null; readerEngagements: number | null; }'.

305     const limit = usage.limit;
                            ~~~~~

server/subscription-service.ts:414:9 - error TS2353: Object literal may only specify known properties, and 'resourceType' does not exist in type '{ userId: string; period: string; subscriptionId: number; periodStart: Date; periodEnd: Date; id?: number | undefined; lastUpdated?: Date | null | undefined; booksPublished?: number | ... 1 more ... | undefined; storageUsed?: number | ... 1 more ... | undefined; aiQueriesUsed?: number | ... 1 more ... | undefined; r...'.

414         resourceType,
            ~~~~~~~~~~~~

server/subscription-service.ts:473:33 - error TS2339: Property 'gracePeriodEnd' does not exist on type 'PgTableWithColumns<{ name: "user_subscriptions"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "user_subscriptions"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; ... 8 more ...; generated: undefined; }, {}, {}>; ... 11 more ...; updatedAt: PgColumn<...>; }; dia...'.

473           lte(userSubscriptions.gracePeriodEnd, now),
                                    ~~~~~~~~~~~~~~

server/subscription-service.ts:486:9 - error TS2353: Object literal may only specify known properties, and 'gracePeriodEnd' does not exist in type 'Partial<{ userId: string; planId: number; id?: number | undefined; stripeCustomerId?: string | null | undefined; stripeSubscriptionId?: string | null | undefined; createdAt?: Date | null | undefined; ... 6 more ...; trialEnd?: Date | ... 1 more ... | undefined; }>'.

486         gracePeriodEnd: null,
            ~~~~~~~~~~~~~~

server/subscription-service.ts:509:88 - error TS2551: Property 'isActive' does not exist on type 'PgTableWithColumns<{ name: "subscription_plans"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "subscription_plans"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; ... 8 more ...; generated: undefined; }, {}, {}>; ... 11 more ...; createdAt: PgColumn<...>; }; dia...'. Did you mean 'active'?

509     const plans = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.isActive, true));
                                                                                           ~~~~~~~~

server/subscription-service.ts:531:35 - error TS2339: Property 'canceledAt' does not exist on type 'PgTableWithColumns<{ name: "user_subscriptions"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "user_subscriptions"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; ... 8 more ...; generated: undefined; }, {}, {}>; ... 11 more ...; updatedAt: PgColumn<...>; }; dia...'.

531             gte(userSubscriptions.canceledAt, startOfDay),
                                      ~~~~~~~~~~

server/subscription-service.ts:532:35 - error TS2339: Property 'canceledAt' does not exist on type 'PgTableWithColumns<{ name: "user_subscriptions"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "user_subscriptions"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; ... 8 more ...; generated: undefined; }, {}, {}>; ... 11 more ...; updatedAt: PgColumn<...>; }; dia...'.

532             lte(userSubscriptions.canceledAt, endOfDay)
                                      ~~~~~~~~~~

server/tag-intelligence-service.ts:591:11 - error TS2769: No overload matches this call.
  Overload 1 of 3, '(left: PgColumn<{ name: "content_id"; tableName: "content_tags"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>, right: string | SQLWrapper): SQL<...>', gave the following error.
    Argument of type 'number' is not assignable to parameter of type 'string | SQLWrapper'.
  Overload 2 of 3, '(left: Aliased<number>, right: number | SQLWrapper): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "content_id"; tableName: "content_tags"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'Aliased<number>'.
      Type 'PgColumn<{ name: "content_id"; tableName: "content_tags"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is missing the following properties from type 'Aliased<number>': sql, fieldAlias
  Overload 3 of 3, '(left: never, right: unknown): SQL<unknown>', gave the following error.
    Argument of type 'PgColumn<{ name: "content_id"; tableName: "content_tags"; dataType: "string"; columnType: "PgVarchar"; data: string; driverParam: string; notNull: true; hasDefault: false; isPrimaryKey: false; isAutoincrement: false; ... 4 more ...; generated: undefined; }, {}, { ...; }>' is not assignable to parameter of type 'never'.

591           eq(contentTags.contentId, parseInt(contentId)),
              ~~


server/tier-specific-notification-service.ts:877:34 - error TS2339: Property 'bookViews' does not exist on type 'PgTableWithColumns<{ name: "user_analytics"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "user_analytics"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; notNull: true; ... 7 more ...; generated: undefined; }, {}, {}>; ... 16 more ...; updatedAt: PgColumn<...>;...'.

877         views: sum(userAnalytics.bookViews)
                                     ~~~~~~~~~

server/tier-specific-notification-service.ts:1089:31 - error TS2339: Property 'bookId' does not exist on type 'PgTableWithColumns<{ name: "user_analytics"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "user_analytics"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; notNull: true; ... 7 more ...; generated: undefined; }, {}, {}>; ... 16 more ...; updatedAt: PgColumn<...>;...'.

1089         bookId: userAnalytics.bookId,
                                   ~~~~~~

server/tier-specific-notification-service.ts:1099:30 - error TS2339: Property 'bookId' does not exist on type 'PgTableWithColumns<{ name: "user_analytics"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "user_analytics"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; notNull: true; ... 7 more ...; generated: undefined; }, {}, {}>; ... 16 more ...; updatedAt: PgColumn<...>;...'.

1099       .groupBy(userAnalytics.bookId)
                                  ~~~~~~

server/tier-specific-notification-service.ts:1234:84 - error TS18004: No value exists in scope for the shorthand property 'weeklyRevenue'. Either declare one or provide an initializer.

1234                 <div style="font-size: 24px; font-weight: 700; color: #FFD700;">${{weeklyRevenue}}</div>
                                                                                        ~~~~~~~~~~~~~

server/tier-specific-notification-service.ts:1353:81 - error TS18004: No value exists in scope for the shorthand property 'optimizedPrice'. Either declare one or provide an initializer.

1353             <p style="margin: 0 0 10px 0; font-size: 14px;">Optimized Price: ${{optimizedPrice}}</p>
                                                                                     ~~~~~~~~~~~~~~

server/tier-specific-notification-service.ts:1354:84 - error TS18004: No value exists in scope for the shorthand property 'expectedRevenue'. Either declare one or provide an initializer.

1354             <p style="margin: 0; font-size: 14px;">Expected Additional Revenue: ${{expectedRevenue}}</p>
                                                                                        ~~~~~~~~~~~~~~~

server/tier-specific-notification-service.ts:1396:84 - error TS18004: No value exists in scope for the shorthand property 'totalRevenue'. Either declare one or provide an initializer.

1396                 <div style="font-size: 24px; font-weight: 700; color: #FFD700;">${{totalRevenue}}</div>
                                                                                        ~~~~~~~~~~~~

server/tier-specific-notification-service.ts:1551:81 - error TS18004: No value exists in scope for the shorthand property 'revenue'. Either declare one or provide an initializer.

1551             <h2 style="margin: 0 0 10px 0; font-size: 32px; color: #FFD700;">${{revenue}} MRR</h2>
                                                                                     ~~~~~~~

server/vite.ts:39:5 - error TS2322: Type '{ middlewareMode: boolean; hmr: { server: Server<typeof IncomingMessage, typeof ServerResponse>; }; allowedHosts: boolean; }' is not assignable to type 'ServerOptions'.
  Types of property 'allowedHosts' are incompatible.
    Type 'boolean' is not assignable to type 'true | string[] | undefined'.

39     server: serverOptions,
       ~~~~~~

server/voice-ai-engine.ts:101:15 - error TS2304: Cannot find name 'books'.

101         .from(books)
                  ~~~~~

server/voice-ai-engine.ts:102:19 - error TS2304: Cannot find name 'books'.

102         .where(eq(books.id, parseInt(bookId)))
                      ~~~~~

server/voice-ai-engine.ts:148:56 - error TS18046: 'error' is of type 'unknown'.

148       throw new Error(`Failed to generate audiobook: ${error.message}`);
                                                           ~~~~~

server/voice-ai-engine.ts:174:7 - error TS2740: Type 'Buffer' is missing the following properties from type 'AudioBuffer': duration, numberOfChannels, sampleRate, copyFromChannel, and 2 more.

174       return Buffer.from(JSON.stringify(audioMetadata));
          ~~~~~~

server/voice-ai-engine.ts:178:53 - error TS18046: 'error' is of type 'unknown'.

178       throw new Error(`Failed to synthesize text: ${error.message}`);
                                                        ~~~~~

server/voice-ai-engine.ts:218:57 - error TS18046: 'error' is of type 'unknown'.

218       throw new Error(`Failed to create custom voice: ${error.message}`);
                                                            ~~~~~

server/voice-ai-engine.ts:242:53 - error TS2339: Property 'text' does not exist on type 'ContentBlock'.
  Property 'text' does not exist on type 'ToolUseBlock'.

242       const result = JSON.parse(response.content[0].text);
                                                        ~~~~

server/voice-ai-engine.ts:277:50 - error TS2339: Property 'text' does not exist on type 'ContentBlock'.
  Property 'text' does not exist on type 'ToolUseBlock'.

277       const translatedText = response.content[0].text;
                                                     ~~~~

server/voice-ai-engine.ts:297:59 - error TS18046: 'error' is of type 'unknown'.

297       throw new Error(`Failed to translate and narrate: ${error.message}`);
                                                              ~~~~~

server/voice-ai-engine.ts:317:55 - error TS2339: Property 'text' does not exist on type 'ContentBlock'.
  Property 'text' does not exist on type 'ToolUseBlock'.

317       const segments = JSON.parse(response.content[0].text);
                                                          ~~~~

server/voice-ai-engine.ts:339:34 - error TS2339: Property 'text' does not exist on type 'ContentBlock'.
  Property 'text' does not exist on type 'ToolUseBlock'.

339       return response.content[0].text;
                                     ~~~~

server/voice-ai-engine.ts:388:20 - error TS18046: 'error' is of type 'unknown'.

388             error: error.message,
                       ~~~~~

server/voice-learning-center.ts:170:57 - error TS18046: 'error' is of type 'unknown'.

170       throw new Error(`Failed to process voice query: ${error.message}`);
                                                            ~~~~~

server/voice-learning-center.ts:195:51 - error TS2339: Property 'text' does not exist on type 'ContentBlock'.
  Property 'text' does not exist on type 'ToolUseBlock'.

195       const enhancedContent = response.content[0].text;
                                                      ~~~~

server/voice-learning-center.ts:222:62 - error TS18046: 'error' is of type 'unknown'.

222       throw new Error(`Failed to process voice annotation: ${error.message}`);
                                                                 ~~~~~

server/voice-learning-center.ts:259:53 - error TS2339: Property 'text' does not exist on type 'ContentBlock'.
  Property 'text' does not exist on type 'ToolUseBlock'.

259       const qaData = JSON.parse(response.content[0].text);
                                                        ~~~~

server/voice-learning-center.ts:282:55 - error TS18046: 'error' is of type 'unknown'.

282       throw new Error(`Failed to start Q&A session: ${error.message}`);
                                                          ~~~~~

server/voice-learning-center.ts:302:17 - error TS7006: Parameter 'p' implicitly has an 'any' type.

302         .filter(p => p.contentType === 'pronunciation')
                    ~

server/voice-learning-center.ts:303:14 - error TS7006: Parameter 'p' implicitly has an 'any' type.

303         .map(p => p.accuracyScore || 0);
                 ~

server/voice-learning-center.ts:306:17 - error TS7006: Parameter 'p' implicitly has an 'any' type.

306         .filter(p => p.contentType === 'comprehension')
                    ~

server/voice-learning-center.ts:307:14 - error TS7006: Parameter 'p' implicitly has an 'any' type.

307         .map(p => p.accuracyScore || 0);
                 ~

server/voice-learning-center.ts:310:17 - error TS7006: Parameter 'p' implicitly has an 'any' type.

310         .filter(p => p.contentType === 'fluency')
                    ~

server/voice-learning-center.ts:311:14 - error TS7006: Parameter 'p' implicitly has an 'any' type.

311         .map(p => p.accuracyScore || 0);
                 ~

server/voice-learning-center.ts:314:39 - error TS7006: Parameter 'a' implicitly has an 'any' type.

314         ? pronunciationScores.reduce((a, b) => a + b, 0) / pronunciationScores.length
                                          ~

server/voice-learning-center.ts:314:42 - error TS7006: Parameter 'b' implicitly has an 'any' type.

314         ? pronunciationScores.reduce((a, b) => a + b, 0) / pronunciationScores.length
                                             ~

server/voice-learning-center.ts:318:39 - error TS7006: Parameter 'a' implicitly has an 'any' type.

318         ? comprehensionScores.reduce((a, b) => a + b, 0) / comprehensionScores.length
                                          ~

server/voice-learning-center.ts:318:42 - error TS7006: Parameter 'b' implicitly has an 'any' type.

318         ? comprehensionScores.reduce((a, b) => a + b, 0) / comprehensionScores.length
                                             ~

server/voice-learning-center.ts:322:33 - error TS7006: Parameter 'a' implicitly has an 'any' type.

322         ? fluencyScores.reduce((a, b) => a + b, 0) / fluencyScores.length
                                    ~

server/voice-learning-center.ts:322:36 - error TS7006: Parameter 'b' implicitly has an 'any' type.

322         ? fluencyScores.reduce((a, b) => a + b, 0) / fluencyScores.length
                                       ~

server/voice-learning-center.ts:326:53 - error TS7006: Parameter 'p' implicitly has an 'any' type.

326       const recentScores = progress.slice(0, 5).map(p => p.accuracyScore || 0);
                                                        ~

server/voice-learning-center.ts:327:49 - error TS7006: Parameter 'p' implicitly has an 'any' type.

327       const olderScores = progress.slice(5).map(p => p.accuracyScore || 0);
                                                    ~

server/voice-learning-center.ts:328:46 - error TS7006: Parameter 'a' implicitly has an 'any' type.

328       const recentAvg = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
                                                 ~

server/voice-learning-center.ts:328:49 - error TS7006: Parameter 'b' implicitly has an 'any' type.

328       const recentAvg = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
                                                    ~

server/voice-learning-center.ts:329:69 - error TS7006: Parameter 'a' implicitly has an 'any' type.

329       const olderAvg = olderScores.length > 0 ? olderScores.reduce((a, b) => a + b, 0) / olderScores.length : recentAvg;
                                                                        ~

server/voice-learning-center.ts:329:72 - error TS7006: Parameter 'b' implicitly has an 'any' type.

329       const olderAvg = olderScores.length > 0 ? olderScores.reduce((a, b) => a + b, 0) / olderScores.length : recentAvg;
                                                                           ~

server/voice-learning-center.ts:388:24 - error TS2339: Property 'content' does not exist on type 'PgTableWithColumns<{ name: "books"; schema: undefined; columns: { id: PgColumn<{ name: "id"; tableName: "books"; dataType: "number"; columnType: "PgSerial"; data: number; driverParam: number; notNull: true; hasDefault: true; ... 6 more ...; generated: undefined; }, {}, {}>; ... 26 more ...; createdAt: PgColumn<...>;...'.

388         content: books.content
                           ~~~~~~~

server/voice-learning-center.ts:393:30 - error TS7006: Parameter 'book' implicitly has an 'any' type.

393       return recentBooks.map(book => ({
                                 ~~~~

server/voice-reading-assistant.ts:119:53 - error TS2339: Property 'text' does not exist on type 'ContentBlock'.
  Property 'text' does not exist on type 'ToolUseBlock'.

119       const parsed = JSON.parse(response.content[0].text);
                                                        ~~~~

server/voice-reading-assistant.ts:180:48 - error TS2339: Property 'text' does not exist on type 'ContentBlock'.
  Property 'text' does not exist on type 'ToolUseBlock'.

180       const enhancedNote = response.content[0].text;
                                                   ~~~~

server/voice-reading-assistant.ts:205:59 - error TS18046: 'error' is of type 'unknown'.

205       throw new Error(`Failed to create voice bookmark: ${error.message}`);
                                                              ~~~~~

server/voice-reading-assistant.ts:261:34 - error TS2339: Property 'text' does not exist on type 'ContentBlock'.
  Property 'text' does not exist on type 'ToolUseBlock'.

261       return response.content[0].text;
                                     ~~~~

server/voice-reading-assistant.ts:369:28 - error TS7006: Parameter 'bookmark' implicitly has an 'any' type.

369       return bookmarks.map(bookmark => ({
                               ~~~~~~~~

server/voice-reading-assistant.ts:398:48 - error TS7006: Parameter 'sum' implicitly has an 'any' type.

398       const averageAccuracy = commands.reduce((sum, cmd) => sum + (parseFloat(cmd.accuracy?.toString() || '0') || 0), 0) / totalCommands;
                                                   ~~~

server/voice-reading-assistant.ts:398:53 - error TS7006: Parameter 'cmd' implicitly has an 'any' type.

398       const averageAccuracy = commands.reduce((sum, cmd) => sum + (parseFloat(cmd.accuracy?.toString() || '0') || 0), 0) / totalCommands;
                                                        ~~~

server/voice-reading-assistant.ts:400:45 - error TS7006: Parameter 'acc' implicitly has an 'any' type.

400       const commandTypes = commands.reduce((acc, cmd) => {
                                                ~~~

server/voice-reading-assistant.ts:400:50 - error TS7006: Parameter 'cmd' implicitly has an 'any' type.

400       const commandTypes = commands.reduce((acc, cmd) => {
                                                     ~~~

server/voice-reading-assistant.ts:407:56 - error TS7006: Parameter 'cmd' implicitly has an 'any' type.

407       const recentActivity = commands.slice(0, 10).map(cmd => ({
                                                           ~~~

server/webhook-handler.ts:14:3 - error TS2322: Type '"2023-10-16"' is not assignable to type '"2025-07-30.basil"'.

14   apiVersion: "2023-10-16",
     ~~~~~~~~~~

server/webhook-handler.ts:59:31 - error TS2339: Property 'payment_intent' does not exist on type 'Invoice'.

59         if (successfulInvoice.payment_intent) {
                                 ~~~~~~~~~~~~~~

server/webhook-handler.ts:61:31 - error TS2339: Property 'payment_intent' does not exist on type 'Invoice'.

61             successfulInvoice.payment_intent as string
                                 ~~~~~~~~~~~~~~

server/webhook-handler.ts:69:27 - error TS2339: Property 'payment_intent' does not exist on type 'Invoice'.

69         if (failedInvoice.payment_intent) {
                             ~~~~~~~~~~~~~~

server/webhook-handler.ts:71:27 - error TS2339: Property 'payment_intent' does not exist on type 'Invoice'.

71             failedInvoice.payment_intent as string
                             ~~~~~~~~~~~~~~

server/workflow-automation-engine.ts:259:53 - error TS18046: 'error' is of type 'unknown'.

259       throw new Error(`Failed to create workflow: ${error.message}`);
                                                        ~~~~~

server/workflow-automation-engine.ts:322:52 - error TS18046: 'error' is of type 'unknown'.

322       throw new Error(`Failed to start workflow: ${error.message}`);
                                                       ~~~~~

server/workflow-automation-engine.ts:424:31 - error TS18046: 'error' is of type 'unknown'.

424         result.errorMessage = error.message;
                                  ~~~~~

server/workflow-automation-engine.ts:431:22 - error TS18046: 'error' is of type 'unknown'.

431               error: error.message,
                         ~~~~~

server/workflow-automation-engine.ts:444:29 - error TS18046: 'error' is of type 'unknown'.

444               errorMessage: error.message
                                ~~~~~

server/workflow-automation-engine.ts:449:67 - error TS18046: 'error' is of type 'unknown'.

449         console.error(`❌ Step ${currentStep.stepNumber} failed:`, error.message);
                                                                      ~~~~~

server/workflow-automation-engine.ts:455:50 - error TS18046: 'error' is of type 'unknown'.

455       throw new Error(`Failed to process step: ${error.message}`);
                                                     ~~~~~

server/workflow-automation-engine.ts:478:43 - error TS7006: Parameter 's' implicitly has an 'any' type.

478       const completedSteps = steps.filter(s => s.status === 'completed').length;
                                              ~

server/workflow-automation-engine.ts:494:28 - error TS7006: Parameter 's' implicitly has an 'any' type.

494           steps: steps.map(s => ({
                               ~

server/workflow-automation-engine.ts:532:42 - error TS2339: Property 'text' does not exist on type 'ContentBlock'.
  Property 'text' does not exist on type 'ToolUseBlock'.

532     const analysis = response.content[0].text;
                                             ~~~~

server/workflow-automation-engine.ts:557:26 - error TS7053: Element implicitly has an 'any' type because expression of type 'any' can't be used to index type '{ formatForPublishing: () => { formatted: boolean; platforms: string[]; }; setupDistribution: () => { channels: string[]; metadata_complete: boolean; }; deployCampaign: () => { platforms: string[]; scheduled: boolean; }; }'.

557     const actionResult = actions[script] ? actions[script]() : { message: 'Action executed' };
                             ~~~~~~~~~~~~~~~

server/workflow-automation-engine.ts:557:44 - error TS7053: Element implicitly has an 'any' type because expression of type 'any' can't be used to index type '{ formatForPublishing: () => { formatted: boolean; platforms: string[]; }; setupDistribution: () => { channels: string[]; metadata_complete: boolean; }; deployCampaign: () => { platforms: string[]; scheduled: boolean; }; }'.

557     const actionResult = actions[script] ? actions[script]() : { message: 'Action executed' };
                                               ~~~~~~~~~~~~~~~

server/workflow-automation-engine.ts:605:53 - error TS7006: Parameter 's' implicitly has an 'any' type.

605     const completedStepNumbers = completedSteps.map(s => s.stepNumber);
                                                        ~

server/workflow-automation-engine.ts:614:41 - error TS7006: Parameter 's' implicitly has an 'any' type.

614     const completedSteps = steps.filter(s => s.status === 'completed').length;
                                            ~

server/workflow-automation-engine.ts:615:50 - error TS7006: Parameter 's' implicitly has an 'any' type.

615     const currentStep = Math.max(...steps.filter(s => s.status !== 'pending').map(s => s.stepNumber), 0);
                                                     ~

server/workflow-automation-engine.ts:615:83 - error TS7006: Parameter 's' implicitly has an 'any' type.

615     const currentStep = Math.max(...steps.filter(s => s.status !== 'pending').map(s => s.stepNumber), 0);
                                                                                      ~

server/writing-accountability-service.ts:123:47 - error TS7006: Parameter 'sum' implicitly has an 'any' type.

123     const totalWords = recentSessions.reduce((sum, s) => sum + (s.wordsWritten || 0), 0);
                                                  ~~~

server/writing-accountability-service.ts:123:52 - error TS7006: Parameter 's' implicitly has an 'any' type.

123     const totalWords = recentSessions.reduce((sum, s) => sum + (s.wordsWritten || 0), 0);
                                                       ~

server/writing-accountability-service.ts:126:43 - error TS7006: Parameter 'sum' implicitly has an 'any' type.

126       ? Math.round(recentSessions.reduce((sum, s) => sum + (s.duration || 0), 0) / recentSessions.length)
                                              ~~~

server/writing-accountability-service.ts:126:48 - error TS7006: Parameter 's' implicitly has an 'any' type.

126       ? Math.round(recentSessions.reduce((sum, s) => sum + (s.duration || 0), 0) / recentSessions.length)
                                                   ~

server/writing-accountability-service.ts:130:45 - error TS7006: Parameter 's' implicitly has an 'any' type.

130     const writingHours = recentSessions.map(s => new Date(s.startTime).getHours());
                                                ~

server/writing-accountability-service.ts:215:85 - error TS2554: Expected 2 arguments, but got 3.

215       const response = await aiService.generateContent(prompt, 'Claude-3-5-Sonnet', 'system');
                                                                                        ~~~~~~~~

server/writing-accountability-service.ts:216:25 - error TS2345: Argument of type 'ContentGenerationResponse' is not assignable to parameter of type 'string'.

216       return JSON.parse(response);
                            ~~~~~~~~

server/writing-accountability-service.ts:289:39 - error TS2339: Property 'createNotification' does not exist on type 'EnhancedNotificationService'.

289     await enhancedNotificationService.createNotification(authorId, {
                                          ~~~~~~~~~~~~~~~~~~

server/writing-accountability-service.ts:319:41 - error TS2339: Property 'createNotification' does not exist on type 'EnhancedNotificationService'.

319       await enhancedNotificationService.createNotification(partnerId, {
                                            ~~~~~~~~~~~~~~~~~~

server/writing-accountability-service.ts:357:82 - error TS7006: Parameter 'sum' implicitly has an 'any' type.

357 - Average words: ${recentSessions.length > 0 ? Math.round(recentSessions.reduce((sum, s) => sum + (s.wordsWritten || 0), 0) / recentSessions.length) : 0}
                                                                                     ~~~

server/writing-accountability-service.ts:357:87 - error TS7006: Parameter 's' implicitly has an 'any' type.

357 - Average words: ${recentSessions.length > 0 ? Math.round(recentSessions.reduce((sum, s) => sum + (s.wordsWritten || 0), 0) / recentSessions.length) : 0}
                                                                                          ~

server/writing-accountability-service.ts:358:85 - error TS7006: Parameter 'sum' implicitly has an 'any' type.

358 - Average duration: ${recentSessions.length > 0 ? Math.round(recentSessions.reduce((sum, s) => sum + (s.duration || 0), 0) / recentSessions.length) : 0} minutes
                                                                                        ~~~

server/writing-accountability-service.ts:358:90 - error TS7006: Parameter 's' implicitly has an 'any' type.

358 - Average duration: ${recentSessions.length > 0 ? Math.round(recentSessions.reduce((sum, s) => sum + (s.duration || 0), 0) / recentSessions.length) : 0} minutes
                                                                                             ~

server/writing-accountability-service.ts:369:85 - error TS2554: Expected 2 arguments, but got 3.

369       const response = await aiService.generateContent(prompt, 'Claude-3-5-Sonnet', 'system');
                                                                                        ~~~~~~~~

server/writing-accountability-service.ts:370:25 - error TS2345: Argument of type 'ContentGenerationResponse' is not assignable to parameter of type 'string'.

370       return JSON.parse(response);
                            ~~~~~~~~