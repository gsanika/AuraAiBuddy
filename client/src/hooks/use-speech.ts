import { useState, useCallback } from "react";
import { speechService } from "@/lib/speech";
import { useToast } from "@/hooks/use-toast";

export function useSpeech() {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const { toast } = useToast();

  const startListening = useCallback(async () => {
    if (!speechService.isSupported) {
      toast({
        title: "Speech not supported",
        description: "Your browser doesn't support speech recognition",
        variant: "destructive",
      });
      return;
    }

    setIsListening(true);
    setTranscript("");

    try {
      await speechService.startListening(
        (result) => {
          setTranscript(result);
          setIsListening(false);
        },
        (error) => {
          console.error("Speech recognition error:", error);
          toast({
            title: "Speech recognition failed",
            description: "Please try again or check your microphone",
            variant: "destructive",
          });
          setIsListening(false);
        }
      );
    } catch (error) {
      setIsListening(false);
    }
  }, [toast]);

  const stopListening = useCallback(() => {
    speechService.stopListening();
    setIsListening(false);
  }, []);

  const speak = useCallback(async (text: string, voiceType?: 'male' | 'female' | 'neutral') => {
    if (!speechService.isSupported) {
      return;
    }

    setIsSpeaking(true);
    try {
      await speechService.speak(text, voiceType);
    } catch (error) {
      console.error("Speech synthesis error:", error);
    } finally {
      setIsSpeaking(false);
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    speechService.stopSpeaking();
    setIsSpeaking(false);
  }, []);

  return {
    isListening,
    isSpeaking,
    transcript,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    isSupported: speechService.isSupported,
  };
}
