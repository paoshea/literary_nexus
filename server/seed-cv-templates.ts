import { db } from './db';
import { cvTemplates } from '@shared/schema';
import { eq } from 'drizzle-orm';

const literaryTemplates = [
  {
    templateKey: 'author_professional',
    name: 'Author Professional',
    description: 'Elegant CV template for published authors highlighting literary works, awards, and speaking engagements',
    category: 'literary',
    subscriptionTier: 'free',
    literaryFocus: true,
    sections: ['personal_info', 'summary', 'publications', 'awards', 'speaking_engagements', 'media_appearances'],
    customizationOptions: {
      colors: ['#2C3E50', '#D4A574', '#8B4513', '#1A1A1A'],
      fonts: ['Garamond', 'Palatino', 'Georgia'],
      layouts: ['single_column', 'two_column']
    },
    latexTemplate: `% Author Professional CV Template
\\\\documentclass[11pt,a4paper]{article}
\\\\usepackage[margin=1in]{geometry}
\\\\usepackage{titlesec}
\\\\usepackage{enumitem}
\\\\usepackage{hyperref}

\\\\titleformat{\\\\section}{\\\\large\\\\bfseries}{}{0em}{}[\\\\titlerule]
\\\\setlist[itemize]{leftmargin=*}

\\\\begin{document}

\\\\begin{center}
  {\\\\huge\\\\bfseries {{fullName}}} \\\\\\\\[0.5em]
  {{email}} | {{phone}} | {{location}} \\\\\\\\
  {{website}} | {{linkedin}}
\\\\end{center}

\\\\section*{Professional Summary}
{{summary}}

\\\\section*{Published Works}
{{publications}}

\\\\section*{Awards \\\\& Recognition}
{{awards}}

\\\\section*{Professional Experience}
{{experience}}

\\\\section*{Education}
{{education}}

\\\\section*{Skills}
{{skills}}

\\\\end{document}`,
    thumbnailUrl: '/cv-templates/author-professional.png',
    isActive: true,
  },
  {
    templateKey: 'academic_literary',
    name: 'Academic Literary',
    description: 'Academic CV template for literary scholars, researchers, and educators',
    category: 'academic',
    subscriptionTier: 'reader',
    literaryFocus: true,
    sections: ['personal_info', 'summary', 'education', 'publications', 'research', 'teaching', 'conferences', 'awards'],
    customizationOptions: {
      colors: ['#0F4C81', '#2C5282', '#1A365D'],
      fonts: ['Times New Roman', 'Palatino', 'Book Antiqua'],
      layouts: ['single_column']
    },
    latexTemplate: `% Academic Literary CV Template
\\\\documentclass[11pt,a4paper]{article}
\\\\usepackage[margin=0.75in]{geometry}
\\\\usepackage{titlesec}
\\\\usepackage{enumitem}

\\\\begin{document}
{{fullName}} - Academic CV
{{content}}
\\\\end{document}`,
    thumbnailUrl: '/cv-templates/academic-literary.png',
    isActive: true,
  },
  {
    templateKey: 'publisher_executive',
    name: 'Publisher Executive',
    description: 'Professional CV template for publishing executives, editors, and industry leaders',
    category: 'business',
    subscriptionTier: 'author',
    literaryFocus: true,
    sections: ['personal_info', 'summary', 'experience', 'achievements', 'publications', 'education', 'skills'],
    customizationOptions: {
      colors: ['#1A1A1A', '#D4A574', '#8B7355'],
      fonts: ['Helvetica', 'Arial', 'Calibri'],
      layouts: ['two_column', 'single_column']
    },
    latexTemplate: `% Publisher Executive CV Template
\\\\documentclass[11pt,a4paper]{article}
\\\\usepackage[margin=1in]{geometry}
\\\\begin{document}
{{fullName}} - Executive CV
{{content}}
\\\\end{document}`,
    thumbnailUrl: '/cv-templates/publisher-executive.png',
    isActive: true,
  },
  {
    templateKey: 'creative_writer',
    name: 'Creative Writer',
    description: 'Modern CV template for creative writers, freelancers, and content creators',
    category: 'creative',
    subscriptionTier: 'author',
    literaryFocus: true,
    sections: ['personal_info', 'summary', 'publications', 'portfolio', 'clients', 'awards', 'skills'],
    customizationOptions: {
      colors: ['#6B46C1', '#805AD5', '#9F7AEA', '#D4A574'],
      fonts: ['Merriweather', 'Lora', 'Playfair Display'],
      layouts: ['creative_grid', 'single_column']
    },
    latexTemplate: `% Creative Writer CV Template
\\\\documentclass[11pt,a4paper]{article}
\\\\usepackage[margin=1in]{geometry}
\\\\begin{document}
{{fullName}} - Creative Portfolio
{{content}}
\\\\end{document}`,
    thumbnailUrl: '/cv-templates/creative-writer.png',
    isActive: true,
  },
  {
    templateKey: 'literary_editor',
    name: 'Literary Editor',
    description: 'Professional CV template for literary editors, proofreaders, and manuscript evaluators',
    category: 'literary',
    subscriptionTier: 'self_publisher',
    literaryFocus: true,
    sections: ['personal_info', 'summary', 'experience', 'editing_projects', 'publications', 'education', 'skills'],
    customizationOptions: {
      colors: ['#2D3748', '#4A5568', '#718096'],
      fonts: ['Garamond', 'Baskerville', 'Caslon'],
      layouts: ['single_column', 'two_column']
    },
    latexTemplate: `% Literary Editor CV Template
\\\\documentclass[11pt,a4paper]{article}
\\\\usepackage[margin=1in]{geometry}
\\\\begin{document}
{{fullName}} - Editorial CV
{{content}}
\\\\end{document}`,
    thumbnailUrl: '/cv-templates/literary-editor.png',
    isActive: true,
  },
  {
    templateKey: 'self_publisher_pro',
    name: 'Self-Publisher Pro',
    description: 'Comprehensive CV template for independent authors and self-publishing entrepreneurs',
    category: 'business',
    subscriptionTier: 'self_publisher',
    literaryFocus: true,
    sections: ['personal_info', 'summary', 'publications', 'sales_achievements', 'marketing', 'awards', 'skills'],
    customizationOptions: {
      colors: ['#D4A574', '#8B7355', '#A0826D'],
      fonts: ['Playfair Display', 'Merriweather', 'Libre Baskerville'],
      layouts: ['two_column', 'modern_grid']
    },
    latexTemplate: `% Self-Publisher Pro CV Template
\\\\documentclass[11pt,a4paper]{article}
\\\\usepackage[margin=1in]{geometry}
\\\\begin{document}
{{fullName}} - Publishing Portfolio
{{content}}
\\\\end{document}`,
    thumbnailUrl: '/cv-templates/self-publisher-pro.png',
    isActive: true,
  },
];

export async function seedCVTemplates() {
  console.log('🌱 Starting CV template seeding...');

  try {
    for (const template of literaryTemplates) {
      const existing = await db
        .select()
        .from(cvTemplates)
        .where(eq(cvTemplates.templateKey, template.templateKey))
        .limit(1);

      if (existing.length === 0) {
        await db.insert(cvTemplates).values(template);
        console.log(`✅ Created template: ${template.name}`);
      } else {
        console.log(`⏭️  Template already exists: ${template.name}`);
      }
    }

    console.log('✨ CV template seeding completed!');
    console.log(`📊 Total templates: ${literaryTemplates.length}`);
  } catch (error) {
    console.error('❌ Error seeding CV templates:', error);
    throw error;
  }
}

// Run the seed if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedCVTemplates()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}