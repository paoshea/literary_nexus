import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useSpeechSynthesis, useSpeechRecognition } from "@/hooks/useSpeechSynthesis";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Play,
  Pause,
  Square,
  Settings,
  User,
  BookOpen,
  Headphones,
  Languages,
  Wand2,
  Save,
  Trash2,
  Plus,
  Check,
  RefreshCw
} from "lucide-react";

interface VoiceProfile {
  id: string;
  name: string;
  voiceURI: string;
  lang: string;
  rate: number;
  pitch: number;
  volume: number;
  isDefault: boolean;
}

export default function VoiceAI() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("text-to-speech");
  const [textToSpeak, setTextToSpeak] = useState("");
  const [savedProfiles, setSavedProfiles] = useState<VoiceProfile[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [newProfileName, setNewProfileName] = useState("");
  const [showProfileForm, setShowProfileForm] = useState(false);

  const {
    isSpeaking,
    isPaused,
    isSupported: ttsSupported,
    voices,
    currentVoice,
    rate,
    pitch,
    volume,
    speak,
    pause,
    resume,
    cancel,
    setVoice,
    setRate,
    setPitch,
    setVolume,
  } = useSpeechSynthesis();

  const {
    isListening,
    transcript,
    isSupported: sttSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  useEffect(() => {
    const stored = localStorage.getItem('voiceProfiles');
    if (stored) {
      try {
        const profiles = JSON.parse(stored);
        setSavedProfiles(profiles);
        const defaultProfile = profiles.find((p: VoiceProfile) => p.isDefault);
        if (defaultProfile) {
          setSelectedProfileId(defaultProfile.id);
          applyProfile(defaultProfile);
        }
      } catch (e) {
        console.error('Error loading voice profiles:', e);
      }
    }
  }, [voices]);

  const applyProfile = (profile: VoiceProfile) => {
    const voice = voices.find(v => v.voiceURI === profile.voiceURI);
    if (voice) setVoice(voice);
    setRate(profile.rate);
    setPitch(profile.pitch);
    setVolume(profile.volume);
  };

  const saveProfile = () => {
    if (!newProfileName.trim()) {
      toast({ title: "Error", description: "Please enter a profile name", variant: "destructive" });
      return;
    }

    const newProfile: VoiceProfile = {
      id: `profile_${Date.now()}`,
      name: newProfileName,
      voiceURI: currentVoice?.voiceURI || '',
      lang: currentVoice?.lang || 'en-US',
      rate,
      pitch,
      volume,
      isDefault: savedProfiles.length === 0,
    };

    const updated = [...savedProfiles, newProfile];
    setSavedProfiles(updated);
    localStorage.setItem('voiceProfiles', JSON.stringify(updated));
    setNewProfileName("");
    setShowProfileForm(false);
    setSelectedProfileId(newProfile.id);
    toast({ title: "Profile Saved", description: `Voice profile "${newProfileName}" has been saved.` });
  };

  const deleteProfile = (profileId: string) => {
    const updated = savedProfiles.filter(p => p.id !== profileId);
    setSavedProfiles(updated);
    localStorage.setItem('voiceProfiles', JSON.stringify(updated));
    if (selectedProfileId === profileId) {
      setSelectedProfileId(null);
    }
    toast({ title: "Profile Deleted", description: "Voice profile has been removed." });
  };

  const setDefaultProfile = (profileId: string) => {
    const updated = savedProfiles.map(p => ({
      ...p,
      isDefault: p.id === profileId,
    }));
    setSavedProfiles(updated);
    localStorage.setItem('voiceProfiles', JSON.stringify(updated));
    toast({ title: "Default Set", description: "This profile will be used by default." });
  };

  const handleSpeak = () => {
    if (!textToSpeak.trim()) {
      toast({ title: "No Text", description: "Please enter some text to speak.", variant: "destructive" });
      return;
    }
    speak(textToSpeak);
  };

  const handleVoiceCommand = (command: string) => {
    const lowerCommand = command.toLowerCase().trim();
    
    if (lowerCommand.includes('stop') || lowerCommand.includes('cancel')) {
      cancel();
      toast({ title: "Voice Command", description: "Speech stopped." });
    } else if (lowerCommand.includes('pause')) {
      pause();
      toast({ title: "Voice Command", description: "Speech paused." });
    } else if (lowerCommand.includes('resume') || lowerCommand.includes('continue')) {
      resume();
      toast({ title: "Voice Command", description: "Speech resumed." });
    } else if (lowerCommand.includes('faster')) {
      setRate(Math.min(rate + 0.25, 2));
      toast({ title: "Voice Command", description: `Speed increased to ${rate + 0.25}x` });
    } else if (lowerCommand.includes('slower')) {
      setRate(Math.max(rate - 0.25, 0.5));
      toast({ title: "Voice Command", description: `Speed decreased to ${rate - 0.25}x` });
    } else {
      setTextToSpeak(command);
      speak(command);
    }
  };

  const groupedVoices = voices.reduce((acc, voice) => {
    const lang = voice.lang.split('-')[0];
    if (!acc[lang]) acc[lang] = [];
    acc[lang].push(voice);
    return acc;
  }, {} as Record<string, SpeechSynthesisVoice[]>);

  if (!ttsSupported) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardHeader className="text-center">
            <VolumeX className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <CardTitle>Voice AI Not Supported</CardTitle>
            <CardDescription>
              Your browser doesn't support the Web Speech API. Please use Chrome, Edge, or Safari for Voice AI features.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Volume2 className="h-8 w-8 text-primary" />
            <h1 className="text-2xl sm:text-3xl font-bold">Voice AI</h1>
            <Badge variant="secondary" className="ml-2">
              {voices.length} voices available
            </Badge>
          </div>
          <p className="text-muted-foreground">
            Text-to-speech, voice commands, and audio content creation
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto">
            <TabsTrigger value="text-to-speech" className="text-xs sm:text-sm py-2">
              <Volume2 className="h-4 w-4 mr-1" />
              Text to Speech
            </TabsTrigger>
            <TabsTrigger value="voice-commands" className="text-xs sm:text-sm py-2">
              <Mic className="h-4 w-4 mr-1" />
              Voice Commands
            </TabsTrigger>
            <TabsTrigger value="profiles" className="text-xs sm:text-sm py-2">
              <User className="h-4 w-4 mr-1" />
              Voice Profiles
            </TabsTrigger>
            <TabsTrigger value="audiobooks" className="text-xs sm:text-sm py-2">
              <Headphones className="h-4 w-4 mr-1" />
              Audiobooks
            </TabsTrigger>
          </TabsList>

          <TabsContent value="text-to-speech" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Text to Speech</CardTitle>
                    <CardDescription>
                      Enter text and listen to it spoken aloud
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Textarea
                      placeholder="Enter text to convert to speech..."
                      value={textToSpeak}
                      onChange={(e) => setTextToSpeak(e.target.value)}
                      className="min-h-[150px] resize-none"
                    />
                    
                    <div className="flex flex-wrap gap-2">
                      {!isSpeaking ? (
                        <Button onClick={handleSpeak} className="gap-2">
                          <Play className="h-4 w-4" />
                          Speak
                        </Button>
                      ) : (
                        <>
                          {isPaused ? (
                            <Button onClick={resume} className="gap-2">
                              <Play className="h-4 w-4" />
                              Resume
                            </Button>
                          ) : (
                            <Button onClick={pause} variant="secondary" className="gap-2">
                              <Pause className="h-4 w-4" />
                              Pause
                            </Button>
                          )}
                          <Button onClick={cancel} variant="destructive" className="gap-2">
                            <Square className="h-4 w-4" />
                            Stop
                          </Button>
                        </>
                      )}
                      <Button
                        variant="outline"
                        onClick={() => setTextToSpeak("")}
                        disabled={!textToSpeak}
                      >
                        Clear
                      </Button>
                    </div>

                    {isSpeaking && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="animate-pulse w-2 h-2 bg-green-500 rounded-full" />
                        Speaking...
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Settings className="h-5 w-5" />
                      Voice Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label>Voice</Label>
                      <Select
                        value={currentVoice?.voiceURI || ''}
                        onValueChange={(uri) => {
                          const voice = voices.find(v => v.voiceURI === uri);
                          if (voice) setVoice(voice);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a voice" />
                        </SelectTrigger>
                        <SelectContent className="max-h-[300px]">
                          {Object.entries(groupedVoices).map(([lang, langVoices]) => (
                            <div key={lang}>
                              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase">
                                {lang}
                              </div>
                              {langVoices.map((voice) => (
                                <SelectItem key={voice.voiceURI} value={voice.voiceURI}>
                                  {voice.name} {voice.default && "(Default)"}
                                </SelectItem>
                              ))}
                            </div>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label>Speed</Label>
                        <span className="text-sm text-muted-foreground">{rate.toFixed(2)}x</span>
                      </div>
                      <Slider
                        value={[rate]}
                        onValueChange={([value]) => setRate(value)}
                        min={0.5}
                        max={2}
                        step={0.1}
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label>Pitch</Label>
                        <span className="text-sm text-muted-foreground">{pitch.toFixed(2)}</span>
                      </div>
                      <Slider
                        value={[pitch]}
                        onValueChange={([value]) => setPitch(value)}
                        min={0.5}
                        max={2}
                        step={0.1}
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label>Volume</Label>
                        <span className="text-sm text-muted-foreground">{Math.round(volume * 100)}%</span>
                      </div>
                      <Slider
                        value={[volume]}
                        onValueChange={([value]) => setVolume(value)}
                        min={0}
                        max={1}
                        step={0.1}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => {
                        setTextToSpeak("Welcome to BookBridge Voice AI. I can read any text aloud for you.");
                        speak("Welcome to BookBridge Voice AI. I can read any text aloud for you.");
                      }}
                    >
                      <Wand2 className="h-4 w-4 mr-2" />
                      Try Demo Voice
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => setShowProfileForm(true)}
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Save Current as Profile
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Voice Info</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    {currentVoice && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Current Voice</span>
                          <span className="font-medium truncate max-w-[150px]">{currentVoice.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Language</span>
                          <span>{currentVoice.lang}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Local/Remote</span>
                          <Badge variant="outline" className="text-xs">
                            {currentVoice.localService ? 'Local' : 'Cloud'}
                          </Badge>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="voice-commands" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Mic className="h-5 w-5" />
                    Voice Commands
                  </CardTitle>
                  <CardDescription>
                    Use your voice to control the application
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!sttSupported ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <MicOff className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Speech recognition is not supported in your browser.</p>
                      <p className="text-sm">Please use Chrome or Edge.</p>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-center">
                        <Button
                          size="lg"
                          variant={isListening ? "destructive" : "default"}
                          className="h-20 w-20 rounded-full"
                          onClick={() => {
                            if (isListening) {
                              stopListening();
                            } else {
                              startListening({
                                onResult: (text, isFinal) => {
                                  if (isFinal) {
                                    handleVoiceCommand(text);
                                  }
                                },
                                onError: (error) => {
                                  toast({
                                    title: "Recognition Error",
                                    description: error.error || "Failed to recognize speech",
                                    variant: "destructive",
                                  });
                                },
                              });
                            }
                          }}
                        >
                          {isListening ? (
                            <MicOff className="h-8 w-8" />
                          ) : (
                            <Mic className="h-8 w-8" />
                          )}
                        </Button>
                      </div>

                      <div className="text-center">
                        {isListening ? (
                          <div className="flex items-center justify-center gap-2">
                            <div className="animate-pulse w-2 h-2 bg-red-500 rounded-full" />
                            <span className="text-sm">Listening...</span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            Click the microphone to start
                          </span>
                        )}
                      </div>

                      {transcript && (
                        <div className="p-4 bg-muted rounded-lg">
                          <Label className="text-xs text-muted-foreground">Recognized:</Label>
                          <p className="mt-1">{transcript}</p>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Available Commands</CardTitle>
                  <CardDescription>Say these commands to control Voice AI</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { command: '"Stop" or "Cancel"', description: 'Stop current speech' },
                      { command: '"Pause"', description: 'Pause speech' },
                      { command: '"Resume" or "Continue"', description: 'Resume paused speech' },
                      { command: '"Faster"', description: 'Increase speech speed' },
                      { command: '"Slower"', description: 'Decrease speech speed' },
                      { command: 'Any text', description: 'Speak the recognized text' },
                    ].map((item, index) => (
                      <div key={index} className="flex items-start gap-3 p-2 rounded hover:bg-muted/50">
                        <Badge variant="outline" className="font-mono text-xs shrink-0">
                          {item.command}
                        </Badge>
                        <span className="text-sm text-muted-foreground">{item.description}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="profiles" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Voice Profiles</CardTitle>
                  <CardDescription>
                    Save and manage your voice preferences
                  </CardDescription>
                </div>
                <Button onClick={() => setShowProfileForm(true)} className="gap-2">
                  <Plus className="h-4 w-4" />
                  New Profile
                </Button>
              </CardHeader>
              <CardContent>
                {showProfileForm && (
                  <div className="mb-6 p-4 border rounded-lg bg-muted/50">
                    <h4 className="font-medium mb-3">Create New Profile</h4>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Profile name..."
                        value={newProfileName}
                        onChange={(e) => setNewProfileName(e.target.value)}
                        className="flex-1"
                      />
                      <Button onClick={saveProfile}>
                        <Save className="h-4 w-4 mr-1" />
                        Save
                      </Button>
                      <Button variant="outline" onClick={() => setShowProfileForm(false)}>
                        Cancel
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      This will save your current voice, speed, pitch, and volume settings.
                    </p>
                  </div>
                )}

                {savedProfiles.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No voice profiles saved yet.</p>
                    <p className="text-sm">Create a profile to save your voice preferences.</p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {savedProfiles.map((profile) => (
                      <Card
                        key={profile.id}
                        className={`cursor-pointer transition-colors ${
                          selectedProfileId === profile.id ? 'ring-2 ring-primary' : ''
                        }`}
                        onClick={() => {
                          setSelectedProfileId(profile.id);
                          applyProfile(profile);
                        }}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h4 className="font-medium">{profile.name}</h4>
                              <p className="text-xs text-muted-foreground">{profile.lang}</p>
                            </div>
                            {profile.isDefault && (
                              <Badge variant="secondary" className="text-xs">Default</Badge>
                            )}
                          </div>
                          <div className="space-y-1 text-xs text-muted-foreground">
                            <div className="flex justify-between">
                              <span>Speed:</span>
                              <span>{profile.rate}x</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Pitch:</span>
                              <span>{profile.pitch}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Volume:</span>
                              <span>{Math.round(profile.volume * 100)}%</span>
                            </div>
                          </div>
                          <div className="flex gap-1 mt-3">
                            {!profile.isDefault && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-xs h-7"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDefaultProfile(profile.id);
                                }}
                              >
                                <Check className="h-3 w-3 mr-1" />
                                Set Default
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs h-7 text-destructive hover:text-destructive"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteProfile(profile.id);
                              }}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="audiobooks" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Headphones className="h-5 w-5" />
                  Audiobook Generator
                </CardTitle>
                <CardDescription>
                  Convert your books to audio format
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <BookOpen className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-medium mb-2">Generate Audiobooks</h3>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    Select any of your books to generate an audiobook using your preferred voice profile.
                  </p>
                  <Button className="gap-2" onClick={() => window.location.href = '/author-books'}>
                    <BookOpen className="h-4 w-4" />
                    Go to My Books
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
