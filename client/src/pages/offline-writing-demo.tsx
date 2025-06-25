import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { EnhancedBookEditor } from '@/components/enhanced-book-editor';
import { OfflineWritingIndicator } from '@/components/offline-writing-indicator';
import { WifiOff, Wifi, Hotel, Plane, Coffee, Mountain } from 'lucide-react';
import { cn } from '@/lib/utils';

const DEMO_SCENARIOS = [
  {
    id: 'hotel',
    title: 'Hotel Power Outage',
    icon: Hotel,
    description: 'Continue writing during power outages',
    subtitle: 'Your exact scenario - write offline, sync when power returns'
  },
  {
    id: 'airplane',
    title: 'Airplane Mode',
    icon: Plane,
    description: 'Write during flights without WiFi',
    subtitle: 'Capture ideas at 30,000 feet'
  },
  {
    id: 'coffee',
    title: 'Cafe Without WiFi',
    icon: Coffee,
    description: 'Find inspiration in disconnected spaces',
    subtitle: 'Focus on writing without distractions'
  },
  {
    id: 'remote',
    title: 'Remote Locations',
    icon: Mountain,
    description: 'Write anywhere, sync later',
    subtitle: 'Perfect for writing retreats and cabins'
  }
];

export default function OfflineWritingDemo() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [selectedScenario, setSelectedScenario] = useState('hotel');
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [demoStats, setDemoStats] = useState({
    wordsWritten: 0,
    timeSpent: 0,
    sessionStarted: false
  });

  // Monitor actual connectivity
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Demo timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (demoStats.sessionStarted) {
      interval = setInterval(() => {
        setDemoStats(prev => ({
          ...prev,
          timeSpent: prev.timeSpent + 1
        }));
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [demoStats.sessionStarted]);

  const effectiveOfflineStatus = !isOnline || simulateOffline;
  const selectedScenarioData = DEMO_SCENARIOS.find(s => s.id === selectedScenario);

  const startDemo = () => {
    setDemoStats(prev => ({
      ...prev,
      sessionStarted: true
    }));
  };

  const resetDemo = () => {
    setDemoStats({
      wordsWritten: 0,
      timeSpent: 0,
      sessionStarted: false
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <Card className="border-2 border-primary/20">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Offline Writing Experience
            </CardTitle>
            <p className="text-muted-foreground text-lg">
              Write anywhere, anytime - even without internet connection
            </p>
          </CardHeader>
        </Card>

        {/* Connectivity Status */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {effectiveOfflineStatus ? (
                  <WifiOff className="h-5 w-5 text-amber-500" />
                ) : (
                  <Wifi className="h-5 w-5 text-green-500" />
                )}
                <span className="font-medium">
                  Connection Status: {effectiveOfflineStatus ? 'Offline' : 'Online'}
                </span>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button
                  variant={simulateOffline ? "destructive" : "outline"}
                  size="sm"
                  onClick={() => setSimulateOffline(!simulateOffline)}
                >
                  {simulateOffline ? 'Go Online' : 'Simulate Offline'}
                </Button>
                <Badge variant={effectiveOfflineStatus ? "secondary" : "default"}>
                  {effectiveOfflineStatus ? 'Offline Mode' : 'Connected'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Scenario Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Choose Your Writing Scenario</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {DEMO_SCENARIOS.map((scenario) => {
                const IconComponent = scenario.icon;
                return (
                  <Card
                    key={scenario.id}
                    className={cn(
                      "cursor-pointer transition-all hover:shadow-md",
                      selectedScenario === scenario.id
                        ? "ring-2 ring-primary border-primary"
                        : "hover:border-primary/50"
                    )}
                    onClick={() => setSelectedScenario(scenario.id)}
                  >
                    <CardContent className="p-4 text-center">
                      <IconComponent className="h-8 w-8 mx-auto mb-2 text-primary" />
                      <h3 className="font-semibold text-sm">{scenario.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        {scenario.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
            
            {selectedScenarioData && (
              <Alert className="mt-4">
                <selectedScenarioData.icon className="h-4 w-4" />
                <AlertDescription>
                  <strong>{selectedScenarioData.title}:</strong> {selectedScenarioData.subtitle}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Demo Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{demoStats.wordsWritten}</div>
              <div className="text-sm text-muted-foreground">Words Written</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{formatTime(demoStats.timeSpent)}</div>
              <div className="text-sm text-muted-foreground">Session Time</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">
                {effectiveOfflineStatus ? 'Offline' : 'Online'}
              </div>
              <div className="text-sm text-muted-foreground">Current Mode</div>
            </CardContent>
          </Card>
        </div>

        {/* Demo Controls */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-center space-x-4">
              {!demoStats.sessionStarted ? (
                <Button onClick={startDemo} size="lg">
                  Start Writing Session
                </Button>
              ) : (
                <Button onClick={resetDemo} variant="outline" size="lg">
                  Reset Demo
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Offline Writing Indicator */}
        <OfflineWritingIndicator
          isOffline={effectiveOfflineStatus}
          syncStatus={effectiveOfflineStatus ? 'pending' : 'synced'}
          lastSaved={new Date()}
          pendingChanges={effectiveOfflineStatus ? 1 : 0}
          onManualSync={() => {
            console.log('Manual sync triggered');
          }}
        />

        {/* Enhanced Book Editor Demo */}
        {demoStats.sessionStarted && (
          <EnhancedBookEditor
            bookId="demo-book-1"
            bookTitle={`${selectedScenarioData?.title} Writing Session`}
            initialChapters={[
              {
                id: '1',
                title: 'Chapter 1: Getting Started',
                content: `Welcome to your ${selectedScenarioData?.title.toLowerCase()} writing session!\n\nThis is where your story begins. Even without internet, your words are safely stored locally and will sync automatically when connectivity returns.\n\nStart typing to see the offline writing system in action...`,
                wordCount: 42
              }
            ]}
            onSave={(chapters) => {
              const totalWords = chapters.reduce((sum, chapter) => sum + chapter.wordCount, 0);
              setDemoStats(prev => ({
                ...prev,
                wordsWritten: totalWords
              }));
            }}
          />
        )}

        {/* Features Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Offline Writing Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-green-600">✓ Always Available</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Auto-save every 2 seconds to local storage</li>
                  <li>• Works completely offline</li>
                  <li>• No data loss during power outages</li>
                  <li>• Cross-device sync when online</li>
                </ul>
              </div>
              
              <div className="space-y-4">
                <h3 className="font-semibold text-blue-600">✓ Smart Sync</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Automatic sync when connection returns</li>
                  <li>• Conflict resolution for simultaneous edits</li>
                  <li>• Progress tracking and analytics</li>
                  <li>• Real-time collaboration when online</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}