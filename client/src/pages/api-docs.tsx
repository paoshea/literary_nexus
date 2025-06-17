import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code, Download, Key, Server, Database, Shield } from "lucide-react";

export default function ApiDocs() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="flex items-center justify-center space-x-2 sm:space-x-3 mb-4">
            <Code className="h-8 w-8 sm:h-10 sm:w-10 text-blue-600" />
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">API Documentation</h1>
          </div>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 px-2">
            Integrate with BookBridge using our comprehensive REST API
          </p>
        </div>

        {/* Quick Start */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <Server className="h-6 w-6 text-green-600" />
              <span>Quick Start</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-gray-700 dark:text-gray-300">
                Base URL: <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">https://api.bookbridge.com/v1</code>
              </p>
              <div className="bg-gray-900 text-gray-100 p-4 rounded-lg">
                <pre className="text-sm">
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
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-3">
                  <Key className="h-6 w-6 text-yellow-600" />
                  <span>Authentication</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3">API Key Authentication</h3>
                  <p className="text-gray-700 dark:text-gray-300 mb-4">
                    All API requests require authentication using an API key in the Authorization header.
                  </p>
                  <div className="bg-gray-900 text-gray-100 p-3 sm:p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all">Authorization: Bearer YOUR_API_KEY</pre>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3">Getting Your API Key</h3>
                  <ol className="list-decimal list-inside space-y-2 text-gray-700 dark:text-gray-300">
                    <li>Log in to your BookBridge account</li>
                    <li>Navigate to Settings → API Keys</li>
                    <li>Click "Generate New API Key"</li>
                    <li>Copy and securely store your API key</li>
                  </ol>
                </div>

                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 p-4 rounded-lg">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    <strong>Security Note:</strong> Keep your API keys secure and never expose them in client-side code or public repositories.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Books API */}
          <TabsContent value="books">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Books Endpoints</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Get Books */}
                  <div>
                    <div className="flex items-center space-x-3 mb-3">
                      <Badge className="bg-green-100 text-green-800">GET</Badge>
                      <code>/books</code>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 mb-3">Retrieve a list of books</p>
                    <div className="bg-gray-900 text-gray-100 p-3 sm:p-4 rounded-lg overflow-x-auto">
                      <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all">
{`curl -H "Authorization: Bearer YOUR_API_KEY" \\
     "https://api.bookbridge.com/v1/books?limit=10&offset=0"`}
                      </pre>
                    </div>
                  </div>

                  {/* Get Book by ID */}
                  <div>
                    <div className="flex items-center space-x-3 mb-3">
                      <Badge className="bg-green-100 text-green-800">GET</Badge>
                      <code>/books/{"{id}"}</code>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 mb-3">Retrieve a specific book</p>
                    <div className="bg-gray-900 text-gray-100 p-3 sm:p-4 rounded-lg overflow-x-auto">
                      <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all">
{`curl -H "Authorization: Bearer YOUR_API_KEY" \\
     "https://api.bookbridge.com/v1/books/123"`}
                      </pre>
                    </div>
                  </div>

                  {/* Create Book */}
                  <div>
                    <div className="flex items-center space-x-3 mb-3">
                      <Badge className="bg-blue-100 text-blue-800">POST</Badge>
                      <code>/books</code>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 mb-3">Create a new book</p>
                    <div className="bg-gray-900 text-gray-100 p-3 sm:p-4 rounded-lg overflow-x-auto">
                      <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all">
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
            <Card>
              <CardHeader>
                <CardTitle>Authors Endpoints</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Get Authors */}
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <Badge className="bg-green-100 text-green-800">GET</Badge>
                    <code>/authors</code>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 mb-3">Retrieve a list of authors</p>
                  <div className="bg-gray-900 text-gray-100 p-3 sm:p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all">
{`curl -H "Authorization: Bearer YOUR_API_KEY" \\
     "https://api.bookbridge.com/v1/authors"`}
                    </pre>
                  </div>
                </div>

                {/* Get Author Books */}
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <Badge className="bg-green-100 text-green-800">GET</Badge>
                    <code>/authors/{"{id}"}/books</code>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 mb-3">Get books by a specific author</p>
                  <div className="bg-gray-900 text-gray-100 p-3 sm:p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all">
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
            <Card>
              <CardHeader>
                <CardTitle>Users Endpoints</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Get User Profile */}
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <Badge className="bg-green-100 text-green-800">GET</Badge>
                    <code>/users/me</code>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 mb-3">Get current user profile</p>
                  <div className="bg-gray-900 text-gray-100 p-3 sm:p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all">
{`curl -H "Authorization: Bearer YOUR_API_KEY" \\
     "https://api.bookbridge.com/v1/users/me"`}
                    </pre>
                  </div>
                </div>

                {/* Update User Profile */}
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <Badge className="bg-orange-100 text-orange-800">PUT</Badge>
                    <code>/users/me</code>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 mb-3">Update user profile</p>
                  <div className="bg-gray-900 text-gray-100 p-3 sm:p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all">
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
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-3">
                  <Database className="h-6 w-6 text-purple-600" />
                  <span>Analytics Endpoints</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Book Analytics */}
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <Badge className="bg-green-100 text-green-800">GET</Badge>
                    <code>/analytics/books/{"{id}"}</code>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 mb-3">Get analytics for a specific book</p>
                  <div className="bg-gray-900 text-gray-100 p-3 sm:p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all">
{`curl -H "Authorization: Bearer YOUR_API_KEY" \\
     "https://api.bookbridge.com/v1/analytics/books/123?period=30d"`}
                    </pre>
                  </div>
                </div>

                {/* Author Analytics */}
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <Badge className="bg-green-100 text-green-800">GET</Badge>
                    <code>/analytics/authors/me</code>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 mb-3">Get analytics for current author</p>
                  <div className="bg-gray-900 text-gray-100 p-3 sm:p-4 rounded-lg overflow-x-auto">
                    <pre className="text-xs sm:text-sm whitespace-pre-wrap break-all">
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
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <Shield className="h-6 w-6 text-red-600" />
              <span>Rate Limits</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <h3 className="font-semibold mb-2">Free Tier</h3>
                <p className="text-2xl font-bold text-blue-600 mb-2">100</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">requests per hour</p>
              </div>
              <div className="text-center">
                <h3 className="font-semibold mb-2">Pro Tier</h3>
                <p className="text-2xl font-bold text-green-600 mb-2">1,000</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">requests per hour</p>
              </div>
              <div className="text-center">
                <h3 className="font-semibold mb-2">Enterprise</h3>
                <p className="text-2xl font-bold text-purple-600 mb-2">10,000</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">requests per hour</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* SDKs and Tools */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <Download className="h-6 w-6 text-blue-600" />
              <span>SDKs and Tools</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3">Official SDKs</h3>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li>• JavaScript/Node.js SDK</li>
                  <li>• Python SDK</li>
                  <li>• PHP SDK</li>
                  <li>• Ruby SDK</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Tools</h3>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li>• Postman Collection</li>
                  <li>• OpenAPI Specification</li>
                  <li>• API Testing Suite</li>
                  <li>• Webhook Debugger</li>
                </ul>
              </div>
            </div>
            <div className="mt-6 space-x-4">
              <Button>Download SDK</Button>
              <Button variant="outline">View on GitHub</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}