# BookBridge Tier Branding & Color System

## Subscription Tier Colors

Each subscription tier has a distinct color palette to create visual hierarchy and brand recognition throughout the platform.

### Color Definitions

#### Free Tier
- **Primary Color**: `#6B7280` (Gray-500)
- **Light Variant**: `#F3F4F6` (Gray-100)
- **Dark Variant**: `#374151` (Gray-700)
- **Accent**: `#9CA3AF` (Gray-400)
- **Theme**: Simple, approachable, foundation

#### Reader Tier
- **Primary Color**: `#3B82F6` (Blue-500)
- **Light Variant**: `#DBEAFE` (Blue-100)
- **Dark Variant**: `#1D4ED8` (Blue-700)
- **Accent**: `#60A5FA` (Blue-400)
- **Theme**: Discovery, exploration, knowledge

#### Author Tier
- **Primary Color**: `#10B981` (Emerald-500)
- **Light Variant**: `#D1FAE5` (Emerald-100)
- **Dark Variant**: `#047857` (Emerald-700)
- **Accent**: `#34D399` (Emerald-400)
- **Theme**: Creation, growth, productivity

#### Self-Publisher Tier
- **Primary Color**: `#F59E0B` (Amber-500)
- **Light Variant**: `#FEF3C7` (Amber-100)
- **Dark Variant**: `#D97706` (Amber-600)
- **Accent**: `#FBBF24` (Amber-400)
- **Theme**: Business, monetization, success

#### Publisher Tier
- **Primary Color**: `#8B5CF6` (Violet-500)
- **Light Variant**: `#EDE9FE` (Violet-100)
- **Dark Variant**: `#7C3AED` (Violet-600)
- **Accent**: `#A78BFA` (Violet-400)
- **Theme**: Enterprise, leadership, premium

#### Founding Member
- **Primary Color**: `#F59E0B` (Gold/Amber-500)
- **Light Variant**: `#FEF3C7` (Gold-100)
- **Dark Variant**: `#D97706` (Gold-600)
- **Accent**: `#FBBF24` (Gold-400)
- **Special**: Gold gradient with purple accents
- **Theme**: Legacy, exclusivity, gratitude

#### Platform Owner
- **Primary Color**: `#DC2626` (Red-600)
- **Light Variant**: `#FEE2E2` (Red-100)
- **Dark Variant**: `#991B1B` (Red-800)
- **Accent**: `#F87171` (Red-400)
- **Theme**: Authority, control, administration

## CSS Variables Implementation

```css
:root {
  /* Free Tier */
  --tier-free-primary: #6B7280;
  --tier-free-light: #F3F4F6;
  --tier-free-dark: #374151;
  --tier-free-accent: #9CA3AF;
  
  /* Reader Tier */
  --tier-reader-primary: #3B82F6;
  --tier-reader-light: #DBEAFE;
  --tier-reader-dark: #1D4ED8;
  --tier-reader-accent: #60A5FA;
  
  /* Author Tier */
  --tier-author-primary: #10B981;
  --tier-author-light: #D1FAE5;
  --tier-author-dark: #047857;
  --tier-author-accent: #34D399;
  
  /* Self-Publisher Tier */
  --tier-self-publisher-primary: #F59E0B;
  --tier-self-publisher-light: #FEF3C7;
  --tier-self-publisher-dark: #D97706;
  --tier-self-publisher-accent: #FBBF24;
  
  /* Publisher Tier */
  --tier-publisher-primary: #8B5CF6;
  --tier-publisher-light: #EDE9FE;
  --tier-publisher-dark: #7C3AED;
  --tier-publisher-accent: #A78BFA;
  
  /* Founding Member */
  --tier-founding-primary: #F59E0B;
  --tier-founding-light: #FEF3C7;
  --tier-founding-dark: #D97706;
  --tier-founding-accent: #FBBF24;
  --tier-founding-special: linear-gradient(135deg, #F59E0B, #8B5CF6);
  
  /* Platform Owner */
  --tier-platform-owner-primary: #DC2626;
  --tier-platform-owner-light: #FEE2E2;
  --tier-platform-owner-dark: #991B1B;
  --tier-platform-owner-accent: #F87171;
}
```

## Tier Icons & Symbols

- **Free**: 🌱 (Growth potential)
- **Reader**: 📚 (Knowledge)
- **Author**: ✍️ (Creation)
- **Self-Publisher**: 💼 (Business)
- **Publisher**: 👑 (Leadership)
- **Founding Member**: 🌟 (Legacy)
- **Platform Owner**: ⚡ (Power)

## Usage Guidelines

### Navigation Elements
- Use primary color for active/selected states
- Use light variant for hover states
- Use accent color for badges and counters

### Status Messages
- Primary color for text
- Light variant for backgrounds
- Dark variant for borders and emphasis

### Upgrade Prompts
- Target tier color for call-to-action buttons
- Consistent color progression showing upgrade path

### Accessibility
- All color combinations meet WCAG 2.1 AA contrast requirements
- Color is never the only indicator of tier status
- Icons and text labels supplement color coding

## Brand Personality by Tier

- **Free**: Welcoming, encouraging, growth-oriented
- **Reader**: Curious, explorative, knowledge-seeking
- **Author**: Creative, productive, artistic
- **Self-Publisher**: Professional, ambitious, business-minded
- **Publisher**: Sophisticated, strategic, influential
- **Founding Member**: Prestigious, grateful, exclusive
- **Platform Owner**: Authoritative, comprehensive, powerful