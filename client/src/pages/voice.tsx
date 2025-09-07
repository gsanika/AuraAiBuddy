import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Mic, MicOff, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import AiAvatar from "@/components/avatar/ai-avatar";
import { useSpeech } from "@/hooks/use-speech";
import { useChat } from "@/hooks/use-chat";
import { getUserPreferences } from "@/lib/storage";

export default function Voice() {
  const [, setLocation] = useLocation();
  const [userPreferences, setUserPreferences] = useState(getUserPreferences());
  const [currentTranscript, setCurrentTranscript] = useState("");
  const [subtitle, setSubtitle] = useState("Tap the microphone to start speaking");

  const {
    isListening,
    isSpeaking,
    transcript,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    isSupported,
  } = useSpeech();

  const {
    messages,
    sendMessage,
    isSendingMessage,
  } = useChat(undefined, userPreferences?.userId);

  useEffect(() => {
    if (!userPreferences) {
      setLocation("/profile");
    }
  }, [userPreferences, setLocation]);

  useEffect(() => {
    if (transcript) {
      setCurrentTranscript(transcript);
      handleSendVoiceMessage(transcript);
    }
  }, [transcript]);

  const handleSendVoiceMessage = async (content: string) => {
    setSubtitle("Processing your message...");
    
    try {
      const conversationId = await sendMessage(content);
      
      // Get the latest AI response and speak it
      const latestMessages = messages.slice(-1);
      if (latestMessages.length > 0 && latestMessages[0].role === 'assistant') {
        const aiResponse = latestMessages[0].content;
        setSubtitle(aiResponse);
        await speak(aiResponse, userPreferences?.voicePreference);
      }
    } catch (error) {
      setSubtitle("Sorry, I couldn't process your message. Please try again.");
    }
  };

  const handleMicClick = async () => {
    if (isListening) {
      stopListening();
      setSubtitle("Processing...");
    } else if (isSpeaking) {
      stopSpeaking();
      setSubtitle("Tap the microphone to start speaking");
    } else {
      setCurrentTranscript("");
      setSubtitle("Listening...");
      await startListening();
    }
  };

  if (!userPreferences) {
    return <div>Loading...</div>;
  }

  if (!isSupported) {
    return (
      <div className="flex flex-col h-screen">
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
          <h3 className="font-semibold flex-1">Voice Chat</h3>
        </div>
        
        <div className="flex-1 flex items-center justify-center p-6">
          <Card>
            <CardContent className="p-6 text-center">
              <h3 className="text-lg font-semibold text-foreground mb-2">Voice Not Supported</h3>
              <p className="text-muted-foreground mb-4">
                Your browser doesn't support voice features. Please try using a different browser or switch to text chat.
              </p>
              <Button onClick={() => setLocation("/chat")} data-testid="button-switch-text">
                <MessageCircle className="w-4 h-4 mr-2" />
                Switch to Text Chat
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-primary/5 to-accent/5">
      {/* Voice Header */}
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
        <h3 className="font-semibold flex-1" data-testid="text-voice-title">Voice Chat</h3>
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

      {/* Voice Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-8">
        {/* AI Avatar */}
        <div className="relative">
          <AiAvatar 
            size="lg" 
            emotion={isSpeaking ? "happy" : isListening ? "thoughtful" : "friendly"} 
            animated={isSpeaking || isListening} 
          />
          {(isSpeaking || isListening) && (
            <div className="absolute -inset-4 border-4 border-primary/30 rounded-full animate-pulse"></div>
          )}
        </div>

        {/* Status Text */}
        <div className="text-center max-w-sm">
          <p className="text-lg text-foreground mb-2" data-testid="text-voice-subtitle">
            {isListening ? "I'm listening..." : isSpeaking ? "Speaking..." : "Ready to chat!"}
          </p>
          <p className="text-sm text-muted-foreground" data-testid="text-voice-instructions">
            {subtitle}
          </p>
        </div>

        {/* Current Transcript */}
        {currentTranscript && (
          <Card className="w-full max-w-sm">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">You said:</p>
              <p className="text-foreground" data-testid="text-transcript">"{currentTranscript}"</p>
            </CardContent>
          </Card>
        )}

        {/* Microphone Button */}
        <div className="relative">
          <Button
            size="lg"
            className={`w-20 h-20 rounded-full shadow-lg transition-all duration-300 ${
              isListening 
                ? "bg-red-500 hover:bg-red-600 listening-indicator" 
                : isSpeaking
                ? "bg-accent hover:bg-accent/90"
                : "bg-primary hover:bg-primary/90"
            } ${isListening || isSpeaking ? "scale-110" : "hover:scale-105"}`}
            onClick={handleMicClick}
            disabled={isSendingMessage}
            data-testid="button-mic"
          >
            {isListening ? (
              <MicOff className="w-8 h-8" />
            ) : (
              <Mic className="w-8 h-8" />
            )}
          </Button>

          {/* Voice Waves Animation */}
          {isListening && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex space-x-1">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="voice-wave bg-white w-1 rounded-full opacity-50"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  ></div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="text-center text-xs text-muted-foreground max-w-xs">
          {isListening 
            ? "Speak clearly and tap again when done"
            : isSpeaking
            ? "Tap to stop speaking"
            : "Tap the microphone and start speaking naturally"
          }
        </div>
      </div>
    </div>
  );
}
