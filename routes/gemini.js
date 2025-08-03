import express from 'express';
import multer from 'multer';
import geminiService from '../services/geminiService.js';
import { validateRequest } from '../middleware/validation.js';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

/**
 * Generate text content
 * POST /api/gemini/generate
 */
router.post('/generate', validateRequest(['prompt']), async (req, res, next) => {
  try {
    const { prompt, options = {} } = req.body;
    
    const result = await geminiService.generateText(prompt, options);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

/**
 * Generate content with image
 * POST /api/gemini/generate-with-image
 */
router.post('/generate-with-image', upload.single('image'), validateRequest(['prompt']), async (req, res, next) => {
  try {
    const { prompt, options = {} } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ error: 'Image file is required' });
    }

    const result = await geminiService.generateWithImage(
      prompt,
      req.file.buffer,
      req.file.mimetype,
      options
    );
    
    res.json(result);
  } catch (error) {
    next(error);
  }
});

/**
 * Start a chat session
 * POST /api/gemini/chat/start
 */
router.post('/chat/start', async (req, res, next) => {
  try {
    const { history = [], options = {} } = req.body;
    
    const result = geminiService.startChat(history, options);
    
    // Store chat session in memory (in production, use Redis or similar)
    const chatId = Date.now().toString();
    req.app.locals.chatSessions = req.app.locals.chatSessions || {};
    req.app.locals.chatSessions[chatId] = result.chat;
    
    res.json({
      success: true,
      chatId: chatId,
      model: result.model
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Send message in chat session
 * POST /api/gemini/chat/:chatId/message
 */
router.post('/chat/:chatId/message', validateRequest(['message']), async (req, res, next) => {
  try {
    const { chatId } = req.params;
    const { message } = req.body;
    
    const chatSessions = req.app.locals.chatSessions || {};
    const chat = chatSessions[chatId];
    
    if (!chat) {
      return res.status(404).json({ error: 'Chat session not found' });
    }
    
    const result = await geminiService.sendChatMessage(chat, message);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

/**
 * Generate content with streaming
 * POST /api/gemini/generate-stream
 */
router.post('/generate-stream', validateRequest(['prompt']), async (req, res, next) => {
  try {
    const { prompt, options = {} } = req.body;
    
    res.writeHead(200, {
      'Content-Type': 'text/plain',
      'Transfer-Encoding': 'chunked',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
    });

    const stream = geminiService.generateContentStream(prompt, options);
    
    for await (const chunk of stream) {
      res.write(JSON.stringify(chunk) + '\n');
      
      if (chunk.done) {
        break;
      }
    }
    
    res.end();
  } catch (error) {
    next(error);
  }
});

/**
 * Count tokens in text
 * POST /api/gemini/count-tokens
 */
router.post('/count-tokens', validateRequest(['text']), async (req, res, next) => {
  try {
    const { text, model } = req.body;
    
    const result = await geminiService.countTokens(text, model);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

/**
 * Get available models
 * GET /api/gemini/models
 */
router.get('/models', (req, res) => {
  const result = geminiService.getAvailableModels();
  res.json(result);
});

/**
 * Health check for Gemini service
 * GET /api/gemini/health
 */
router.get('/health', async (req, res, next) => {
  try {
    // Test with a simple prompt
    const result = await geminiService.generateText('Hello', { maxOutputTokens: 10 });
    res.json({
      success: true,
      message: 'Gemini service is operational',
      testResponse: result.text.substring(0, 50) + '...'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Gemini service is not operational',
      error: error.message
    });
  }
});

export default router;
