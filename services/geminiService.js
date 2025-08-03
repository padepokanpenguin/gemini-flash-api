import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

class GeminiService {
  constructor() {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is required in environment variables');
    }
    
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.models = {
      flash: 'gemini-2.0-flash',
      pro: 'gemini-1.5-pro',
      flashExp: 'gemini-2.0-flash-exp'
    };
  }

  /**
   * Generate text content using Gemini
   * @param {string} prompt - The text prompt
   * @param {Object} options - Generation options
   * @returns {Promise<Object>} Generated response
   */
  async generateText(prompt, options = {}) {
    try {
      const {
        model = this.models.flash,
        maxOutputTokens = 8192,
        temperature = 0.7,
        topP = 0.8,
        topK = 40
      } = options;

      const genModel = this.genAI.getGenerativeModel({
        model,
        generationConfig: {
          maxOutputTokens,
          temperature,
          topP,
          topK,
        },
      });

      const result = await genModel.generateContent(prompt);
      const response = await result.response;
      
      return {
        success: true,
        text: response.text(),
        model: model,
        promptTokens: result.response.usageMetadata?.promptTokenCount || 0,
        candidatesTokens: result.response.usageMetadata?.candidatesTokenCount || 0,
        totalTokens: result.response.usageMetadata?.totalTokenCount || 0,
        finishReason: result.response.candidates?.[0]?.finishReason || 'STOP'
      };
    } catch (error) {
      throw new Error(`Text generation failed: ${error.message}`);
    }
  }

  /**
   * Generate content with image input
   * @param {string} prompt - The text prompt
   * @param {Buffer|string} imageData - Image buffer or base64 string
   * @param {string} mimeType - Image MIME type
   * @param {Object} options - Generation options
   * @returns {Promise<Object>} Generated response
   */
  async generateWithImage(prompt, imageData, mimeType = 'image/jpeg', options = {}) {
    try {
      const {
        model = this.models.flash,
        maxOutputTokens = 8192,
        temperature = 0.7
      } = options;

      const genModel = this.genAI.getGenerativeModel({
        model,
        generationConfig: {
          maxOutputTokens,
          temperature,
        },
      });

      // Convert buffer to base64 if needed
      const base64Data = Buffer.isBuffer(imageData) 
        ? imageData.toString('base64')
        : imageData;

      const imagePart = {
        inlineData: {
          data: base64Data,
          mimeType: mimeType,
        },
      };

      const result = await genModel.generateContent([prompt, imagePart]);
      const response = await result.response;

      return {
        success: true,
        text: response.text(),
        model: model,
        promptTokens: result.response.usageMetadata?.promptTokenCount || 0,
        candidatesTokens: result.response.usageMetadata?.candidatesTokenCount || 0,
        totalTokens: result.response.usageMetadata?.totalTokenCount || 0,
        finishReason: result.response.candidates?.[0]?.finishReason || 'STOP'
      };
    } catch (error) {
      throw new Error(`Image generation failed: ${error.message}`);
    }
  }

  /**
   * Start a chat session
   * @param {Array} history - Chat history
   * @param {Object} options - Generation options
   * @returns {Object} Chat session
   */
  startChat(history = [], options = {}) {
    try {
      const {
        model = this.models.flash,
        maxOutputTokens = 8192,
        temperature = 0.7
      } = options;

      const genModel = this.genAI.getGenerativeModel({
        model,
        generationConfig: {
          maxOutputTokens,
          temperature,
        },
      });

      const chat = genModel.startChat({
        history: history
      });

      return {
        success: true,
        chat: chat,
        model: model
      };
    } catch (error) {
      throw new Error(`Chat initialization failed: ${error.message}`);
    }
  }

  /**
   * Send a message in a chat session
   * @param {Object} chat - Chat session
   * @param {string} message - Message to send
   * @returns {Promise<Object>} Chat response
   */
  async sendChatMessage(chat, message) {
    try {
      const result = await chat.sendMessage(message);
      const response = await result.response;

      return {
        success: true,
        text: response.text(),
        promptTokens: result.response.usageMetadata?.promptTokenCount || 0,
        candidatesTokens: result.response.usageMetadata?.candidatesTokenCount || 0,
        totalTokens: result.response.usageMetadata?.totalTokenCount || 0,
        finishReason: result.response.candidates?.[0]?.finishReason || 'STOP'
      };
    } catch (error) {
      throw new Error(`Chat message failed: ${error.message}`);
    }
  }

  /**
   * Generate content with streaming
   * @param {string} prompt - The text prompt
   * @param {Object} options - Generation options
   * @returns {AsyncGenerator} Streaming response
   */
  async* generateContentStream(prompt, options = {}) {
    try {
      const {
        model = this.models.flash,
        maxOutputTokens = 8192,
        temperature = 0.7
      } = options;

      const genModel = this.genAI.getGenerativeModel({
        model,
        generationConfig: {
          maxOutputTokens,
          temperature,
        },
      });

      const result = await genModel.generateContentStream(prompt);

      for await (const chunk of result.stream) {
        const chunkText = chunk.text();
        if (chunkText) {
          yield {
            text: chunkText,
            done: false
          };
        }
      }

      yield {
        text: '',
        done: true,
        totalTokens: (await result.response).usageMetadata?.totalTokenCount || 0
      };
    } catch (error) {
      throw new Error(`Streaming generation failed: ${error.message}`);
    }
  }

  /**
   * Count tokens in text
   * @param {string} text - Text to count tokens for
   * @param {string} model - Model to use for counting
   * @returns {Promise<Object>} Token count
   */
  async countTokens(text, model = this.models.flash) {
    try {
      const genModel = this.genAI.getGenerativeModel({ model });
      const result = await genModel.countTokens(text);

      return {
        success: true,
        totalTokens: result.totalTokens
      };
    } catch (error) {
      throw new Error(`Token counting failed: ${error.message}`);
    }
  }

  /**
   * Get available models
   * @returns {Object} Available models
   */
  getAvailableModels() {
    return {
      success: true,
      models: this.models
    };
  }
}

export default new GeminiService();
