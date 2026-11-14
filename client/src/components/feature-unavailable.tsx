import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function FeatureUnavailable({ title, restricted = false }: { title: string; restricted?: boolean }) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <Card>
        <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <p className="text-foreground">{restricted ? "This area is available only to the platform owner." : "Coming soon. This feature is not available yet."}</p>
          {!restricted && <p className="text-sm text-muted-foreground">You can keep reading and writing while we work on it. Browser Read narration remains available in the book reader.</p>}
          <Button asChild><Link href="/">Back home</Link></Button>
        </CardContent>
      </Card>
    </div>
  );
}
