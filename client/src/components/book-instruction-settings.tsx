import { useEffect, useId, useRef, useState } from "react";
import { BOOK_INSTRUCTIONS_BASELINE_VERSION, BOOK_INSTRUCTIONS_LIMIT, DEFAULT_BOOK_INSTRUCTIONS, type BookInstructionPreference } from "@shared/book-instructions";
import { isBookInstructionConflict, useBookInstructions, useSaveBookInstructions } from "@/hooks/use-book-instructions";
import { useBookInstructionNavigation } from "@/hooks/use-book-instruction-navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";

export function BookInstructionSettings({ bookId, onDirtyChange }: {
  bookId: number;
  onDirtyChange?: (dirty: boolean) => void;
}) {
  // Key the editor by project so drafts can never leak between books.
  return <InstructionEditor key={bookId} bookId={bookId} onDirtyChange={onDirtyChange} />;
}

function InstructionEditor({ bookId, onDirtyChange }: {
  bookId: number;
  onDirtyChange?: (dirty: boolean) => void;
}) {
  const id = useId();
  const query = useBookInstructions(bookId);
  const save = useSaveBookInstructions(bookId);
  const [draft, setDraft] = useState({ enabled: false, instructions: "", baselineVersion: null as string | null });
  const [saved, setSaved] = useState<typeof draft | null>(null);
  const [expectedUpdatedAt, setExpectedUpdatedAt] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [reloadError, setReloadError] = useState(false);
  const [success, setSuccess] = useState(false);
  const initialized = useRef(false);
  const dirtyCallback = useRef(onDirtyChange);
  dirtyCallback.current = onDirtyChange;
  const dirty = saved !== null && (draft.enabled !== saved.enabled || draft.instructions !== saved.instructions || draft.baselineVersion !== saved.baselineVersion);
  useBookInstructionNavigation(dirty);
  const adopt = (value: BookInstructionPreference) => {
    const next = { enabled: value.enabled, instructions: value.instructions, baselineVersion: value.baselineVersion };
    setDraft(next);
    setSaved(next);
    setExpectedUpdatedAt(value.updatedAt);
  };

  useEffect(() => {
    if (query.data && !initialized.current) {
      initialized.current = true;
      adopt(query.data);
    }
  }, [query.data]);

  useEffect(() => {
    dirtyCallback.current?.(dirty);
    return () => dirtyCallback.current?.(false);
  }, [dirty]);

  const change = (value: typeof draft) => {
    setDraft(value);
    setSuccess(false);
    save.reset();
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="text-lg">Book Instructions</CardTitle>
        <CardDescription>
          Set the boundaries for your AI collaborators. Your manuscript stays yours.
          Only saved instructions are used in future requests.
        </CardDescription>
        {query.data?.enabled && <p className="text-sm font-medium" role="status">Book Instructions: On</p>}
        <p className="text-sm text-muted-foreground">Instructions guide the AI's writing but aren't guaranteed — check output for strict rules like word counts.</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {query.isLoading ? (
          <div aria-label="Loading book instructions" role="status" className="space-y-3">
            <Skeleton className="h-6 w-48" /><Skeleton className="h-32 w-full" />
          </div>
        ) : query.isError && saved === null ? (
          <div role="alert" className="space-y-3">
            <p className="text-sm text-destructive">Could not load Book Instructions. You must own this project to manage them.</p>
            <Button type="button" variant="outline" onClick={() => query.refetch()}>Retry loading</Button>
          </div>
        ) : saved !== null ? (
          <>
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor={`${id}-enabled`}>Use Book Instructions for this project</Label>
              <Switch id={`${id}-enabled`} checked={draft.enabled} disabled={save.isPending || reloading}
                onCheckedChange={(enabled) => change({ ...draft, enabled })} />
            </div>
            <p className="text-sm text-muted-foreground">Turning this off keeps your text. Save the change to disable it for future requests.</p>
            <div className="space-y-2">
              <Label htmlFor={`${id}-text`}>Instructions for AI collaborators</Label>
              <Textarea id={`${id}-text`} value={draft.instructions} rows={8}
                maxLength={BOOK_INSTRUCTIONS_LIMIT} disabled={save.isPending || reloading}
                aria-describedby={`${id}-help ${id}-count`}
                onChange={(event) => change({ ...draft, instructions: event.target.value })}
                placeholder="Describe your voice, continuity rules, boundaries, or preferences." />
              <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                <span id={`${id}-help`}>Optional. Start with your own words or choose the baseline below.</span>
                <span id={`${id}-count`}>{draft.instructions.length.toLocaleString()} / {BOOK_INSTRUCTIONS_LIMIT.toLocaleString()} characters</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" disabled={save.isPending || reloading} onClick={() => {
                if (draft.instructions.trim() && draft.instructions !== DEFAULT_BOOK_INSTRUCTIONS &&
                  !window.confirm("Replace your current instructions with the optional baseline? Your current text will be replaced in this editor; nothing changes on the server until you save.")) return;
                change({ enabled: true, instructions: DEFAULT_BOOK_INSTRUCTIONS, baselineVersion: BOOK_INSTRUCTIONS_BASELINE_VERSION });
              }}>Use optional baseline</Button>
              <Button type="button" disabled={!dirty || save.isPending || reloading || conflict || draft.instructions.length > BOOK_INSTRUCTIONS_LIMIT || (draft.enabled && !draft.instructions.trim())}
                onClick={() => save.mutate({ ...draft, expectedUpdatedAt }, { onSuccess: (value) => {
                  adopt(value); setSuccess(true);
                }, onError: (error) => { if (isBookInstructionConflict(error)) setConflict(true); } })}>{save.isPending ? "Saving..." : "Save instructions"}</Button>
              {dirty && <Button type="button" variant="ghost" disabled={save.isPending || reloading}
                onClick={() => { if (saved && window.confirm("Discard your unsaved instruction changes?")) change(saved); }}>
                Discard changes
              </Button>}
            </div>
            {draft.enabled && !draft.instructions.trim() && <p className="text-sm text-muted-foreground">
              Add instructions or choose the optional baseline before enabling.
            </p>}
            <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
              {dirty ? "Unsaved changes. AI requests still use the last saved settings." :
                success ? "Instructions saved." : saved.enabled ? "Saved instructions are enabled." : "Saved instructions are disabled."}
            </p>
            {conflict && <div role="alert" className="space-y-2 text-sm text-destructive">
              <p>Book Instructions changed elsewhere — reload?</p>
              <p>Your edits are still here. Reloading replaces them with the latest saved instructions.</p>
              <Button type="button" variant="outline" disabled={reloading} onClick={async () => {
                if (!window.confirm("Reload saved Book Instructions and discard your unsaved edits?")) return;
                setReloading(true);
                setReloadError(false);
                const result = await query.refetch();
                if (result.isSuccess && result.data) {
                  adopt(result.data); setConflict(false); setSuccess(false); save.reset();
                } else setReloadError(true);
                setReloading(false);
              }}>{reloading ? "Reloading..." : "Reload saved instructions"}</Button>
              {reloadError && <p>Could not reload instructions. Your edits are still here. Try reloading again.</p>}
            </div>}
            {save.isError && !conflict && <div role="alert" className="text-sm text-destructive">
              Could not save instructions. Your edits are still here. Please try saving again.
            </div>}
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}
