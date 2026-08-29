# BookBridge - Getting Started Guide

## Prerequisites

Before setting up the project, ensure you have the following installed on your macOS system:

### Required Software

1. **Node.js 20.x**
   ```bash
   # Install Node.js using Homebrew
   brew install node@20
   
   # Or download from https://nodejs.org/
   # Verify installation
   node --version  # Should show v20.x.x
   npm --version   # Should show 10.x.x or higher
   ```

2. **Git**
   ```bash
   # Install Git (usually pre-installed on macOS)
   brew install git
   
   # Verify installation
   git --version
   ```

3. **PostgreSQL**
   ```bash
   # Install PostgreSQL using Homebrew
   brew install postgresql@15
   
   # Start PostgreSQL service
   brew services start postgresql@15
   
   # Verify installation
   psql --version
   ```

## Project Setup

### 1. Clone the Repository

```bash
# Clone the project (replace with your actual repository URL)
git clone https://github.com/your-username/bookbridge.git

# Navigate to project directory
cd bookbridge
```

### 2. Install Dependencies

```bash
# Install all project dependencies
npm install

# This will install both frontend and backend dependencies
# Including TypeScript, React, Express, Drizzle ORM, and all other packages
```

### 3. Database Setup

```bash
# Create a PostgreSQL database for the project
createdb bookbridge_dev

# Set up your database environment variables
cp .env.example .env
```

Edit the `.env` file with your database connection details:

```bash
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/bookbridge_dev"
PGHOST=localhost
PGPORT=5432
PGDATABASE=bookbridge_dev
PGUSER=your_username
PGPASSWORD=your_password

# Session Configuration
SESSION_SECRET="your-session-secret-key-here"

# Replit Environment (for deployment)
REPL_ID="your-repl-id"
REPLIT_DOMAINS="your-domain.replit.app"
```

### 4. Database Migration

```bash
# Push database schema to PostgreSQL
npm run db:push

# This creates all necessary tables and relations
```

### 5. Platform Owner Setup

Set up the platform administrator account:

```bash
# Run the platform owner setup script
node setup-platform-owner.js
```

This creates an admin account with these credentials:
- **Email:** `philip.a.oshea@gmail.com`
- **Password:** `Dalk3y`
- **Role:** Platform Owner with full administrative access

## Running the Project

### Development Mode

```bash
# Start the development server
npm run dev

# This starts both the Express backend and Vite frontend
# Backend runs on: http://localhost:5000
# Frontend runs on: http://localhost:5000 (served by Express)
```

The application will be available at `http://localhost:5000`

### Production Build

```bash
# Build the project for production
npm run build

# Start the production server
npm start
```

## Environment Configuration

### Required Environment Variables

Create a `.env` file in the root directory with these variables:

```bash
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/bookbridge_dev"
PGHOST=localhost
PGPORT=5432
PGDATABASE=bookbridge_dev
PGUSER=your_username
PGPASSWORD=your_password

# Authentication
SESSION_SECRET="generate-a-secure-random-string"

# Replit Configuration (for deployment)
REPL_ID="your-repl-id"
REPLIT_DOMAINS="your-domain.replit.app"

# Optional: Stripe Payment Integration
STRIPE_SECRET_KEY="sk_test_your_stripe_secret_key"
VITE_STRIPE_PUBLIC_KEY="pk_test_your_stripe_public_key"

# Optional: Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

### Stripe Setup (Optional)

If you want to enable payment features:

1. Create a Stripe account at https://stripe.com
2. Get your API keys from https://dashboard.stripe.com/apikeys
3. Add the keys to your `.env` file
4. Create subscription products in your Stripe dashboard

### Google OAuth Setup (Optional)

For Google authentication:

1. Go to https://console.developers.google.com
2. Create a new project or select existing one
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs
6. Add credentials to your `.env` file

## Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm start           # Start production server

# Database
npm run db:push     # Push schema changes to database
npm run db:studio   # Open Drizzle Studio (database GUI)

# Development Tools
npm run type-check  # Run TypeScript type checking
npm run lint        # Run ESLint
```

## Project Structure

```
bookbridge/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/        # Application pages
│   │   ├── hooks/        # Custom React hooks
│   │   └── lib/          # Utility libraries
├── server/                # Backend Express application
│   ├── db.ts            # Database connection
│   ├── routes.ts        # API routes
│   ├── storage.ts       # Data access layer
│   └── index.ts         # Server entry point
├── shared/               # Shared code between client/server
│   └── schema.ts        # Database schema definitions
├── docs/                # Documentation
├── uploads/             # File upload storage
└── package.json         # Project dependencies and scripts
```

## First Time Setup Checklist

- [ ] Install Node.js 20.x
- [ ] Install PostgreSQL
- [ ] Clone the repository
- [ ] Run `npm install`
- [ ] Create `.env` file with database connection
- [ ] Run `npm run db:push`
- [ ] Run `node setup-platform-owner.js`
- [ ] Start development server with `npm run dev`
- [ ] Access application at `http://localhost:5000`
- [ ] Test platform owner login

## User Roles and Access

### Platform Owner
- **Email:** `philip.a.oshea@gmail.com`
- **Password:** `Dalk3y`
- **Access:** Full platform administration and analytics

### Creating Test Users

Users can register through the application interface:

1. Navigate to `http://localhost:5000`
2. Click "Sign Up" 
3. Choose role (Reader, Author, Publisher)
4. Complete registration process

## Common Issues and Solutions

### Database Connection Issues

```bash
# Check if PostgreSQL is running
brew services list | grep postgresql

# Restart PostgreSQL if needed
brew services restart postgresql@15

# Check database exists
psql -l | grep bookbridge
```

### Port Already in Use

```bash
# Kill process using port 5000
lsof -ti:5000 | xargs kill -9

# Or use a different port
PORT=3000 npm run dev
```

### Permission Issues

```bash
# Fix npm permissions
sudo chown -R $(whoami) ~/.npm

# Fix database permissions
createuser --interactive
```

### Node.js Version Issues

```bash
# Install Node Version Manager
brew install nvm

# Use correct Node.js version
nvm install 20
nvm use 20
```

## Development Workflow

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git add .
git commit -m "Add your feature description"

# Push to remote
git push origin feature/your-feature-name

# Create pull request on GitHub
```

### Database Changes

```bash
# After modifying shared/schema.ts
npm run db:push

# View database in browser
npm run db:studio
```

## Support and Documentation

- **Technical Documentation:** `/docs` directory
- **API Documentation:** Available at `/api-docs` when running
- **Admin Guide:** `/docs/ADMIN.md`
- **Platform Features:** `/docs/BLOCKCHAIN.md`
- **Next Steps:** `/docs/NEXT_STEPS.md`

## Deployment

The project is designed to run on Replit for easy deployment. For local production deployment:

```bash
# Build the project
npm run build

# Set NODE_ENV to production
export NODE_ENV=production

# Start production server
npm start
```

For detailed deployment instructions, see the deployment documentation in the `/docs` directory.

---

*This guide covers the basic setup for macOS. For other operating systems or advanced configurations, please refer to the additional documentation in the `/docs` directory.*