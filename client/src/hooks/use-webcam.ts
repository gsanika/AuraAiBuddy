import { useState, useRef, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

export function useWebcam() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { toast } = useToast();

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      
      // Request camera permissions
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: 640, 
          height: 480,
          facingMode: "user" // Front camera for selfie mode
        }, 
        audio: false 
      });
      
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      
      setIsStreaming(true);
      setHasPermission(true);
      
    } catch (error: any) {
      console.error('Camera access error:', error);
      setError(error.message || 'Failed to access camera');
      setHasPermission(false);
      setIsStreaming(false);
      
      toast({
        title: "Camera access denied",
        description: "Please allow camera access to use video calling features",
        variant: "destructive",
      });
    }
  }, [toast]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
      });
      streamRef.current = null;
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    
    setIsStreaming(false);
  }, []);

  const toggleCamera = useCallback(async () => {
    if (isStreaming) {
      stopCamera();
    } else {
      await startCamera();
    }
  }, [isStreaming, startCamera, stopCamera]);

  return {
    videoRef,
    isStreaming,
    hasPermission,
    error,
    startCamera,
    stopCamera,
    toggleCamera,
  };
}