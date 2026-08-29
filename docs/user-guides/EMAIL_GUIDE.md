# Email Configuration Guide for BookBridge Platform

This guide provides comprehensive setup instructions for email delivery services in the BookBridge platform, covering production configurations for SendGrid, Gmail, and custom SMTP servers.

## Overview

The BookBridge platform uses email for:
- Password reset requests
- Author invitations to organizations
- User notifications (when enabled)
- System alerts and communications

## Quick Setup Summary

The platform supports multiple email providers through environment variables. Choose one of the following configurations:

1. **SendGrid** (Recommended for production)
2. **Gmail with App Passwords**
3. **Outlook/Hotmail**
4. **Custom SMTP Server**

## 1. SendGrid Configuration (Recommended)

SendGrid is the recommended solution for production environments due to its reliability, delivery rates, and analytics.

### Step 1: Create SendGrid Account
1. Visit [SendGrid.com](https://sendgrid.com)
2. Sign up for a free account (includes 100 emails/day)
3. Verify your email address

### Step 2: Create API Key
1. Navigate to **Settings** → **API Keys**
2. Click **Create API Key**
3. Choose **Restricted Access**
4. Under **Mail Send**, select **Full Access**
5. Name your key (e.g., "BookBridge Production")
6. Click **Create & View**
7. **Important**: Copy the API key immediately - it won't be shown again

### Step 3: Set Environment Variables
Add to your environment or `.env` file:
```bash
SENDGRID_API_KEY=SG.your_api_key_here
FROM_EMAIL=noreply@yourdomain.com
```

### Step 4: Domain Authentication (Production)
For production, authenticate your domain:
1. Go to **Settings** → **Sender Authentication**
2. Click **Authenticate Your Domain**
3. Follow DNS setup instructions
4. Use your authenticated domain in `FROM_EMAIL`

### SendGrid Pricing
- **Free**: 100 emails/day forever
- **Essentials**: $14.95/month for 50,000 emails
- **Pro**: $89.95/month for 1.5M emails

## 2. Gmail Configuration

Gmail can be used for development and small-scale production with App Passwords.

### Step 1: Enable 2-Factor Authentication
1. Go to [Google Account Settings](https://myaccount.google.com)
2. Navigate to **Security**
3. Enable **2-Step Verification**

### Step 2: Generate App Password
1. In Google Account **Security** settings
2. Click **App passwords**
3. Select **Mail** and **Other (custom name)**
4. Enter "BookBridge Platform"
5. Copy the generated 16-character password

### Step 3: Set Environment Variables
```bash
GMAIL_USER=your.email@gmail.com
GMAIL_APP_PASSWORD=your_16_character_app_password
FROM_EMAIL=your.email@gmail.com
```

### Gmail Limitations
- **Daily Limit**: 500 emails per day
- **Rate Limit**: 100 emails per hour
- **Best for**: Development and small teams

## 3. Outlook/Hotmail Configuration

### Step 1: Enable App Passwords
1. Sign in to [outlook.live.com](https://outlook.live.com)
2. Go to **Security** settings
3. Enable **Two-step verification**
4. Generate an **App password**

### Step 2: Set Environment Variables
```bash
OUTLOOK_USER=your.email@outlook.com
OUTLOOK_PASSWORD=your_app_password
FROM_EMAIL=your.email@outlook.com
```

## 4. Custom SMTP Configuration

For enterprise email servers or other providers.

### Environment Variables
```bash
SMTP_HOST=smtp.yourprovider.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your.email@yourprovider.com
SMTP_PASSWORD=your_password
FROM_EMAIL=your.email@yourprovider.com
```

### Common SMTP Settings

#### Amazon SES
```bash
SMTP_HOST=email-smtp.us-east-1.amazonaws.com
SMTP_PORT=587
SMTP_SECURE=false
```

#### Mailgun
```bash
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_SECURE=false
```

#### Office 365
```bash
SMTP_HOST=smtp.office365.com
SMTP_PORT=587
SMTP_SECURE=false
```

## Production Environment Setup

### Required Environment Variables
Always set these for production:
```bash
# Email Provider (choose one set)
SENDGRID_API_KEY=your_sendgrid_key
# OR
GMAIL_USER=user@gmail.com
GMAIL_APP_PASSWORD=app_password
# OR
SMTP_HOST=smtp.provider.com
SMTP_PORT=587
SMTP_USER=user@provider.com
SMTP_PASSWORD=password

# Required for all providers
FROM_EMAIL=noreply@yourdomain.com
NODE_ENV=production
```

### Email Service Status Check

The platform provides an endpoint to check email configuration:

```bash
curl http://localhost:5000/api/email/status
```

Response examples:

**When email is configured (SendGrid):**
```json
{
  "configured": true,
  "provider": "SendGrid",
  "from_email": "noreply@yourdomain.com",
  "environment": "production"
}
```

**When email is not configured:**
```json
{
  "configured": false,
  "provider": "None",
  "from_email": "Not configured",
  "environment": "development"
}
```

**When email is configured (Gmail):**
```json
{
  "configured": true,
  "provider": "Gmail",
  "from_email": "your.email@gmail.com",
  "environment": "development"
}
```

## Testing Email Configuration

### 1. Test Forgot Password Flow
```bash
curl -X POST http://localhost:5000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

### 2. Check Server Logs
Monitor logs for email delivery confirmation:
```
Email sent successfully to test@example.com
```

### 3. Test Author Invitation
Use the platform's author invitation feature to test email delivery.

## Email Templates and Customization

### Current Email Templates
The platform includes HTML templates for:
- **Password Reset**: Professional template with reset link
- **Author Invitation**: Welcome email with invitation link

### Customizing Templates
Email templates are in `server/email-service.ts`. To customize:

1. Modify HTML content in template strings
2. Update styling in `<style>` sections
3. Change branding and messaging
4. Add new template methods as needed

### Template Variables
Available variables:
- `${resetLink}` - Password reset URL
- `${inviteLink}` - Author invitation URL
- `${organizationName}` - Organization name

## Troubleshooting

### Common Issues

#### "No email service configured"
- Check environment variables are set correctly
- Verify spelling of variable names
- Restart the application after setting variables

#### Gmail "Authentication failed"
- Ensure 2-factor authentication is enabled
- Use App Password, not regular password
- Check for typos in username/password

#### SendGrid authentication errors
- Verify API key is correct
- Check API key permissions include Mail Send
- Ensure key hasn't expired

#### Emails not being delivered
- Check spam/junk folders
- Verify sender domain authentication
- Monitor provider delivery logs

### Debug Mode
Enable email debugging by setting:
```bash
DEBUG_EMAIL=true
```

This will log detailed email sending information.

## Security Best Practices

### Environment Variables
- Never commit email credentials to version control
- Use environment-specific configurations
- Rotate API keys regularly

### Domain Authentication
- Always authenticate your sending domain in production
- Use SPF, DKIM, and DMARC records
- Monitor reputation and delivery rates

### Rate Limiting
- Implement email rate limiting for user-triggered emails
- Monitor sending volumes
- Set up alerts for unusual activity

## Monitoring and Analytics

### SendGrid Analytics
- Track delivery rates, opens, clicks
- Monitor bounce and spam rates
- Set up event webhooks for real-time data

### Custom Monitoring
Consider implementing:
- Email delivery success/failure logging
- Queue monitoring for high-volume sending
- User notification preferences

## Production Checklist

Before deploying to production:

- [ ] Email service configured and tested
- [ ] Domain authentication completed (if using SendGrid)
- [ ] FROM_EMAIL set to your domain
- [ ] Rate limiting configured
- [ ] Monitoring and alerting set up
- [ ] Email templates customized with your branding
- [ ] Backup email configuration tested
- [ ] Security headers configured
- [ ] GDPR compliance reviewed (if applicable)

## Additional Email Features

### Future Enhancements
The codebase can be extended to support:

1. **User Notification Preferences**
   - Email frequency settings
   - Topic-based subscriptions
   - Digest emails

2. **Transactional Emails**
   - Book publication notifications
   - Comment replies
   - Collaboration invites

3. **Marketing Emails**
   - Newsletter functionality
   - Feature announcements
   - User engagement campaigns

4. **Email Analytics**
   - Open and click tracking
   - User engagement metrics
   - A/B testing capabilities

## Support and Resources

### SendGrid Resources
- [SendGrid Documentation](https://docs.sendgrid.com)
- [API Reference](https://docs.sendgrid.com/api-reference)
- [Delivery Best Practices](https://docs.sendgrid.com/ui/sending-email/delivery-metrics)

### Gmail Resources
- [App Passwords Guide](https://support.google.com/accounts/answer/185833)
- [SMTP Settings](https://support.google.com/mail/answer/7126229)

### General Email Resources
- [Email Authentication Guide](https://www.rfc-editor.org/rfc/rfc7489.html)
- [SMTP Protocol Reference](https://tools.ietf.org/html/rfc5321)

## Contact and Support

For platform-specific email configuration issues:
- Check server logs for detailed error messages
- Review environment variable configuration
- Test with a simple email provider first (Gmail)
- Gradually move to production providers (SendGrid)

Remember: Always test email configuration in a development environment before deploying to production.