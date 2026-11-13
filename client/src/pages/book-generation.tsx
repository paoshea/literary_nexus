import { BookGenerator } from "@/components/book-generator";

/** Use the supported generation API, not the retired /api/book-generation routes. */
export default function BookGenerationPage() {
  return (
    <div className="min-h-[100dvh] bg-literary">
      <div className="container mx-auto max-w-6xl px-4 py-8 space-y-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold">Book Generator</h1>
          <p className="text-muted-foreground">
            Develop a draft with your chosen project’s saved instructions.
            Review every suggestion before making it part of your manuscript.
          </p>
        </header>
        <BookGenerator />
      </div>
    </div>
  );
}
