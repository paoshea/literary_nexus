import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { FlaskConical, Trophy, BarChart3, Mail, MousePointerClick, Loader2 } from "lucide-react";

interface AbTestVariant {
  id: number;
  campaignId: number;
  variantName: string;
  subject: string | null;
  previewText: string | null;
  content: string | null;
  recipientPercentage: number;
  isWinner: boolean;
  isControl: boolean;
  metrics: {
    sent?: number;
    opened?: number;
    clicked?: number;
    openRate?: number;
    clickRate?: number;
  };
  createdAt: string;
}

interface AbTestAnalyticsProps {
  campaignId: number;
  campaignStatus: string;
}

export function AbTestAnalytics({ campaignId, campaignStatus }: AbTestAnalyticsProps) {
  const { toast } = useToast();

  const { data: variants, isLoading } = useQuery<AbTestVariant[]>({
    queryKey: ["/api/marketing/campaigns", campaignId, "ab-variants"],
    queryFn: async () => {
      const response = await fetch(`/api/marketing/campaigns/${campaignId}/ab-variants`);
      if (!response.ok) throw new Error("Failed to load variants");
      return response.json();
    },
  });

  const selectWinnerMutation = useMutation({
    mutationFn: async (variantId: number) => {
      return apiRequest("POST", `/api/marketing/campaigns/${campaignId}/ab-variants/${variantId}/select-winner`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/marketing/campaigns", campaignId, "ab-variants"] });
      toast({ title: "Winner selected!", description: "The winning variant has been marked." });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to select winner", description: error.message, variant: "destructive" });
    }
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  if (!variants || variants.length === 0) {
    return null;
  }

  const winner = variants.find(v => v.isWinner);
  const control = variants.find(v => v.isControl);
  const testVariants = variants.filter(v => !v.isControl);

  const allVariantsForComparison = control 
    ? [control, ...testVariants] 
    : testVariants;

  const getBestVariant = () => {
    if (allVariantsForComparison.length === 0) return null;
    return allVariantsForComparison.reduce((best, current) => {
      const currentRate = current.metrics?.openRate || 0;
      const bestRate = best.metrics?.openRate || 0;
      return currentRate > bestRate ? current : best;
    });
  };

  const bestVariant = getBestVariant();
  const canSelectWinner = campaignStatus === "sent" && !winner;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <FlaskConical className="h-5 w-5 text-primary" />
          <CardTitle>A/B Test Results</CardTitle>
        </div>
        <CardDescription>
          Compare performance across {allVariantsForComparison.length} variants
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {winner && (
          <Alert className="bg-primary/10 border-primary">
            <Trophy className="h-4 w-4 text-primary" />
            <AlertDescription>
              <span className="font-medium">{winner.variantName}</span> was selected as the winning variant
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-4">
          {allVariantsForComparison.map((variant) => {
            const openRate = variant.metrics?.openRate || 0;
            const clickRate = variant.metrics?.clickRate || 0;
            const sent = variant.metrics?.sent || 0;
            const opened = variant.metrics?.opened || 0;
            const clicked = variant.metrics?.clicked || 0;
            const isBest = bestVariant?.id === variant.id && !winner;
            const isWinner = variant.isWinner;

            return (
              <div 
                key={variant.id} 
                className={`p-4 border rounded-lg ${isWinner ? 'border-primary bg-primary/5' : isBest ? 'border-green-500/50 bg-green-50/50 dark:bg-green-950/20' : ''}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Badge variant={variant.isControl ? "default" : "secondary"}>
                      {variant.variantName}
                    </Badge>
                    {variant.isControl && (
                      <Badge variant="outline" className="text-xs">Control</Badge>
                    )}
                    {isWinner && (
                      <Badge className="bg-primary">
                        <Trophy className="h-3 w-3 mr-1" />
                        Winner
                      </Badge>
                    )}
                    {isBest && !isWinner && (
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        Leading
                      </Badge>
                    )}
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {variant.recipientPercentage}% of recipients
                  </span>
                </div>

                {variant.subject && (
                  <p className="text-sm mb-3">
                    <span className="text-muted-foreground">Subject:</span> {variant.subject}
                  </p>
                )}

                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center p-2 bg-muted rounded">
                    <Mail className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-lg font-bold">{sent}</p>
                    <p className="text-xs text-muted-foreground">Sent</p>
                  </div>
                  <div className="text-center p-2 bg-muted rounded">
                    <BarChart3 className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-lg font-bold">{opened}</p>
                    <p className="text-xs text-muted-foreground">Opened</p>
                  </div>
                  <div className="text-center p-2 bg-muted rounded">
                    <MousePointerClick className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-lg font-bold">{clicked}</p>
                    <p className="text-xs text-muted-foreground">Clicked</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Open Rate</span>
                      <span className="font-medium">{openRate.toFixed(1)}%</span>
                    </div>
                    <Progress value={openRate} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Click Rate</span>
                      <span className="font-medium">{clickRate.toFixed(1)}%</span>
                    </div>
                    <Progress value={clickRate * 10} className="h-2" />
                  </div>
                </div>

                {canSelectWinner && !isWinner && (
                  <div className="mt-4 pt-4 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => selectWinnerMutation.mutate(variant.id)}
                      disabled={selectWinnerMutation.isPending}
                      data-testid={`button-select-winner-${variant.id}`}
                    >
                      {selectWinnerMutation.isPending ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Trophy className="h-4 w-4 mr-2" />
                      )}
                      Select as Winner
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {campaignStatus === "draft" && (
          <Alert>
            <FlaskConical className="h-4 w-4" />
            <AlertDescription>
              A/B test results will appear here after the campaign is sent.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
