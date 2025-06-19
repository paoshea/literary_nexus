import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";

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

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertUser(
  claims: any,
) {
  const userData = {
    id: claims["sub"],
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"],
  };

  // Check if this is a new user
  const existingUser = await storage.getUser(userData.id);
  const isNewUser = !existingUser;
  
  const user = await storage.upsertUser(userData);
  
  // If this is a new user, trigger platform owner notification
  if (isNewUser) {
    // Import notification service dynamically to avoid circular dependency
    const { notificationService } = await import('./notification-service');
    
    await notificationService.notifyNewUserSignup({
      id: user.id,
      email: user.email || '',
      firstName: user.firstName || undefined,
      lastName: user.lastName || undefined,
      isFoundingAuthor: user.isFoundingAuthor || false,
      foundingMemberNumber: user.foundingMemberNumber || undefined
    });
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
    const user = {};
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
    // Store user ID for more reliable session management
    const userId = (user as any).id || (user as any).claims?.sub;
    console.log('Serializing user ID:', userId);
    cb(null, { id: userId, user: user });
  });
  
  passport.deserializeUser(async (sessionData: any, cb) => {
    try {
      console.log('Deserializing session data:', sessionData);
      
      // Handle new serialized format with ID
      if (sessionData && sessionData.id) {
        try {
          const dbUser = await storage.getUserById(sessionData.id);
          if (dbUser) {
            console.log('Successfully deserialized user from ID:', sessionData.id);
            return cb(null, dbUser);
          }
        } catch (dbError) {
          console.log('Database error during ID-based deserialization:', dbError);
        }
      }
      
      // Fallback to legacy format
      if (!sessionData || typeof sessionData !== 'object') {
        console.log('Invalid session data during deserialization');
        return cb(null, false);
      }
      
      const userObj = sessionData.user || sessionData;
      
      // Handle OAuth users (with claims structure)
      if (userObj.claims && userObj.claims.sub) {
        try {
          const dbUser = await storage.getUserById(userObj.claims.sub);
          if (dbUser) {
            const enhancedUser = {
              ...userObj,
              dbUser: dbUser
            };
            console.log('Successfully deserialized OAuth user:', userObj.claims.sub);
            return cb(null, enhancedUser);
          }
        } catch (dbError) {
          console.log('Database error during OAuth user verification:', dbError);
        }
      }
      
      // Handle direct database users (with id field)
      if (userObj.id) {
        try {
          const dbUser = await storage.getUserById(userObj.id);
          if (dbUser) {
            console.log('Successfully deserialized database user:', userObj.id);
            return cb(null, dbUser);
          }
        } catch (dbError) {
          console.log('Database error during direct user verification:', dbError);
        }
      }
      
      console.log('User deserialization failed - no valid user identifier found');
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
  const user = req.user as any;
  
  // Reduce console logging noise
  if (req.path !== '/api/notifications/unread-count') {
    console.log('Auth middleware - Path:', req.path, 'Method:', req.method);
    console.log('Auth middleware - req.isAuthenticated():', req.isAuthenticated());
    console.log('Auth middleware - req.user:', user ? 'exists' : 'null');
  }

  if (!req.isAuthenticated()) {
    // Try to restore authentication from session if passport data exists
    if (req.session?.passport?.user) {
      req.user = req.session.passport.user;
      // Re-check authentication after restoration
      if (req.user && (req.user.id || req.user.claims?.sub)) {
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
