# Google OAuth Authentication Setup Guide

## Overview

This guide explains how to set up Google OAuth authentication for the Bridging Books platform, allowing users to sign in with their existing Google accounts for a seamless authentication experience.

## Prerequisites

- Google Cloud Console account
- Access to Google Cloud Platform
- Admin rights to configure OAuth applications

## Step-by-Step Setup Instructions

### 1. Access Google Cloud Console

1. Navigate to [Google Cloud Console](https://console.cloud.google.com/)
2. Sign in with your Google account that has administrative privileges
3. If you don't have a project, you'll be prompted to create one

### 2. Create or Select a Project

**For New Project:**
1. Click "Select a project" dropdown at the top
2. Click "New Project"
3. Enter project name: `bridging-books-auth` (or your preferred name)
4. Select your organization (if applicable)
5. Click "Create"

**For Existing Project:**
1. Click "Select a project" dropdown
2. Choose your existing project from the list

### 3. Enable Required APIs

1. In the left sidebar, navigate to "APIs & Services" → "Library"
2. Search for "Google+ API" or "Google Identity"
3. Click on "Google+ API" 
4. Click "Enable" button
5. Also enable "People API" for additional profile information access

### 4. Configure OAuth Consent Screen

1. Navigate to "APIs & Services" → "OAuth consent screen"
2. Select "External" user type (unless you have Google Workspace)
3. Click "Create"

**Fill out the consent screen information:**
- **App name**: `Bridging Books`
- **User support email**: Your email address
- **App logo**: Upload your app logo (optional)
- **App domain**: Your domain (e.g., `your-domain.replit.dev`)
- **Authorized domains**: Add your domain without protocol (e.g., `your-domain.replit.dev`)
- **Developer contact email**: Your email address

4. Click "Save and Continue"
5. Skip "Scopes" section for now (click "Save and Continue")
6. Add test users if needed, then "Save and Continue"
7. Review and click "Back to Dashboard"

### 5. Create OAuth 2.0 Credentials

1. Navigate to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth 2.0 Client IDs"
3. Select "Web application" as application type

**Configure the OAuth client:**
- **Name**: `Bridging Books Web Client`
- **Authorized JavaScript origins**: 
  - `http://localhost:5000` (for development)
  - `https://your-domain.replit.dev` (for production)
- **Authorized redirect URIs**:
  - `http://localhost:5000/auth/google/callback` (for development)
  - `https://your-domain.replit.dev/auth/google/callback` (for production)

4. Click "Create"

### 6. Obtain Your Credentials

After creating the OAuth client, you'll see a modal with your credentials:

- **Client ID**: Starts with something like `123456789-abc...googleusercontent.com`
- **Client Secret**: A long string of random characters

**Important**: 
- Copy both values immediately
- Store them securely
- The Client ID is safe to be public
- The Client Secret must be kept private

### 7. Environment Variables Setup

Add these environment variables to your Replit secrets:

```bash
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
```

### 8. Production Deployment Considerations

**Domain Configuration:**
- Update authorized origins and redirect URIs with your production domain
- Ensure HTTPS is enabled for production
- Update environment variables in production environment

**Security Considerations:**
- Never commit client secrets to version control
- Use environment variables for all sensitive data
- Regularly rotate OAuth credentials
- Monitor OAuth usage in Google Cloud Console

## Platform Integration Details

### Supported OAuth Scopes

The platform requests the following scopes from Google:
- `openid`: Basic OpenID Connect
- `email`: User's email address
- `profile`: Basic profile information (name, profile picture)

### User Data Mapping

Google OAuth provides the following user information:
- **ID**: Unique Google user identifier
- **Email**: Primary email address
- **Name**: Full name (first + last)
- **Picture**: Profile image URL
- **Email Verified**: Whether email is verified by Google

### Authentication Flow

1. User clicks "Continue with Google" button
2. Redirected to Google OAuth consent screen
3. User grants permissions
4. Google redirects back with authorization code
5. Platform exchanges code for access token
6. Platform retrieves user profile information
7. User account created or linked in database
8. User redirected to appropriate dashboard

## Troubleshooting

### Common Issues

**"redirect_uri_mismatch" Error:**
- Verify redirect URI in Google Console matches exactly
- Check for typos in the URL
- Ensure protocol (http/https) matches

**"invalid_client" Error:**
- Verify Client ID and Client Secret are correct
- Check environment variables are properly set
- Ensure OAuth client is enabled

**"access_denied" Error:**
- User declined permission
- App may not be verified (normal for development)
- Check OAuth consent screen configuration

**"unauthorized_client" Error:**
- Verify authorized JavaScript origins
- Check that the domain is properly configured
- Ensure APIs are enabled

### Testing OAuth Flow

1. Clear browser cookies/cache
2. Navigate to login page
3. Click "Continue with Google"
4. Complete OAuth flow
5. Verify user data is properly stored
6. Test logout and re-login

## Security Best Practices

1. **Credential Security:**
   - Never expose client secrets in frontend code
   - Use HTTPS in production
   - Regularly audit OAuth applications

2. **User Privacy:**
   - Only request necessary scopes
   - Clearly explain data usage
   - Provide privacy policy link

3. **Session Management:**
   - Implement proper session timeout
   - Use secure session storage
   - Validate tokens on each request

## Support and Resources

- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Google Cloud Console](https://console.cloud.google.com/)
- [OAuth 2.0 Security Best Practices](https://tools.ietf.org/html/draft-ietf-oauth-security-topics)

## Implementation Status

### Completed
- [ ] Google Cloud project created
- [ ] APIs enabled
- [ ] OAuth consent screen configured
- [ ] OAuth 2.0 credentials created
- [ ] Environment variables set
- [ ] Platform integration complete

### Platform Features Ready
- ✅ Google OAuth strategy implementation
- ✅ User profile mapping
- ✅ Database integration
- ✅ Session management
- ✅ Frontend integration
- ✅ Mobile responsive design

The platform is fully prepared for Google OAuth integration. Once you complete the Google Cloud setup and provide the credentials, Google sign-in will be immediately functional.