import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code, Download, Key, Server, Database, Shield, Home, ArrowLeft } from "lucide-react";
import { PlayfulThemeToggle } from "@/components/playful-theme-toggle";
import { InteractiveButton } from "@/components/micro-interactions";
import { Link } from "wouter";

export default function ApiDocs() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 gradient-bg-literary">
      {/* Header Navigation */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <InteractiveButton
                variant="ghost"
                size="small"
                className="micro-scale interactive-button"
                asChild
              >
                <Link href="/">
                  <Home className="h-5 w-5 mr-2" />
                  Home
                </Link>
              </InteractiveButton>
              <div className="hidden sm:block w-px h-6 bg-gray-300 dark:bg-gray-600"></div>
              <div className="flex items-center space-x-2">
                <Code className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                <h1 className="text-lg font-semibold text-gray-900 dark:text-white">API Documentation</h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <PlayfulThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16">
        {/* Page Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="flex items-center justify-center space-x-2 sm:space-x-3 mb-4">
            <Code className="h-8 w-8 sm:h-10 sm:w-10 text-blue-600 dark:text-blue-400" />
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">API Documentation</h2>
          </div>
          <p className="text-base sm:text-lg text-gray-700 dark:text-gray-200 px-2">
            Integrate with BookBridge using our comprehensive REST API
          </p>
        </div>

        {/* Quick Start */}
        <Card className="mb-8 glass-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3 text-gray-900 dark:text-white">
              <Server className="h-6 w-6 text-green-600 dark:text-green-400" />
              <span>Quick Start</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-gray-800 dark:text-gray-100">
                Base URL: <code className="bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-2 py-1 rounded font-mono">https://api.bookbridge.com/v1</code>
              </p>
              <div className="bg-gray-900 dark:bg-gray-900 text-white dark:text-white p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                <pre className="text-sm font-mono text-white dark:text-white">
{`curl -H "Authorization: Bearer YOUR_API_KEY" \\
     -H "Content-Type: application/json" \\
     https://api.bookbridge.com/v1/books`}
                </pre>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="authentication" className="space-y-6 sm:space-y-8">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 h-auto">
            <TabsTrigger value="authentication" className="text-xs sm:text-sm px-2 py-2">Authentication</TabsTrigger>
            <TabsTrigger value="books" className="text-xs sm:text-sm px-2 py-2">Books</TabsTrigger>
            <TabsTrigger value="authors" className="text-xs sm:text-sm px-2 py-2">Authors</TabsTrigger>
            <TabsTrigger value="users" className="text-xs sm:text-sm px-2 py-2">Users</TabsTrigger>
            <TabsTrigger value="analytics" className="text-xs sm:text-sm px-2 py-2 col-span-2 sm:col-span-1 lg:col-span-1">Analytics</TabsTrigger>
          </TabsList>

          {/* Authentication */}
          <TabsContent value="authentication">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-3 text-gray-900 dark:text-white">
                  <Key className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                  <span>Authentication</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">API Key Authentication</h3>
                  <p className="text-gray-800 dark:text-gray-100 mb-4">
                    All API requests require authentication using an API key in the Authorization header.
                  </p>
                  <div className="bg-gray-900 dark:bg-gray-900 text-white dark:text-white p-3 sm:p-4 rounded-lg overflow-x-auto border border-gray-200 dark:border-gray-600">
                    <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all font-mono text-white dark:text-white">Authorization: Bearer YOUR_API_KEY</pre>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">Getting Your API Key</h3>
                  <ol className="list-decimal list-inside space-y-2 text-gray-800 dark:text-gray-100">
                    <li>Log in to your BookBridge account</li>
                    <li>Navigate to Settings → API Keys</li>
                    <li>Click "Generate New API Key"</li>
                    <li>Copy and securely store your API key</li>
                  </ol>
                </div>

                <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-600 p-4 rounded-lg">
                  <p className="text-sm text-yellow-800 dark:text-yellow-100">
                    <strong>Security Note:</strong> Keep your API keys secure and never expose them in client-side code or public repositories.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Books API */}
          <TabsContent value="books">
            <div className="space-y-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-gray-900 dark:text-white">Books Endpoints</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Get Books */}
                  <div>
                    <div className="flex items-center space-x-3 mb-3">
                      <Badge className="bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-100">GET</Badge>
                      <code className="text-gray-900 dark:text-gray-100 font-mono">/books</code>
                    </div>
                    <p className="text-gray-800 dark:text-gray-100 mb-3">Retrieve a list of books</p>
                    <div className="bg-gray-900 dark:bg-gray-900 text-white dark:text-white p-3 sm:p-4 rounded-lg overflow-x-auto border border-gray-200 dark:border-gray-600">
                      <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all font-mono text-white dark:text-white">
{`curl -H "Authorization: Bearer YOUR_API_KEY" \\
     "https://api.bookbridge.com/v1/books?limit=10&offset=0"`}
                      </pre>
                    </div>
                  </div>

                  {/* Get Book by ID */}
                  <div>
                    <div className="flex items-center space-x-3 mb-3">
                      <Badge className="bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-100">GET</Badge>
                      <code className="text-gray-900 dark:text-gray-100 font-mono">/books/{"{id}"}</code>
                    </div>
                    <p className="text-gray-800 dark:text-gray-100 mb-3">Retrieve a specific book</p>
                    <div className="bg-gray-900 dark:bg-gray-900 text-white dark:text-white p-3 sm:p-4 rounded-lg overflow-x-auto border border-gray-200 dark:border-gray-600">
                      <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all font-mono text-white dark:text-white">
{`curl -H "Authorization: Bearer YOUR_API_KEY" \\
     "https://api.bookbridge.com/v1/books/123"`}
                      </pre>
                    </div>
                  </div>

                  {/* Create Book */}
                  <div>
                    <div className="flex items-center space-x-3 mb-3">
                      <Badge className="bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-100">POST</Badge>
                      <code className="text-gray-900 dark:text-gray-100 font-mono">/books</code>
                    </div>
                    <p className="text-gray-800 dark:text-gray-100 mb-3">Create a new book</p>
                    <div className="bg-gray-900 dark:bg-gray-900 text-white dark:text-white p-3 sm:p-4 rounded-lg overflow-x-auto border border-gray-200 dark:border-gray-600">
                      <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all font-mono text-white dark:text-white">
{`curl -X POST \\
     -H "Authorization: Bearer YOUR_API_KEY" \\
     -H "Content-Type: application/json" \\
     -d '{
       "title": "My Book Title",
       "author": "Author Name",
       "isbn": "978-1234567890",
       "description": "Book description"
     }' \\
     "https://api.bookbridge.com/v1/books"`}
                      </pre>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Authors API */}
          <TabsContent value="authors">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Authors Endpoints</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Get Authors */}
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <Badge className="bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-100">GET</Badge>
                    <code className="text-gray-900 dark:text-gray-100 font-mono">/authors</code>
                  </div>
                  <p className="text-gray-800 dark:text-gray-100 mb-3">Retrieve a list of authors</p>
                  <div className="bg-gray-900 dark:bg-gray-900 text-white dark:text-white p-3 sm:p-4 rounded-lg overflow-x-auto border border-gray-200 dark:border-gray-600">
                    <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all font-mono text-white dark:text-white">
{`curl -H "Authorization: Bearer YOUR_API_KEY" \\
     "https://api.bookbridge.com/v1/authors"`}
                    </pre>
                  </div>
                </div>

                {/* Get Author Books */}
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <Badge className="bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-100">GET</Badge>
                    <code className="text-gray-900 dark:text-gray-100 font-mono">/authors/{"{id}"}/books</code>
                  </div>
                  <p className="text-gray-800 dark:text-gray-100 mb-3">Get books by a specific author</p>
                  <div className="bg-gray-900 dark:bg-gray-900 text-white dark:text-white p-3 sm:p-4 rounded-lg overflow-x-auto border border-gray-200 dark:border-gray-600">
                    <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all font-mono text-white dark:text-white">
{`curl -H "Authorization: Bearer YOUR_API_KEY" \\
     "https://api.bookbridge.com/v1/authors/author-123/books"`}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users API */}
          <TabsContent value="users">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Users Endpoints</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Get User Profile */}
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <Badge className="bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-100">GET</Badge>
                    <code className="text-gray-900 dark:text-gray-100 font-mono">/users/me</code>
                  </div>
                  <p className="text-gray-800 dark:text-gray-100 mb-3">Get current user profile</p>
                  <div className="bg-gray-900 dark:bg-gray-900 text-white dark:text-white p-3 sm:p-4 rounded-lg overflow-x-auto border border-gray-200 dark:border-gray-600">
                    <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all font-mono text-white dark:text-white">
{`curl -H "Authorization: Bearer YOUR_API_KEY" \\
     "https://api.bookbridge.com/v1/users/me"`}
                    </pre>
                  </div>
                </div>

                {/* Update User Profile */}
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <Badge className="bg-orange-100 dark:bg-orange-800 text-orange-800 dark:text-orange-100">PUT</Badge>
                    <code className="text-gray-900 dark:text-gray-100 font-mono">/users/me</code>
                  </div>
                  <p className="text-gray-800 dark:text-gray-100 mb-3">Update user profile</p>
                  <div className="bg-gray-900 dark:bg-gray-900 text-white dark:text-white p-3 sm:p-4 rounded-lg overflow-x-auto border border-gray-200 dark:border-gray-600">
                    <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all font-mono text-white dark:text-white">
{`curl -X PUT \\
     -H "Authorization: Bearer YOUR_API_KEY" \\
     -H "Content-Type: application/json" \\
     -d '{
       "firstName": "John",
       "lastName": "Doe"
     }' \\
     "https://api.bookbridge.com/v1/users/me"`}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics API */}
          <TabsContent value="analytics">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-3 text-gray-900 dark:text-white">
                  <Database className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  <span>Analytics Endpoints</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Book Analytics */}
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <Badge className="bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-100">GET</Badge>
                    <code className="text-gray-900 dark:text-gray-100 font-mono">/analytics/books/{"{id}"}</code>
                  </div>
                  <p className="text-gray-800 dark:text-gray-100 mb-3">Get analytics for a specific book</p>
                  <div className="bg-gray-900 dark:bg-gray-900 text-white dark:text-white p-3 sm:p-4 rounded-lg overflow-x-auto border border-gray-200 dark:border-gray-600">
                    <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all font-mono text-white dark:text-white">
{`curl -H "Authorization: Bearer YOUR_API_KEY" \\
     "https://api.bookbridge.com/v1/analytics/books/123?period=30d"`}
                    </pre>
                  </div>
                </div>

                {/* Author Analytics */}
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <Badge className="bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-100">GET</Badge>
                    <code className="text-gray-900 dark:text-gray-100 font-mono">/analytics/authors/me</code>
                  </div>
                  <p className="text-gray-800 dark:text-gray-100 mb-3">Get analytics for current author</p>
                  <div className="bg-gray-900 dark:bg-gray-900 text-white dark:text-white p-3 sm:p-4 rounded-lg overflow-x-auto border border-gray-200 dark:border-gray-600">
                    <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all font-mono text-white dark:text-white">
{`curl -H "Authorization: Bearer YOUR_API_KEY" \\
     "https://api.bookbridge.com/v1/analytics/authors/me"`}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Rate Limits */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3 text-gray-900 dark:text-white">
              <Shield className="h-6 w-6 text-red-600 dark:text-red-400" />
              <span>Rate Limits</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">Free Tier</h3>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-2">100</p>
                <p className="text-sm text-gray-700 dark:text-gray-200">requests per hour</p>
              </div>
              <div className="text-center">
                <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">Pro Tier</h3>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400 mb-2">1,000</p>
                <p className="text-sm text-gray-700 dark:text-gray-200">requests per hour</p>
              </div>
              <div className="text-center">
                <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">Enterprise</h3>
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-2">10,000</p>
                <p className="text-sm text-gray-700 dark:text-gray-200">requests per hour</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* SDKs and Tools */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3 text-gray-900 dark:text-white">
              <Download className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              <span>SDKs and Tools</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">Official SDKs</h3>
                <ul className="space-y-2 text-gray-800 dark:text-gray-100">
                  <li>• JavaScript/Node.js SDK</li>
                  <li>• Python SDK</li>
                  <li>• PHP SDK</li>
                  <li>• Ruby SDK</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">Tools</h3>
                <ul className="space-y-2 text-gray-800 dark:text-gray-100">
                  <li>• Postman Collection</li>
                  <li>• OpenAPI Specification</li>
                  <li>• API Testing Suite</li>
                  <li>• Webhook Debugger</li>
                </ul>
              </div>
            </div>
            <div className="mt-6 space-x-4">
              <InteractiveButton className="micro-lift interactive-button">Download SDK</InteractiveButton>
              <InteractiveButton variant="outline" className="micro-scale interactive-button">View on GitHub</InteractiveButton>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}