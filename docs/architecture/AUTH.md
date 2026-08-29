# Authentication System Documentation

## Overview

The Bridging Books platform implements a comprehensive authentication system supporting both Replit OAuth and traditional email/password authentication with role-based access control (RBAC). The system provides secure access to personalized dashboards based on user roles.

## Authentication Methods

### 1. Replit OAuth (Primary)
- **Provider**: Replit OpenID Connect
- **Scopes**: `openid`, `email`, `profile`, `offline_access`
- **User Claims**: `sub`, `email`, `first_name`, `last_name`, `profile_image_url`
- **Session Management**: PostgreSQL-backed sessions with automatic token refresh

### 2. Email/Password Authentication (Secondary)
- **Password Hashing**: bcryptjs with salt rounds of 10
- **Test Credentials**: 
  - Email: `test-user@example.com`
  - Password: `test-password`
- **User Registration**: Full email signup with password validation

## User Roles & Access Levels

### Role Hierarchy
1. **Platform Owner** (`platform_role: "platform_owner"`)
   - System-wide administrative access
   - User management and platform configuration
   - Access to all organizational data

2. **Publisher** (`platform_role: "publisher"`)
   - Organization management and author oversight
   - Revenue analytics and subscription management
   - Multi-author book portfolio management

3. **Author** (`platform_role: "author"`, `isAuthor: true`)
   - Book creation and chapter management
   - Reader engagement and live sessions
   - Revenue tracking and analytics

4. **Reader** (`platform_role: "user"`)
   - Book verification and library access
   - AI chat assistance and author messaging
   - Reading progress tracking

## Protected Routes & Navigation

### Route Protection
```typescript
// Protected route middleware checks:
- User authentication status
- Role-based permissions
- Organization membership (where applicable)
- Session validity and token refresh
```

### Dashboard Routing
- **Authenticated Users**: Directed to role-specific dashboards
- **Unauthenticated Users**: Landing page with demo access
- **Role-based Redirection**: Automatic navigation to appropriate dashboard

### Demo System
- **Guest Access**: Full demo experience without authentication
- **Role Exploration**: `/demo/reader`, `/demo/author`, `/demo/publisher`
- **Conversion Flow**: Seamless transition from demo to authenticated experience

## Database Schema

### Users Table
```sql
users (
  id VARCHAR PRIMARY KEY,           -- Unique user identifier
  email VARCHAR UNIQUE,             -- User email (nullable for OAuth)
  password VARCHAR,                 -- Hashed password (nullable for OAuth)
  firstName VARCHAR,                -- First name
  lastName VARCHAR,                 -- Last name
  profileImageUrl VARCHAR,          -- Profile picture URL
  platformRole VARCHAR DEFAULT 'user', -- Role: platform_owner, publisher, author, user
  isPlatformAdmin BOOLEAN DEFAULT false,
  isAuthor BOOLEAN DEFAULT false,
  primaryOrganizationId INTEGER,    -- Reference to user's primary org
  subscriptionTier VARCHAR DEFAULT 'free',
  stripeCustomerId VARCHAR,         -- Stripe integration
  stripeSubscriptionId VARCHAR,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
)
```

### Sessions Table (Required for Replit Auth)
```sql
sessions (
  sid VARCHAR PRIMARY KEY,          -- Session identifier
  sess JSONB NOT NULL,             -- Session data
  expire TIMESTAMP NOT NULL        -- Expiration time
)
```

## Implementation Status

### ✅ Completed Features
- [x] Database schema with password field
- [x] bcryptjs password hashing integration
- [x] User storage methods (create, validate, update roles)
- [x] Role-based access control structure
- [x] Demo system with guest access
- [x] Protected route middleware foundation
- [x] Email/password authentication routes
- [x] Login/signup forms and validation
- [x] Session management for email auth
- [x] Dual authentication system (OAuth + Email/Password)
- [x] Test user creation and validation
- [x] Mobile-responsive authentication pages

### 🔄 Pending Implementation
- [ ] Role assignment during onboarding
- [ ] Password reset functionality
- [ ] Multi-factor authentication options
- [ ] OAuth provider configuration fix
- [ ] CSRF protection implementation

