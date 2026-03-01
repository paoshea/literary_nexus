import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Check, Globe, Languages, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const LANGUAGE_PREF_KEY = "bookbridge-language-preference";

interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  status: "available" | "partial" | "planned";
}

const languages: Language[] = [
  { code: "en", name: "English", nativeName: "English", flag: "🇬🇧", status: "available" },
  { code: "es", name: "Spanish", nativeName: "Español", flag: "🇪🇸", status: "planned" },
  { code: "fr", name: "French", nativeName: "Français", flag: "🇫🇷", status: "planned" },
  { code: "de", name: "German", nativeName: "Deutsch", flag: "🇩🇪", status: "planned" },
  { code: "it", name: "Italian", nativeName: "Italiano", flag: "🇮🇹", status: "planned" },
  { code: "pt", name: "Portuguese", nativeName: "Português", flag: "🇵🇹", status: "planned" },
  { code: "nl", name: "Dutch", nativeName: "Nederlands", flag: "🇳🇱", status: "planned" },
  { code: "pl", name: "Polish", nativeName: "Polski", flag: "🇵🇱", status: "planned" },
  { code: "ru", name: "Russian", nativeName: "Русский", flag: "🇷🇺", status: "planned" },
  { code: "zh", name: "Chinese (Simplified)", nativeName: "中文（简体）", flag: "🇨🇳", status: "planned" },
  { code: "zh-TW", name: "Chinese (Traditional)", nativeName: "中文（繁體）", flag: "🇹🇼", status: "planned" },
  { code: "ja", name: "Japanese", nativeName: "日本語", flag: "🇯🇵", status: "planned" },
  { code: "ko", name: "Korean", nativeName: "한국어", flag: "🇰🇷", status: "planned" },
  { code: "ar", name: "Arabic", nativeName: "العربية", flag: "🇸🇦", status: "planned" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", flag: "🇮🇳", status: "planned" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe", flag: "🇹🇷", status: "planned" },
  { code: "sv", name: "Swedish", nativeName: "Svenska", flag: "🇸🇪", status: "planned" },
  { code: "no", name: "Norwegian", nativeName: "Norsk", flag: "🇳🇴", status: "planned" },
  { code: "da", name: "Danish", nativeName: "Dansk", flag: "🇩🇰", status: "planned" },
  { code: "fi", name: "Finnish", nativeName: "Suomi", flag: "🇫🇮", status: "planned" },
];

const statusConfig = {
  available: { label: "Available", className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" },
  partial: { label: "Partial", className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300" },
  planned: { label: "Coming Soon", className: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400" },
};

export default function LanguageSettings() {
  const { toast } = useToast();
  const [selectedCode, setSelectedCode] = useState("en");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(LANGUAGE_PREF_KEY);
    if (stored) setSelectedCode(stored);
  }, []);

  const handleSelect = (code: string) => {
    const lang = languages.find(l => l.code === code);
    if (!lang || lang.status !== "available") return;
    setSelectedCode(code);
  };

  const handleSave = () => {
    localStorage.setItem(LANGUAGE_PREF_KEY, selectedCode);
    setSaved(true);
    const lang = languages.find(l => l.code === selectedCode);
    toast({
      title: "Language preference saved",
      description: `Display language set to ${lang?.name || selectedCode}. Full translations are being rolled out progressively.`,
    });
    setTimeout(() => setSaved(false), 3000);
  };

  const currentLang = languages.find(l => l.code === selectedCode) || languages[0];

  return (
    <div className="container max-w-4xl mx-auto py-8 px-4 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-violet-100 dark:bg-violet-900/30 rounded-lg">
          <Languages className="h-6 w-6 text-violet-600 dark:text-violet-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Language & Region</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Set your preferred display language for BookBridge
          </p>
        </div>
      </div>

      <Alert className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30">
        <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        <AlertDescription className="text-blue-800 dark:text-blue-300">
          BookBridge is currently available in English. Translations for additional languages are in active development and will be rolled out progressively. Setting a preference now ensures you'll be switched automatically when your language becomes available.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Select Display Language
          </CardTitle>
          <CardDescription>
            Currently selected: <strong>{currentLang.flag} {currentLang.name}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {languages.map((lang) => {
              const isSelected = selectedCode === lang.code;
              const isSelectable = lang.status === "available";
              const config = statusConfig[lang.status];

              return (
                <button
                  key={lang.code}
                  onClick={() => handleSelect(lang.code)}
                  disabled={!isSelectable}
                  className={`flex items-center justify-between p-3 rounded-lg border-2 text-left transition-all ${
                    isSelected
                      ? "border-violet-500 bg-violet-50 dark:bg-violet-900/20"
                      : isSelectable
                      ? "border-gray-200 dark:border-gray-700 hover:border-violet-300 hover:bg-violet-50/50 dark:hover:bg-violet-900/10 cursor-pointer"
                      : "border-gray-100 dark:border-gray-800 opacity-60 cursor-not-allowed"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl leading-none">{lang.flag}</span>
                    <div>
                      <div className="font-medium text-sm text-gray-900 dark:text-white">{lang.name}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{lang.nativeName}</div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {isSelected && (
                      <Check className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                    )}
                    <Badge className={`text-xs px-1.5 py-0 ${config.className}`}>
                      {config.label}
                    </Badge>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Greyed-out languages are in translation and will be activated when ready.
            </p>
            <Button
              onClick={handleSave}
              className="bg-violet-600 hover:bg-violet-700 text-white"
              disabled={saved}
            >
              {saved ? (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Saved
                </>
              ) : (
                "Save Preference"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Translation Progress</CardTitle>
          <CardDescription>Current status of the BookBridge localisation effort</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { region: "Core UI & Navigation", pct: 100, note: "English complete" },
              { region: "Platform features (writing, reading, community)", pct: 100, note: "English complete" },
              { region: "European languages (ES, FR, DE, IT, PT)", pct: 12, note: "In progress" },
              { region: "Asian languages (ZH, JA, KO)", pct: 5, note: "Planned" },
              { region: "Arabic & RTL layout support", pct: 0, note: "Planned" },
            ].map((row) => (
              <div key={row.region}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700 dark:text-gray-300">{row.region}</span>
                  <span className="text-gray-500 dark:text-gray-400 text-xs">{row.note}</span>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-violet-500 rounded-full transition-all"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
