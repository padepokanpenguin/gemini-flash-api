/**
 * Utility functions for the Gemini API service
 */

/**
 * Format chat history for Gemini API
 * @param {Array} messages - Array of message objects with role and content
 * @returns {Array} Formatted history for Gemini
 */
export const formatChatHistory = (messages) => {
  return messages.map(message => ({
    role: message.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: message.content }]
  }));
};

/**
 * Validate image file type
 * @param {string} mimeType - MIME type of the file
 * @returns {boolean} Whether the file type is valid
 */
export const isValidImageType = (mimeType) => {
  const validTypes = [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/gif',
    'image/webp'
  ];
  return validTypes.includes(mimeType.toLowerCase());
};

/**
 * Convert file size to human readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} Human readable file size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Sanitize user input to prevent injection attacks
 * @param {string} input - User input string
 * @returns {string} Sanitized string
 */
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .replace(/[<>]/g, '') // Remove HTML tags
    .trim(); // Remove leading/trailing whitespace
};

/**
 * Generate a unique session ID
 * @returns {string} Unique session ID
 */
export const generateSessionId = () => {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
};

/**
 * Validate generation options
 * @param {Object} options - Generation options
 * @returns {Object} Validated and normalized options
 */
export const validateGenerationOptions = (options = {}) => {
  const validated = {};
  
  // Temperature validation (0.0 to 2.0)
  if (options.temperature !== undefined) {
    validated.temperature = Math.max(0, Math.min(2, Number(options.temperature) || 0.7));
  }
  
  // Max output tokens validation
  if (options.maxOutputTokens !== undefined) {
    validated.maxOutputTokens = Math.max(1, Math.min(8192, Number(options.maxOutputTokens) || 8192));
  }
  
  // Top P validation (0.0 to 1.0)
  if (options.topP !== undefined) {
    validated.topP = Math.max(0, Math.min(1, Number(options.topP) || 0.8));
  }
  
  // Top K validation (1 to 40)
  if (options.topK !== undefined) {
    validated.topK = Math.max(1, Math.min(40, Number(options.topK) || 40));
  }
  
  // Model validation
  if (options.model !== undefined) {
    const validModels = ['gemini-2.0-flash', 'gemini-1.5-pro', 'gemini-2.0-flash-exp'];
    validated.model = validModels.includes(options.model) ? options.model : 'gemini-2.0-flash';
  }
  
  return validated;
};

/**
 * Extract text content from various input formats
 * @param {*} input - Input data (string, object, etc.)
 * @returns {string} Extracted text content
 */
export const extractTextContent = (input) => {
  if (typeof input === 'string') {
    return input;
  }
  
  if (typeof input === 'object' && input !== null) {
    if (input.text) return input.text;
    if (input.content) return input.content;
    if (input.message) return input.message;
  }
  
  return String(input);
};

/**
 * Rate limiting helper - simple in-memory store
 */
class RateLimiter {
  constructor() {
    this.requests = new Map();
    this.windowMs = 60000; // 1 minute
    this.maxRequests = 100; // 100 requests per minute
  }
  
  isAllowed(identifier) {
    const now = Date.now();
    const windowStart = now - this.windowMs;
    
    if (!this.requests.has(identifier)) {
      this.requests.set(identifier, []);
    }
    
    const userRequests = this.requests.get(identifier);
    
    // Clean old requests
    const validRequests = userRequests.filter(time => time > windowStart);
    this.requests.set(identifier, validRequests);
    
    // Check if under limit
    if (validRequests.length < this.maxRequests) {
      validRequests.push(now);
      return true;
    }
    
    return false;
  }
  
  reset(identifier) {
    this.requests.delete(identifier);
  }
}

export const rateLimiter = new RateLimiter();
