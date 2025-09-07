import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { openaiService } from "./services/openai";
import { 
  insertUserSchema, 
  insertConversationSchema, 
  insertMessageSchema,
  insertMoodEntrySchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // User routes
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.json(user);
    } catch (error: any) {
      res.status(400).json({ message: "Invalid user data", error: error.message });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ message: "Failed to get user", error: error.message });
    }
  });

  app.put("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.updateUser(req.params.id, req.body);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ message: "Failed to update user", error: error.message });
    }
  });

  // Conversation routes
  app.get("/api/users/:userId/conversations", async (req, res) => {
    try {
      const conversations = await storage.getUserConversations(req.params.userId);
      res.json(conversations);
    } catch (error: any) {
      res.status(500).json({ message: "Failed to get conversations", error: error.message });
    }
  });

  app.post("/api/conversations", async (req, res) => {
    try {
      const conversationData = insertConversationSchema.parse(req.body);
      const conversation = await storage.createConversation(conversationData);
      res.json(conversation);
    } catch (error: any) {
      res.status(400).json({ message: "Invalid conversation data", error: error.message });
    }
  });

  // Message routes
  app.get("/api/conversations/:id/messages", async (req, res) => {
    try {
      const messages = await storage.getConversationMessages(req.params.id);
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ message: "Failed to get messages", error: error.message });
    }
  });

  app.post("/api/conversations/:id/messages", async (req, res) => {
    try {
      const messageData = insertMessageSchema.parse({
        ...req.body,
        conversation_id: req.params.id
      });
      
      // Create user message
      const userMessage = await storage.createMessage(messageData);
      
      // If it's a user message, generate AI response
      if (messageData.role === "user") {
        // Get conversation history for context
        const messages = await storage.getConversationMessages(req.params.id);
        const chatHistory = messages.map(msg => ({
          role: msg.role as 'user' | 'assistant' | 'system',
          content: msg.content
        }));

        // Generate AI response
        const aiResponse = await openaiService.generateChatResponse(chatHistory);
        
        // Create AI message
        const aiMessage = await storage.createMessage({
          conversation_id: req.params.id,
          role: "assistant",
          content: aiResponse.message,
          metadata: { emotion: aiResponse.emotion }
        });

        // Update conversation timestamp
        await storage.updateConversation(req.params.id, { updated_at: new Date() });

        res.json({ userMessage, aiMessage });
      } else {
        res.json({ userMessage });
      }
    } catch (error: any) {
      res.status(400).json({ message: "Failed to create message", error: error.message });
    }
  });

  // Mood routes
  app.get("/api/users/:userId/moods", async (req, res) => {
    try {
      const moods = await storage.getUserMoodEntries(req.params.userId);
      res.json(moods);
    } catch (error: any) {
      res.status(500).json({ message: "Failed to get mood entries", error: error.message });
    }
  });

  app.get("/api/users/:userId/moods/latest", async (req, res) => {
    try {
      const mood = await storage.getLatestMoodEntry(req.params.userId);
      res.json(mood || null);
    } catch (error: any) {
      res.status(500).json({ message: "Failed to get latest mood", error: error.message });
    }
  });

  app.post("/api/users/:userId/moods", async (req, res) => {
    try {
      const moodData = insertMoodEntrySchema.parse({
        ...req.body,
        user_id: req.params.userId
      });
      
      const mood = await storage.createMoodEntry(moodData);
      
      // Generate encouraging AI response
      const aiResponse = await openaiService.generateMoodResponse(mood.mood, mood.note || undefined);
      
      res.json({ mood, aiResponse });
    } catch (error: any) {
      res.status(400).json({ message: "Failed to create mood entry", error: error.message });
    }
  });

  // Speech/Text analysis route
  app.post("/api/analyze-mood", async (req, res) => {
    try {
      const { text } = req.body;
      if (!text) {
        return res.status(400).json({ message: "Text is required" });
      }
      
      const analysis = await openaiService.analyzeMood(text);
      res.json(analysis);
    } catch (error: any) {
      res.status(500).json({ message: "Failed to analyze mood", error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
