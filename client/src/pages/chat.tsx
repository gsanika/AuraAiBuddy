import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import MessageBubble from "@/components/chat/message-bubble";
import ChatInput from "@/components/chat/chat-input";
import AiAvatar from "@/components/avatar/ai-avatar";
import { useChat } from "@/hooks/use-chat";
import { getUserPreferences } from "@/lib/storage";

export default function Chat() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const conversationId = params.id;
  const [userPreferences, setUserPreferences] = useState(getUserPreferences());

  const {
    messages,
    isLoading,
    sendMessage,
    isSendingMessage,
  } = useChat(conversationId, userPreferences?.userId);

  useEffect(() => {
    if (!userPreferences) {
      setLocation("/profile");
    }
  }, [userPreferences, setLocation]);

  const handleSendMessage = async (content: string) => {
    const newConversationId = await sendMessage(content, conversationId);
    
    // If this was a new conversation, redirect to the specific chat
    if (!conversationId && newConversationId) {
      setLocation(`/chat/${newConversationId}`);
    }
  };

  if (!userPreferences) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Chat Header */}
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
        <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
          <AiAvatar size="sm" animated={false} />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold" data-testid="text-chat-title">AuraAI</h3>
          <p className="text-xs opacity-80" data-testid="text-chat-status">Online now</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="p-2 hover:bg-white/20 rounded-full text-primary-foreground hover:text-primary-foreground"
          onClick={() => setLocation("/voice")}
          data-testid="button-switch-voice"
        >
          <Mic className="w-5 h-5" />
        </Button>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto pb-20" style={{ maxHeight: 'calc(100vh - 160px)' }}>
        {isLoading ? (
          <div className="flex justify-center items-center h-32">
            <div className="text-muted-foreground" data-testid="text-loading">Loading messages...</div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <AiAvatar size="md" emotion="friendly" animated={true} />
            <p className="text-muted-foreground mt-4 text-sm" data-testid="text-empty-chat">
              Hi there! I'm excited to chat with you today. How are you feeling? 😊
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message.content}
              role={message.role as "user" | "assistant"}
              timestamp={new Date(message.created_at!)}
              emotion={message.metadata?.emotion}
            />
          ))
        )}

        {isSendingMessage && (
          <div className="flex items-start space-x-2">
            <AiAvatar size="sm" animated={true} />
            <div className="bg-secondary text-secondary-foreground p-3 rounded-lg rounded-tl-none">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Chat Input */}
      <ChatInput
        onSendMessage={handleSendMessage}
        disabled={isSendingMessage}
      />
    </div>
  );
}
