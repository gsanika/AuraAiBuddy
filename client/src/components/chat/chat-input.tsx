import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Smile, Send } from "lucide-react";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSendMessage, disabled }: ChatInputProps) {
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage("");
    }
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-card border-t border-border p-4">
      <form onSubmit={handleSubmit} className="flex items-center space-x-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="p-2 text-muted-foreground hover:text-foreground"
          data-testid="button-emoji"
        >
          <Smile className="w-4 h-4" />
        </Button>
        <Input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 bg-secondary rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary border-0"
          disabled={disabled}
          data-testid="input-message"
        />
        <Button
          type="submit"
          size="sm"
          className="p-2 rounded-full"
          disabled={disabled || !message.trim()}
          data-testid="button-send"
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}
