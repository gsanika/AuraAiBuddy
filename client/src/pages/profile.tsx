import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ArrowLeft, User, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import BottomNavigation from "@/components/layout/bottom-navigation";
import AiAvatar from "@/components/avatar/ai-avatar";
import { apiRequest } from "@/lib/queryClient";
import { saveUserPreferences, getUserPreferences, type UserPreferences } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const [, setLocation] = useLocation();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    avatarStyle: "robot",
    voicePreference: "neutral" as "male" | "female" | "neutral",
  });
  const [userPreferences, setUserPreferences] = useState<UserPreferences | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    const preferences = getUserPreferences();
    if (preferences) {
      setUserPreferences(preferences);
      setFormData({
        name: preferences.name,
        username: preferences.name.toLowerCase().replace(/\s+/g, ''),
        avatarStyle: preferences.avatarStyle,
        voicePreference: preferences.voicePreference,
      });
    } else {
      setIsEditing(true); // First time setup
    }
  }, []);

  const createUserMutation = useMutation({
    mutationFn: async (userData: { name: string; username: string; avatar_style: string; voice_preference: string }) => {
      const response = await apiRequest('POST', '/api/users', userData);
      return response.json();
    },
    onSuccess: (user) => {
      const preferences: UserPreferences = {
        userId: user.id,
        name: user.name,
        avatarStyle: user.avatar_style,
        voicePreference: user.voice_preference as "male" | "female" | "neutral",
        darkMode: false,
      };
      
      saveUserPreferences(preferences);
      setUserPreferences(preferences);
      setIsEditing(false);
      
      toast({
        title: "Profile created!",
        description: "Welcome to AuraAI! Your AI buddy is ready to chat.",
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      
      // Redirect to home after successful setup
      setTimeout(() => setLocation("/"), 1000);
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: async (userData: { name: string; avatar_style: string; voice_preference: string }) => {
      if (!userPreferences?.userId) throw new Error("No user ID");
      const response = await apiRequest('PUT', `/api/users/${userPreferences.userId}`, userData);
      return response.json();
    },
    onSuccess: (user) => {
      const updatedPreferences: UserPreferences = {
        ...userPreferences!,
        name: user.name,
        avatarStyle: user.avatar_style,
        voicePreference: user.voice_preference as "male" | "female" | "neutral",
      };
      
      saveUserPreferences(updatedPreferences);
      setUserPreferences(updatedPreferences);
      setIsEditing(false);
      
      toast({
        title: "Profile updated!",
        description: "Your changes have been saved successfully.",
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/users', userPreferences?.userId] });
    },
  });

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast({
        title: "Name required",
        description: "Please enter your name to continue.",
        variant: "destructive",
      });
      return;
    }

    const userData = {
      name: formData.name,
      username: formData.username || formData.name.toLowerCase().replace(/\s+/g, ''),
      avatar_style: formData.avatarStyle,
      voice_preference: formData.voicePreference,
    };

    try {
      if (userPreferences?.userId) {
        await updateUserMutation.mutateAsync({
          name: userData.name,
          avatar_style: userData.avatar_style,
          voice_preference: userData.voice_preference,
        });
      } else {
        await createUserMutation.mutateAsync(userData);
      }
    } catch (error) {
      toast({
        title: "Error saving profile",
        description: "Please try again or check your connection.",
        variant: "destructive",
      });
    }
  };

  const isFirstTimeSetup = !userPreferences?.userId;

  return (
    <>
      <div className="flex flex-col h-screen">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-accent text-primary-foreground p-4 flex items-center space-x-3">
          {!isFirstTimeSetup && (
            <Button
              variant="ghost"
              size="sm"
              className="p-2 hover:bg-white/20 rounded-full text-primary-foreground hover:text-primary-foreground"
              onClick={() => setLocation("/")}
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
          )}
          <User className="w-6 h-6" />
          <h1 className="text-lg font-semibold flex-1" data-testid="text-profile-title">
            {isFirstTimeSetup ? "Welcome to AuraAI!" : "Profile"}
          </h1>
          {!isFirstTimeSetup && !isEditing && (
            <Button
              variant="ghost"
              size="sm"
              className="text-primary-foreground hover:text-primary-foreground"
              onClick={() => setIsEditing(true)}
              data-testid="button-edit"
            >
              Edit
            </Button>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 p-4 pb-24 overflow-y-auto">
          {isFirstTimeSetup && (
            <Card className="mb-6 border-primary/20 bg-primary/5">
              <CardContent className="p-4 text-center">
                <div className="text-4xl mb-2">👋</div>
                <h3 className="font-semibold text-foreground mb-2">Let's get you set up!</h3>
                <p className="text-sm text-muted-foreground">
                  Tell us a bit about yourself so your AI buddy can provide the best experience.
                </p>
              </CardContent>
            </Card>
          )}

          <div className="space-y-6">
            {/* Avatar Preview */}
            <Card>
              <CardContent className="p-6 text-center">
                <AiAvatar size="lg" emotion="friendly" animated={true} />
                <p className="text-sm text-muted-foreground mt-4">Your AI Buddy</p>
              </CardContent>
            </Card>

            {/* Profile Form */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name" className="text-sm font-medium">Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter your name"
                    disabled={!isEditing && !isFirstTimeSetup}
                    className="mt-1"
                    data-testid="input-name"
                  />
                </div>

                {isFirstTimeSetup && (
                  <div>
                    <Label htmlFor="username" className="text-sm font-medium">Username</Label>
                    <Input
                      id="username"
                      value={formData.username}
                      onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                      placeholder="Choose a username"
                      className="mt-1"
                      data-testid="input-username"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Preferences */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Avatar Style</Label>
                  <Select
                    value={formData.avatarStyle}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, avatarStyle: value }))}
                    disabled={!isEditing && !isFirstTimeSetup}
                  >
                    <SelectTrigger className="mt-1" data-testid="select-avatar">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="robot">🤖 Friendly Robot</SelectItem>
                      <SelectItem value="creature">👽 Cute Creature</SelectItem>
                      <SelectItem value="abstract">✨ Abstract Being</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm font-medium">Voice Preference</Label>
                  <Select
                    value={formData.voicePreference}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, voicePreference: value as "male" | "female" | "neutral" }))}
                    disabled={!isEditing && !isFirstTimeSetup}
                  >
                    <SelectTrigger className="mt-1" data-testid="select-voice">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="female">👩 Female Voice</SelectItem>
                      <SelectItem value="male">👨 Male Voice</SelectItem>
                      <SelectItem value="neutral">🤖 Neutral Voice</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Stats (only show for existing users) */}
            {userPreferences?.userId && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Your Journey</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-primary" data-testid="text-friendship-stat">
                        Level {userPreferences ? 8 : 1}
                      </div>
                      <div className="text-xs text-muted-foreground">Friendship</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-accent" data-testid="text-conversations-stat">
                        47
                      </div>
                      <div className="text-xs text-muted-foreground">Chats</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Action Buttons */}
            {(isEditing || isFirstTimeSetup) && (
              <div className="flex space-x-3">
                {!isFirstTimeSetup && (
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setIsEditing(false);
                      // Reset form data
                      if (userPreferences) {
                        setFormData({
                          name: userPreferences.name,
                          username: userPreferences.name.toLowerCase().replace(/\s+/g, ''),
                          avatarStyle: userPreferences.avatarStyle,
                          voicePreference: userPreferences.voicePreference,
                        });
                      }
                    }}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  className="flex-1"
                  onClick={handleSave}
                  disabled={createUserMutation.isPending || updateUserMutation.isPending}
                  data-testid="button-save"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isFirstTimeSetup ? "Get Started" : "Save Changes"}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {!isFirstTimeSetup && <BottomNavigation />}
    </>
  );
}
