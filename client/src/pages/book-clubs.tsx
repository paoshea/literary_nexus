import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Users, Calendar, MessageCircle, Plus, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

const bookClubs = [
  {
    id: 1,
    name: "Mystery Readers Circle",
    description: "Dive deep into thrilling mysteries and detective stories",
    members: 142,
    currentBook: "The Silent Patient",
    currentAuthor: "Alex Michaelides",
    meetingDate: "2024-12-22",
    category: "Mystery",
    status: "active"
  },
  {
    id: 2,
    name: "Science Fiction Society",
    description: "Exploring the future through science fiction literature",
    members: 89,
    currentBook: "Project Hail Mary",
    currentAuthor: "Andy Weir",
    meetingDate: "2024-12-25",
    category: "Sci-Fi",
    status: "active"
  },
  {
    id: 3,
    name: "Romance Book Haven",
    description: "Celebrating love stories and romantic literature",
    members: 203,
    currentBook: "Beach Read",
    currentAuthor: "Emily Henry",
    meetingDate: "2024-12-20",
    category: "Romance",
    status: "active"
  }
];

const myClubs = [
  {
    id: 1,
    name: "Mystery Readers Circle",
    role: "Member",
    nextMeeting: "2024-12-22",
    unreadMessages: 3
  },
  {
    id: 3,
    name: "Romance Book Haven",
    role: "Moderator",
    nextMeeting: "2024-12-20",
    unreadMessages: 7
  }
];

export default function BookClubs() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredClubs = bookClubs.filter(club =>
    club.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    club.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Book Clubs</h1>
          <p className="text-muted-foreground">Join discussions and connect with fellow readers</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Club
        </Button>
      </div>

      <Tabs defaultValue="discover" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="discover">Discover Clubs</TabsTrigger>
          <TabsTrigger value="my-clubs">My Clubs ({myClubs.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="discover" className="space-y-6">
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search book clubs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredClubs.map((club) => (
              <Card key={club.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{club.name}</CardTitle>
                      <CardDescription className="mt-1">{club.description}</CardDescription>
                    </div>
                    <Badge variant="secondary">{club.category}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <BookOpen className="h-4 w-4 mr-2" />
                      Currently reading: <strong className="ml-1">{club.currentBook}</strong>
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Users className="h-4 w-4 mr-2" />
                      {club.members} members
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4 mr-2" />
                      Next meeting: {new Date(club.meetingDate).toLocaleDateString()}
                    </div>
                  </div>
                  <Button className="w-full">Join Club</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="my-clubs" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {myClubs.map((club) => (
              <Card key={club.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{club.name}</CardTitle>
                    <Badge variant={club.role === "Moderator" ? "default" : "secondary"}>
                      {club.role}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4 mr-2" />
                      Next meeting: {new Date(club.nextMeeting).toLocaleDateString()}
                    </div>
                    {club.unreadMessages > 0 && (
                      <div className="flex items-center text-sm text-orange-600">
                        <MessageCircle className="h-4 w-4 mr-2" />
                        {club.unreadMessages} unread messages
                      </div>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <Button className="flex-1">View Club</Button>
                    <Button variant="outline" size="sm">
                      <MessageCircle className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}