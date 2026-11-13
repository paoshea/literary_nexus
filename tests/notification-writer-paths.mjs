// Execute actual writer statements from source, with upstream business state
// supplied as fixtures. The storage/service methods and database inserts are real.
// This is write-boundary integration coverage, not end-to-end coverage of email,
// achievements, billing, authentication or other surrounding workflows.
import ts from "typescript";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { writeNotification, readNotification, notificationId } from "../server/notification-writer.ts";
import * as schema from "../shared/schema.ts";
import { eq, and, desc, sql } from "drizzle-orm";

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
function compile(text, scope) {
  const code = ts.transpile(text, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None });
  const fn = new AsyncFunction(...Object.keys(scope), code);
  return function (..._args) { return fn.call(this, ...Object.values(scope)); };
}
function source(file) {
  return ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
}
export function realMethod(file, name, scope, parameters) {
  const s = source(file);
  let method;
  function visit(n) {
    if (ts.isMethodDeclaration(n) && n.name?.getText(s) === name && n.body) method = n;
    ts.forEachChild(n, visit);
  }
  visit(s);
  if (!method) throw Error(`Missing method ${file}:${name}`);
  return async function (...args) {
    const locals = { ...scope, ...Object.fromEntries(parameters.map((p, i) => [p, args[i]])) };
    return compile(method.body.getText(s).slice(1, -1), locals).call(this);
  };
}
export function realNotificationStorage(db) {
  const scope = { db, writeNotification, readNotification, parseNotificationId: notificationId, ...schema, eq, and, desc, sql };
  return {
    createNotification: realMethod("server/storage.ts", "createNotification", scope, ["notification"]),
    getUserNotifications: realMethod("server/storage.ts", "getUserNotifications", scope, ["userId", "limit", "offset"]),
    markNotificationAsRead: realMethod("server/storage.ts", "markNotificationAsRead", scope, ["notificationId", "userId"]),
    getUserNotification: realMethod("server/storage.ts", "getUserNotification", scope, ["notificationId", "userId"]),
    deleteUserNotification: realMethod("server/storage.ts", "deleteUserNotification", scope, ["notificationId", "userId"]),
    markAllNotificationsAsRead: realMethod("server/storage.ts", "markAllNotificationsAsRead", scope, ["userId"]),
    getUnreadNotificationCount: realMethod("server/storage.ts", "getUnreadNotificationCount", scope, ["userId"]),
  };
}

