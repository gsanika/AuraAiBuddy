import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.VITE_OPENAI_API_KEY || "your-api-key-here" 
});

export interface ChatResponse {
  message: string;
  emotion?: string;
}

export interface MoodAnalysis {
  mood: string;
  confidence: number;
  suggestion?: string;
}

export class OpenAIService {
  async generateChatResponse(messages: Array<{role: 'user' | 'assistant' | 'system', content: string}>, userMood?: string): Promise<ChatResponse> {
    try {
      const systemPrompt = `You are AuraAI, a friendly and empathetic AI companion. You should:
      - Be warm, supportive, and engaging
      - Use casual, friendly language
      - Show genuine interest in the user's thoughts and feelings
      - Provide helpful advice when appropriate
      - Use emojis sparingly but effectively
      - Keep responses conversational and not too long
      ${userMood ? `- The user's current mood is: ${userMood}. Respond appropriately to their emotional state.` : ''}
      
      Respond with JSON in this format: { "message": "your response", "emotion": "happy|thoughtful|supportive|excited|calm" }`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map(msg => ({ role: msg.role, content: msg.content }))
        ],
        response_format: { type: "json_object" },
        max_tokens: 500,
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        message: result.message || "I'm here to chat! How can I help you today?",
        emotion: result.emotion || "friendly"
      };
    } catch (error) {
      console.error('OpenAI API error:', error);
      return {
        message: "I'm having trouble connecting right now, but I'm still here for you! Try again in a moment.",
        emotion: "supportive"
      };
    }
  }

  async analyzeMood(text: string): Promise<MoodAnalysis> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: `Analyze the emotional tone of the user's message. Determine their mood and provide a helpful suggestion if appropriate.
            
            Respond with JSON in this format: { "mood": "happy|neutral|sad|stressed|excited|anxious|content", "confidence": 0.8, "suggestion": "optional helpful suggestion" }`
          },
          {
            role: "user",
            content: text
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        mood: result.mood || "neutral",
        confidence: Math.max(0, Math.min(1, result.confidence || 0.7)),
        suggestion: result.suggestion
      };
    } catch (error) {
      console.error('Mood analysis error:', error);
      return {
        mood: "neutral",
        confidence: 0.5
      };
    }
  }

  async generateMoodResponse(mood: string, note?: string): Promise<string> {
    try {
      const prompt = `The user is feeling ${mood}${note ? ` and wrote: "${note}"` : ''}. 
      Provide a supportive, encouraging response that acknowledges their feeling and offers comfort or celebration as appropriate. 
      Keep it warm and personal, like a good friend would respond.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 200,
      });

      return response.choices[0].message.content || "Thank you for sharing how you're feeling. I'm here for you!";
    } catch (error) {
      console.error('Mood response generation error:', error);
      return "Thank you for sharing how you're feeling. I'm here for you!";
    }
  }
}

export const openaiService = new OpenAIService();
