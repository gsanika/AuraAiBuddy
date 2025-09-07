import { Bot } from "lucide-react";

interface AiAvatarProps {
  size?: "sm" | "md" | "lg";
  emotion?: string;
  animated?: boolean;
}

export default function AiAvatar({ size = "lg", emotion = "friendly", animated = true }: AiAvatarProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-16 h-16",
    lg: "w-32 h-32",
  };

  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-16 h-16",
  };

  const getEmotionColor = (emotion: string) => {
    switch (emotion) {
      case "happy":
      case "excited":
        return "from-yellow-200 to-orange-200";
      case "calm":
      case "supportive":
        return "from-blue-200 to-cyan-200";
      case "thoughtful":
        return "from-purple-200 to-pink-200";
      default:
        return "from-purple-200 to-pink-200";
    }
  };

  return (
    <div className="flex justify-center">
      <div className="relative">
        <div className={`${sizeClasses[size]} rounded-full gradient-bg p-1 ${animated ? "floating-animation" : ""}`}>
          <div className={`w-full h-full bg-white rounded-full flex items-center justify-center ${animated ? "avatar-pulse" : ""}`}>
            <div className={`${sizeClasses[size === "lg" ? "md" : "sm"]} bg-gradient-to-br ${getEmotionColor(emotion)} rounded-full flex items-center justify-center`}>
              <Bot className={`${iconSizes[size]} text-primary`} data-testid="avatar-icon" />
            </div>
          </div>
        </div>
        {size === "lg" && (
          <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-400 rounded-full border-4 border-white" data-testid="avatar-status"></div>
        )}
      </div>
    </div>
  );
}
