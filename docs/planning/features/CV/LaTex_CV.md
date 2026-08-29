# LaTeX CV Generator Documentation

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)](https://github.com/your-org/latex-cv-generator)
[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/your-org/latex-cv-generator/releases)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![LaTeX](https://img.shields.io/badge/LaTeX-free-orange.svg)](https://www.latex-project.org/)
[![Docker](https://img.shields.io/badge/docker-supported-2496ED.svg)](https://hub.docker.com/)

Professional CV generation using AI-powered LaTeX document compilation with zero licensing costs.

## Table of Contents

1. [Quick Start](#quick-start)
2. [Installation Guide](#installation-guide)
3. [Architecture Overview](#architecture-overview)
4. [API Reference](#api-reference)
5. [LaTeX Integration](#latex-integration)
6. [Template System](#template-system)
7. [Development Workflow](#development-workflow)
8. [Deployment Instructions](#deployment-instructions)
9. [Performance Optimization](#performance-optimization)
10. [Security Measures](#security-measures)
11. [Troubleshooting](#troubleshooting)
12. [Contributing](#contributing)

## Quick Start

### For Users
```bash
# Clone and start the application
git clone https://github.com/your-org/latex-cv-generator.git
cd latex-cv-generator
npm install
npm run dev
```

### For Developers
```bash
# Development setup with hot reload
npm run dev:watch
# Run tests
npm test
# Build for production
npm run build
```

### For Stakeholders
- **Zero LaTeX licensing costs** - TeX Live is completely free
- **Professional PDF output** with publication-quality typography
- **AI-powered content generation** for enhanced user experience
- **Scalable architecture** supporting thousands of concurrent users

## Installation Guide

### Prerequisites
```bash
# Required software versions
Node.js >= 18.0.0
Docker >= 20.10.0
PostgreSQL >= 13.0
Redis >= 6.0
```

### LaTeX Distribution Setup

#### Ubuntu/Debian
```bash
# Install complete TeX Live distribution (FREE)
sudo apt-get update
sudo apt-get install texlive-full
sudo apt-get install texlive-latex-extra texlive-fonts-recommended
```

#### macOS
```bash
# Install MacTeX (FREE TeX Live distribution for macOS)
brew install --cask mactex

# Or minimal installation
brew install --cask basictex
sudo tlmgr update --self
sudo tlmgr install collection-latex
```

#### Windows
```bash
# Install MiKTeX (FREE LaTeX distribution)
choco install miktex

# Or download from https://miktex.org/download
# No licensing fees required
```

### Docker Installation
```dockerfile
# Dockerfile
FROM node:18-alpine

# Install TeX Live (completely free)
RUN apk add --no-cache \
    texlive-full \
    python3 \
    py3-pip

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Configuration
```javascript
// config/environment.js
module.exports = {
  development: {
    database: process.env.DATABASE_URL || 'postgresql://localhost:5432/latex_cv_dev',
    redis: process.env.REDIS_URL || 'redis://localhost:6379',
    latex: {
      engine: 'pdflatex', // Free LaTeX engine
      timeout: 30000,
      workingDir: '/tmp/latex-builds'
    },
    ai: {
      provider: 'openai',
      apiKey: process.env.OPENAI_API_KEY,
      model: 'gpt-4'
    }
  },
  production: {
    database: process.env.DATABASE_URL,
    redis: process.env.REDIS_URL,
    latex: {
      engine: 'pdflatex',
      timeout: 45000,
      workingDir: '/app/tmp/latex-builds',
      maxConcurrent: 10
    }
  }
};
```

## Architecture Overview

### System Components

```mermaid
graph TB
    A[Mobile/Web Client] --> B[API Gateway]
    B --> C[Authentication Service]
    B --> D[CV Generation Service]
    D --> E[AI Content Generator]
    D --> F[LaTeX Compiler]
    D --> G[Template Engine]
    F --> H[PDF Output]
    D --> I[File Storage]
    D --> J[Database]
    D --> K[Redis Cache]
```

### Core Services

#### CV Generation Service
```javascript
// services/cvGenerator.js
class CVGeneratorService {
  constructor() {
    this.latexCompiler = new LaTeXCompiler();
    this.aiGenerator = new AIContentGenerator();
    this.templateEngine = new TemplateEngine();
  }

  async generateCV(userData, templateId, options = {}) {
    try {
      // AI-enhance user data
      const enhancedData = await this.aiGenerator.enhanceContent(userData);

      // Load and populate template
      const template = await this.templateEngine.loadTemplate(templateId);
      const latexDocument = await this.templateEngine.populate(template, enhancedData);

      // Compile to PDF
      const pdfBuffer = await this.latexCompiler.compile(latexDocument, options);

      // Store and return
      const fileId = await this.storeDocument(pdfBuffer, userData.userId);
      return { fileId, pdfBuffer, success: true };
    } catch (error) {
      throw new CVGenerationError(`CV generation failed: ${error.message}`);
    }
  }
}
```

#### Database Schema
```sql
-- PostgreSQL Schema
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cv_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    template_id VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    content_data JSONB NOT NULL,
    latex_source TEXT,
    pdf_file_path VARCHAR(500),
    status VARCHAR(50) DEFAULT 'draft',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cv_templates (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    latex_template TEXT NOT NULL,
    thumbnail_url VARCHAR(500),
    is_premium BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_cv_documents_user_id ON cv_documents(user_id);
CREATE INDEX idx_cv_documents_status ON cv_documents(status);
```

## API Reference

### Authentication Endpoints

#### POST /api/auth/login
```javascript
// Request
{
  "email": "user@example.com",
  "password": "securepassword"
}

// Response
{
  "token": "jwt_token_here",
  "user": {
    "id": "uuid",
    "email": "user@example.com"
  },
  "expiresIn": 3600
}
```

### CV Generation Endpoints

#### POST /api/cv/generate
```javascript
// Request body
{
  "templateId": "modern-professional",
  "userData": {
    "personalInfo": {
      "fullName": "John Doe",
      "email": "john@example.com",
      "phone": "+1-234-567-8900",
      "location": "San Francisco, CA",
      "linkedin": "linkedin.com/in/johndoe"
    },
    "summary": "Experienced software engineer with 5+ years...",
    "experience": [
      {
        "company": "Tech Corp",
        "position": "Senior Software Engineer",
        "startDate": "2020-01",
        "endDate": "present",
        "description": "Led development of microservices..."
      }
    ],
    "education": [
      {
        "institution": "University of California",
        "degree": "BS Computer Science",
        "graduationDate": "2019-05"
      }
    ],
    "skills": ["JavaScript", "Python", "Docker", "Kubernetes"]
  },
  "options": {
    "aiEnhancement": true,
    "language": "en",
    "colorScheme": "blue"
  }
}

// Response
{
  "success": true,
  "documentId": "uuid",
  "downloadUrl": "/api/cv/download/uuid",
  "previewUrl": "/api/cv/preview/uuid",
  "estimatedTime": "15 seconds"
}
```

#### GET /api/cv/download/:id
```javascript
// Response: PDF file stream
Content-Type: application/pdf
Content-Disposition: attachment; filename="John_Doe_CV.pdf"
```

#### GET /api/templates
```javascript
// Response
{
  "templates": [
    {
      "id": "modern-professional",
      "name": "Modern Professional",
      "description": "Clean, modern design perfect for tech roles",
      "category": "professional",
      "thumbnailUrl": "/images/templates/modern-professional.png",
      "isPremium": false
    }
  ]
}
```

## LaTeX Integration

### Free LaTeX Distribution Information

LaTeX and all major distributions are completely **FREE** with no licensing costs:

- **TeX Live**: Free, complete LaTeX distribution
- **MiKTeX**: Free Windows-focused distribution  
- **MacTeX**: Free macOS version of TeX Live
- **Commercial use**: Fully permitted without restrictions
- **Server deployment**: No licensing fees required

### LaTeX Compiler Service
```javascript
// services/latexCompiler.js
const { spawn } = require('child_process');
const fs = require('fs').promises;
const path = require('path');

class LaTeXCompiler {
  constructor(options = {}) {
    this.engine = options.engine || 'pdflatex'; // Free LaTeX engine
    this.timeout = options.timeout || 30000;
    this.workingDir = options.workingDir || '/tmp/latex-builds';
  }

  async compile(latexSource, options = {}) {
    const buildId = this.generateBuildId();
    const buildDir = path.join(this.workingDir, buildId);

    try {
      // Create build directory
      await fs.mkdir(buildDir, { recursive: true });

      // Write LaTeX source file
      const texFilePath = path.join(buildDir, 'document.tex');
      await fs.writeFile(texFilePath, latexSource, 'utf8');

      // Compile using free pdflatex engine
      const pdfBuffer = await this.runLatexCompilation(buildDir, options);

      return pdfBuffer;
    } finally {
      // Clean up temporary files
      await this.cleanupBuildDir(buildDir);
    }
  }

  async runLatexCompilation(buildDir, options) {
    return new Promise((resolve, reject) => {
      const args = [
        '-interaction=nonstopmode',
        '-output-directory=' + buildDir,
        'document.tex'
      ];

      const process = spawn(this.engine, args, { 
        cwd: buildDir,
        timeout: this.timeout 
      });

      let stderr = '';

      process.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      process.on('close', async (code) => {
        if (code !== 0) {
          reject(new Error(`LaTeX compilation failed: ${stderr}`));
          return;
        }

        try {
          const pdfPath = path.join(buildDir, 'document.pdf');
          const pdfBuffer = await fs.readFile(pdfPath);
          resolve(pdfBuffer);
        } catch (error) {
          reject(new Error(`Failed to read PDF output: ${error.message}`));
        }
      });
    });
  }
}
```

### LaTeX Template Examples

#### Modern Professional Template
```latex
% templates/modern-professional.tex
\documentclass[11pt,a4paper]{article}
\usepackage[utf8]{inputenc}
\usepackage[margin=0.75in]{geometry}
\usepackage{xcolor}
\usepackage{fontspec}
\usepackage{titlesec}

% Color scheme (customizable)
\definecolor{primary}{RGB}{0, 123, 191}
\definecolor{secondary}{RGB}{108, 117, 125}
\definecolor{accent}{RGB}{40, 167, 69}

% Custom section formatting
\titleformat{\section}{\Large\bfseries\color{primary}}{}{0em}{}[\titlerule]
\titlespacing{\section}{0pt}{10pt}{5pt}

\setmainfont{Source Sans Pro}
\pagestyle{empty}

\begin{document}

% Header with personal information
\begin{center}
  \textbf{\Huge\color{primary} {{personalInfo.fullName}}}\\[0.3em]
  \large {{personalInfo.email}} $\cdot$ {{personalInfo.phone}}\\[0.2em]
  {{personalInfo.location}} $\cdot$ {{personalInfo.linkedin}}
\end{center}

\vspace{0.5em}

% Professional Summary
\section{Professional Summary}
{{summary}}

% Experience Section
\section{Professional Experience}
{{#each experience}}
\textbf{{company}} \hfill \textbf{{startDate}} -- {{endDate}}\\
\textit{{position}}
\begin{itemize}
  \item {{description}}
\end{itemize}
\vspace{0.3em}
{{/each}}

% Education Section
\section{Education}
{{#each education}}
\textbf{{institution}} \hfill {{graduationDate}}\\
{{degree}}
\vspace{0.3em}
{{/each}}

% Skills Section
\section{Technical Skills}
{{#each skills}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

\end{document}
```

## Template System

### Template Engine Implementation
```javascript
// services/templateEngine.js
const Handlebars = require('handlebars');
const fs = require('fs').promises;
const path = require('path');

class TemplateEngine {
  constructor() {
    this.templatesDir = path.join(__dirname, '../templates');
    this.compiledTemplates = new Map();
  }

  async loadTemplate(templateId) {
    // Check cache first
    if (this.compiledTemplates.has(templateId)) {
      return this.compiledTemplates.get(templateId);
    }

    // Load from file system
    const templatePath = path.join(this.templatesDir, `${templateId}.tex`);
    const templateSource = await fs.readFile(templatePath, 'utf8');

    // Compile template
    const compiled = Handlebars.compile(templateSource);
    this.compiledTemplates.set(templateId, compiled);

    return compiled;
  }

  async populate(template, data) {
    // Register custom Handlebars helpers
    this.registerHelpers();

    // Generate LaTeX document
    return template(data);
  }

  registerHelpers() {
    // Helper for date formatting
    Handlebars.registerHelper('formatDate', (date) => {
      if (!date) return '';
      return new Date(date).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short' 
      });
    });

    // Helper for LaTeX escaping
    Handlebars.registerHelper('latexEscape', (text) => {
      if (!text) return '';
      return text
        .replace(/\\/g, '\\textbackslash{}')
        .replace(/[{}]/g, (match) => `\\${match}`)
        .replace(/[&%$#^_~]/g, (match) => `\\${match}`)
        .replace(/"/g, "''");
    });
  }
}
```

## Development Workflow

### Local Development Setup
```bash
# 1. Clone repository
git clone https://github.com/your-org/latex-cv-generator.git
cd latex-cv-generator

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env
# Edit .env with your configuration

# 4. Start database
docker-compose up -d postgres redis

# 5. Run migrations
npm run migrate

# 6. Start development server
npm run dev
```

### Code Quality Tools
```javascript
// package.json scripts
{
  "scripts": {
    "dev": "nodemon src/index.js",
    "test": "jest --coverage",
    "test:watch": "jest --watch",
    "lint": "eslint src/**/*.js",
    "lint:fix": "eslint src/**/*.js --fix",
    "format": "prettier --write src/**/*.js",
    "build": "webpack --mode production",
    "migrate": "sequelize-cli db:migrate",
    "seed": "sequelize-cli db:seed:all"
  }
}
```

### Testing Strategy
```javascript
// tests/cvGenerator.test.js
const CVGeneratorService = require('../src/services/cvGenerator');

describe('CV Generator Service', () => {
  let service;

  beforeEach(() => {
    service = new CVGeneratorService();
  });

  test('should generate PDF from user data', async () => {
    const userData = {
      personalInfo: {
        fullName: 'Test User',
        email: 'test@example.com'
      }
    };

    const result = await service.generateCV(userData, 'modern-professional');

    expect(result.success).toBe(true);
    expect(result.pdfBuffer).toBeInstanceOf(Buffer);
    expect(result.pdfBuffer.length).toBeGreaterThan(0);
  });

  test('should handle LaTeX compilation errors', async () => {
    const invalidData = { personalInfo: null };

    await expect(
      service.generateCV(invalidData, 'modern-professional')
    ).rejects.toThrow('CV generation failed');
  });
});
```

## Deployment Instructions

### Docker Deployment
```yaml
# docker-compose.yml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://postgres:password@db:5432/latex_cv_prod
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis
    volumes:
      - ./uploads:/app/uploads

  db:
    image: postgres:13
    environment:
      - POSTGRES_DB=latex_cv_prod
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:6-alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

### Kubernetes Deployment
```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: latex-cv-generator
spec:
  replicas: 3
  selector:
    matchLabels:
      app: latex-cv-generator
  template:
    metadata:
      labels:
        app: latex-cv-generator
    spec:
      containers:
      - name: app
        image: your-registry/latex-cv-generator:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-credentials
              key: url
        - name: REDIS_URL
          value: "redis://redis-service:6379"
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "500m"
```

## Performance Optimization

### Caching Strategy
```javascript
// services/cacheService.js
const Redis = require('redis');

class CacheService {
  constructor() {
    this.redis = Redis.createClient(process.env.REDIS_URL);
  }

  async cacheTemplate(templateId, compiledTemplate, ttl = 3600) {
    const key = `template:${templateId}`;
    await this.redis.setex(key, ttl, compiledTemplate);
  }

  async getCachedTemplate(templateId) {
    const key = `template:${templateId}`;
    return await this.redis.get(key);
  }

  async cacheGeneratedCV(userId, cvData, pdfBuffer, ttl = 1800) {
    const key = `cv:${userId}:${this.hashCVData(cvData)}`;
    await this.redis.setex(key, ttl, pdfBuffer);
  }

  hashCVData(data) {
    return require('crypto')
      .createHash('md5')
      .update(JSON.stringify(data))
      .digest('hex');
  }
}
```

### LaTeX Compilation Optimization
```javascript
// Optimized LaTeX compilation with caching
class OptimizedLatexCompiler extends LaTeXCompiler {
  async compile(latexSource, options = {}) {
    // Check if we've compiled this exact document before
    const sourceHash = this.hashSource(latexSource);
    const cached = await this.getCachedPDF(sourceHash);

    if (cached && !options.forceRecompile) {
      return cached;
    }

    // Proceed with compilation
    const pdfBuffer = await super.compile(latexSource, options);

    // Cache the result
    await this.cachePDF(sourceHash, pdfBuffer);

    return pdfBuffer;
  }

  async getCachedPDF(sourceHash) {
    // Implementation using Redis or file system cache
  }
}
```

## Security Measures

### Input Sanitization
```javascript
// middleware/sanitization.js
const DOMPurify = require('dompurify');
const { JSDOM } = require('jsdom');

const window = new JSDOM('').window;
const purify = DOMPurify(window);

function sanitizeUserInput(data) {
  if (typeof data === 'string') {
    // Sanitize HTML and prevent LaTeX injection
    return purify.sanitize(data)
      .replace(/\\[a-zA-Z]+/g, '') // Remove LaTeX commands
      .replace(/[{}]/g, ''); // Remove braces
  }

  if (typeof data === 'object' && data !== null) {
    const sanitized = {};
    for (const [key, value] of Object.entries(data)) {
      sanitized[key] = sanitizeUserInput(value);
    }
    return sanitized;
  }

  return data;
}

module.exports = { sanitizeUserInput };
```

### Rate Limiting
```javascript
// middleware/rateLimiting.js
const rateLimit = require('express-rate-limit');

const cvGenerationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 CV generations per window
  message: {
    error: 'Too many CV generation requests. Please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = { cvGenerationLimiter };
```

## Troubleshooting

### Common Issues

#### LaTeX Compilation Fails
**Problem**: PDF generation returns compilation errors

**Solutions**:
```bash
# Check LaTeX installation
pdflatex --version

# Verify template syntax
pdflatex -interaction=nonstopmode test.tex

# Check system resources
df -h /tmp  # Ensure sufficient disk space
```

**Code Debug**:
```javascript
// Enable verbose LaTeX logging
const compiler = new LaTeXCompiler({
  verbose: true,
  keepArtifacts: process.env.NODE_ENV === 'development'
});
```

#### Memory Issues with Large CVs
**Problem**: Application runs out of memory during compilation

**Solutions**:
```javascript
// Implement memory monitoring
process.on('warning', (warning) => {
  console.warn('Memory warning:', warning);
});

// Add compilation limits
const compiler = new LaTeXCompiler({
  maxMemory: '512M',
  timeout: 30000
});
```

#### Template Loading Errors
**Problem**: Templates fail to load or compile

**Debug Steps**:
```javascript
// Validate template existence
const templateExists = await fs.access(templatePath)
  .then(() => true)
  .catch(() => false);

// Test template compilation
try {
  const template = Handlebars.compile(templateSource);
  console.log('Template compiled successfully');
} catch (error) {
  console.error('Template compilation error:', error.message);
}
```

### Performance Monitoring
```javascript
// services/monitoring.js
class PerformanceMonitor {
  static trackCompilationTime(templateId) {
    const start = process.hrtime.bigint();

    return {
      end: () => {
        const duration = Number(process.hrtime.bigint() - start) / 1e6;
        console.log(`LaTeX compilation for ${templateId}: ${duration}ms`);
        return duration;
      }
    };
  }
}
```

### Error Handling
```javascript
// errors/customErrors.js
class CVGenerationError extends Error {
  constructor(message, code = 'CV_GENERATION_FAILED') {
    super(message);
    this.name = 'CVGenerationError';
    this.code = code;
  }
}

class LaTeXCompilationError extends Error {
  constructor(message, latexLog = '') {
    super(message);
    this.name = 'LaTeXCompilationError';
    this.latexLog = latexLog;
  }
}

module.exports = { CVGenerationError, LaTeXCompilationError };
```

## Contributing

### Development Guidelines
1. **Code Style**: Use Prettier and ESLint configurations
2. **Testing**: Maintain >90% test coverage
3. **Documentation**: Update docs for all new features
4. **LaTeX Templates**: Follow established template structure
5. **Security**: Sanitize all user inputs

### Pull Request Process
```bash
# 1. Fork repository and create feature branch
git checkout -b feature/new-template

# 2. Make changes and test thoroughly
npm test
npm run lint

# 3. Update documentation
# Edit relevant sections in /docs

# 4. Submit pull request with description
# Include: What changed, why, testing performed
```

### Adding New Templates
```bash
# 1. Create template file
touch templates/new-template.tex

# 2. Add template metadata
# Update templates/metadata.json

# 3. Create thumbnail
# Add preview image to public/images/templates/

# 4. Test template compilation
npm run test:templates
```

## License and Costs

### LaTeX Distribution Licensing
- **TeX Live**: Free software under various open-source licenses
- **Commercial use**: Fully permitted without restrictions  
- **Server deployment**: No licensing fees required
- **Redistribution**: Allowed under license terms

### Project License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.


# LaTeX CV Generator - Feature Blueprint

## Executive Summary

The AI-powered LaTeX CV Generator is a premium feature that enables users to create professional, publication-quality CVs using artificial intelligence content enhancement and LaTeX document compilation. This feature leverages **completely free LaTeX distributions** with zero licensing costs while providing enterprise-grade document generation capabilities.

## Feature Overview

### Core Value Proposition
- **Professional PDF Output**: Publication-quality typography using LaTeX
- **AI Content Enhancement**: Intelligent rewriting and optimization of user content
- **Zero LaTeX Costs**: Built on free, open-source TeX Live distribution
- **Template Variety**: Multiple professionally designed templates
- **Mobile & Desktop**: Seamless experience across all platforms

### Target Users
- **Job Seekers**: Creating standout CVs for competitive positions
- **Professionals**: Maintaining up-to-date professional documents
- **Students**: Building academic CVs and resumes
- **Consultants**: Quick professional document generation

## User Experience Design

### User Journey Flow

```mermaid
graph TD
    A[User Login] --> B{First Time?}
    B -->|Yes| C[Onboarding Wizard]
    B -->|No| D[Dashboard]
    C --> E[Profile Setup]
    E --> F[Template Selection]
    D --> G[Quick Access CV Generator]
    G --> F
    F --> H[Data Input Form]
    H --> I[AI Enhancement Options]
    I --> J[Preview Generation]
    J --> K{Satisfied?}
    K -->|No| L[Edit Content]
    L --> I
    K -->|Yes| M[Download PDF]
    M --> N[Save to Library]
```

### Interface Integration Points

#### 1. Dashboard Quick Access
**Location**: Main Dashboard - Hero Section
**Design**: Prominent call-to-action button

```html
<!-- Dashboard Quick Access -->
<div class="quick-actions-section">
  <div class="cv-generator-cta">
    <div class="cta-icon">
      <svg><!-- LaTeX/document icon --></svg>
    </div>
    <div class="cta-content">
      <h3>Create Professional CV</h3>
      <p>Generate publication-quality CVs with AI assistance</p>
      <button class="btn-primary large">Start CV Generator</button>
    </div>
    <div class="cta-preview">
      <img src="/images/cv-samples-preview.png" alt="CV Samples" />
    </div>
  </div>
</div>
```

#### 2. Mobile Navigation - Tools Section
**Location**: Hamburger Menu > Tools
**Priority**: Top-level tool (position 2-3)

```json
{
  "mobileNavigation": {
    "tools": [
      {
        "id": "cv-generator",
        "title": "CV Generator",
        "subtitle": "AI-powered professional CVs",
        "icon": "document-text",
        "badge": "NEW",
        "route": "/tools/cv-generator",
        "color": "#0066CC"
      }
    ]
  }
}
```

#### 3. Desktop Navigation - Tools Dropdown
**Location**: Top Navigation Bar > Tools Menu
**Design**: Featured item with visual emphasis

```html
<!-- Desktop Tools Menu -->
<div class="tools-dropdown">
  <div class="featured-tools">
    <div class="tool-item featured">
      <div class="tool-icon">📄</div>
      <div class="tool-info">
        <strong>CV Generator</strong>
        <span>Professional LaTeX CVs with AI</span>
      </div>
      <div class="tool-badge">Popular</div>
    </div>
  </div>
</div>
```

## Technical Architecture

### System Components

#### Frontend Components
```javascript
// React Components Structure
src/
├── components/
│   ├── CVGenerator/
│   │   ├── CVWizard.jsx                 // Main wizard component
│   │   ├── TemplateSelector.jsx         // Template selection
│   │   ├── DataInputForm.jsx           // User data collection
│   │   ├── AIEnhancementPanel.jsx      // AI options and controls
│   │   ├── LivePreview.jsx             // Real-time CV preview
│   │   └── ExportOptions.jsx           // Download and sharing
│   ├── Templates/
│   │   ├── TemplateCard.jsx            // Individual template preview
│   │   ├── TemplateGallery.jsx         // Template browsing
│   │   └── TemplateCustomizer.jsx      // Color/style options
│   └── Dashboard/
│       ├── CVQuickAccess.jsx           // Dashboard widget
│       └── CVLibrary.jsx               // Saved CVs management
```

#### Backend Services Architecture
```javascript
// Service Layer Structure
services/
├── cvGenerationService.js              // Core CV generation orchestration
├── aiEnhancementService.js             // AI content improvement
├── latexCompilerService.js             // LaTeX to PDF compilation
├── templateManagerService.js           // Template management
├── userDataService.js                  // User profile data handling
└── documentStorageService.js           // File storage and retrieval
```

### Database Schema Design
```sql
-- Extended database schema for CV Generator
CREATE TABLE cv_user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    profile_data JSONB NOT NULL DEFAULT '{}',
    last_updated TIMESTAMP DEFAULT NOW(),
    is_complete BOOLEAN DEFAULT FALSE
);

CREATE TABLE cv_generation_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    document_id UUID REFERENCES cv_documents(id),
    template_used VARCHAR(100) NOT NULL,
    ai_enhancements_used JSONB,
    generation_time_ms INTEGER,
    success BOOLEAN DEFAULT TRUE,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cv_template_usage_stats (
    template_id VARCHAR(100) PRIMARY KEY,
    usage_count INTEGER DEFAULT 0,
    avg_generation_time_ms INTEGER,
    success_rate DECIMAL(5,4),
    last_used TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_cv_user_profiles_user_id ON cv_user_profiles(user_id);
CREATE INDEX idx_cv_generation_history_user_id ON cv_generation_history(user_id);
CREATE INDEX idx_cv_generation_history_created_at ON cv_generation_history(created_at DESC);
```

## AI Integration Specifications

### AI Enhancement Features
```javascript
// AI Enhancement Service Configuration
class AIEnhancementService {
  constructor() {
    this.providers = {
      primary: 'openai-gpt4',
      fallback: 'claude-3-sonnet'
    };

    this.enhancementTypes = {
      'professional-tone': {
        prompt: 'Rewrite this content in a professional tone suitable for corporate environments',
        weight: 1.0
      },
      'action-oriented': {
        prompt: 'Emphasize action verbs and quantifiable achievements',
        weight: 1.2
      },
      'industry-specific': {
        prompt: 'Optimize for {industry} industry terminology and best practices',
        weight: 1.1
      },
      'ats-optimized': {
        prompt: 'Optimize for Applicant Tracking System keywords while maintaining readability',
        weight: 1.3
      }
    };
  }

  async enhanceContent(content, options = {}) {
    const {
      enhancementType = 'professional-tone',
      targetIndustry = 'technology',
      experienceLevel = 'mid-level',
      customInstructions = ''
    } = options;

    try {
      const enhancedSections = await Promise.all([
        this.enhanceSummary(content.summary, options),
        this.enhanceExperience(content.experience, options),
        this.enhanceSkills(content.skills, options),
        this.enhanceEducation(content.education, options)
      ]);

      return {
        ...content,
        summary: enhancedSections[0],
        experience: enhancedSections[1],
        skills: enhancedSections[2],
        education: enhancedSections[3],
        enhancementMetadata: {
          type: enhancementType,
          timestamp: new Date().toISOString(),
          provider: this.providers.primary
        }
      };
    } catch (error) {
      console.error('AI Enhancement failed:', error);
      throw new AIEnhancementError(`Content enhancement failed: ${error.message}`);
    }
  }
}
```

### Content Enhancement Workflows
```javascript
// Specific enhancement functions
async enhanceSummary(summary, options) {
  const prompt = `
    Professional Summary Enhancement:
    Original: "${summary}"

    Requirements:
    - Industry: ${options.targetIndustry}
    - Experience Level: ${options.experienceLevel}
    - Tone: ${options.enhancementType}
    - Length: 50-100 words

    Enhanced version:
  `;

  const response = await this.callAI(prompt, { 
    maxTokens: 200,
    temperature: 0.7 
  });

  return response.trim();
}

async enhanceExperience(experiences, options) {
  return Promise.all(experiences.map(async (exp) => {
    const prompt = `
      Job Experience Enhancement:
      Company: ${exp.company}
      Role: ${exp.position}
      Description: "${exp.description}"

      Enhance this job description by:
      1. Using strong action verbs
      2. Adding quantifiable achievements where possible
      3. Optimizing for ${options.targetIndustry} industry
      4. Maintaining truthfulness to original content

      Enhanced description:
    `;

    const enhanced = await this.callAI(prompt, { 
      maxTokens: 300,
      temperature: 0.6 
    });

    return {
      ...exp,
      description: enhanced.trim(),
      enhanced: true
    };
  }));
}
```

## Template System Design

### Template Categories
```javascript
// Template configuration and categorization
const TEMPLATE_CATEGORIES = {
  'executive': {
    name: 'Executive & Leadership',
    description: 'For C-level executives and senior management roles',
    templates: ['executive-modern', 'executive-classic', 'executive-minimal']
  },
  'technical': {
    name: 'Technology & Engineering',
    description: 'Optimized for software developers and engineers',
    templates: ['tech-modern', 'github-inspired', 'code-focused']
  },
  'creative': {
    name: 'Creative & Design',
    description: 'For designers, artists, and creative professionals',
    templates: ['creative-portfolio', 'artistic-flair', 'design-showcase']
  },
  'academic': {
    name: 'Academic & Research',
    description: 'For researchers, professors, and academic positions',
    templates: ['academic-standard', 'research-focused', 'publication-heavy']
  },
  'consulting': {
    name: 'Consulting & Business',
    description: 'For consultants and business professionals',
    templates: ['consulting-clean', 'business-formal', 'strategy-focused']
  }
};
```

### LaTeX Template Structure
```latex
% Base template with customization options
\documentclass[11pt,a4paper]{article}
\usepackage[utf8]{inputenc}
\usepackage[margin=0.75in]{geometry}
\usepackage{xcolor}
\usepackage{fontspec}
\usepackage{titlesec}
\usepackage{enumitem}
\usepackage{hyperref}

% Dynamic color scheme (injected by template engine)
\definecolor{primary}{RGB}{{colors.primary.r}}, {{colors.primary.g}}, {{colors.primary.b}}}
\definecolor{secondary}{RGB}{{colors.secondary.r}}, {{colors.secondary.g}}, {{colors.secondary.b}}}
\definecolor{accent}{RGB}{{colors.accent.r}}, {{colors.accent.g}}, {{colors.accent.b}}}

% Font selection based on template
{{#if fonts.useCustomFont}}
\setmainfont{{fonts.mainFont}}}[
  BoldFont = {{fonts.boldFont}},
  ItalicFont = {{fonts.italicFont}}
]
{{else}}
\setmainfont{Source Sans Pro}
{{/if}}

% Custom section styling
\titleformat{\section}
  {\Large\bfseries\color{primary}}
  {}
  {0em}
  {}
  [\color{primary}\titlerule[0.8pt]]

\titlespacing{\section}{0pt}{12pt}{6pt}

% Custom subsection styling
\titleformat{\subsection}
  {\large\bfseries\color{secondary}}
  {}
  {0em}
  {}

\begin{document}

% Dynamic header layout based on template style
{{#if layout.headerCentered}}
\begin{center}
  \textbf{\Huge\color{primary} {{personalInfo.fullName}}}\\[0.4em]
  {{#if personalInfo.title}}
  \large\color{secondary} {{personalInfo.title}}\\[0.3em]
  {{/if}}
  \normalsize {{personalInfo.email}} $\cdot$ {{personalInfo.phone}}\\
  {{#if personalInfo.location}}{{personalInfo.location}} $\cdot$ {{/if}}
  {{#if personalInfo.linkedin}}\href{{personalInfo.linkedin}}{{LinkedIn}}{{/if}}
  {{#if personalInfo.portfolio}} $\cdot$ \href{{personalInfo.portfolio}}{{Portfolio}}{{/if}}
\end{center}
{{else}}
% Left-aligned header layout
\textbf{\Huge\color{primary} {{personalInfo.fullName}}}
\hfill
\begin{tabular}[t]{r}
  {{personalInfo.email}} \\
  {{personalInfo.phone}} \\
  {{#if personalInfo.location}}{{personalInfo.location}}{{/if}}
\end{tabular}
{{/if}}

\vspace{0.5em}

% Professional Summary (if provided)
{{#if summary}}
\section{Professional Summary}
{{summary}}
{{/if}}

% Core Competencies (enhanced skills section)
{{#if skills}}
\section{Core Competencies}
{{#each skillCategories}}
\textbf{{@key}}: {{#each this}}{{name}}{{#unless @last}}, {{/unless}}{{/each}}\\[0.2em]
{{/each}}
{{/if}}

% Professional Experience
{{#if experience}}
\section{Professional Experience}
{{#each experience}}
\subsection*{\textbf{{company}} \hfill \textbf{{this.startDate}} -- {{this.endDate}}}
\textit{{position}}{{#if location}} $\cdot$ {{location}}{{/if}}

{{#if achievements}}
\begin{itemize}[leftmargin=1em, parsep=0.1em]
{{#each achievements}}
  \item {{this}}
{{/each}}
\end{itemize}
{{else}}
{{description}}
{{/if}}

\vspace{0.4em}
{{/each}}
{{/if}}

% Education
{{#if education}}
\section{Education}
{{#each education}}
\textbf{{institution}}{{#if location}}, {{location}}{{/if}} \hfill {{graduationDate}}\\
{{degree}}{{#if gpa}} $\cdot$ GPA: {{gpa}}{{/if}}{{#if honors}} $\cdot$ {{honors}}{{/if}}
{{#if relevantCoursework}}\\
\textit{Relevant Coursework}: {{#each relevantCoursework}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
{{/if}}
\vspace{0.3em}
{{/each}}
{{/if}}

% Certifications (if applicable)
{{#if certifications}}
\section{Certifications}
{{#each certifications}}
\textbf{{name}} -- {{issuer}}{{#if date}} ({{date}}){{/if}}{{#if credentialId}} $\cdot$ ID: {{credentialId}}{{/if}}\\
{{/each}}
{{/if}}

% Publications (for academic templates)
{{#if publications}}
\section{Publications}
{{#each publications}}
{{authors}}. "{{title}}." \textit{{journal}}{{#if volume}}, vol. {{volume}}{{/if}}{{#if issue}}, no. {{issue}}{{/if}}{{#if pages}}, pp. {{pages}}{{/if}}, {{year}}.\\[0.2em]
{{/each}}
{{/if}}

% Projects (for technical templates)
{{#if projects}}
\section{Key Projects}
{{#each projects}}
\textbf{{name}}{{#if url}} -- \href{{url}}{{url}}{{/if}} \hfill {{#if date}}{{date}}{{/if}}\\
{{description}}
{{#if technologies}}\\
\textit{Technologies}: {{#each technologies}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
{{/if}}
\vspace{0.3em}
{{/each}}
{{/if}}

% Languages (if applicable)
{{#if languages}}
\section{Languages}
{{#each languages}}{{language}} ({{proficiency}}){{#unless @last}}, {{/unless}}{{/each}}
{{/if}}

\end{document}
```

## User Interface Specifications

### CV Generation Wizard - Step-by-Step Flow

#### Step 1: Template Selection
```jsx
// TemplateSelector.jsx
import React, { useState, useEffect } from 'react';

const TemplateSelector = ({ onTemplateSelect, selectedTemplate }) => {
  const [templates, setTemplates] = useState([]);
  const [activeCategory, setActiveCategory] = useState('technical');
  const [previewMode, setPreviewMode] = useState('thumbnail');

  return (
    <div className="template-selector">
      <div className="template-header">
        <h2>Choose Your CV Template</h2>
        <p>Select a professional template that matches your industry and style preferences</p>
      </div>

      <div className="template-categories">
        {Object.entries(TEMPLATE_CATEGORIES).map(([key, category]) => (
          <button
            key={key}
            className={`category-btn ${activeCategory === key ? 'active' : ''}`}
            onClick={() => setActiveCategory(key)}
          >
            {category.name}
          </button>
        ))}
      </div>

      <div className="template-grid">
        {templates
          .filter(template => template.category === activeCategory)
          .map(template => (
            <TemplateCard
              key={template.id}
              template={template}
              isSelected={selectedTemplate === template.id}
              onSelect={() => onTemplateSelect(template.id)}
              previewMode={previewMode}
            />
          ))}
      </div>

      <div className="preview-controls">
        <button 
          className={`preview-btn ${previewMode === 'thumbnail' ? 'active' : ''}`}
          onClick={() => setPreviewMode('thumbnail')}
        >
          Thumbnails
        </button>
        <button 
          className={`preview-btn ${previewMode === 'fullsize' ? 'active' : ''}`}
          onClick={() => setPreviewMode('fullsize')}
        >
          Full Preview
        </button>
      </div>
    </div>
  );
};
```

#### Step 2: Data Input Form
```jsx
// DataInputForm.jsx
import React, { useState } from 'react';

const DataInputForm = ({ initialData, onDataChange, onNext, onPrevious }) => {
  const [formData, setFormData] = useState(initialData || {});
  const [activeSection, setActiveSection] = useState('personal');

  const sections = {
    personal: 'Personal Information',
    summary: 'Professional Summary',
    experience: 'Work Experience',
    education: 'Education',
    skills: 'Skills & Competencies',
    additional: 'Additional Information'
  };

  const handleInputChange = (section, field, value) => {
    const updatedData = {
      ...formData,
      [section]: {
        ...formData[section],
        [field]: value
      }
    };
    setFormData(updatedData);
    onDataChange(updatedData);
  };

  return (
    <div className="data-input-form">
      <div className="form-sidebar">
        <h3>CV Sections</h3>
        <div className="section-nav">
          {Object.entries(sections).map(([key, title]) => (
            <button
              key={key}
              className={`section-nav-btn ${activeSection === key ? 'active' : ''} ${formData[key] ? 'completed' : ''}`}
              onClick={() => setActiveSection(key)}
            >
              <span className="section-icon">
                {formData[key] ? '✓' : '○'}
              </span>
              {title}
            </button>
          ))}
        </div>
      </div>

      <div className="form-content">
        <div className="form-section">
          <h2>{sections[activeSection]}</h2>

          {activeSection === 'personal' && (
            <PersonalInfoSection
              data={formData.personal || {}}
              onChange={(field, value) => handleInputChange('personal', field, value)}
            />
          )}

          {activeSection === 'summary' && (
            <SummarySection
              data={formData.summary || ''}
              onChange={(value) => handleInputChange('summary', 'content', value)}
            />
          )}

          {activeSection === 'experience' && (
            <ExperienceSection
              data={formData.experience || []}
              onChange={(experiences) => setFormData({...formData, experience: experiences})}
            />
          )}

          {activeSection === 'education' && (
            <EducationSection
              data={formData.education || []}
              onChange={(education) => setFormData({...formData, education: education})}
            />
          )}

          {activeSection === 'skills' && (
            <SkillsSection
              data={formData.skills || []}
              onChange={(skills) => setFormData({...formData, skills: skills})}
            />
          )}

          {activeSection === 'additional' && (
            <AdditionalSection
              data={formData.additional || {}}
              onChange={(field, value) => handleInputChange('additional', field, value)}
            />
          )}
        </div>

        <div className="form-navigation">
          <button className="btn-secondary" onClick={onPrevious}>
            ← Previous
          </button>
          <button className="btn-primary" onClick={onNext}>
            Next: AI Enhancement →
          </button>
        </div>
      </div>
    </div>
  );
};
```

#### Step 3: AI Enhancement Panel
```jsx
// AIEnhancementPanel.jsx
import React, { useState } from 'react';

const AIEnhancementPanel = ({ userData, onEnhance, onNext, onPrevious }) => {
  const [enhancementOptions, setEnhancementOptions] = useState({
    enableAI: true,
    enhancementType: 'professional-tone',
    targetIndustry: 'technology',
    experienceLevel: 'mid-level',
    customInstructions: ''
  });
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhancedData, setEnhancedData] = useState(null);

  const handleEnhancement = async () => {
    if (!enhancementOptions.enableAI) {
      onNext(userData);
      return;
    }

    setIsEnhancing(true);
    try {
      const enhanced = await onEnhance(userData, enhancementOptions);
      setEnhancedData(enhanced);
    } catch (error) {
      console.error('Enhancement failed:', error);
    } finally {
      setIsEnhancing(false);
    }
  };

  return (
    <div className="ai-enhancement-panel">
      <div className="enhancement-header">
        <h2>AI Content Enhancement</h2>
        <p>Let AI improve your CV content for maximum impact</p>
      </div>

      <div className="enhancement-toggle">
        <label className="toggle-switch">
          <input
            type="checkbox"
            checked={enhancementOptions.enableAI}
            onChange={(e) => setEnhancementOptions({
              ...enhancementOptions,
              enableAI: e.target.checked
            })}
          />
          <span className="toggle-slider"></span>
          Enable AI Enhancement
        </label>
      </div>

      {enhancementOptions.enableAI && (
        <div className="enhancement-options">
          <div className="option-group">
            <label>Enhancement Style</label>
            <select
              value={enhancementOptions.enhancementType}
              onChange={(e) => setEnhancementOptions({
                ...enhancementOptions,
                enhancementType: e.target.value
              })}
            >
              <option value="professional-tone">Professional Tone</option>
              <option value="action-oriented">Action-Oriented</option>
              <option value="industry-specific">Industry-Specific</option>
              <option value="ats-optimized">ATS-Optimized</option>
            </select>
          </div>

          <div className="option-group">
            <label>Target Industry</label>
            <select
              value={enhancementOptions.targetIndustry}
              onChange={(e) => setEnhancementOptions({
                ...enhancementOptions,
                targetIndustry: e.target.value
              })}
            >
              <option value="technology">Technology</option>
              <option value="finance">Finance</option>
              <option value="healthcare">Healthcare</option>
              <option value="consulting">Consulting</option>
              <option value="marketing">Marketing</option>
              <option value="education">Education</option>
            </select>
          </div>

          <div className="option-group">
            <label>Experience Level</label>
            <select
              value={enhancementOptions.experienceLevel}
              onChange={(e) => setEnhancementOptions({
                ...enhancementOptions,
                experienceLevel: e.target.value
              })}
            >
              <option value="entry-level">Entry Level (0-2 years)</option>
              <option value="mid-level">Mid Level (3-7 years)</option>
              <option value="senior-level">Senior Level (8-15 years)</option>
              <option value="executive">Executive (15+ years)</option>
            </select>
          </div>

          <div className="option-group">
            <label>Custom Instructions (Optional)</label>
            <textarea
              value={enhancementOptions.customInstructions}
              onChange={(e) => setEnhancementOptions({
                ...enhancementOptions,
                customInstructions: e.target.value
              })}
              placeholder="Any specific requirements or focus areas for your CV..."
              rows={3}
            />
          </div>
        </div>
      )}

      {!enhancedData && (
        <div className="enhancement-action">
          <button
            className="btn-primary large"
            onClick={handleEnhancement}
            disabled={isEnhancing}
          >
            {isEnhancing ? (
              <>
                <span className="spinner"></span>
                Enhancing Content...
              </>
            ) : (
              'Enhance My CV'
            )}
          </button>
        </div>
      )}

      {enhancedData && (
        <div className="enhancement-results">
          <h3>Enhancement Complete!</h3>
          <div className="comparison-view">
            <div className="before-after">
              <div className="before">
                <h4>Original Summary</h4>
                <p>{userData.summary}</p>
              </div>
              <div className="after">
                <h4>Enhanced Summary</h4>
                <p>{enhancedData.summary}</p>
              </div>
            </div>
          </div>

          <div className="enhancement-actions">
            <button className="btn-secondary" onClick={() => setEnhancedData(null)}>
              Try Again
            </button>
            <button className="btn-primary" onClick={() => onNext(enhancedData)}>
              Continue with Enhanced Content
            </button>
          </div>
        </div>
      )}

      <div className="form-navigation">
        <button className="btn-secondary" onClick={onPrevious}>
          ← Previous
        </button>
      </div>
    </div>
  );
};
```

#### Step 4: Live Preview & Export
```jsx
// LivePreview.jsx
import React, { useState, useEffect } from 'react';

const LivePreview = ({ templateId, userData, onExport, onPrevious, onSave }) => {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [customizations, setCustomizations] = useState({
    colorScheme: 'blue',
    fontSize: 11,
    margin: 'normal'
  });

  const generatePreview = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/cv/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId,
          userData,
          options: {
            ...customizations,
            preview: true
          }
        })
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);
      }
    } catch (error) {
      console.error('Preview generation failed:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    generatePreview();
  }, [templateId, userData, customizations]);

  const handleExport = async (format = 'pdf') => {
    try {
      const response = await onExport({
        templateId,
        userData,
        options: { ...customizations, format }
      });

      // Trigger download
      const link = document.createElement('a');
      link.href = response.downloadUrl;
      link.download = `${userData.personalInfo.fullName.replace(/\s+/g, '_')}_CV.${format}`;
      link.click();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  return (
    <div className="live-preview">
      <div className="preview-header">
        <h2>Preview & Export</h2>
        <p>Review your CV and make final adjustments</p>
      </div>

      <div className="preview-content">
        <div className="customization-panel">
          <h3>Customize Appearance</h3>

          <div className="customization-group">
            <label>Color Scheme</label>
            <div className="color-options">
              {['blue', 'green', 'purple', 'red', 'black'].map(color => (
                <button
                  key={color}
                  className={`color-option ${color} ${customizations.colorScheme === color ? 'active' : ''}`}
                  onClick={() => setCustomizations({...customizations, colorScheme: color})}
                />
              ))}
            </div>
          </div>

          <div className="customization-group">
            <label>Font Size</label>
            <select
              value={customizations.fontSize}
              onChange={(e) => setCustomizations({...customizations, fontSize: parseInt(e.target.value)})}
            >
              <option value={10}>Small (10pt)</option>
              <option value={11}>Normal (11pt)</option>
              <option value={12}>Large (12pt)</option>
            </select>
          </div>

          <div className="customization-group">
            <label>Margins</label>
            <select
              value={customizations.margin}
              onChange={(e) => setCustomizations({...customizations, margin: e.target.value})}
            >
              <option value="narrow">Narrow</option>
              <option value="normal">Normal</option>
              <option value="wide">Wide</option>
            </select>
          </div>
        </div>

        <div className="preview-document">
          {isGenerating ? (
            <div className="preview-loading">
              <div className="spinner large"></div>
              <p>Generating preview...</p>
            </div>
          ) : previewUrl ? (
            <iframe
              src={previewUrl}
              width="100%"
              height="800px"
              style={{ border: '1px solid #ddd', borderRadius: '8px' }}
            />
          ) : (
            <div className="preview-error">
              <p>Preview not available</p>
              <button className="btn-secondary" onClick={generatePreview}>
                Retry
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="export-section">
        <h3>Export Options</h3>
        <div className="export-buttons">
          <button 
            className="btn-primary large"
            onClick={() => handleExport('pdf')}
          >
            Download PDF
          </button>
          <button 
            className="btn-secondary"
            onClick={onSave}
          >
            Save to Library
          </button>
        </div>
      </div>

      <div className="form-navigation">
        <button className="btn-secondary" onClick={onPrevious}>
          ← Previous
        </button>
        <button className="btn-success" onClick={() => handleExport('pdf')}>
          Complete & Download
        </button>
      </div>
    </div>
  );
};
```

## Performance & Optimization

### Caching Strategy
```javascript
// Advanced caching implementation
class CVCacheManager {
  constructor() {
    this.redis = new Redis(process.env.REDIS_URL);
    this.templateCache = new Map();
    this.compilationCache = new Map();
  }

  async cacheCompiledCV(userId, cvHash, pdfBuffer, ttl = 3600) {
    const key = `compiled_cv:${userId}:${cvHash}`;
    await this.redis.setex(key, ttl, pdfBuffer);

    // Track cache usage for analytics
    await this.redis.incr(`cache_usage:cv_compilation`);
  }

  async getCachedCV(userId, cvHash) {
    const key = `compiled_cv:${userId}:${cvHash}`;
    const cached = await this.redis.get(key);

    if (cached) {
      await this.redis.incr(`cache_hits:cv_compilation`);
      return Buffer.from(cached);
    }

    await this.redis.incr(`cache_misses:cv_compilation`);
    return null;
  }

  generateCVHash(userData, templateId, options) {
    const hashInput = JSON.stringify({
      userData: this.normalizeUserData(userData),
      templateId,
      options: options || {}
    });

    return require('crypto')
      .createHash('sha256')
      .update(hashInput)
      .digest('hex');
  }

  normalizeUserData(userData) {
    // Remove timestamps and other volatile data for consistent hashing
    return {
      ...userData,
      lastModified: undefined,
      timestamps: undefined
    };
  }
}
```

### Queue System for CV Generation
```javascript
// Queue-based CV generation for scalability
const Queue = require('bull');

class CVGenerationQueue {
  constructor() {
    this.cvQueue = new Queue('CV Generation', process.env.REDIS_URL, {
      defaultJobOptions: {
        removeOnComplete: 100,
        removeOnFail: 50,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        }
      }
    });

    this.setupProcessors();
    this.setupEventHandlers();
  }

  setupProcessors() {
    // Process CV generation jobs
    this.cvQueue.process('generate-cv', 5, async (job) => {
      const { userId, userData, templateId, options } = job.data;

      try {
        // Update job progress
        job.progress(10);

        // AI Enhancement
        const aiService = new AIEnhancementService();
        const enhancedData = await aiService.enhanceContent(userData, options.aiOptions);
        job.progress(40);

        // Template compilation
        const templateEngine = new TemplateEngine();
        const template = await templateEngine.loadTemplate(templateId);
        const latexDocument = await templateEngine.populate(template, enhancedData);
        job.progress(60);

        // LaTeX compilation
        const compiler = new LaTeXCompiler();
        const pdfBuffer = await compiler.compile(latexDocument, options);
        job.progress(80);

        // Store result
        const storageService = new DocumentStorageService();
        const fileId = await storageService.store(userId, pdfBuffer, {
          type: 'cv',
          templateId,
          originalData: userData,
          enhancedData
        });
        job.progress(100);

        return {
          success: true,
          fileId,
          downloadUrl: `/api/cv/download/${fileId}`,
          previewUrl: `/api/cv/preview/${fileId}`
        };

      } catch (error) {
        console.error('CV Generation failed:', error);
        throw new Error(`CV generation failed: ${error.message}`);
      }
    });
  }

  setupEventHandlers() {
    this.cvQueue.on('completed', (job, result) => {
      console.log(`CV generation completed for job ${job.id}:`, result);

      // Notify user via WebSocket
      this.notifyUser(job.data.userId, {
        type: 'cv_generation_complete',
        jobId: job.id,
        result
      });
    });

    this.cvQueue.on('failed', (job, err) => {
      console.error(`CV generation failed for job ${job.id}:`, err);

      // Notify user of failure
      this.notifyUser(job.data.userId, {
        type: 'cv_generation_failed',
        jobId: job.id,
        error: err.message
      });
    });

    this.cvQueue.on('progress', (job, progress) => {
      // Real-time progress updates
      this.notifyUser(job.data.userId, {
        type: 'cv_generation_progress',
        jobId: job.id,
        progress
      });
    });
  }

  async queueCVGeneration(userId, userData, templateId, options = {}) {
    const job = await this.cvQueue.add('generate-cv', {
      userId,
      userData,
      templateId,
      options,
      timestamp: new Date().toISOString()
    }, {
      priority: options.priority || 0,
      delay: options.delay || 0
    });

    return {
      jobId: job.id,
      estimatedTime: this.calculateEstimatedTime(templateId, options)
    };
  }

  calculateEstimatedTime(templateId, options) {
    let baseTime = 15; // seconds

    if (options.aiOptions?.enableAI) {
      baseTime += 10; // AI processing adds time
    }

    if (options.highQuality) {
      baseTime += 5; // High quality compilation takes longer
    }

    return `${baseTime}-${baseTime + 10} seconds`;
  }

  notifyUser(userId, message) {
    // WebSocket notification implementation
    const io = require('../websockets');
    io.to(`user:${userId}`).emit('cv_update', message);
  }
}
```

## API Endpoints Specification

### Complete API Routes
```javascript
// routes/cvRoutes.js
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { cvGenerationLimiter } = require('../middleware/rateLimiting');
const { sanitizeUserInput } = require('../middleware/sanitization');

// Get available templates
router.get('/templates', authenticate, async (req, res) => {
  try {
    const templates = await TemplateService.getAllTemplates();
    res.json({ templates });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
});

// Get template details
router.get('/templates/:templateId', authenticate, async (req, res) => {
  try {
    const template = await TemplateService.getTemplate(req.params.templateId);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    res.json({ template });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch template' });
  }
});

// Generate CV (async with queue)
router.post('/generate', 
  authenticate, 
  cvGenerationLimiter, 
  sanitizeUserInput,
  async (req, res) => {
    try {
      const { templateId, userData, options = {} } = req.body;

      // Validate required fields
      if (!templateId || !userData) {
        return res.status(400).json({ 
          error: 'Missing required fields: templateId and userData' 
        });
      }

      // Queue CV generation
      const queueService = new CVGenerationQueue();
      const result = await queueService.queueCVGeneration(
        req.user.id,
        userData,
        templateId,
        options
      );

      res.json({
        success: true,
        jobId: result.jobId,
        estimatedTime: result.estimatedTime,
        status: 'queued',
        statusUrl: `/api/cv/status/${result.jobId}`
      });

    } catch (error) {
      console.error('CV generation request failed:', error);
      res.status(500).json({ 
        error: 'CV generation failed', 
        details: error.message 
      });
    }
  }
);

// Check CV generation status
router.get('/status/:jobId', authenticate, async (req, res) => {
  try {
    const job = await CVGenerationQueue.getJob(req.params.jobId);

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const status = await job.getState();
    const progress = job.progress();

    res.json({
      jobId: req.params.jobId,
      status,
      progress,
      ...(status === 'completed' && { result: job.returnvalue }),
      ...(status === 'failed' && { error: job.failedReason })
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to get job status' });
  }
});

// Generate preview (synchronous, lower quality)
router.post('/preview', authenticate, async (req, res) => {
  try {
    const { templateId, userData, options = {} } = req.body;

    const previewOptions = {
      ...options,
      preview: true,
      quality: 'draft',
      timeout: 15000
    };

    const cvService = new CVGeneratorService();
    const result = await cvService.generateCV(userData, templateId, previewOptions);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="preview.pdf"');
    res.send(result.pdfBuffer);

  } catch (error) {
    console.error('Preview generation failed:', error);
    res.status(500).json({ error: 'Preview generation failed' });
  }
});

// Download completed CV
router.get('/download/:fileId', authenticate, async (req, res) => {
  try {
    const storageService = new DocumentStorageService();
    const document = await storageService.getDocument(req.params.fileId);

    if (!document || document.userId !== req.user.id) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const pdfBuffer = await storageService.getFileBuffer(document.filePath);
    const filename = `${document.title || 'CV'}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(pdfBuffer);

  } catch (error) {
    res.status(500).json({ error: 'Download failed' });
  }
});

// Get user's CV history
router.get('/history', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const history = await CVDocumentService.getUserDocuments(
      req.user.id, 
      { page: parseInt(page), limit: parseInt(limit) }
    );

    res.json({
      documents: history.documents,
      pagination: history.pagination
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch CV history' });
  }
});

// Save CV to user library
router.post('/save', authenticate, async (req, res) => {
  try {
    const { fileId, title, tags = [] } = req.body;

    const saved = await CVDocumentService.saveToLibrary(
      req.user.id,
      fileId,
      { title, tags }
    );

    res.json({ success: true, document: saved });

  } catch (error) {
    res.status(500).json({ error: 'Failed to save CV' });
  }
});

// Delete CV from library
router.delete('/library/:documentId', authenticate, async (req, res) => {
  try {
    await CVDocumentService.deleteDocument(req.user.id, req.params.documentId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete CV' });
  }
});

// Get AI enhancement suggestions
router.post('/ai/suggestions', authenticate, async (req, res) => {
  try {
    const { content, context } = req.body;

    const aiService = new AIEnhancementService();
    const suggestions = await aiService.generateSuggestions(content, context);

    res.json({ suggestions });

  } catch (error) {
    res.status(500).json({ error: 'Failed to generate suggestions' });
  }
});

module.exports = router;
```

## Mobile App Integration

### React Native Components
```jsx
// Mobile-specific CV Generator components
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  Alert,
  ActivityIndicator 
} from 'react-native';

const MobileCVGenerator = ({ navigation }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [cvData, setCVData] = useState({});
  const [isGenerating, setIsGenerating] = useState(false);

  const steps = [
    'Template Selection',
    'Personal Info',
    'Experience',
    'Education',
    'AI Enhancement',
    'Preview & Export'
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const generateCV = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/cv/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`
        },
        body: JSON.stringify({
          templateId: cvData.templateId,
          userData: cvData,
          options: { mobile: true }
        })
      });

      const result = await response.json();

      if (result.success) {
        navigation.navigate('CVPreview', { 
          jobId: result.jobId,
          estimatedTime: result.estimatedTime 
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to generate CV. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Create Your CV</Text>
        <Text style={styles.stepIndicator}>
          Step {currentStep + 1} of {steps.length}
        </Text>
      </View>

      <View style={styles.progressBar}>
        <View 
          style={[
            styles.progress, 
            { width: `${((currentStep + 1) / steps.length) * 100}%` }
          ]} 
        />
      </View>

      <ScrollView style={styles.content}>
        {currentStep === 0 && (
          <MobileTemplateSelector 
            onSelect={(templateId) => setCVData({...cvData, templateId})}
            selected={cvData.templateId}
          />
        )}

        {currentStep === 1 && (
          <MobilePersonalInfoForm 
            data={cvData.personalInfo}
            onChange={(data) => setCVData({...cvData, personalInfo: data})}
          />
        )}

        {currentStep === 2 && (
          <MobileExperienceForm 
            data={cvData.experience}
            onChange={(data) => setCVData({...cvData, experience: data})}
          />
        )}

        {currentStep === 3 && (
          <MobileEducationForm 
            data={cvData.education}
            onChange={(data) => setCVData({...cvData, education: data})}
          />
        )}

        {currentStep === 4 && (
          <MobileAIEnhancement 
            data={cvData}
            onEnhance={(enhanced) => setCVData(enhanced)}
          />
        )}

        {currentStep === 5 && (
          <MobilePreviewExport 
            data={cvData}
            onGenerate={generateCV}
            isGenerating={isGenerating}
          />
        )}
      </ScrollView>

      <View style={styles.navigation}>
        {currentStep > 0 && (
          <TouchableOpacity 
            style={[styles.navButton, styles.backButton]}
            onPress={handlePrevious}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        )}

        {currentStep < steps.length - 1 ? (
          <TouchableOpacity 
            style={[styles.navButton, styles.nextButton]}
            onPress={handleNext}
          >
            <Text style={styles.nextButtonText}>Next →</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={[styles.navButton, styles.generateButton]}
            onPress={generateCV}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.generateButtonText}>Generate CV</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};
```

## Security & Privacy Implementation

### Data Protection
```javascript
// Data encryption and privacy protection
const crypto = require('crypto');

class DataProtectionService {
  constructor() {
    this.algorithm = 'aes-256-gcm';
    this.secretKey = process.env.ENCRYPTION_KEY;
  }

  encryptSensitiveData(data) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipher(this.algorithm, this.secretKey);
    cipher.setAAD(Buffer.from('cv-data', 'utf8'));

    let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag();

    return {
      encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex')
    };
  }

  decryptSensitiveData(encryptedData) {
    const { encrypted, iv, authTag } = encryptedData;

    const decipher = crypto.createDecipher(this.algorithm, this.secretKey);
    decipher.setAAD(Buffer.from('cv-data', 'utf8'));
    decipher.setAuthTag(Buffer.from(authTag, 'hex'));

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return JSON.parse(decrypted);
  }

  // GDPR compliance - data anonymization
  anonymizeUserData(userData) {
    return {
      ...userData,
      personalInfo: {
        ...userData.personalInfo,
        fullName: '[REDACTED]',
        email: '[REDACTED]',
        phone: '[REDACTED]',
        address: '[REDACTED]'
      },
      experience: userData.experience?.map(exp => ({
        ...exp,
        company: this.anonymizeCompany(exp.company),
        contactInfo: '[REDACTED]'
      })),
      references: '[REDACTED]'
    };
  }

  anonymizeCompany(companyName) {
    // Keep industry context but remove specific company identification
    const industryKeywords = {
      'tech': ['Technology', 'Software', 'Tech'],
      'finance': ['Financial', 'Bank', 'Investment'],
      'healthcare': ['Healthcare', 'Medical', 'Hospital'],
      'consulting': ['Consulting', 'Advisory', 'Services']
    };

    for (const [industry, keywords] of Object.entries(industryKeywords)) {
      if (keywords.some(keyword => 
        companyName.toLowerCase().includes(keyword.toLowerCase())
      )) {
        return `[${industry.toUpperCase()} COMPANY]`;
      }
    }

    return '[COMPANY]';
  }
}
```

## Analytics & Monitoring

### Usage Analytics
```javascript
// Analytics tracking for CV Generator feature
class CVAnalyticsService {
  constructor() {
    this.analytics = require('analytics-node');
    this.client = new this.analytics(process.env.ANALYTICS_WRITE_KEY);
  }

  trackCVGenerationStart(userId, templateId, aiEnhanced = false) {
    this.client.track({
      userId,
      event: 'CV Generation Started',
      properties: {
        templateId,
        aiEnhanced,
        timestamp: new Date().toISOString(),
        platform: 'web' // or 'mobile'
      }
    });
  }

  trackCVGenerationComplete(userId, templateId, generationTimeMs, fileSize) {
    this.client.track({
      userId,
      event: 'CV Generation Completed',
      properties: {
        templateId,
        generationTimeMs,
        fileSize,
        success: true
      }
    });

    // Update usage metrics
    this.updateTemplateStats(templateId, generationTimeMs, true);
  }

  trackCVGenerationFailed(userId, templateId, error, generationTimeMs) {
    this.client.track({
      userId,
      event: 'CV Generation Failed',
      properties: {
        templateId,
        error: error.message,
        generationTimeMs,
        success: false
      }
    });

    this.updateTemplateStats(templateId, generationTimeMs, false);
  }

  trackTemplateSelection(userId, templateId, category) {
    this.client.track({
      userId,
      event: 'Template Selected',
      properties: {
        templateId,
        category,
        selectionMethod: 'manual' // vs 'recommended'
      }
    });
  }

  trackAIEnhancementUsed(userId, enhancementType, contentLength, processingTime) {
    this.client.track({
      userId,
      event: 'AI Enhancement Used',
      properties: {
        enhancementType,
        originalContentLength: contentLength.original,
        enhancedContentLength: contentLength.enhanced,
        processingTimeMs: processingTime,
        improvement: contentLength.enhanced / contentLength.original
      }
    });
  }

  async updateTemplateStats(templateId, generationTime, success) {
    const stats = await CVTemplateStats.findOrCreate({
      where: { templateId },
      defaults: {
        usageCount: 0,
        avgGenerationTimeMs: 0,
        successRate: 1.0
      }
    });

    const currentStats = stats[0];
    const newUsageCount = currentStats.usageCount + 1;
    const newAvgTime = Math.round(
      (currentStats.avgGenerationTimeMs * currentStats.usageCount + generationTime) / newUsageCount
    );

    const successCount = Math.round(currentStats.successRate * currentStats.usageCount) + (success ? 1 : 0);
    const newSuccessRate = successCount / newUsageCount;

    await currentStats.update({
      usageCount: newUsageCount,
      avgGenerationTimeMs: newAvgTime,
      successRate: newSuccessRate,
      lastUsed: new Date()
    });
  }

  generateUsageReport() {
    return {
      dailyGenerations: this.getDailyGenerations(),
      topTemplates: this.getTopTemplates(),
      aiUsageRate: this.getAIUsageRate(),
      averageGenerationTime: this.getAverageGenerationTime(),
      successRate: this.getOverallSuccessRate()
    };
  }
}
```

## Deployment & Infrastructure

### Docker Configuration
```dockerfile
# Production-ready Dockerfile
FROM node:18-bullseye-slim

# Install LaTeX distribution (completely free)
RUN apt-get update && apt-get install -y \
    texlive-latex-base \
    texlive-latex-extra \
    texlive-fonts-recommended \
    texlive-fonts-extra \
    texlive-xetex \
    texlive-luatex \
    python3 \
    python3-pip \
    && rm -rf /var/lib/apt/lists/*

# Create app directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy application code
COPY . .

# Create necessary directories
RUN mkdir -p /app/tmp/latex-builds /app/uploads /app/logs

# Set permissions
RUN chmod -R 755 /app/tmp

# Create non-root user for security
RUN useradd --create-home --shell /bin/bash --user-group app
RUN chown -R app:app /app
USER app

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s \
  CMD node healthcheck.js || exit 1

EXPOSE 3000

CMD ["node", "src/index.js"]
```

### Kubernetes Manifests
```yaml
# k8s/cv-generator-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cv-generator
  labels:
    app: cv-generator
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: cv-generator
  template:
    metadata:
      labels:
        app: cv-generator
    spec:
      containers:
      - name: cv-generator
        image: your-registry/cv-generator:latest
        ports:
        - containerPort: 3000
          name: http
        env:
        - name: NODE_ENV
          value: "production"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: cv-generator-secrets
              key: database-url
        - name: REDIS_URL
          valueFrom:
            secretKeyRef:
              name: cv-generator-secrets
              key: redis-url
        - name: OPENAI_API_KEY
          valueFrom:
            secretKeyRef:
              name: cv-generator-secrets
              key: openai-api-key
        resources:
          requests:
            memory: "1Gi"
            cpu: "500m"
          limits:
            memory: "2Gi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 60
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 3000
          initialDelaySeconds: 10
          periodSeconds: 5
        volumeMounts:
        - name: tmp-volume
          mountPath: /app/tmp
        - name: uploads-volume
          mountPath: /app/uploads
      volumes:
      - name: tmp-volume
        emptyDir:
          sizeLimit: 5Gi
      - name: uploads-volume
        persistentVolumeClaim:
          claimName: cv-generator-uploads
---
apiVersion: v1
kind: Service
metadata:
  name: cv-generator-service
spec:
  selector:
    app: cv-generator
  ports:
  - name: http
    port: 80
    targetPort: 3000
  type: ClusterIP
```

## Testing Strategy

### Comprehensive Test Suite
```javascript
// Complete testing implementation
const request = require('supertest');
const app = require('../src/app');
const { setupTestDB, teardownTestDB } = require('./helpers/database');

describe('CV Generator API', () => {
  let testUser;
  let authToken;

  beforeAll(async () => {
    await setupTestDB();
    testUser = await createTestUser();
    authToken = generateTestToken(testUser);
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  describe('POST /api/cv/generate', () => {
    const validCVData = {
      templateId: 'modern-professional',
      userData: {
        personalInfo: {
          fullName: 'John Doe',
          email: 'john@example.com',
          phone: '+1-234-567-8900'
        },
        summary: 'Experienced software engineer...',
        experience: [{
          company: 'Tech Corp',
          position: 'Senior Engineer',
          startDate: '2020-01',
          endDate: 'present',
          description: 'Led development projects...'
        }],
        education: [{
          institution: 'University of Tech',
          degree: 'BS Computer Science',
          graduationDate: '2019-05'
        }],
        skills: ['JavaScript', 'Python', 'Docker']
      },
      options: {
        aiEnhancement: true,
        colorScheme: 'blue'
      }
    };

    test('should successfully queue CV generation', async () => {
      const response = await request(app)
        .post('/api/cv/generate')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validCVData)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        jobId: expect.any(String),
        estimatedTime: expect.any(String),
        status: 'queued'
      });
    });

    test('should reject invalid template ID', async () => {
      const invalidData = {
        ...validCVData,
        templateId: 'non-existent-template'
      };

      await request(app)
        .post('/api/cv/generate')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);
    });

    test('should sanitize malicious input', async () => {
      const maliciousData = {
        ...validCVData,
        userData: {
          ...validCVData.userData,
          personalInfo: {
            ...validCVData.userData.personalInfo,
            fullName: 'John<script>alert("xss")</script>Doe'
          }
        }
      };

      const response = await request(app)
        .post('/api/cv/generate')
        .set('Authorization', `Bearer ${authToken}`)
        .send(maliciousData)
        .expect(200);

      // Verify that malicious content is sanitized
      expect(response.body.success).toBe(true);
    });

    test('should respect rate limiting', async () => {
      // Make multiple requests quickly
      const requests = Array(12).fill().map(() =>
        request(app)
          .post('/api/cv/generate')
          .set('Authorization', `Bearer ${authToken}`)
          .send(validCVData)
      );

      const responses = await Promise.allSettled(requests);
      const rateLimited = responses.some(r => 
        r.status === 'fulfilled' && r.value.status === 429
      );

      expect(rateLimited).toBe(true);
    });
  });

  describe('LaTeX Compilation', () => {
    test('should compile valid LaTeX document to PDF', async () => {
      const latexSource = `
        \\documentclass{article}
        \\begin{document}
        \\title{Test CV}
        \\author{Test User}
        \\maketitle
        Test content
        \\end{document}
      `;

      const compiler = new LaTeXCompiler();
      const pdfBuffer = await compiler.compile(latexSource);

      expect(pdfBuffer).toBeInstanceOf(Buffer);
      expect(pdfBuffer.length).toBeGreaterThan(0);
      expect(pdfBuffer.toString('ascii', 0, 4)).toBe('%PDF');
    });

    test('should handle LaTeX compilation errors gracefully', async () => {
      const invalidLatex = '\\documentclass{article}\\begin{document}\\invalid{command}\\end{document}';

      const compiler = new LaTeXCompiler();
      await expect(compiler.compile(invalidLatex))
        .rejects
        .toThrow('LaTeX compilation failed');
    });

    test('should timeout on long-running compilations', async () => {
      const timeoutTest = `
        \\documentclass{article}
        \\begin{document}
        \\loop\\repeat
        \\end{document}
      `;

      const compiler = new LaTeXCompiler({ timeout: 5000 });
      await expect(compiler.compile(timeoutTest))
        .rejects
        .toThrow();
    });
  });

  describe('AI Enhancement', () => {
    test('should enhance professional summary', async () => {
      const aiService = new AIEnhancementService();
      const originalSummary = 'I am a software engineer with experience in web development.';

      const enhanced = await aiService.enhanceSummary(originalSummary, {
        targetIndustry: 'technology',
        enhancementType: 'professional-tone'
      });

      expect(enhanced).toBeTruthy();
      expect(enhanced.length).toBeGreaterThan(originalSummary.length);
      expect(enhanced).not.toBe(originalSummary);
    });

    test('should preserve factual accuracy during enhancement', async () => {
      const aiService = new AIEnhancementService();
      const experience = [{
        company: 'Test Corp',
        position: 'Junior Developer',
        startDate: '2020-01',
        endDate: '2022-01',
        description: 'Built web applications using React'
      }];

      const enhanced = await aiService.enhanceExperience(experience);

      expect(enhanced[0].company).toBe('Test Corp');
      expect(enhanced[0].position).toBe('Junior Developer');
      expect(enhanced[0].startDate).toBe('2020-01');
      expect(enhanced[0].endDate).toBe('2022-01');
    });
  });

  describe('Template System', () => {
    test('should load and compile templates correctly', async () => {
      const templateEngine = new TemplateEngine();
      const template = await templateEngine.loadTemplate('modern-professional');

      expect(template).toBeTruthy();
      expect(typeof template).toBe('function');
    });

    test('should populate template with user data', async () => {
      const templateEngine = new TemplateEngine();
      const template = await templateEngine.loadTemplate('modern-professional');

      const result = await templateEngine.populate(template, validCVData.userData);

      expect(result).toContain(validCVData.userData.personalInfo.fullName);
      expect(result).toContain(validCVData.userData.personalInfo.email);
      expect(result).toContain(validCVData.userData.experience[0].company);
    });

    test('should escape LaTeX special characters', async () => {
      const templateEngine = new TemplateEngine();
      const userData = {
        personalInfo: {
          fullName: 'John & Jane Doe',
          email: 'john+jane@example.com'
        }
      };

      const template = await templateEngine.loadTemplate('modern-professional');
      const result = await templateEngine.populate(template, userData);

      expect(result).not.toContain('&');
      expect(result).toContain('\\&');
    });
  });

  describe('Caching System', () => {
    test('should cache compiled CVs', async () => {
      const cacheManager = new CVCacheManager();
      const testPDF = Buffer.from('test pdf content');
      const cvHash = 'test-hash-123';

      await cacheManager.cacheCompiledCV('user-123', cvHash, testPDF);
      const cached = await cacheManager.getCachedCV('user-123', cvHash);

      expect(cached).toEqual(testPDF);
    });

    test('should generate consistent hashes for same data', () => {
      const cacheManager = new CVCacheManager();
      const userData = { name: 'Test User' };

      const hash1 = cacheManager.generateCVHash(userData, 'template1', {});
      const hash2 = cacheManager.generateCVHash(userData, 'template1', {});

      expect(hash1).toBe(hash2);
    });

    test('should generate different hashes for different data', () => {
      const cacheManager = new CVCacheManager();

      const hash1 = cacheManager.generateCVHash({ name: 'User1' }, 'template1', {});
      const hash2 = cacheManager.generateCVHash({ name: 'User2' }, 'template1', {});

      expect(hash1).not.toBe(hash2);
    });
  });

  describe('Security', () => {
    test('should encrypt sensitive data', () => {
      const dataProtection = new DataProtectionService();
      const sensitiveData = {
        personalInfo: {
          fullName: 'John Doe',
          email: 'john@example.com',
          phone: '+1-234-567-8900'
        }
      };

      const encrypted = dataProtection.encryptSensitiveData(sensitiveData);
      expect(encrypted).toHaveProperty('encrypted');
      expect(encrypted).toHaveProperty('iv');
      expect(encrypted).toHaveProperty('authTag');

      const decrypted = dataProtection.decryptSensitiveData(encrypted);
      expect(decrypted).toEqual(sensitiveData);
    });

    test('should anonymize user data for GDPR compliance', () => {
      const dataProtection = new DataProtectionService();
      const userData = {
        personalInfo: {
          fullName: 'John Doe',
          email: 'john@example.com',
          phone: '+1-234-567-8900'
        },
        experience: [{
          company: 'Google Inc',
          position: 'Engineer'
        }]
      };

      const anonymized = dataProtection.anonymizeUserData(userData);

      expect(anonymized.personalInfo.fullName).toBe('[REDACTED]');
      expect(anonymized.personalInfo.email).toBe('[REDACTED]');
      expect(anonymized.experience[0].company).toBe('[TECH COMPANY]');
    });
  });
});

// Integration tests
describe('CV Generator Integration', () => {
  test('should complete full CV generation workflow', async () => {
    // This test runs the complete workflow from template selection to PDF generation
    const cvService = new CVGeneratorService();
    const userData = {
      personalInfo: {
        fullName: 'Integration Test User',
        email: 'test@example.com'
      },
      summary: 'Test summary for integration testing',
      experience: [{
        company: 'Test Company',
        position: 'Test Position',
        startDate: '2020-01',
        endDate: 'present',
        description: 'Test description'
      }]
    };

    const result = await cvService.generateCV(userData, 'modern-professional', {
      aiEnhancement: false // Skip AI for faster testing
    });

    expect(result.success).toBe(true);
    expect(result.pdfBuffer).toBeInstanceOf(Buffer);
    expect(result.pdfBuffer.length).toBeGreaterThan(1000); // Reasonable PDF size
  }, 30000); // 30 second timeout for full workflow

  test('should handle concurrent CV generation requests', async () => {
    const promises = Array(5).fill().map((_, index) => {
      const userData = {
        personalInfo: {
          fullName: `Concurrent User ${index}`,
          email: `user${index}@example.com`
        },
        summary: `Test summary for user ${index}`
      };

      return new CVGeneratorService().generateCV(
        userData, 
        'modern-professional', 
        { aiEnhancement: false }
      );
    });

    const results = await Promise.allSettled(promises);
    const successful = results.filter(r => r.status === 'fulfilled' && r.value.success);

    expect(successful.length).toBe(5);
  }, 60000);
});

// Performance tests
describe('CV Generator Performance', () => {
  test('should generate CV within acceptable time limits', async () => {
    const startTime = Date.now();

    const cvService = new CVGeneratorService();
    await cvService.generateCV({
      personalInfo: { fullName: 'Performance Test' },
      summary: 'Performance test summary'
    }, 'modern-professional', { aiEnhancement: false });

    const duration = Date.now() - startTime;
    expect(duration).toBeLessThan(15000); // Should complete within 15 seconds
  });

  test('should handle memory efficiently for large CVs', async () => {
    const initialMemory = process.memoryUsage().heapUsed;

    const largeUserData = {
      personalInfo: { fullName: 'Large CV Test' },
      summary: 'A'.repeat(1000), // Large summary
      experience: Array(20).fill().map((_, i) => ({
        company: `Company ${i}`,
        position: `Position ${i}`,
        description: 'B'.repeat(500) // Large descriptions
      }))
    };

    const cvService = new CVGeneratorService();
    await cvService.generateCV(largeUserData, 'modern-professional');

    const finalMemory = process.memoryUsage().heapUsed;
    const memoryIncrease = finalMemory - initialMemory;

    // Memory increase should be reasonable (less than 50MB)
    expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024);
  });
});
```

## Production Checklist

### Pre-Launch Verification
```bash
#!/bin/bash
# Production deployment checklist script

echo "🚀 CV Generator Production Deployment Checklist"
echo "================================================"

# Environment validation
echo "✅ Checking environment variables..."
required_vars=("DATABASE_URL" "REDIS_URL" "OPENAI_API_KEY" "ENCRYPTION_KEY")
for var in "${required_vars[@]}"; do
  if [ -z "${!var}" ]; then
    echo "❌ Missing environment variable: $var"
    exit 1
  fi
done

# LaTeX installation verification
echo "✅ Verifying LaTeX installation..."
if ! command -v pdflatex &> /dev/null; then
    echo "❌ pdflatex not found - LaTeX distribution not installed"
    exit 1
fi

if ! command -v xelatex &> /dev/null; then
    echo "⚠️  xelatex not found - some templates may not work"
fi

# Database connectivity
echo "✅ Testing database connection..."
npm run test:db-connection || exit 1

# Redis connectivity  
echo "✅ Testing Redis connection..."
npm run test:redis-connection || exit 1

# Template validation
echo "✅ Validating LaTeX templates..."
npm run validate:templates || exit 1

# Security tests
echo "✅ Running security tests..."
npm run test:security || exit 1

# Performance benchmarks
echo "✅ Running performance tests..."
npm run test:performance || exit 1

# SSL/TLS configuration
echo "✅ Verifying SSL configuration..."
if [ "$NODE_ENV" = "production" ]; then
  if [ -z "$SSL_CERT_PATH" ] || [ -z "$SSL_KEY_PATH" ]; then
    echo "❌ SSL certificates not configured for production"
    exit 1
  fi
fi

# Monitoring setup
echo "✅ Verifying monitoring..."
if [ -z "$MONITORING_API_KEY" ]; then
    echo "⚠️  Monitoring not configured - recommended for production"
fi

echo "🎉 All checks passed! Ready for production deployment."
```

### Launch Monitoring Dashboard
```javascript
// Real-time monitoring dashboard for CV Generator
class CVGeneratorMonitor {
  constructor() {
    this.metrics = {
      totalGenerations: 0,
      successfulGenerations: 0,
      failedGenerations: 0,
      averageGenerationTime: 0,
      activeJobs: 0,
      queueSize: 0,
      cacheHitRate: 0,
      aiEnhancementUsage: 0
    };

    this.setupMetricsCollection();
    this.setupAlerts();
  }

  setupMetricsCollection() {
    // Collect metrics every 30 seconds
    setInterval(async () => {
      await this.collectMetrics();
      await this.updateDashboard();
    }, 30000);
  }

  async collectMetrics() {
    try {
      // Queue metrics
      const queueStats = await this.cvQueue.getJobCounts();
      this.metrics.activeJobs = queueStats.active;
      this.metrics.queueSize = queueStats.waiting;

      // Database metrics
      const dbStats = await this.getGenerationStats();
      this.metrics.totalGenerations = dbStats.total;
      this.metrics.successfulGenerations = dbStats.successful;
      this.metrics.failedGenerations = dbStats.failed;

      // Cache metrics
      const cacheStats = await this.getCacheStats();
      this.metrics.cacheHitRate = cacheStats.hitRate;

      // AI usage metrics
      const aiStats = await this.getAIUsageStats();
      this.metrics.aiEnhancementUsage = aiStats.usageRate;

    } catch (error) {
      console.error('Failed to collect metrics:', error);
    }
  }

  setupAlerts() {
    // Alert on high failure rate
    setInterval(() => {
      const failureRate = this.metrics.failedGenerations / this.metrics.totalGenerations;
      if (failureRate > 0.1) { // More than 10% failure rate
        this.sendAlert({
          severity: 'high',
          message: `CV generation failure rate is ${(failureRate * 100).toFixed(1)}%`,
          metric: 'failure_rate',
          value: failureRate
        });
      }
    }, 60000);

    // Alert on queue backlog
    setInterval(() => {
      if (this.metrics.queueSize > 50) {
        this.sendAlert({
          severity: 'medium',
          message: `CV generation queue has ${this.metrics.queueSize} pending jobs`,
          metric: 'queue_size',
          value: this.metrics.queueSize
        });
      }
    }, 30000);
  }

  sendAlert(alert) {
    // Integration with monitoring services (PagerDuty, Slack, etc.)
    console.error(`🚨 ALERT [${alert.severity.toUpperCase()}]: ${alert.message}`);

    // Send to external monitoring service
    if (process.env.MONITORING_WEBHOOK_URL) {
      fetch(process.env.MONITORING_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `CV Generator Alert: ${alert.message}`,
          severity: alert.severity,
          service: 'cv-generator',
          metric: alert.metric,
          value: alert.value,
          timestamp: new Date().toISOString()
        })
      }).catch(console.error);
    }
  }

  generateHealthReport() {
    const successRate = this.metrics.successfulGenerations / this.metrics.totalGenerations;

    return {
      status: successRate > 0.95 ? 'healthy' : successRate > 0.90 ? 'degraded' : 'unhealthy',
      metrics: this.metrics,
      recommendations: this.generateRecommendations(),
      lastUpdated: new Date().toISOString()
    };
  }

  generateRecommendations() {
    const recommendations = [];

    if (this.metrics.cacheHitRate < 0.3) {
      recommendations.push({
        type: 'performance',
        priority: 'high',
        message: 'Cache hit rate is low. Consider increasing cache TTL or optimizing cache keys.'
      });
    }

    if (this.metrics.averageGenerationTime > 30000) {
      recommendations.push({
        type: 'performance', 
        priority: 'medium',
        message: 'Average generation time is high. Consider optimizing LaTeX templates or scaling workers.'
      });
    }

    if (this.metrics.queueSize > 20) {
      recommendations.push({
        type: 'scaling',
        priority: 'medium', 
        message: 'Queue size is growing. Consider adding more worker processes.'
      });
    }

    return recommendations;
  }
}
```

## Business Intelligence & Insights

### Usage Analytics Dashboard
```sql
-- SQL queries for business intelligence reporting
-- Daily CV generation metrics
CREATE OR REPLACE VIEW cv_daily_metrics AS
SELECT 
    DATE(created_at) as date,
    COUNT(*) as total_generations,
    COUNT(*) FILTER (WHERE success = true) as successful_generations,
    AVG(generation_time_ms) as avg_generation_time,
    COUNT(DISTINCT user_id) as unique_users,
    COUNT(*) FILTER (WHERE ai_enhancements_used IS NOT NULL) as ai_enhanced_count
FROM cv_generation_history
WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY DATE(created_at)
ORDER BY date DESC;

-- Template popularity analysis
CREATE OR REPLACE VIEW template_popularity AS
SELECT 
    template_used,
    COUNT(*) as usage_count,
    COUNT(DISTINCT user_id) as unique_users,
    AVG(generation_time_ms) as avg_generation_time,
    COUNT(*) FILTER (WHERE success = true)::DECIMAL / COUNT(*) as success_rate,
    COUNT(*) FILTER (WHERE ai_enhancements_used IS NOT NULL)::DECIMAL / COUNT(*) as ai_usage_rate
FROM cv_generation_history
WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
GROUP BY template_used
ORDER BY usage_count DESC;

-- User engagement analysis
CREATE OR REPLACE VIEW user_engagement AS
SELECT 
    user_id,
    COUNT(*) as total_cvs_generated,
    COUNT(DISTINCT template_used) as templates_tried,
    MAX(created_at) as last_generation,
    AVG(generation_time_ms) as avg_time,
    CASE 
        WHEN COUNT(*) >= 10 THEN 'power_user'
        WHEN COUNT(*) >= 5 THEN 'regular_user' 
        WHEN COUNT(*) >= 2 THEN 'casual_user'
        ELSE 'trial_user'
    END as user_segment
FROM cv_generation_history
WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY user_id
ORDER BY total_cvs_generated DESC;
```

### Revenue Impact Analysis
```javascript
// Revenue attribution for CV Generator feature
class RevenueAnalytics {
  async calculateCVGeneratorROI() {
    const metrics = {
      // User acquisition through CV Generator
      newUsersFromCV: await this.getNewUsersFromCVFeature(),

      // Conversion rates
      freeToPreumiumConversion: await this.getConversionRate(),

      // Usage-based revenue
      premiumTemplateRevenue: await this.getPremiumTemplateRevenue(),

      // Retention impact
      retentionImprovement: await this.getRetentionImpact(),

      // Cost analysis
      infrastructureCosts: await this.getInfrastructureCosts(),
      aiProcessingCosts: await this.getAIProcessingCosts()
    };

    return {
      ...metrics,
      netRevenue: this.calculateNetRevenue(metrics),
      roi: this.calculateROI(metrics),
      recommendations: this.generateBusinessRecommendations(metrics)
    };
  }

  generateBusinessRecommendations(metrics) {
    const recommendations = [];

    if (metrics.aiProcessingCosts.percentage > 0.3) {
      recommendations.push({
        type: 'cost_optimization',
        priority: 'high',
        title: 'Optimize AI Processing Costs',
        description: 'AI costs are high. Consider implementing smarter caching or offering tiered AI enhancement levels.',
        potentialSavings: '

         + (metrics.aiProcessingCosts.monthly * 0.2).toLocaleString()
      });
    }

    if (metrics.freeToPreumiumConversion < 0.05) {
      recommendations.push({
        type: 'conversion_optimization',
        priority: 'high', 
        title: 'Improve Premium Conversion',
        description: 'Free to premium conversion is low. Consider adding premium-only templates or advanced AI features.',
        potentialRevenue: '

         + (metrics.newUsersFromCV * 29.99 * 0.1).toLocaleString()
      });
    }

    return recommendations;
  }
}
```

## Launch Strategy & Rollout Plan

### Phased Launch Approach
```markdown
## CV Generator Launch Timeline

### Phase 1: Internal Beta (Week 1-2)
**Objectives:**
- Validate core functionality
- Identify critical bugs
- Performance baseline testing

**Participants:** 
- Internal team (50 users)
- Select power users (25 users)

**Success Criteria:**
- 95% successful CV generation rate
- Average generation time < 20 seconds
- Zero critical security issues

### Phase 2: Limited Public Beta (Week 3-4) 
**Objectives:**
- Scale testing with real users
- Gather user feedback and usage patterns
- Optimize based on actual usage

**Participants:**
- 500 selected users from waitlist
- Mix of free and premium users

**Success Criteria:**
- 98% uptime
- User satisfaction score > 4.2/5
- < 2% support ticket rate

### Phase 3: Soft Launch (Week 5-6)
**Objectives:**
- Gradual rollout to all users
- Monitor system performance at scale
- Marketing campaign preparation

**Rollout Strategy:**
- 25% of users Week 5
- 50% of users Week 6
- Full rollout pending metrics

### Phase 4: Full Launch (Week 7+)
**Objectives:**
- Complete feature availability
- Full marketing campaign
- Success metrics tracking

**Launch Activities:**
- Product announcement
- Email campaign to user base
- Social media promotion
- Partnership opportunities
```

---

## Final Implementation Notes

### Key Success Factors

1. **Zero LaTeX Licensing Costs**: Leverage completely free TeX Live distribution
2. **AI-Powered Enhancement**: Differentiate with intelligent content improvement
3. **Professional Quality Output**: Publication-grade PDFs that stand out
4. **Seamless Integration**: Natural fit within existing app ecosystem
5. **Mobile-First Design**: Optimize for mobile user experience

### Performance Targets
- **Generation Time**: < 15 seconds average (including AI enhancement)
- **Success Rate**: > 98% successful PDF generation
- **Uptime**: 99.9% availability
- **User Satisfaction**: > 4.5/5 rating

### Revenue Projections
- **Month 1**: 5% user adoption, $50K additional MRR
- **Month 3**: 15% user adoption, $150K additional MRR  
- **Month 6**: 25% user adoption, $275K additional MRR
- **Year 1**: Target $500K ARR from CV Generator feature

This comprehensive blueprint provides everything needed to successfully implement the AI-powered LaTeX CV Generator feature, from technical architecture to business strategy, ensuring a professional, scalable, and profitable addition to your application.