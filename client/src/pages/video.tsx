import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Video as VideoIcon, VideoOff, Mic, MicOff, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import AiAvatar from "@/components/avatar/ai-avatar";
import { getUserPreferences } from "@/lib/storage";

export default function Video() {
  const [, setLocation] = useLocation();
  const [userPreferences, setUserPreferences] = useState(getUserPreferences());
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isMicOn, setIsMicOn] = useState(true);

  useEffect(() => {
    if (!userPreferences) {
      setLocation("/profile");
    }
  }, [userPreferences, setLocation]);

  if (!userPreferences) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-primary/10 to-accent/10">
      {/* Video Header */}
      <div className="bg-primary text-primary-foreground p-4 flex items-center space-x-3">
        <Button
          variant="ghost"
          size="sm"
          className="p-2 hover:bg-white/20 rounded-full text-primary-foreground hover:text-primary-foreground"
          onClick={() => setLocation("/")}
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h3 className="font-semibold flex-1" data-testid="text-video-title">Video Call</h3>
        <Button
          variant="ghost"
          size="sm"
          className="p-2 hover:bg-white/20 rounded-full text-primary-foreground hover:text-primary-foreground"
          onClick={() => setLocation("/chat")}
          data-testid="button-switch-text"
        >
          <MessageCircle className="w-5 h-5" />
        </Button>
      </div>

      {/* Video Content */}
      <div className="flex-1 relative">
        {/* Main AI Video Frame */}
        <div className="h-full flex items-center justify-center p-6">
          <Card className="w-full max-w-md aspect-[4/3] relative overflow-hidden">
            <CardContent className="p-0 h-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              <div className="text-center">
                <AiAvatar size="lg" emotion="friendly" animated={true} />
                <p className="text-foreground mt-4 font-semibold" data-testid="text-ai-name">AuraAI</p>
                <p className="text-muted-foreground text-sm" data-testid="text-ai-status">Ready to chat face-to-face</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* User Video Frame (Picture-in-Picture) */}
        {isCameraOn && (
          <Card className="absolute top-6 right-6 w-32 h-24 overflow-hidden">
            <CardContent className="p-0 h-full bg-secondary flex items-center justify-center">
              <div className="text-center">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center mb-1">
                  <span className="text-white text-sm font-medium">
                    {userPreferences.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground" data-testid="text-user-name">{userPreferences.name}</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Video Controls */}
      <div className="p-6">
        <div className="flex items-center justify-center space-x-4 mb-6">
          {/* Microphone Toggle */}
          <Button
            size="lg"
            variant={isMicOn ? "default" : "destructive"}
            className="w-14 h-14 rounded-full"
            onClick={() => setIsMicOn(!isMicOn)}
            data-testid="button-toggle-mic"
          >
            {isMicOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
          </Button>

          {/* Camera Toggle */}
          <Button
            size="lg"
            variant={isCameraOn ? "default" : "secondary"}
            className="w-14 h-14 rounded-full"
            onClick={() => setIsCameraOn(!isCameraOn)}
            data-testid="button-toggle-camera"
          >
            {isCameraOn ? <VideoIcon className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
          </Button>
        </div>

        {/* Feature Notice */}
        <Card>
          <CardContent className="p-4 text-center">
            <h3 className="font-semibold text-foreground mb-2" data-testid="text-coming-soon">Coming Soon!</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Video calling with your AI buddy is currently in development. 
              For now, try our text chat or voice features!
            </p>
            <div className="flex space-x-2 justify-center">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setLocation("/chat")}
                data-testid="button-try-chat"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Try Chat
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setLocation("/voice")}
                data-testid="button-try-voice"
              >
                <Mic className="w-4 h-4 mr-2" />
                Try Voice
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
