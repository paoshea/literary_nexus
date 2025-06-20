import { useState, useEffect } from 'react';
import { useRoute } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
          color: 'text-blue-600'
        };
      case '/docs/AUTHOR.md':
        return {
          title: 'Author Guide',
          icon: PenTool,
          description: 'Comprehensive author experience analysis including writing tools, gamification, and publishing workflow',
          color: 'text-green-600'
        };
      case '/docs/SELF_PUBLISHER.md':
        return {
          title: 'Self-Publisher Guide',
          icon: Users,
          description: 'Business-focused documentation covering marketplace features, revenue optimization, and marketing automation',
          color: 'text-purple-600'
        };
      case '/docs/PUBLISHER.md':
        return {
          title: 'Publisher Guide',
          icon: Building2,
          description: 'Enterprise-grade organizational management, manuscript review workflows, and business intelligence features',
          color: 'text-orange-600'
        };
      default:
        return {
          title: 'Documentation',
          icon: BookOpen,
          description: 'Platform documentation',
          color: 'text-gray-600'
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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-4xl mx-auto">
        <Card className="mb-6">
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
                <div>
                  <CardTitle>{docInfo.title}</CardTitle>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                    {docInfo.description}
                  </p>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        <Card>
          <CardContent className="p-8">
            <div 
              className="prose prose-gray dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ 
                __html: content
                  .split('\n')
                  .map(line => {
                    // Convert markdown headers
                    if (line.startsWith('# ')) {
                      return `<h1 class="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-8 mb-4">${line.substring(2)}</h1>`;
                    }
                    if (line.startsWith('## ')) {
                      return `<h2 class="text-2xl font-semibold text-gray-800 dark:text-gray-200 mt-6 mb-3">${line.substring(3)}</h2>`;
                    }
                    if (line.startsWith('### ')) {
                      return `<h3 class="text-xl font-medium text-gray-700 dark:text-gray-300 mt-4 mb-2">${line.substring(4)}</h3>`;
                    }
                    if (line.startsWith('#### ')) {
                      return `<h4 class="text-lg font-medium text-gray-600 dark:text-gray-400 mt-3 mb-2">${line.substring(5)}</h4>`;
                    }
                    
                    // Convert markdown bold and italic
                    line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                    line = line.replace(/\*(.*?)\*/g, '<em>$1</em>');
                    
                    // Convert markdown links
                    line = line.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-blue-600 dark:text-blue-400 underline">$1</a>');
                    
                    // Convert markdown lists
                    if (line.startsWith('- ')) {
                      return `<li class="ml-4 text-gray-700 dark:text-gray-300">${line.substring(2)}</li>`;
                    }
                    if (line.match(/^\d+\. /)) {
                      return `<li class="ml-4 text-gray-700 dark:text-gray-300">${line.replace(/^\d+\. /, '')}</li>`;
                    }
                    
                    // Convert code blocks
                    if (line.startsWith('```')) {
                      return line.includes('```') && line.length > 3 ? 
                        `<pre class="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg overflow-x-auto"><code>` : 
                        `</code></pre>`;
                    }
                    
                    // Regular paragraphs
                    if (line.trim() === '') {
                      return '<br>';
                    }
                    
                    return `<p class="text-gray-700 dark:text-gray-300 mb-2">${line}</p>`;
                  })
                  .join('\n')
              }}
            />
          </CardContent>
        </Card>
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
  return <DocumentationViewer docPath="/docs/SELF_PUBLISHER.md" />;
}

export function PublisherGuide() {
  return <DocumentationViewer docPath="/docs/PUBLISHER.md" />;
}