import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ArrowLeft, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDistanceToNow, format } from "date-fns";
import BottomNavigation from "@/components/layout/bottom-navigation";
import MoodSelector from "@/components/mood/mood-selector";
import { apiRequest } from "@/lib/queryClient";
import { getUserPreferences } from "@/lib/storage";
import type { MoodEntry } from "@shared/schema";

export default function MoodJournal() {
  const [, setLocation] = useLocation();
  const [userPreferences] = useState(getUserPreferences());
  const [activeTab, setActiveTab] = useState("today");
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: moodEntries, isLoading } = useQuery({
    queryKey: ['/api/users', userPreferences?.userId, 'moods'],
    enabled: !!userPreferences?.userId,
  });

  const { data: latestMood } = useQuery({
    queryKey: ['/api/users', userPreferences?.userId, 'moods', 'latest'],
    enabled: !!userPreferences?.userId,
  });

  const createMoodMutation = useMutation({
    mutationFn: async (data: { mood: string; note?: string }) => {
      const response = await apiRequest('POST', `/api/users/${userPreferences?.userId}/moods`, data);
      return response.json();
    },
    onSuccess: (data) => {
      setAiResponse(data.aiResponse);
      queryClient.invalidateQueries({ queryKey: ['/api/users', userPreferences?.userId, 'moods'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', userPreferences?.userId, 'moods', 'latest'] });
    },
  });

  const handleMoodSelect = async (mood: string, note?: string) => {
    if (!userPreferences?.userId) return;
    
    try {
      await createMoodMutation.mutateAsync({ mood, note });
      setActiveTab("history");
    } catch (error) {
      console.error('Failed to save mood:', error);
    }
  };

  const moodColors: Record<string, string> = {
    happy: "mood-happy",
    neutral: "mood-neutral", 
    sad: "mood-sad",
    stressed: "mood-stressed",
    excited: "mood-excited",
    anxious: "mood-anxious",
    content: "mood-content",
  };

  const getMoodEmoji = (mood: string) => {
    const emojiMap: Record<string, string> = {
      happy: "😊",
      excited: "🎉", 
      content: "😌",
      neutral: "😐",
      sad: "😢",
      stressed: "😰",
      anxious: "😟",
    };
    return emojiMap[mood] || "😐";
  };

  if (!userPreferences) {
    return <div>Please set up your profile first.</div>;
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
          <Heart className="w-6 h-6" />
          <h1 className="text-lg font-semibold flex-1" data-testid="text-mood-title">Mood Journal</h1>
        </div>

        {/* Content */}
        <div className="flex-1 p-4 pb-24 overflow-y-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="today" data-testid="tab-today">Update Mood</TabsTrigger>
              <TabsTrigger value="history" data-testid="tab-history">History</TabsTrigger>
            </TabsList>

            <TabsContent value="today" className="space-y-4">
              {/* Current Mood Display */}
              {latestMood && (
                <Card className="bg-gradient-to-br from-accent/10 to-primary/10">
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-foreground mb-3">Current Mood</h3>
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-2xl">{getMoodEmoji(latestMood.mood)}</span>
                      <div>
                        <p className="font-medium text-foreground capitalize" data-testid="text-current-mood-label">
                          {latestMood.mood}
                        </p>
                        <p className="text-xs text-muted-foreground" data-testid="text-current-mood-time">
                          {formatDistanceToNow(new Date(latestMood.created_at), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                    {latestMood.note && (
                      <p className="text-sm text-muted-foreground italic" data-testid="text-current-mood-note">
                        "{latestMood.note}"
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Mood Selector */}
              <MoodSelector
                onSelectMood={handleMoodSelect}
                disabled={createMoodMutation.isPending}
              />

              {/* AI Response */}
              {aiResponse && (
                <Card className="border-primary/20 bg-primary/5">
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-foreground mb-2 flex items-center">
                      <span className="mr-2">💝</span>
                      Your AI Buddy Says:
                    </h4>
                    <p className="text-sm text-foreground" data-testid="text-ai-response">
                      {aiResponse}
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="history" className="space-y-4">
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="text-muted-foreground" data-testid="text-loading-history">Loading your mood history...</div>
                </div>
              ) : moodEntries && moodEntries.length > 0 ? (
                <div className="space-y-3">
                  {moodEntries.map((entry: MoodEntry) => (
                    <Card key={entry.id} data-testid={`mood-entry-${entry.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-3">
                          <span className="text-xl">{getMoodEmoji(entry.mood)}</span>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className={`mood-indicator ${moodColors[entry.mood] || 'mood-neutral'}`}></span>
                              <span className="font-medium text-foreground capitalize">
                                {entry.mood}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {format(new Date(entry.created_at), 'MMM d, h:mm a')}
                              </span>
                            </div>
                            {entry.note && (
                              <p className="text-sm text-muted-foreground italic">
                                "{entry.note}"
                              </p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-6 text-center">
                    <div className="text-4xl mb-4">📝</div>
                    <h3 className="font-semibold text-foreground mb-2" data-testid="text-no-entries">No mood entries yet</h3>
                    <p className="text-muted-foreground text-sm mb-4">
                      Start tracking your mood to see patterns and get personalized insights!
                    </p>
                    <Button
                      onClick={() => setActiveTab("today")}
                      data-testid="button-add-first-mood"
                    >
                      Add Your First Mood
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <BottomNavigation />
    </>
  );
}
