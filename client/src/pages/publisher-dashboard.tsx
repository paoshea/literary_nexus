import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Users, BookOpen, DollarSign, Plus, TrendingUp, BarChart3, Settings, Send, UserCheck } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { SubmissionWorkflow } from "@/components/submission-workflow";
import { Link } from "wouter";

export default function PublisherDashboard() {
  const { user } = useAuth();

  const { data: organizationStats } = useQuery({
    queryKey: ["/api/organization/stats"],
  });

  const { data: authors } = useQuery({
    queryKey: ["/api/organization/authors"],
  });

  const { data: books } = useQuery({
    queryKey: ["/api/organization/books"],
  });

  const { data: revenue } = useQuery({
    queryKey: ["/api/organization/revenue"],
  });

  const { data: submissions = [] } = useQuery({
    queryKey: ["/api/submissions", { organizationId: 3 }], // Using test org ID
  });

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Publisher Dashboard</h1>
          <p className="text-muted-foreground">Manage your publishing organization</p>
        </div>
        <div className="flex gap-3">
          <Link href="/author-management">
            <Button variant="outline">
              <UserCheck className="h-4 w-4 mr-2" />
              Author Management
            </Button>
          </Link>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Invite Author
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Authors</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{organizationStats?.totalAuthors || 0}</div>
            <p className="text-xs text-muted-foreground">Active writers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Published Books</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{organizationStats?.totalBooks || 0}</div>
            <p className="text-xs text-muted-foreground">Live on platform</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${organizationStats?.monthlyRevenue || 0}</div>
            <p className="text-xs text-muted-foreground">+12% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reader Engagement</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{organizationStats?.engagement || 0}%</div>
            <p className="text-xs text-muted-foreground">Average engagement rate</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="authors" className="space-y-6">
        <TabsList>
          <TabsTrigger value="authors">Authors</TabsTrigger>
          <TabsTrigger value="books">Books</TabsTrigger>
          <TabsTrigger value="submissions">Submissions</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>

        <TabsContent value="authors" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Your Authors</h2>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Invite Author
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {authors?.length > 0 ? (
              authors.map((author: any) => (
                <Card key={author.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold">
                          {author.firstName?.[0]}{author.lastName?.[0]}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold">{author.firstName} {author.lastName}</h3>
                        <p className="text-sm text-muted-foreground">{author.email}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Books Published</span>
                        <span className="font-medium">{author.bookCount || 0}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Monthly Revenue</span>
                        <span className="font-medium">${author.monthlyRevenue || 0}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Reader Engagement</span>
                        <span className="font-medium">{author.engagement || 0}%</span>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-4">
                      <Button size="sm" variant="outline" className="flex-1">
                        View Profile
                      </Button>
                      <Button size="sm" className="flex-1">
                        Manage
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="col-span-full">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Users className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No authors yet</h3>
                  <p className="text-muted-foreground mb-4">Invite authors to start building your catalog</p>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Invite First Author
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="books" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Published Books</h2>
            <div className="flex gap-2">
              <Button variant="outline">
                <BarChart3 className="h-4 w-4 mr-2" />
                Export Data
              </Button>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Book
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {books?.length > 0 ? (
              books.map((book: any) => (
                <Card key={book.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                          <BookOpen className="h-8 w-8 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{book.title}</h3>
                          <p className="text-muted-foreground">{book.author}</p>
                          <div className="flex gap-2 mt-2">
                            <Badge variant="secondary">{book.category}</Badge>
                            <Badge variant={book.isPublished ? "default" : "outline"}>
                              {book.isPublished ? "Published" : "Draft"}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right space-y-2">
                        <div className="flex gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Readers</p>
                            <p className="font-semibold">{book.readerCount || 0}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Revenue</p>
                            <p className="font-semibold">${book.revenue || 0}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Rating</p>
                            <p className="font-semibold">{book.rating || "N/A"}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            Analytics
                          </Button>
                          <Button size="sm">
                            Manage
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No books published yet</h3>
                  <p className="text-muted-foreground mb-4">Work with your authors to publish your first book</p>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add First Book
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="submissions" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-semibold">Book Submissions</h2>
              <p className="text-muted-foreground">Review and manage author submissions</p>
            </div>
            <Badge variant="outline" className="flex items-center gap-2">
              <Send className="h-4 w-4" />
              {submissions.length} Pending
            </Badge>
          </div>

          {submissions.length > 0 ? (
            <div className="space-y-6">
              {submissions.map((book: any) => (
                <div key={book.id} className="space-y-4">
                  <Card>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">{book.title}</CardTitle>
                          <p className="text-muted-foreground">by {book.author}</p>
                        </div>
                        <Badge variant="secondary">
                          Submitted {new Date(book.submittedAt).toLocaleDateString()}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">
                        {book.description}
                      </p>
                    </CardContent>
                  </Card>
                  <SubmissionWorkflow book={book} userRole="publisher" />
                </div>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Send className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No pending submissions</h3>
                <p className="text-muted-foreground">Authors haven't submitted any books for review yet</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <h2 className="text-2xl font-semibold">Analytics & Insights</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>This Month</span>
                    <span className="font-semibold">${revenue?.thisMonth || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Month</span>
                    <span className="font-semibold">${revenue?.lastMonth || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Growth</span>
                    <Badge variant={revenue?.growth > 0 ? "default" : "destructive"}>
                      {revenue?.growth > 0 ? "+" : ""}{revenue?.growth || 0}%
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Performing Books</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {books?.slice(0, 3).map((book: any) => (
                    <div key={book.id} className="flex justify-between items-center">
                      <div>
                        <p className="font-medium">{book.title}</p>
                        <p className="text-sm text-muted-foreground">{book.author}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">${book.revenue || 0}</p>
                        <p className="text-sm text-muted-foreground">{book.readerCount || 0} readers</p>
                      </div>
                    </div>
                  )) || (
                    <p className="text-muted-foreground">No data available yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="billing" className="space-y-6">
          <h2 className="text-2xl font-semibold">Billing & Subscription</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Current Plan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold">Enterprise Plan</span>
                    <Badge>Active</Badge>
                  </div>
                  <p className="text-muted-foreground">
                    Full white-label solution with unlimited authors and advanced analytics
                  </p>
                  <div className="flex justify-between">
                    <span>Monthly Cost</span>
                    <span className="font-semibold">$999/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Next Billing</span>
                    <span>January 15, 2024</span>
                  </div>
                  <Button variant="outline" className="w-full">
                    Manage Subscription
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Usage This Month</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Active Authors</span>
                    <span>{organizationStats?.totalAuthors || 0} / Unlimited</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Published Books</span>
                    <span>{organizationStats?.totalBooks || 0} / Unlimited</span>
                  </div>
                  <div className="flex justify-between">
                    <span>API Calls</span>
                    <span>12,453 / Unlimited</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Storage Used</span>
                    <span>2.3 GB / 1 TB</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}