import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, FileText, Database, Code } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PredictionExportProps {
  prediction: any;
}

export function PredictionExport({ prediction }: PredictionExportProps) {
  const { toast } = useToast();

  const exportAsMarkdown = () => {
    if (!prediction) {
      toast({ title: "No Data", description: "No prediction data available to export", variant: "destructive" });
      return;
    }

    const markdown = `# Predictive Analytics Report

## Prediction Summary
- **Type**: ${prediction.type}
- **Timeframe**: ${prediction.timeframe}
- **Predicted Value**: ${prediction.prediction?.value?.toLocaleString() || 'N/A'}
- **Confidence**: ${Math.round((prediction.confidence?.overall || 0) * 100)}%

## Key Insights
${prediction.businessInsights?.keyDrivers?.map((driver: string) => `- ${driver}`).join('\n') || 'No key drivers available'}

## Recommendations
${prediction.businessInsights?.recommendations?.map((rec: string) => `- ${rec}`).join('\n') || 'No recommendations available'}

## Risk Factors
${prediction.businessInsights?.riskFactors?.map((risk: string) => `- ${risk}`).join('\n') || 'No risk factors identified'}

---
*Generated on ${new Date().toLocaleDateString()} by BookBridge Predictive Analytics*
`;

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prediction-report-${prediction.type}-${new Date().toISOString().split('T')[0]}.md`;
    a.click();
    URL.revokeObjectURL(url);

    toast({ title: "Export Complete", description: "Markdown report downloaded successfully" });
  };

  const exportAsCSV = () => {
    if (!prediction) {
      toast({ title: "No Data", description: "No prediction data available to export", variant: "destructive" });
      return;
    }

    const csvData = [
      ['Metric', 'Value'],
      ['Type', prediction.type],
      ['Timeframe', prediction.timeframe],
      ['Predicted Value', prediction.prediction?.value || 0],
      ['Confidence Overall', prediction.confidence?.overall || 0],
      ['Data Quality', prediction.confidence?.dataQuality || 0],
      ['Model Fit', prediction.confidence?.modelFit || 0],
      ['Market Stability', prediction.confidence?.marketStability || 0],
      ['Average Accuracy', prediction.historicalValidation?.averageAccuracy || 0],
      ['Total Predictions', prediction.historicalValidation?.totalPredictions || 0]
    ];

    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prediction-data-${prediction.type}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({ title: "Export Complete", description: "CSV data downloaded successfully" });
  };

  const exportAsJSON = () => {
    if (!prediction) {
      toast({ title: "No Data", description: "No prediction data available to export", variant: "destructive" });
      return;
    }

    const jsonData = JSON.stringify(prediction, null, 2);
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prediction-raw-${prediction.type}-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    toast({ title: "Export Complete", description: "JSON data downloaded successfully" });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Download className="w-5 h-5 mr-2" />
          Export Prediction Data
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-3">
          <Button 
            variant="outline" 
            onClick={exportAsMarkdown}
            className="flex items-center"
            disabled={!prediction}
          >
            <FileText className="w-4 h-4 mr-2" />
            Markdown Report
          </Button>
          
          <Button 
            variant="outline" 
            onClick={exportAsCSV}
            className="flex items-center"
            disabled={!prediction}
          >
            <Database className="w-4 h-4 mr-2" />
            CSV Data
          </Button>
          
          <Button 
            variant="outline" 
            onClick={exportAsJSON}
            className="flex items-center"
            disabled={!prediction}
          >
            <Code className="w-4 h-4 mr-2" />
            JSON Raw
          </Button>
        </div>
        
        {!prediction && (
          <p className="text-sm text-muted-foreground mt-3">
            Generate a prediction first to enable export functionality
          </p>
        )}
      </CardContent>
    </Card>
  );
}