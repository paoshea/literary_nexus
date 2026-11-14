import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { BookOpen, Headphones, Search, ShieldCheck, Volume2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

type NarrationBook = {
  id: number;
  title: string;
  author?: string | null;
  authorUserId?: string | null;
  status?: string | null;
  visibility?: string | null;
};

async function loadList<T,>(path: string): Promise<T[]> {
  const response = await apiRequest("GET", path);
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error("Could not load your books.");
  return data;
}

export default function Narration() {
  const { user, isLoading: authLoading } = useAuth();
  const [search, setSearch] = useState("");
  const ownBooks = useQuery<NarrationBook[]>({
    queryKey: ["/api/author/books", user?.id],
    enabled: Boolean(user),
    queryFn: () => loadList<NarrationBook>("/api/author/books"),
  });
  const library = useQuery<NarrationBook[]>({
    queryKey: ["/api/books", user?.id],
    enabled: Boolean(user),
    queryFn: () => loadList<NarrationBook>("/api/books"),
  });

  const books = useMemo(() => {
    const combined = new Map<number, { book: NarrationBook; own: boolean }>();
    for (const book of ownBooks.data ?? []) {
      combined.set(book.id, { book, own: true });
    }
    for (const book of library.data ?? []) {
      if (!book || combined.has(book.id)) continue;
      const own = Boolean(user?.id && book.authorUserId === user.id);
      // Presentation guard only: chapter APIs remain authoritative.
      if (own || book.status === "published") combined.set(book.id, { book, own });
    }
    return Array.from(combined.values());
  }, [ownBooks.data, library.data, user?.id]);
  const term = search.trim().toLocaleLowerCase();
  const matches = books.filter(({ book }) =>
    `${book.title ?? ""} ${book.author ?? ""}`.toLocaleLowerCase().includes(term),
  );
  const loading = authLoading || (Boolean(user) && (ownBooks.isLoading || library.isLoading));
  const failed = ownBooks.isError || library.isError;
  const speechSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  return (
    <main className="min-h-[100dvh] glass-bg text-foreground">
      <div className="mx-auto max-w-5xl space-y-7 px-4 py-6 sm:px-6 sm:py-10">
        <header className="glass-card overflow-hidden rounded-2xl border border-border p-6 sm:p-9">
          <div className="mb-5 flex items-center gap-3 text-primary">
            <span className="rounded-xl bg-primary/10 p-3"><Headphones className="h-6 w-6" aria-hidden="true" /></span>
            <p className="text-sm font-medium tracking-wide">Tools / Narration</p>
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Hear your next chapter.</h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Listen to books in your library, or hear your own work in progress with fresh ears.
            Your unpublished manuscripts stay private.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2"><Volume2 className="h-4 w-4" aria-hidden="true" />Your device’s browser voice</span>
            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4" aria-hidden="true" />No AI credits used</span>
          </div>
        </header>

        {loading ? (
          <div role="status" aria-label="Loading your narration library" className="space-y-3">
            {[0, 1, 2].map(index => <div key={index} className="h-28 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />)}
            <span className="sr-only">Loading your books…</span>
          </div>
        ) : !user ? (
          <Card><CardContent className="space-y-4 p-6">
            <h2 className="font-serif text-2xl">Your listening space awaits</h2>
            <p className="text-muted-foreground">Sign in to find your library and your own manuscripts.</p>
            <Button asChild><Link href="/login">Sign in</Link></Button>
          </CardContent></Card>
        ) : (
          <section aria-labelledby="narration-books-heading" className="space-y-5">
            <div>
              <h2 id="narration-books-heading" className="font-serif text-2xl font-semibold">Choose a book</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Listen opens the book’s chapter controls. Choose a chapter, then press play.
                Voice and speed options depend on your browser and device.
                Books without chapters will open in the viewer or reader with no audio to play yet.
              </p>
            </div>
            {!speechSupported && (
              <div role="status" className="rounded-xl border border-border bg-muted p-4 text-sm">
                This browser does not support speech narration. You can still open and read your books,
                or try a browser with speech synthesis support to listen.
              </div>
            )}
            <div className="relative">
              <label htmlFor="narration-search" className="sr-only">Search books by title or author</label>
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <Input id="narration-search" type="search" placeholder="Search by title or author…" value={search}
                onChange={event => setSearch(event.target.value)} className="min-h-11 pl-10" />
            </div>
            {failed && (
              <div role="alert" className="space-y-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4">
                <p className="text-sm">
                  {ownBooks.isError && library.isError ? "We couldn’t load your books." :
                    ownBooks.isError ? "We couldn’t load your own manuscripts. Your available library books are shown below." :
                      "We couldn’t load your library. Your available manuscripts are shown below."}
                </p>
                <Button variant="outline" onClick={() => {
                  if (ownBooks.isError) void ownBooks.refetch();
                  if (library.isError) void library.refetch();
                }}>Try again</Button>
              </div>
            )}
            <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
              {matches.length} {matches.length === 1 ? "book" : "books"}{term ? " matching your search" : " available"}
            </p>
            {matches.length ? (
              <ul className="space-y-3">
                {matches.map(({ book, own }) => (
                  <li key={book.id} className="glass-card rounded-xl border border-border p-4 sm:p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="flex min-w-0 flex-1 items-start gap-4">
                        <div className="hidden rounded-lg bg-primary/10 p-3 text-primary sm:block"><BookOpen className="h-6 w-6" aria-hidden="true" /></div>
                        <div className="min-w-0">
                          <h3 className="break-words font-serif text-xl font-semibold">{book.title || "Untitled book"}</h3>
                          <p className="mt-1 break-words text-sm text-muted-foreground">{own ? "Your manuscript" : book.author || "From your library"}</p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            <Badge variant="secondary">{own ? "Your work" : "Library"}</Badge>
                            {own && <Badge variant="outline">{book.status || "draft"}</Badge>}
                          </div>
                        </div>
                      </div>
                      <Button asChild className="min-h-11 shrink-0">
                        <Link href={own ? `/book/${book.id}/view` : `/book-reader/${book.id}`} aria-label={`Listen to ${book.title || "Untitled book"}`}>
                          <Headphones className="mr-2 h-4 w-4" aria-hidden="true" />Listen
                        </Link>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (!failed || Boolean(term)) ? (
              <Card><CardContent className="space-y-3 p-6 text-center sm:p-10">
                <BookOpen className="mx-auto h-8 w-8 text-primary" aria-hidden="true" />
                <h3 className="font-serif text-xl font-semibold">{term ? "No matching books" : "A quiet shelf, for now"}</h3>
                <p className="text-sm text-muted-foreground">{term ? "Try a different title or author." : "Add a book to your library or return here when your own manuscript has chapters ready to hear."}</p>
                {term ? <Button variant="outline" onClick={() => setSearch("")}>Clear search</Button> :
                  <Button asChild variant="outline"><Link href="/books">Open library</Link></Button>}
              </CardContent></Card>
            ) : null}
          </section>
        )}
      </div>
    </main>
  );
}
