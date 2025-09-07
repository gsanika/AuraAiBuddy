import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import StatusBar from "@/components/layout/status-bar";
import BottomNavigation from "@/components/layout/bottom-navigation";
import AiAvatar from "@/components/avatar/ai-avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MessageCircle, Mic, Video, Plus, ArrowRight } from "lucide-react";
import { getUserPreferences, type UserPreferences } from "@/lib/storage";
import type { MoodEntry } from "@shared/schema";

export default function Home() {
  const [, setLocation] = useLocation();
  const [userPreferences, setUserPreferences] = useState<UserPreferences | null>(null);

  // Load user preferences from localStorage
  useEffect(() => {
    const preferences = getUserPreferences();
    if (preferences) {
      setUserPreferences(preferences);
    } else {
      // Redirect to profile setup if no preferences found
      setLocation("/profile");
    }
  }, [setLocation]);

  // Fetch latest mood entry
  const { data: latestMood } = useQuery({
    queryKey: ['/api/users', userPreferences?.userId, 'moods', 'latest'],
    enabled: !!userPreferences?.userId,
  });

  // Fetch user stats
  const { data: user } = useQuery({
    queryKey: ['/api/users', userPreferences?.userId],
    enabled: !!userPreferences?.userId,
  });

  if (!userPreferences) {
    return <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-muted-foreground">Setting up your profile...</p>
      </div>
    </div>;
  }

  const moodColors: Record<string, string> = {
    happy: "mood-happy",
    neutral: "mood-neutral", 
    sad: "mood-sad",
    stressed: "mood-stressed",
    excited: "mood-excited",
    anxious: "mood-anxious",
    content: "mood-content",
  };

  const getMoodLabel = (mood: string) => {
    return mood.charAt(0).toUpperCase() + mood.slice(1);
  };

  return (
    <>
      <StatusBar userName={userPreferences.name} />
      
      <div className="flex-1 px-6 py-8 pb-24">
        {/* Welcome Section */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground mb-2" data-testid="text-welcome">
            Hello, <span className="text-primary">{userPreferences.name}</span>! 👋
          </h1>
          <p className="text-muted-foreground text-sm" data-testid="text-subtitle">Your AI buddy is ready to chat</p>
        </div>

        {/* Avatar Container */}
        <div className="mb-8">
          <AiAvatar size="lg" emotion="friendly" animated={true} />
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-secondary/50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-primary" data-testid="text-conversations-count">
              {user?.total_conversations || 0}
            </div>
            <div className="text-xs text-muted-foreground">Conversations</div>
          </div>
          <div className="bg-secondary/50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-accent" data-testid="text-friendship-level">
              Level {user?.friendship_level || 1}
            </div>
            <div className="text-xs text-muted-foreground">Friendship</div>
          </div>
        </div>

        {/* Interaction Modes */}
        <div className="space-y-4 mb-8">
          <h2 className="text-lg font-semibold text-foreground mb-4">Choose Your Mode</h2>
          
          {/* Chat Mode Card */}
          <Card className="mode-card cursor-pointer" onClick={() => setLocation("/chat")} data-testid="card-chat-mode">
            <CardContent className="p-4">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">Text Chat</h3>
                  <p className="text-sm text-muted-foreground">Type and chat with emojis</p>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          {/* Voice Mode Card */}
          <Card className="mode-card cursor-pointer" onClick={() => setLocation("/voice")} data-testid="card-voice-mode">
            <CardContent className="p-4">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                  <Mic className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">Voice Talk</h3>
                  <p className="text-sm text-muted-foreground">Speak naturally with your buddy</p>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="voice-wave bg-green-400 w-1 rounded-full h-5"></div>
                  <div className="voice-wave bg-green-400 w-1 rounded-full h-5" style={{ animationDelay: '0.2s' }}></div>
                  <div className="voice-wave bg-green-400 w-1 rounded-full h-5" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Video Mode Card */}
          <Card className="mode-card cursor-pointer" onClick={() => setLocation("/video")} data-testid="card-video-mode">
            <CardContent className="p-4">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
                  <Video className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">Video Call</h3>
                  <p className="text-sm text-muted-foreground">Face-to-face conversation</p>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Mood Section */}
        {latestMood && (
          <Card className="bg-gradient-to-br from-accent/10 to-primary/10 mb-8">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-foreground">Today's Mood</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-sm text-primary font-medium"
                  onClick={() => setLocation("/mood")}
                  data-testid="button-view-journal"
                >
                  View Journal
                </Button>
              </div>
              <div className="flex items-center space-x-3 mb-3">
                <span className={`mood-indicator ${moodColors[latestMood.mood] || 'mood-neutral'}`}></span>
                <span className="text-sm text-foreground" data-testid="text-current-mood">
                  Feeling {getMoodLabel(latestMood.mood)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(latestMood.created_at).toLocaleTimeString('en-US', { 
                    hour: 'numeric', 
                    minute: '2-digit', 
                    hour12: true 
                  })}
                </span>
              </div>
              {latestMood.note && (
                <p className="text-sm text-muted-foreground mb-3" data-testid="text-mood-note">
                  "{latestMood.note}"
                </p>
              )}
              <Button
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() => setLocation("/mood")}
                data-testid="button-update-mood"
              >
                Update Mood
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <BottomNavigation />

      {/* Floating Action Button */}
      <Button
        className="fixed bottom-20 right-6 w-14 h-14 rounded-full shadow-lg hover:scale-110 transition-all"
        onClick={() => setLocation("/chat")}
        data-testid="button-quick-chat"
      >
        <Plus className="w-6 h-6" />
      </Button>
    </>
  );
}
