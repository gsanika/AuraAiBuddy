import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Video as VideoIcon, VideoOff, Mic, MicOff, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import AiAvatar from "@/components/avatar/ai-avatar";
import { getUserPreferences } from "@/lib/storage";
import { useWebcam } from "@/hooks/use-webcam";
import { useSpeech } from "@/hooks/use-speech";
import { useChat } from "@/hooks/use-chat";

export default function Video() {
  const [, setLocation] = useLocation();
  const [userPreferences, setUserPreferences] = useState(getUserPreferences());
  const [isCallActive, setIsCallActive] = useState(false);
  const [currentMessage, setCurrentMessage] = useState("");
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  
  const {
    videoRef,
    isStreaming: isCameraOn,
    hasPermission,
    toggleCamera,
    startCamera,
    stopCamera
  } = useWebcam();
  
  const {
    isListening,
    isSpeaking,
    transcript,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    isSupported: speechSupported
  } = useSpeech();
  
  const {
    messages,
    sendMessage,
    isSendingMessage
  } = useChat(undefined, userPreferences?.userId);

  useEffect(() => {
    if (!userPreferences) {
      setLocation("/profile");
    }
  }, [userPreferences, setLocation]);

  // Handle voice transcript
  useEffect(() => {
    if (transcript && isCallActive) {
      handleVoiceMessage(transcript);
    }
  }, [transcript]);

  // Handle AI responses
  useEffect(() => {
    const latestMessage = messages[messages.length - 1];
    if (latestMessage && latestMessage.role === 'assistant' && isCallActive) {
      setCurrentMessage(latestMessage.content);
      handleAiResponse(latestMessage.content);
    }
  }, [messages]);

  const handleVoiceMessage = async (content: string) => {
    if (!content.trim()) return;
    
    try {
      await sendMessage(content);
    } catch (error) {
      console.error('Failed to send voice message:', error);
    }
  };

  const handleAiResponse = async (content: string) => {
    if (!speechSupported) return;
    
    setIsAiSpeaking(true);
    try {
      await speak(content, userPreferences?.voicePreference);
    } catch (error) {
      console.error('Speech synthesis error:', error);
    } finally {
      setIsAiSpeaking(false);
    }
  };

  const startVideoCall = async () => {
    setIsCallActive(true);
    await startCamera();
    
    // Send initial greeting
    if (!messages.length) {
      await sendMessage("Hi! I'm ready for our video call.");
    }
  };

  const endVideoCall = () => {
    setIsCallActive(false);
    stopCamera();
    stopListening();
    stopSpeaking();
    setCurrentMessage("");
  };

  const toggleMicrophone = async () => {
    if (isListening) {
      stopListening();
    } else {
      await startListening();
    }
  };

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
        <h3 className="font-semibold flex-1" data-testid="text-video-title">
          {isCallActive ? "Video Call Active" : "Video Call"}
        </h3>
        {isCallActive && (
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-xs">LIVE</span>
          </div>
        )}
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
            <CardContent className="p-0 h-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center relative">
              <div className="text-center">
                <AiAvatar 
                  size="lg" 
                  emotion={isAiSpeaking ? "happy" : isListening ? "thoughtful" : "friendly"} 
                  animated={isAiSpeaking || isListening || isCallActive} 
                />
                <p className="text-foreground mt-4 font-semibold" data-testid="text-ai-name">AuraAI</p>
                <p className="text-muted-foreground text-sm" data-testid="text-ai-status">
                  {isAiSpeaking ? "Speaking..." : isListening ? "Listening..." : isCallActive ? "In call" : "Ready to connect"}
                </p>
                
                {/* AI Speaking Indicator */}
                {isAiSpeaking && (
                  <div className="flex justify-center space-x-1 mt-2">
                    {[...Array(4)].map((_, i) => (
                      <div
                        key={i}
                        className="voice-wave bg-primary w-1 rounded-full"
                        style={{ animationDelay: `${i * 0.1}s` }}
                      ></div>
                    ))}
                  </div>
                )}
                
                {/* Current Message Display */}
                {currentMessage && isCallActive && (
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="bg-black/70 text-white p-2 rounded text-xs text-center">
                      "{currentMessage.slice(0, 60)}{currentMessage.length > 60 ? '...' : ''}"
                    </div>
                  </div>
                )}
                
                {/* Connection Status */}
                {isCallActive && (
                  <div className="absolute top-4 left-4">
                    <div className="flex items-center space-x-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                      <span>Connected</span>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* User Video Frame (Picture-in-Picture) */}
        {isCameraOn && (
          <Card className="absolute top-6 right-6 w-40 h-30 overflow-hidden border-2 border-primary/50">
            <CardContent className="p-0 h-full relative">
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                muted
                playsInline
                data-testid="user-video"
              />
              <div className="absolute bottom-2 left-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
                {userPreferences?.name || "You"}
              </div>
              {isListening && (
                <div className="absolute top-2 right-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
        
        {/* Transcript Display */}
        {transcript && isCallActive && (
          <Card className="absolute top-6 left-6 max-w-64">
            <CardContent className="p-3">
              <p className="text-xs text-muted-foreground mb-1">You said:</p>
              <p className="text-sm">"{transcript}"</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Video Controls */}
      <div className="p-6">
        {/* Call Controls */}
        {isCallActive ? (
          <div className="flex items-center justify-center space-x-4 mb-6">
            {/* Microphone Toggle */}
            <Button
              size="lg"
              variant={isListening ? "default" : "secondary"}
              className={`w-14 h-14 rounded-full transition-all duration-300 ${
                isListening 
                  ? "bg-green-500 hover:bg-green-600 animate-pulse" 
                  : "hover:scale-105"
              }`}
              onClick={toggleMicrophone}
              disabled={!speechSupported}
              data-testid="button-toggle-mic"
            >
              {isListening ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
            </Button>

            {/* Camera Toggle */}
            <Button
              size="lg"
              variant={isCameraOn ? "default" : "secondary"}
              className="w-14 h-14 rounded-full hover:scale-105 transition-all duration-300"
              onClick={toggleCamera}
              data-testid="button-toggle-camera"
            >
              {isCameraOn ? <VideoIcon className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
            </Button>
            
            {/* End Call Button */}
            <Button
              size="lg"
              variant="destructive"
              className="w-14 h-14 rounded-full hover:scale-105 transition-all duration-300"
              onClick={endVideoCall}
              data-testid="button-end-call"
            >
              <Phone className="w-6 h-6 rotate-[135deg]" />
            </Button>
          </div>
        ) : (
          /* Start Call Button */
          <div className="flex items-center justify-center mb-6">
            <Button
              size="lg"
              className="w-20 h-20 rounded-full bg-green-500 hover:bg-green-600 hover:scale-110 transition-all duration-300 shadow-lg"
              onClick={startVideoCall}
              data-testid="button-start-call"
            >
              <VideoIcon className="w-8 h-8" />
            </Button>
          </div>
        )}

        {/* Instructions */}
        {!isCallActive ? (
          <Card>
            <CardContent className="p-4 text-center">
              <h3 className="font-semibold text-foreground mb-2" data-testid="text-video-ready">Ready for Video Call!</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Start a live video conversation with AuraAI. Your camera and microphone will be used for the best experience.
              </p>
              <div className="flex space-x-2 justify-center">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setLocation("/chat")}
                  data-testid="button-try-chat"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Text Chat Instead
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setLocation("/voice")}
                  data-testid="button-try-voice"
                >
                  <Mic className="w-4 h-4 mr-2" />
                  Voice Only
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Call Status */
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <h3 className="font-semibold text-green-600">Video Call Active</h3>
              </div>
              <p className="text-muted-foreground text-sm">
                {speechSupported 
                  ? "Tap the microphone to speak or just start talking naturally"
                  : "Camera is active - voice features not supported in this browser"
                }
              </p>
              {isSendingMessage && (
                <div className="flex justify-center mt-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
