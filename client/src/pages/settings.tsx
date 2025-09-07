import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Settings as SettingsIcon, Moon, Sun, Volume2, Shield, Trash2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import BottomNavigation from "@/components/layout/bottom-navigation";
import { getUserPreferences, saveUserPreferences, localStorageService, type UserPreferences } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const [, setLocation] = useLocation();
  const [userPreferences, setUserPreferences] = useState<UserPreferences | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [voicePreference, setVoicePreference] = useState<"male" | "female" | "neutral">("neutral");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [autoSpeechEnabled, setAutoSpeechEnabled] = useState(true);
  const [dataCollection, setDataCollection] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const preferences = getUserPreferences();
    if (preferences) {
      setUserPreferences(preferences);
      setDarkMode(preferences.darkMode || false);
      setVoicePreference(preferences.voicePreference);
    } else {
      setLocation("/profile");
    }

    // Check system theme preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (!preferences?.darkMode && prefersDark) {
      setDarkMode(true);
    }

    // Load other settings from localStorage
    const notifPref = localStorageService.getItem<boolean>('notifications_enabled');
    if (notifPref !== null) setNotificationsEnabled(notifPref);

    const autoSpeechPref = localStorageService.getItem<boolean>('auto_speech_enabled');
    if (autoSpeechPref !== null) setAutoSpeechEnabled(autoSpeechPref);

    const dataPref = localStorageService.getItem<boolean>('data_collection_enabled');
    if (dataPref !== null) setDataCollection(dataPref);
  }, [setLocation]);

  const handleDarkModeToggle = (enabled: boolean) => {
    setDarkMode(enabled);
    
    if (userPreferences) {
      const updatedPreferences = { ...userPreferences, darkMode: enabled };
      saveUserPreferences(updatedPreferences);
      setUserPreferences(updatedPreferences);
    }

    // Apply dark mode to document
    if (enabled) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    toast({
      title: `${enabled ? 'Dark' : 'Light'} mode enabled`,
      description: "Your theme preference has been saved.",
    });
  };

  const handleVoicePreferenceChange = (preference: "male" | "female" | "neutral") => {
    setVoicePreference(preference);
    
    if (userPreferences) {
      const updatedPreferences = { ...userPreferences, voicePreference: preference };
      saveUserPreferences(updatedPreferences);
      setUserPreferences(updatedPreferences);
    }

    toast({
      title: "Voice preference updated",
      description: `Your AI buddy will now use a ${preference} voice.`,
    });
  };

  const handleNotificationsToggle = (enabled: boolean) => {
    setNotificationsEnabled(enabled);
    localStorageService.setItem('notifications_enabled', enabled);
    
    toast({
      title: `Notifications ${enabled ? 'enabled' : 'disabled'}`,
      description: enabled ? "You'll receive app notifications." : "App notifications are turned off.",
    });
  };

  const handleAutoSpeechToggle = (enabled: boolean) => {
    setAutoSpeechEnabled(enabled);
    localStorageService.setItem('auto_speech_enabled', enabled);
    
    toast({
      title: `Auto-speech ${enabled ? 'enabled' : 'disabled'}`,
      description: enabled ? "AI responses will be spoken automatically." : "You'll need to manually play AI responses.",
    });
  };

  const handleDataCollectionToggle = (enabled: boolean) => {
    setDataCollection(enabled);
    localStorageService.setItem('data_collection_enabled', enabled);
    
    toast({
      title: `Data collection ${enabled ? 'enabled' : 'disabled'}`,
      description: enabled ? "Usage data will be collected to improve the app." : "No usage data will be collected.",
    });
  };

  const handleClearData = () => {
    try {
      // Clear all app data except user preferences
      const preferences = getUserPreferences();
      localStorageService.clear();
      if (preferences) {
        saveUserPreferences(preferences);
      }
      
      toast({
        title: "Data cleared",
        description: "All chat history and cached data has been removed.",
      });
    } catch (error) {
      toast({
        title: "Error clearing data",
        description: "There was a problem clearing your data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSignOut = () => {
    try {
      localStorageService.clear();
      toast({
        title: "Signed out",
        description: "You have been signed out successfully.",
      });
      setLocation("/profile");
    } catch (error) {
      toast({
        title: "Error signing out",
        description: "There was a problem signing you out. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (!userPreferences) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <div className="flex flex-col h-screen">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-accent text-primary-foreground p-4 flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            className="p-2 hover:bg-white/20 rounded-full text-primary-foreground hover:text-primary-foreground"
            onClick={() => setLocation("/")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <SettingsIcon className="w-6 h-6" />
          <h1 className="text-lg font-semibold flex-1" data-testid="text-settings-title">Settings</h1>
        </div>

        {/* Content */}
        <div className="flex-1 p-4 pb-24 overflow-y-auto space-y-6">
          
          {/* Appearance Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                {darkMode ? <Moon className="w-5 h-5 mr-2" /> : <Sun className="w-5 h-5 mr-2" />}
                Appearance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">Dark Mode</p>
                  <p className="text-sm text-muted-foreground">Switch between light and dark themes</p>
                </div>
                <Switch
                  checked={darkMode}
                  onCheckedChange={handleDarkModeToggle}
                  data-testid="switch-dark-mode"
                />
              </div>
            </CardContent>
          </Card>

          {/* Voice & Audio Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Volume2 className="w-5 h-5 mr-2" />
                Voice & Audio
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="font-medium text-foreground mb-2">Voice Preference</p>
                <Select
                  value={voicePreference}
                  onValueChange={handleVoicePreferenceChange}
                >
                  <SelectTrigger data-testid="select-voice-preference">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="female">👩 Female Voice</SelectItem>
                    <SelectItem value="male">👨 Male Voice</SelectItem>
                    <SelectItem value="neutral">🤖 Neutral Voice</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">Auto-play AI Responses</p>
                  <p className="text-sm text-muted-foreground">Automatically speak AI responses in voice mode</p>
                </div>
                <Switch
                  checked={autoSpeechEnabled}
                  onCheckedChange={handleAutoSpeechToggle}
                  data-testid="switch-auto-speech"
                />
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Notifications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">Push Notifications</p>
                  <p className="text-sm text-muted-foreground">Receive reminders and updates</p>
                </div>
                <Switch
                  checked={notificationsEnabled}
                  onCheckedChange={handleNotificationsToggle}
                  data-testid="switch-notifications"
                />
              </div>
            </CardContent>
          </Card>

          {/* Privacy & Data */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Privacy & Data
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">Usage Data Collection</p>
                  <p className="text-sm text-muted-foreground">Help improve the app by sharing usage data</p>
                </div>
                <Switch
                  checked={dataCollection}
                  onCheckedChange={handleDataCollectionToggle}
                  data-testid="switch-data-collection"
                />
              </div>

              <Separator />

              <div>
                <p className="font-medium text-foreground mb-2">Data Management</p>
                <div className="space-y-2">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full justify-start"
                        data-testid="button-clear-data"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Clear Chat History & Cache
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Clear Data</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete all your chat history, mood entries, and cached data. 
                          Your profile settings will be preserved. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel data-testid="button-cancel-clear">Cancel</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={handleClearData}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          data-testid="button-confirm-clear"
                        >
                          Clear Data
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Account</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="font-medium text-foreground mb-1">Signed in as</p>
                <p className="text-sm text-muted-foreground" data-testid="text-current-user">{userPreferences.name}</p>
              </div>

              <Separator />

              <div className="space-y-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/profile")}
                  data-testid="button-edit-profile"
                >
                  Edit Profile
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full justify-start text-destructive hover:text-destructive"
                      data-testid="button-sign-out"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Sign Out</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to sign out? This will clear all your local data and settings.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel data-testid="button-cancel-signout">Cancel</AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={handleSignOut}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        data-testid="button-confirm-signout"
                      >
                        Sign Out
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>

          {/* App Info */}
          <Card>
            <CardContent className="p-4 text-center">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">AuraAI Version 1.0.0</p>
                <p className="text-xs text-muted-foreground">
                  Your AI buddy that chats, talks, and feels alive
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <BottomNavigation />
    </>
  );
}
