import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { WifiOff, Wifi, Book, Download, Bookmark, Clock, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

const DEMO_BOOKS = [
  {
    id: 'book-1',
    title: 'The Digital Nomad\'s Guide',
    author: 'Sarah Chen',
    chapters: 12,
    totalWords: 45000,
    downloadProgress: 100,
    isDownloaded: true,
    lastPosition: { chapter: 3, progress: 65 },
    estimatedReadTime: '3h 45m'
  },
  {
    id: 'book-2', 
    title: 'Mountain Meditation',
    author: 'David Walker',
    chapters: 8,
    totalWords: 32000,
    downloadProgress: 0,
    isDownloaded: false,
    lastPosition: { chapter: 0, progress: 0 },
    estimatedReadTime: '2h 40m'
  },
  {
    id: 'book-3',
    title: 'Coffee Shop Chronicles',
    author: 'Maria Rodriguez',
    chapters: 15,
    totalWords: 52000,
    downloadProgress: 75,
    isDownloaded: false,
    lastPosition: { chapter: 0, progress: 0 },
    estimatedReadTime: '4h 20m'
  }
];

const READING_SCENARIOS = [
  {
    id: 'flight',
    title: 'Long Flight Reading',
    icon: '✈️',
    description: 'Read downloaded books during 8-hour flights',
    benefits: ['No WiFi needed', 'Battery-optimized', 'Progress syncs later']
  },
  {
    id: 'commute',
    title: 'Daily Commute',
    icon: '🚇',
    description: 'Underground travel without signal',
    benefits: ['Seamless offline reading', 'Bookmark management', 'Reading stats tracked']
  },
  {
    id: 'vacation',
    title: 'Beach Vacation',
    icon: '🏖️',
    description: 'Remote locations with poor connectivity',
    benefits: ['Downloaded library access', 'Reading preferences saved', 'No data charges']
  },
  {
    id: 'camping',
    title: 'Camping Trip',
    icon: '🏕️',
    description: 'Complete disconnect from digital world',
    benefits: ['Offline book collection', 'Reading sessions tracked', 'Low battery mode']
  }
];

export default function OfflineReadingDemo() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [selectedScenario, setSelectedScenario] = useState('flight');
  const [books, setBooks] = useState(DEMO_BOOKS);
  const [readingStats, setReadingStats] = useState({
    booksDownloaded: 1,
    totalOfflineTime: 125,
    chaptersRead: 8,
    wordsRead: 15420
  });

  // Monitor connectivity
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

  const downloadBook = (bookId: string) => {
    setBooks(prevBooks => 
      prevBooks.map(book => 
        book.id === bookId 
          ? { ...book, downloadProgress: 100, isDownloaded: true }
          : book
      )
    );
    
    setReadingStats(prev => ({
      ...prev,
      booksDownloaded: prev.booksDownloaded + 1
    }));
  };

  const removeOfflineBook = (bookId: string) => {
    setBooks(prevBooks => 
      prevBooks.map(book => 
        book.id === bookId 
          ? { ...book, downloadProgress: 0, isDownloaded: false, lastPosition: { chapter: 0, progress: 0 } }
          : book
      )
    );
    
    setReadingStats(prev => ({
      ...prev,
      booksDownloaded: Math.max(0, prev.booksDownloaded - 1)
    }));
  };

  const selectedScenarioData = READING_SCENARIOS.find(s => s.id === selectedScenario);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <Card className="border-2 border-primary/20">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              Offline Reading Experience
            </CardTitle>
            <p className="text-muted-foreground text-lg">
              Download books and read anywhere - even without internet
            </p>
          </CardHeader>
        </Card>

        {/* Connectivity Status */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {isOnline ? (
                  <Wifi className="h-5 w-5 text-green-500" />
                ) : (
                  <WifiOff className="h-5 w-5 text-amber-500" />
                )}
                <span className="font-medium">
                  Status: {isOnline ? 'Connected' : 'Offline'} 
                  {!isOnline && ' - Reading from downloaded books'}
                </span>
              </div>
              <Badge variant={isOnline ? "default" : "secondary"}>
                {isOnline ? 'Online Mode' : 'Offline Reading Active'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Reading Scenarios */}
        <Card>
          <CardHeader>
            <CardTitle>Offline Reading Scenarios</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {READING_SCENARIOS.map((scenario) => (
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
                    <div className="text-2xl mb-2">{scenario.icon}</div>
                    <h3 className="font-semibold text-sm">{scenario.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {scenario.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            {selectedScenarioData && (
              <Alert className="mt-4">
                <Book className="h-4 w-4" />
                <AlertDescription>
                  <strong>{selectedScenarioData.title}:</strong>
                  <ul className="mt-2 text-sm space-y-1">
                    {selectedScenarioData.benefits.map((benefit, index) => (
                      <li key={index} className="flex items-center">
                        <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Reading Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{readingStats.booksDownloaded}</div>
              <div className="text-sm text-muted-foreground">Books Downloaded</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{readingStats.totalOfflineTime}m</div>
              <div className="text-sm text-muted-foreground">Offline Reading Time</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">{readingStats.chaptersRead}</div>
              <div className="text-sm text-muted-foreground">Chapters Read</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">{readingStats.wordsRead.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">Words Read</div>
            </CardContent>
          </Card>
        </div>

        {/* Book Library */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Book className="h-5 w-5 mr-2" />
              Your Offline Reading Library
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {books.map((book) => (
                <Card key={book.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div>
                          <h3 className="font-semibold">{book.title}</h3>
                          <p className="text-sm text-muted-foreground">by {book.author}</p>
                          <div className="flex items-center space-x-4 mt-1 text-xs text-muted-foreground">
                            <span>{book.chapters} chapters</span>
                            <span>{book.totalWords.toLocaleString()} words</span>
                            <span className="flex items-center">
                              <Clock className="h-3 w-3 mr-1" />
                              {book.estimatedReadTime}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      {book.isDownloaded && book.lastPosition.chapter > 0 && (
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-sm">
                            <span>Reading Progress</span>
                            <span>Chapter {book.lastPosition.chapter} - {book.lastPosition.progress}%</span>
                          </div>
                          <Progress value={book.lastPosition.progress} className="mt-1" />
                        </div>
                      )}
                      
                      {!book.isDownloaded && book.downloadProgress > 0 && book.downloadProgress < 100 && (
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-sm">
                            <span>Downloading...</span>
                            <span>{book.downloadProgress}%</span>
                          </div>
                          <Progress value={book.downloadProgress} className="mt-1" />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {book.isDownloaded ? (
                        <>
                          <Badge variant="default" className="bg-green-100 text-green-800">
                            <Download className="h-3 w-3 mr-1" />
                            Downloaded
                          </Badge>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => console.log(`Reading ${book.title}`)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Read
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeOfflineBook(book.id)}
                          >
                            Remove
                          </Button>
                        </>
                      ) : (
                        <Button
                          onClick={() => downloadBook(book.id)}
                          disabled={book.downloadProgress > 0 && book.downloadProgress < 100}
                        >
                          <Download className="h-4 w-4 mr-1" />
                          Download
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Features Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Offline Reading Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-green-600">✓ Download & Read Offline</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Download books for offline access</li>
                  <li>• Reading position automatically saved</li>
                  <li>• Bookmarks work without internet</li>
                  <li>• Reading preferences stored locally</li>
                </ul>
              </div>
              
              <div className="space-y-4">
                <h3 className="font-semibold text-blue-600">✓ Smart Sync & Analytics</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Reading progress syncs when online</li>
                  <li>• Reading time and statistics tracked</li>
                  <li>• Cross-device reading position sync</li>
                  <li>• Battery-optimized offline reading</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}