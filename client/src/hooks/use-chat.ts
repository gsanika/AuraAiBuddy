import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Message, Conversation } from "@shared/schema";
import { saveChatHistory } from "@/lib/storage";

export function useChat(conversationId?: string, userId?: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const queryClient = useQueryClient();

  // Fetch messages for existing conversation
  const { data: fetchedMessages, isLoading } = useQuery({
    queryKey: ['/api/conversations', conversationId, 'messages'],
    enabled: !!conversationId,
  });

  // Create new conversation
  const createConversationMutation = useMutation({
    mutationFn: async (data: { user_id: string; mode: string; title?: string }) => {
      const response = await apiRequest('POST', '/api/conversations', data);
      return response.json();
    },
    onSuccess: (conversation) => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', userId, 'conversations'] });
    },
  });

  // Send message
  const sendMessageMutation = useMutation({
    mutationFn: async (data: { conversation_id: string; role: string; content: string }) => {
      const response = await apiRequest('POST', `/api/conversations/${data.conversation_id}/messages`, {
        role: data.role,
        content: data.content,
      });
      return response.json();
    },
    onSuccess: (data) => {
      // Add both user and AI messages to local state
      if (data.userMessage && data.aiMessage) {
        setMessages(prev => [...prev, data.userMessage, data.aiMessage]);
        
        // Save to local storage for offline viewing
        const allMessages = [...messages, data.userMessage, data.aiMessage];
        if (conversationId) {
          saveChatHistory(conversationId, allMessages);
        }
      }
      
      // Invalidate queries to refetch
      queryClient.invalidateQueries({ queryKey: ['/api/conversations', conversationId, 'messages'] });
    },
  });

  // Update messages when fetched data changes
  useEffect(() => {
    if (fetchedMessages && Array.isArray(fetchedMessages)) {
      setMessages(fetchedMessages);
    }
  }, [fetchedMessages]);

  const sendMessage = async (content: string, currentConversationId?: string) => {
    if (!userId) return;

    let activeConversationId = currentConversationId || conversationId;

    // Create new conversation if none exists
    if (!activeConversationId) {
      try {
        const conversation = await createConversationMutation.mutateAsync({
          user_id: userId,
          mode: 'text',
          title: content.slice(0, 50) + (content.length > 50 ? '...' : ''),
        });
        activeConversationId = conversation.id;
      } catch (error) {
        console.error('Failed to create conversation:', error);
        return;
      }
    }

    // Send the message
    if (activeConversationId) {
      try {
        await sendMessageMutation.mutateAsync({
          conversation_id: activeConversationId,
          role: 'user',
          content,
        });
      } catch (error) {
        console.error('Failed to send message:', error);
      }
    }

    return activeConversationId;
  };

  return {
    messages,
    isLoading,
    sendMessage,
    createConversation: createConversationMutation.mutateAsync,
    isCreatingConversation: createConversationMutation.isPending,
    isSendingMessage: sendMessageMutation.isPending,
  };
}
