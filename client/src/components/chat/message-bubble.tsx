import { formatDistanceToNow } from "date-fns";
import AiAvatar from "@/components/avatar/ai-avatar";
import { User } from "lucide-react";

interface MessageBubbleProps {
  message: string;
  role: "user" | "assistant";
  timestamp: Date;
  emotion?: string;
}

export default function MessageBubble({ message, role, timestamp, emotion }: MessageBubbleProps) {
  const isUser = role === "user";

  return (
    <div className={`flex items-start space-x-2 message-enter ${isUser ? "flex-row-reverse space-x-reverse" : ""}`}>
      <div className="flex-shrink-0">
        {isUser ? (
          <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-muted-foreground" />
          </div>
        ) : (
          <AiAvatar size="sm" emotion={emotion} animated={false} />
        )}
      </div>
      <div className={`chat-bubble ${isUser ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"} p-3 rounded-lg ${isUser ? "rounded-tr-none" : "rounded-tl-none"}`}>
        <p className="text-sm" data-testid={`message-${role}`}>{message}</p>
        <span className="text-xs opacity-70 mt-1 block" data-testid="message-timestamp">
          {formatDistanceToNow(timestamp, { addSuffix: true })}
        </span>
      </div>
    </div>
  );
}
