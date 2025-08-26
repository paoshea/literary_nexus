import { useState, useEffect } from 'react';
import { useRoute } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft, BookOpen, Users, PenTool, Building2 } from 'lucide-react';
import { Link } from 'wouter';

interface DocumentationViewerProps {
  docPath: string;
}

export function DocumentationViewer({ docPath }: DocumentationViewerProps) {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  const getDocumentInfo = (path: string) => {
    switch (path) {
      case '/docs/READER.md':
        return {
          title: 'Reader Guide',
          icon: BookOpen,
          description: 'Complete reader journey documentation with mobile navigation recommendations and future enhancements',
          color: 'text-blue-600',
          gradientBg: 'from-blue-500 to-blue-600',
          gradientText: 'from-blue-600 to-blue-700',
          pageGradient: 'from-blue-50 via-white to-blue-100 dark:from-blue-950 dark:via-gray-900 dark:to-blue-950'
        };
      case '/docs/AUTHOR.md':
        return {
          title: 'Author Guide',
          icon: PenTool,
          description: 'Comprehensive author experience analysis including writing tools, gamification, and publishing workflow',
          color: 'text-green-600',
          gradientBg: 'from-green-500 to-green-600',
          gradientText: 'from-green-600 to-green-700',
          pageGradient: 'from-green-50 via-white to-green-100 dark:from-green-950 dark:via-gray-900 dark:to-green-950'
        };
      case '/docs/features/completed/monetization/SELF_PUBLISHER.md':
        return {
          title: 'Self-Publisher Guide',
          icon: Users,
          description: 'Business-focused documentation covering marketplace features, revenue optimization, and marketing automation',
          color: 'text-orange-600',
          gradientBg: 'from-orange-500 to-red-600',
          gradientText: 'from-orange-600 to-red-600',
          pageGradient: 'from-orange-50 via-white to-red-50 dark:from-orange-950 dark:via-gray-900 dark:to-red-950'
        };
      case '/docs/features/completed/monetization/PUBLISHER.md':
        return {
          title: 'Publisher Guide',
          icon: Building2,
          description: 'Enterprise-grade organizational management, manuscript review workflows, and business intelligence features',
          color: 'text-orange-600',
          gradientBg: 'from-orange-500 to-red-600',
          gradientText: 'from-orange-600 to-red-600',
          pageGradient: 'from-orange-50 via-white to-red-50 dark:from-orange-950 dark:via-gray-900 dark:to-red-950'
        };
      default:
        return {
          title: 'Documentation',
          icon: BookOpen,
          description: 'Platform documentation',
          color: 'text-gray-600',
          gradientBg: 'from-gray-500 to-gray-600',
          gradientText: 'from-gray-600 to-gray-700',
          pageGradient: 'from-gray-50 via-white to-gray-100 dark:from-gray-950 dark:via-gray-900 dark:to-gray-800'
        };
    }
  };

  useEffect(() => {
    const fetchDocumentation = async () => {
      try {
        setLoading(true);
        const response = await fetch(docPath);
        if (!response.ok) {
          throw new Error(`Failed to load documentation: ${response.status}`);
        }
        const text = await response.text();
        setContent(text);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load documentation');
      } finally {
        setLoading(false);
      }
    };

    fetchDocumentation();
  }, [docPath]);

  const docInfo = getDocumentInfo(docPath);
  const IconComponent = docInfo.icon;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="p-8">
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600 dark:text-gray-300">Loading documentation...</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Link href="/">
                  <Button variant="outline" size="sm">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Home
                  </Button>
                </Link>
                <div className="flex items-center gap-2">
                  <IconComponent className={`w-6 h-6 ${docInfo.color}`} />
                  <CardTitle className="text-red-600">Error Loading Documentation</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-red-600 mb-4">{error}</p>
              <p className="text-gray-600 dark:text-gray-300">
                The documentation file could not be loaded. Please try again later or contact support.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const renderMarkdownContent = (text: string) => {
    const lines = text.split('\n');
    let inCodeBlock = false;
    let inList = false;
    
    return lines.map((line, index) => {
      // Handle code blocks
      if (line.startsWith('```')) {
        inCodeBlock = !inCodeBlock;
        return null; // Don't render the ``` lines
      }
      
      if (inCodeBlock) {
        return (
          <pre key={index} className="bg-gray-100 dark:bg-gray-800 p-3 text-xs md:text-sm font-mono overflow-x-auto rounded-lg border whitespace-pre-wrap break-all md:break-normal">
            <code className="block text-gray-900 dark:text-gray-100">{line}</code>
          </pre>
        );
      }
      
      // Handle headers with consistent dark text for visibility and mobile optimization
      if (line.startsWith('# ')) {
        return (
          <h1 key={index} className="text-xl md:text-3xl font-bold text-gray-900 dark:text-white mt-6 md:mt-8 mb-3 md:mb-4 scroll-mt-20 break-words">
            {line.substring(2)}
          </h1>
        );
      }
      
      if (line.startsWith('## ')) {
        return (
          <h2 key={index} className="text-lg md:text-2xl font-semibold text-gray-900 dark:text-white mt-5 md:mt-6 mb-2 md:mb-3 scroll-mt-16 break-words">
            {line.substring(3)}
          </h2>
        );
      }
      
      if (line.startsWith('### ')) {
        return (
          <h3 key={index} className="text-base md:text-xl font-medium text-gray-900 dark:text-white mt-4 mb-2 scroll-mt-12 break-words">
            {line.substring(4)}
          </h3>
        );
      }
      
      if (line.startsWith('#### ')) {
        return (
          <h4 key={index} className="text-sm md:text-lg font-medium text-gray-900 dark:text-white mt-3 mb-2 break-words">
            {line.substring(5)}
          </h4>
        );
      }
      
      // Handle lists
      if (line.startsWith('- ') || line.match(/^\d+\. /)) {
        if (!inList) {
          inList = true;
        }
        const content = line.startsWith('- ') ? line.substring(2) : line.replace(/^\d+\. /, '');
        const processedContent = content
          .replace(/\*\*(.*?)\*\*/g, '<strong class="text-gray-900 dark:text-white font-bold">$1</strong>')
          .replace(/\*(.*?)\*/g, '<em class="text-gray-800 dark:text-gray-100">$1</em>')
          .replace(/`(.*?)`/g, '<code class="bg-orange-50 dark:bg-gray-700 text-orange-900 dark:text-orange-200 px-2 py-1 rounded text-xs md:text-sm font-mono border">$1</code>');
        
        return (
          <li key={index} className="ml-3 md:ml-6 text-gray-900 dark:text-gray-100 mb-3 text-sm md:text-base leading-relaxed font-medium" 
              dangerouslySetInnerHTML={{ __html: processedContent }} />
        );
      } else {
        inList = false;
      }
      
      // Handle empty lines
      if (line.trim() === '') {
        return <div key={index} className="mb-2" />;
      }
      
      // Handle regular paragraphs with high contrast colors and mobile optimization
      const processedLine = line
        .replace(/\*\*(.*?)\*\*/g, '<strong class="text-gray-900 dark:text-white font-bold">$1</strong>')
        .replace(/\*(.*?)\*/g, '<em class="text-gray-800 dark:text-gray-100">$1</em>')
        .replace(/`(.*?)`/g, '<code class="bg-orange-50 dark:bg-gray-700 text-orange-900 dark:text-orange-200 px-2 py-1 rounded text-xs md:text-sm font-mono border">$1</code>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-orange-600 dark:text-orange-400 underline hover:text-orange-800 dark:hover:text-orange-300 font-semibold break-words">$1</a>');
      
      return (
        <p key={index} className="text-gray-900 dark:text-gray-100 mb-4 text-sm md:text-base leading-relaxed break-words font-medium" 
           dangerouslySetInnerHTML={{ __html: processedLine }} />
      );
    }).filter(Boolean);
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${docInfo.pageGradient || 'from-gray-50 via-white to-gray-100 dark:from-gray-950 dark:via-gray-900 dark:to-gray-800'} pt-20 sm:pt-16`}>
      <div className="max-w-6xl mx-auto p-6">
        {/* Header - Styled like Community Guide */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <div className={`p-3 bg-gradient-to-br ${docInfo.gradientBg || 'from-gray-500 to-gray-600'} rounded-xl shadow-lg`}>
              <IconComponent className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className={`text-4xl font-bold bg-gradient-to-r ${docInfo.gradientText || 'from-gray-600 to-gray-700'} bg-clip-text text-transparent`}>
                {docInfo.title}
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400 mt-1">
                {docInfo.description}
              </p>
            </div>
          </div>
          
          <Link href="/">
            <Button variant="outline" size="sm" className="mb-6">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>

        {/* Main Content - Enhanced styling like Community Guide */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-8">
          <div className="prose prose-gray dark:prose-invert max-w-none overflow-x-auto">
            <div className="min-w-0">
              {renderMarkdownContent(content)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Individual documentation components
export function ReaderGuide() {
  return <DocumentationViewer docPath="/docs/READER.md" />;
}

export function AuthorGuide() {
  return <DocumentationViewer docPath="/docs/AUTHOR.md" />;
}

export function SelfPublisherGuide() {
  return <DocumentationViewer docPath="/docs/features/completed/monetization/SELF_PUBLISHER.md" />;
}

export function PublisherGuide() {
  return <DocumentationViewer docPath="/docs/features/completed/monetization/PUBLISHER.md" />;
}