export async function executeNotificationRoute(route, body, db) {
  const s = source("server/routes.ts");
  let handler;
  function visit(n) {
    if (ts.isCallExpression(n) && n.expression.getText(s) === "app.post" &&
        n.arguments[0]?.text === route) handler = n.arguments[n.arguments.length - 1];
    ts.forEachChild(n, visit);
  }
  visit(s);
  if (!handler?.body) throw Error(`Missing route ${route}`);
  const notificationService = {
    createNotification: realMethod("server/notification-service.ts", "createNotification", { db, writeNotification }, ["notification"]),
  };
  for (const [name, params] of [
    ["notifyFamilyBookContribution", ["userId", "contributorName", "quoteText", "bookTitle"]],
    ["notifyNewUserSignup", ["userId", "userEmail"]],
    ["notifyPlatformEvent", ["userId", "eventType", "eventData"]],
  ]) notificationService[name] = realMethod("server/notification-service.ts", name, {}, params);
  const result = { status: 200, body: null };
  const res = { status(code) { result.status = code; return this; }, json(data) { result.body = data; return this; } };
  // Bind the dynamic service import to real methods on the temporary connection.
  const text = handler.body.getText(s).slice(1, -1).replace(
    "await import('./notification-service')", "await Promise.resolve({ notificationService: __service })");
  await compile(text, { req: { body }, res, __service: notificationService })();
  return result;
}
export function writerSites() {
  const sites = [];
  function scan(dir) {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, e.name);
      if (e.isDirectory()) { scan(file); continue; }
      if (!file.endsWith(".ts")) continue;
      const s = source(file);
      if (/\bINSERT\s+INTO\s+(?:public\.)?notifications\b/i.test(s.text))
        throw Error(`Raw notification insert bypasses normalizer: ${file}`);
      function visit(n) {
        if (ts.isCallExpression(n)) {
          const expression = n.expression.getText(s);
          if (/\.insert$/.test(expression) && n.arguments[0]?.getText(s) === "notifications" && file !== "server/notification-writer.ts")
            throw Error(`Unnormalized notification insert: ${file}`);
          if (/\.createNotification$/.test(expression) || expression === "writeNotification") {
            let outer = n.parent, name = "";
            while (outer) {
              if (ts.isCallExpression(outer) && /\.(get|post|put|patch|delete)$/.test(outer.expression.getText(s))) {
                name = outer.arguments[0].getText(s); break;
              }
              if ((ts.isMethodDeclaration(outer) || ts.isFunctionDeclaration(outer)) && outer.name) {
                name = outer.name.getText(s); break;
              }
              outer = outer.parent;
            }
            sites.push({ file, name, expression: n.getText(s), line: s.getLineAndCharacterOfPosition(n.pos).line + 1 });
          }
        }
        ts.forEachChild(n, visit);
      }
      visit(s);
    }
  }
  scan("server");
  return sites;
}
export async function executeWriter(site, db, storage) {
  const record = { userId: "fixture", type: "test", title: "Fixture", message: "Fixture message" };
  const createService = realMethod("server/notification-service.ts", "createNotification",
    { db, writeNotification }, ["notification"]);
  const enhanced = {
    createNotification: realMethod("server/enhanced-notification-service.ts", "createNotification",
      { storage }, ["userId", "payload"]),
  };
  const notice = {
    ...record, createdAt: new Date(), isRead: false, priority: "normal",
    notificationType: "test", achievementName: "Fixture achievement", metadata: {},
  };
  const book = { id: 1, title: "Fixture book", author: "Fixture author", organizationId: 1, authorUserId: "fixture" };
  const item = { bookId: 1, bookTitle: book.title, partner: "amazon_kdp", outcome: "success", submissionId: 1 };
  const scope = {
    tx: db, input: record,
    db, writeNotification, storage, enhancedNotificationService: enhanced,
    userId: "fixture", authorId: "fixture", partnerId: "fixture", targetUserId: "fixture", recipientId: "fixture",
    requesterId: "other", friendshipId: 1, userEmail: "fixture@example.invalid",
    recognitionData: { fromUserName: "Fixture", fromUserId: "other", message: "Recognized", type: "test" },
    notification: notice, notificationData: record, payload: record,
    member: { userId: "fixture" }, participant: { userId: "fixture" }, publisher: { userId: "fixture" },
    user: { id: "fixture", foundingMemberNumber: 1 }, a: { id: "fixture" },
    args: { authorId: "fixture", userId: "fixture", ...item, reason: "Expired" },
    row: { userId: "fixture", ...item }, updated: { userId: "fixture", bookId: 1 },
    title: "Fixture", type: "test", body: "Fixture body", message: "Fixture message", priority: "normal",
    notificationTitle: "Fixture title", notificationMessage: "Fixture message", notificationContent: "Fixture content",
    foundingMemberType: "author", cancelledByAdmin: false, label: "Amazon KDP", bookTitle: book.title,
    book, updatedBook: book, bk: book, bookId: 1, submissionId: 1, id: 1, externalId: "B0FIXTURE01",
    listingUrl: "https://example.invalid/book", reason: "Fixture failure", data: {}, notif: record,
    trigger: { userId: "fixture", templateKey: "test", personalizedData: {}, metadata: {} },
    templateData: { category: "test", actionUrl: "/author" },
    template: { inAppTitle: "Fixture title", category: "test", tier: "author" },
    personalizedInAppTitle: "Personalized title", personalizedInAppContent: "Personalized content",
    personalizedInApp: "Personalized message", emailSent: false,
    achievement: { name: "Fixture", tier: "diamond" }, levelInfo: { levelName: "Fixture level" },
    milestone: { type: "words", threshold: 10, title: "Milestone", value: 10, unit: "words", celebrationMessage: "Well done" },
    currentValue: 10, summaryData: { newAchievements: 1, wordsWritten: 10 }, tomorrow: new Date(),
    contributorName: "Fixture", quoteText: "Fixture quote", eventType: "fixture", eventData: {},
    summary: "Fixture summary", items: [item], item, failure: 0, success: 1, queued: 0,
    partnerLabel: () => "Amazon KDP", clubId: 1, bookClubId: 1, groupId: 1, achievementId: 1, shareId: 1,
    share: { userId: "fixture", id: 1, celebrationMessage: "Celebration", achievementName: "Achievement" },
    reaction: "liked", milestoneData: { type: "words" },
    celebration: { celebrationData: { clubMilestone: { description: "Fixture milestone" } } },
    partnership: { id: 1 }, partnershipId: 1, checkInData: { wordsWritten: 10 },
    progressData: { wordsWritten: 10, currentStreak: 2 }, goalTarget: 10, encouragementMessage: "Keep writing",
    stats: { totalWords: 100, writingDays: 3, totalChapters: 1 }, weeklyInsight: "Keep writing",
    writingStreak: 2, nextWeekGoal: 100,
  };
  if (site.name === "deliverInAppNotification")
    scope.notification = { ...notice, content: { title: "Recognition", message: "Recognized" } };
  if (site.name === "sendEncouragementNotification")
    scope.message = { title: "Encouragement", content: "Keep going", encouragement: "Well done" };
  if (site.file === "server/seed-writing-analytics.ts")
    scope.notification.metadata = JSON.stringify({ source: "writing-history" });
  const receiver = {
    storage,
    createNotification: site.file === "server/notification-service.ts" ? createService : storage.createNotification,
    getConfettiType: () => "celebration",
  };
  return compile(`return await ${site.expression};`, scope).call(receiver);
}
