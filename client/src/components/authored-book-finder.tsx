import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type AuthoredBook = { id: number; title: string; status?: string };

export function AuthoredBookFinder() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const books = useQuery<AuthoredBook[]>({
    queryKey: ["/api/author/books"],
    enabled: Boolean(user),
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/author/books");
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Could not load your authored books.");
      return data;
    },
  });
  if (!user) return null;
  const matches = (books.data ?? []).filter(book => book.title.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
  return (
    <Card>
      <CardHeader><CardTitle>Author — Find a book I wrote or am writing</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">Your own books, including unpublished drafts. You do not need a receipt or purchase verification to open your own work.</p>
        <Input aria-label="Find my authored books" placeholder="Search your book titles…" value={search}
          onChange={event => setSearch(event.target.value)} />
        {books.isLoading ? <p role="status">Loading your books…</p> : books.isError ? (
          <div role="alert"><p>Could not load your books. Please try again.</p>
            <Button variant="outline" onClick={() => void books.refetch()}>Try again</Button></div>
        ) : matches.length ? (
          <ul className="space-y-3">
            {matches.map(book => (
              <li key={book.id} className="rounded-lg border p-3">
                <h3 className="font-semibold break-words">{book.title}</h3>
                <p className="text-sm text-muted-foreground">{book.status || "draft"}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button asChild variant="outline"><Link href={`/book-editor/${book.id}`}>Edit book</Link></Button>
                  <Button asChild><Link href={`/book/${book.id}/view`}>Private preview / Listen</Link></Button>
                </div>
              </li>
            ))}
          </ul>
        ) : <p>{books.data?.length ? "No matching titles in your books." : "You have no authored books yet."}</p>}
      </CardContent>
    </Card>
  );
}
