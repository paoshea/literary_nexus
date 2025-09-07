import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";
import { AuthenticatedUser } from "@shared/schema";

if (!process.env.REPLIT_DOMAINS) {
  throw new Error("Environment variable REPLIT_DOMAINS not provided");
}

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: true, // Force session save to fix inconsistency
    saveUninitialized: true, // Create session immediately
    name: 'connect.sid',
    cookie: {
      httpOnly: false, // Allow JavaScript access for debugging
      secure: false, // Must be false for development
      maxAge: sessionTtl,
      sameSite: 'none', // Allow cross-origin for Replit environment
      path: '/',
      domain: undefined,
    },
    rolling: true,
  });
}

type ReplitUser = AuthenticatedUser & {
  claims: client.UserinfoResponse;
  access_token?: string;
  refresh_token?: string;
  expires_at?: number;
};

function updateUserSession(
  user: Partial<ReplitUser>,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertUser(
  claims: client.UserinfoResponse,
) {
  const userData = {
    id: claims.sub,
    email: claims.email,
    username: claims.preferred_username,
    firstName: claims.given_name,
    lastName: claims.family_name,
    profileImageUrl: claims.picture,
  };

  // Check if this is a new user
  const existingUser = await storage.getUser(userData.id);
  const isNewUser = !existingUser;
  
  const user = await storage.upsertUser(userData);
  
  // If this is a new user, trigger platform owner notification
  if (isNewUser) {
    // Import notification service dynamically to avoid circular dependency
    const { notificationService } = await import('./notification-service');
    
    try {
      await notificationService.notifyNewUserSignup({
        id: user.id,
        email: user.email || '',
        firstName: user.firstName || undefined,
        lastName: user.lastName || undefined,
        isFoundingAuthor: user.isFoundingAuthor || false,
        foundingMemberNumber: user.foundingMemberNumber || undefined
      }, 'platform_owner');
    } catch (notificationError) {
      console.error('Error sending new user notification:', notificationError);
    }
  }
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user: Partial<ReplitUser> = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };

  // Register strategies for all Replit domains
  const domains = process.env.REPLIT_DOMAINS!.split(",");
  for (const domain of domains) {
    const strategy = new Strategy(
      {
        name: `replitauth:${domain}`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `https://${domain}/api/callback`,
      },
      verify,
    );
    passport.use(strategy);
  }
  
  // Also register for localhost development (use first domain for callback)
  if (process.env.NODE_ENV === 'development') {
    const firstDomain = domains[0];
    const localhostStrategy = new Strategy(
      {
        name: `replitauth:localhost`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `https://${firstDomain}/api/callback`,
      },
      verify,
    );
    passport.use(localhostStrategy);
  }

  passport.serializeUser((user: Express.User, cb) => {
    const userObj = user as ReplitUser;
    const userId = userObj.id || userObj.claims?.sub;
    cb(null, { id: userId, ...userObj });
  });

  passport.deserializeUser(async (sessionData: { id: string }, cb) => {
    try {
      if (sessionData && sessionData.id) {
        const dbUser = await storage.getUser(sessionData.id);
        if (dbUser) {
          const userToReturn: ReplitUser = {
            ...dbUser,
            ...sessionData,
          };
          return cb(null, userToReturn);
        }
      }
      cb(null, false);
    } catch (error) {
      console.error('Error during user deserialization:', error);
      cb(error, false);
    }
  });

  app.get("/api/login", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/",
      failureRedirect: "/api/login",
    })(req, res, next);
  });

  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID!,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
        }).href
      );
    });
  });
}

// Remove the dangerous authentication bypass
export const isAuthenticatedWithBypass: RequestHandler = async (req, res, next) => {
  return isAuthenticated(req, res, next);
};

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const user = req.user as ReplitUser;

  if (!req.isAuthenticated()) {
    // Try to restore authentication from session if passport data exists
    if (req.session?.passport?.user) {
      req.user = req.session.passport.user;
      // Re-check authentication after restoration
      const userObj = req.user as { id?: string; claims?: { sub?: string } };
      if (req.user && (userObj.id || userObj.claims?.sub)) {
        return next();
      }
    }
    
    // For API requests, return JSON error instead of redirect
    if (req.path.startsWith('/api/') && req.path !== '/api/login' && req.path !== '/api/callback') {
      return res.status(401).json({ message: "Unauthorized" });
    }
    return res.redirect("/api/login");
  }

  // Handle OAuth authentication (with expiration checking)
  if (user?.expires_at) {
    const now = Math.floor(Date.now() / 1000);
    if (now <= user.expires_at) {
      return next();
    }

    const refreshToken = user.refresh_token;
    if (!refreshToken) {
      // For API requests, return JSON error instead of redirect
      if (req.path.startsWith('/api/') && req.path !== '/api/login' && req.path !== '/api/callback') {
        return res.status(401).json({ message: "Token expired, please re-authenticate" });
      }
      return res.redirect("/api/login");
    }

    try {
      const config = await getOidcConfig();
      const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
      updateUserSession(user, tokenResponse);
      console.log('Token refreshed successfully for user:', user.claims?.sub);
      return next();
    } catch (error) {
      console.error('Token refresh failed:', error);
      // For API requests, return JSON error instead of redirect
      if (req.path.startsWith('/api/') && req.path !== '/api/login' && req.path !== '/api/callback') {
        return res.status(401).json({ message: "Token refresh failed, please re-authenticate" });
      }
      return res.redirect("/api/login");
    }
  }

  // Handle email/password authentication (no expiration checking needed)
  if (user?.id || user?.email) {
    return next();
  }

  return res.status(401).json({ message: "Unauthorized" });
};