### ⚠️ Known Issues
1. **Replit OAuth Configuration**: OAuth login requires proper domain configuration
2. **API Route Serving**: Development server may serve HTML instead of JSON for API routes
3. **Session Persistence**: Sessions need proper cookie configuration for production

## Authentication Flow

### New User Registration
1. User provides email and password
2. Password is hashed with bcryptjs
3. User record created with default role
4. Email verification sent (pending implementation)
5. Role selection during onboarding
6. Redirect to appropriate dashboard

### Existing User Login
1. User submits credentials
2. Email lookup and password validation
3. Session creation and user object storage
4. Role-based dashboard redirection
5. Automatic session refresh handling

### Role-based Access
1. Middleware checks user authentication
2. Role validation against route requirements
3. Organization membership verification (if applicable)
4. Access granted or redirect to appropriate area

## Integration Points

### Frontend Authentication Hook
```typescript
// useAuth hook provides:
- user: Current user object with roles
- isLoading: Authentication check status
- isAuthenticated: Boolean authentication state
- logout: Function to clear session
```

### Backend Storage Interface
```typescript
// Authentication methods:
- validateUser(email, password): User login validation
- createUser(userData): New user registration
- updateUserRole(userId, roleData): Role management
- getUserByEmail(email): User lookup
```

### Route Protection
```typescript
// Middleware functions:
- isAuthenticated: Basic auth check
- requireRole(role): Role-specific access
- requireOrganization: Organization membership check
```

## Security Considerations

### Password Security
- bcryptjs with 10 salt rounds
- No plain text password storage
- Secure password reset tokens (pending)

### Session Security
- HttpOnly cookies
- Secure flag in production
- Session expiration and cleanup
- CSRF protection (pending)

### Role Security
- Server-side role validation
- Immutable role checks
- Organization isolation
- Audit logging (pending)

## Testing & Development

### Test Credentials
The following test user is available for authentication testing:

```
Email: test-user@example.com
Password: test-password
User ID: test-user-1
Role: user (default)
```

### Authentication Testing Results

#### ✅ Email/Password Authentication
- **Registration**: New users can create accounts at `/auth/register`
- **Login**: Existing users can sign in at `/auth/login`
- **Password Hashing**: bcryptjs with 10 salt rounds implemented
- **Session Management**: Express sessions with PostgreSQL storage
- **Form Validation**: Client-side validation with Zod schemas
- **Error Handling**: Comprehensive error messages for invalid credentials

#### ⚠️ Replit OAuth Authentication
- **Status**: Configuration issues with OAuth provider
- **Issue**: "Unknown authentication strategy" error
- **Cause**: Domain configuration mismatch in development environment
- **Workaround**: Email/password authentication fully functional

#### 🔧 Database Integration
- **User Storage**: PostgreSQL with proper schema alignment
- **Password Security**: Hashed passwords stored securely
- **Session Storage**: Sessions table configured for authentication
- **Role Management**: User roles properly stored and retrieved

### Access Points
- **Login Page**: `/auth/login` - Clean, responsive login interface
- **Registration Page**: `/auth/register` - Full user registration form
- **Landing Page**: Updated with authentication links
- **Demo Access**: Demo routes still available without authentication

### Development Notes
- Demo system works without authentication
- All role dashboards accessible via demo routes
- Database schema includes all required authentication fields
- Mobile-responsive authentication pages implemented
- Test user pre-created in database for immediate testing

## Next Steps

### Immediate Tasks
1. Complete authentication route implementation
2. Create login/signup forms
3. Add test user to database
4. Implement role assignment flow

### Future Enhancements
1. Multi-factor authentication
2. Social login providers (Google, GitHub)
3. Password complexity requirements
4. Account lockout policies
5. Audit logging and security monitoring

## Configuration

### Required Environment Variables
```bash
DATABASE_URL=postgresql://...     # Database connection
SESSION_SECRET=secret_key        # Session encryption
REPLIT_DOMAINS=domain.replit.dev # OAuth domains
ISSUER_URL=https://replit.com/oidc # OAuth issuer
```

### Database Migration
```bash
npm run db:push  # Apply schema changes including password field
```

This authentication system provides a robust foundation for secure, role-based access while maintaining the flexibility for both OAuth and traditional authentication methods.