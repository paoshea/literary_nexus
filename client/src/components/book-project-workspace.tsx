import { useId, useState, type ReactNode } from "react";
import { useBookInstructionProjects } from "@/hooks/use-book-instructions";
import { BookInstructionSettings } from "@/components/book-instruction-settings";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

/** Remounts the tool on a project change: no conversation/history crosses books. */
export function BookProjectWorkspace({ children }: {
  children: (bookId: number | undefined, picker: ReactNode) => ReactNode;
}) {
  const id = useId();
  const projects = useBookInstructionProjects();
  const [bookId, setBookId] = useState<number | undefined>();
  const [dirty, setDirty] = useState(false);
  const picker = (
    <div className="space-y-4 mb-6">
      <Card>
        <CardContent className="pt-6 space-y-2">
          <Label htmlFor={id}>Writing project</Label>
          {projects.isLoading ? <Skeleton className="h-10 w-full" aria-label="Loading projects" /> : (
            <select id={id} value={bookId ?? ""} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              onChange={(event) => {
                if (dirty && !window.confirm("Switch projects and discard unsaved Book Instructions?")) return;
                if (!window.confirm("Switch writing project? This starts a fresh session and clears this tool's current input, results, and conversation.")) return;
                setDirty(false);
                setBookId(event.target.value ? Number(event.target.value) : undefined);
              }}>
              <option value="">None — no project instructions</option>
              {projects.data?.map((project) => <option key={project.id} value={project.id}>{project.title}</option>)}
            </select>
          )}
          <p className="text-xs text-muted-foreground">Only saved project instructions are applied. Switching projects starts a fresh session.</p>
          {projects.isError && <div role="alert" className="text-sm">
            Could not load your projects. <Button type="button" variant="link" onClick={() => projects.refetch()}>Retry</Button>
          </div>}
          {projects.data?.length === 0 && <p className="text-sm text-muted-foreground">No projects yet. Create a book in your library to save project instructions.</p>}
        </CardContent>
      </Card>
      {bookId !== undefined && <BookInstructionSettings key={bookId} bookId={bookId} onDirtyChange={setDirty} />}
    </div>
  );
  return <div key={bookId ?? "none"} className="min-w-0">{children(bookId, picker)}</div>;
}
