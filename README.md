# Gemini Flash API

A production-ready Express.js REST API service for interacting with Google's Gemini AI models. This service provides comprehensive endpoints for text generation, image analysis, chat sessions, streaming responses, and token management.

## 🚀 Features

- ✨ **Text Generation** - Generate content using Gemini's powerful language models
- 🖼️ **Image Analysis** - Analyze images with multimodal AI capabilities
- 💬 **Chat Sessions** - Maintain conversation context across multiple interactions
- 🔄 **Streaming Responses** - Real-time streaming for long-form content generation
- 📊 **Token Counting** - Calculate token usage for cost estimation and optimization
- 🔧 **Multiple Models** - Support for Gemini 2.0 Flash, 1.5 Pro, and experimental variants
- 🛡️ **Error Handling** - Comprehensive error handling and validation middleware
- 📝 **Request Validation** - Input validation and sanitization
- 🤖 **Web Chat Client** - Ready-to-use web interface for testing and demonstration
- 🚀 **Production Ready** - Built with Express.js best practices and security considerations

## 📋 Prerequisites

- **Node.js 18+** - JavaScript runtime
- **Google AI Studio API Key** - Get yours at [Google AI Studio](https://aistudio.google.com/app/apikey)

## 🛠️ Installation

1. **Clone the repository:**
```bash
git clone https://github.com/your-username/gemini-flash-api.git
cd gemini-flash-api
```

2. **Install dependencies:**
```bash
npm install
```

3. **Configure environment variables:**
```bash
# Copy the example environment file
cp .env.example .env

# Edit .env and add your API key
GEMINI_API_KEY=your_google_ai_studio_api_key_here
PORT=3000
NODE_ENV=development
```

4. **Start the server:**
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

The API will be available at `http://localhost:3000`

## 🤖 Quick Start with Chat Client

For immediate testing and demonstration, use the included web chat client:

1. **Start the API server** (as described above)

2. **Start the chat client:**
   ```bash
   # Using the npm script (uses Node.js http-server)
   npm run client
   
   # OR manually navigate to client directory
   cd client
   
   # Then use any of these options:
   npx http-server -p 8080          # Node.js http-server (recommended)
   python -m http.server 8080       # Python 3
   php -S localhost:8080            # PHP built-in server
   ```

3. **Access the chat interface:**
   - Visit: `http://localhost:8080`
   - Or open `client/index.html` directly in your browser

4. **Start chatting with Gemini AI!**
   - Type messages in the chat interface
   - The AI maintains conversation context
   - Automatic error handling and reconnection

**Note:** The `npm run client` command uses `npx http-server` which will automatically install if not available. No additional dependencies required!

## � Available Scripts

The project includes several npm scripts for development and testing:

```bash
# Start the API server in production mode
npm start

# Start the API server with auto-restart for development
npm run dev

# Start the chat client web interface (uses Node.js http-server)
npm run client

# Run tests (currently placeholder)
npm test
```

**Script Details:**
- `npm start` - Runs the API server on port 3000
- `npm run dev` - Runs the API server with Node.js watch mode for development
- `npm run client` - Starts http-server on port 8080 to serve the chat client (auto-installs if needed)
- `npm test` - Placeholder for future test implementation

## �📖 API Documentation

### Base URL
```
http://localhost:3000/api/gemini
```

### Authentication
Include your Gemini API key in the environment variables. No additional authentication headers are required for API requests.

---

## 🔗 Endpoints

### 1. Generate Text Content

Generate text using Gemini AI models.

**Endpoint:** `POST /api/gemini/generate`

**Request Body:**
```json
{
  "prompt": "Write a short story about space exploration",
  "options": {
    "model": "gemini-2.0-flash",
    "temperature": 0.7,
    "maxOutputTokens": 1000,
    "topP": 0.8,
    "topK": 40
  }
}
```

**Response:**
```json
{
  "success": true,
  "text": "In the year 2157, Captain Sarah Chen gazed out at the swirling nebula...",
  "model": "gemini-2.0-flash",
  "promptTokens": 12,
  "candidatesTokens": 245,
  "totalTokens": 257,
  "finishReason": "STOP"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/gemini/generate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Explain quantum computing in simple terms",
    "options": {
      "temperature": 0.5,
      "maxOutputTokens": 500
    }
  }'
```

---

### 2. Generate Content with Image

Analyze images and generate text responses using multimodal capabilities.

**Endpoint:** `POST /api/gemini/generate-with-image`

**Request:** `multipart/form-data`
- `prompt` (string): Text prompt describing what you want to know about the image
- `image` (file): Image file (JPEG, PNG, GIF, WebP - max 10MB)
- `options` (string): JSON string with generation options (optional)

**Response:**
```json
{
  "success": true,
  "text": "This image shows a beautiful sunset over a mountain range...",
  "model": "gemini-2.0-flash",
  "promptTokens": 15,
  "candidatesTokens": 89,
  "totalTokens": 104,
  "finishReason": "STOP"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/gemini/generate-with-image \
  -F "prompt=What do you see in this image?" \
  -F "image=@/path/to/your/image.jpg" \
  -F 'options={"temperature": 0.5}'
```

---

### 3. Start Chat Session

Initialize a new chat session with optional conversation history.

**Endpoint:** `POST /api/gemini/chat/start`

**Request Body:**
```json
{
  "history": [
    {
      "role": "user",
      "content": "Hello! I'm interested in learning about AI."
    },
    {
      "role": "assistant", 
      "content": "Hello! I'd be happy to help you learn about AI. What specific aspect interests you?"
    }
  ],
  "options": {
    "model": "gemini-2.0-flash",
    "temperature": 0.7
  }
}
```

**Response:**
```json
{
  "success": true,
  "chatId": "1709123456789",
  "model": "gemini-2.0-flash"
}
```

---

### 4. Send Chat Message

Send a message in an existing chat session.

**Endpoint:** `POST /api/gemini/chat/{chatId}/message`

**Request Body:**
```json
{
  "message": "Can you explain machine learning algorithms?"
}
```

**Response:**
```json
{
  "success": true,
  "text": "Machine learning algorithms are computational methods that enable computers to learn patterns...",
  "model": "gemini-2.0-flash",
  "promptTokens": 25,
  "candidatesTokens": 156,
  "totalTokens": 181,
  "finishReason": "STOP"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/gemini/chat/1709123456789/message \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What are the main types of machine learning?"
  }'
```

---

### 5. Streaming Text Generation

Generate content with real-time streaming for long-form responses.

**Endpoint:** `POST /api/gemini/generate-stream`

**Request Body:**
```json
{
  "prompt": "Write a detailed essay about renewable energy sources",
  "options": {
    "temperature": 0.8,
    "maxOutputTokens": 2000
  }
}
```

**Response:** Server-Sent Events stream with JSON chunks:
```
{"text": "Renewable", "done": false}
{"text": " energy sources", "done": false}
{"text": " are crucial", "done": false}
...
{"text": "sustainable future.", "done": true, "finishReason": "STOP"}
```

**JavaScript Fetch Example:**
```javascript
const response = await fetch('http://localhost:3000/api/gemini/generate-stream', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    prompt: 'Write about artificial intelligence',
    options: { temperature: 0.7 }
  })
});

const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { value, done } = await reader.read();
  if (done) break;
  
  const chunk = decoder.decode(value);
  const data = JSON.parse(chunk);
  console.log(data.text);
}
```

---

### 6. Count Tokens

Calculate token usage for text input to estimate costs and optimize requests.

**Endpoint:** `POST /api/gemini/count-tokens`

**Request Body:**
```json
{
  "text": "How many tokens does this text contain?",
  "model": "gemini-2.0-flash"
}
```

**Response:**
```json
{
  "success": true,
  "totalTokens": 8,
  "model": "gemini-2.0-flash"
}
```

---

### 7. Get Available Models

Retrieve list of supported Gemini models.

**Endpoint:** `GET /api/gemini/models`

**Response:**
```json
{
  "success": true,
  "models": {
    "flash": "gemini-2.0-flash",
    "pro": "gemini-1.5-pro",
    "flashExp": "gemini-2.0-flash-exp"
  }
}
```

---

### 8. Health Check

Check if the Gemini service is operational.

**Endpoint:** `GET /api/gemini/health`

**Response:**
```json
{
  "success": true,
  "message": "Gemini service is operational",
  "testResponse": "Hello! How can I help you today?..."
}
```

---

## ⚙️ Configuration Options

### Generation Parameters

| Parameter | Type | Default | Range | Description |
|-----------|------|---------|-------|-------------|
| `model` | string | `gemini-2.0-flash` | See models list | AI model to use |
| `temperature` | number | `0.7` | `0.0 - 2.0` | Controls randomness/creativity |
| `maxOutputTokens` | number | `8192` | `1 - 8192` | Maximum tokens to generate |
| `topP` | number | `0.8` | `0.0 - 1.0` | Nucleus sampling parameter |
| `topK` | number | `40` | `1 - 40` | Top-k sampling parameter |

### Available Models

- **`gemini-2.0-flash`** - Latest, fastest model with multimodal capabilities
- **`gemini-1.5-pro`** - More capable model for complex reasoning tasks
- **`gemini-2.0-flash-exp`** - Experimental version with latest features

### Environment Variables

```bash
# Required
GEMINI_API_KEY=your_google_ai_studio_api_key

# Optional
PORT=3000                    # Server port
NODE_ENV=development         # Environment (development, production, test)
```

## 🔧 Development

### Project Structure
```
gemini-flash-api/
├── server.js              # Main Express server
├── routes/
│   └── gemini.js          # API route definitions
├── services/
│   └── geminiService.js   # Gemini AI service integration
├── middleware/
│   ├── errorHandler.js    # Global error handling
│   └── validation.js      # Request validation
├── utils/
│   └── helpers.js         # Utility functions
├── package.json
├── .env.example
└── README.md
```

### Development Mode
```bash
npm run dev
```
This starts the server with auto-restart on file changes using Node.js `--watch` flag.

### Production Deployment
```bash
npm start
```

## 🐛 Error Handling

The API provides comprehensive error responses:

```json
{
  "error": "Text generation failed: Invalid API key",
  "statusCode": 401,
  "timestamp": "2025-01-15T10:30:00.000Z"
}
```

Common HTTP status codes:
- `200` - Success
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid API key)
- `404` - Not Found (chat session not found)
- `413` - Payload Too Large (file size exceeded)
- `429` - Too Many Requests (rate limiting)
- `500` - Internal Server Error

## 📊 Rate Limiting

The API includes built-in rate limiting:
- **100 requests per minute** per IP address
- File uploads limited to **10MB**
- Configurable via environment variables

## 🔒 Security Features

- Input validation and sanitization
- File type validation for uploads
- Error message sanitization
- CORS configuration
- Request size limits

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## � Project Structure

```
gemini-flash-api/
├── client/                 # Web chat client
│   ├── index.html         # Chat interface HTML
│   ├── styles.css         # UI styling
│   ├── script.js          # Chat functionality
│   └── README.md          # Client documentation
├── middleware/            # Express middleware
│   ├── errorHandler.js    # Global error handling
│   └── validation.js      # Request validation
├── routes/               # API route handlers
│   └── gemini.js         # Gemini AI endpoints
├── services/             # Business logic
│   └── geminiService.js  # Gemini AI service wrapper
├── utils/                # Utility functions
│   └── helpers.js        # Helper functions
├── .env.example          # Environment variables template
├── .gitignore           # Git ignore rules
├── package.json         # Project configuration
├── server.js            # Main application entry
└── README.md            # This documentation
```

## 🤖 Chat Client

The included web chat client (`client/` directory) provides:

- **Real-time Chat Interface** - Clean, responsive design for desktop and mobile
- **Session Management** - Automatic chat session initialization and maintenance
- **Error Handling** - User-friendly error messages and recovery
- **Typing Indicators** - Visual feedback during AI response generation
- **Auto-scroll** - Automatically scrolls to show latest messages

### Client Features

- Built with vanilla JavaScript (no frameworks required)
- Responsive CSS design that works on all devices
- Comprehensive error handling for network issues
- Visual feedback for user interactions
- Clean message formatting and display

### Using the Chat Client

1. Ensure your API server is running on `http://localhost:3000`
2. Open `client/index.html` in your browser or serve via local server
3. Start chatting - the client handles all API communication automatically

For detailed client documentation, see [`client/README.md`](client/README.md).

## �📄 License

This project is licensed under the ISC License. See the LICENSE file for details.

## 🆘 Support

- Check the [Issues](https://github.com/your-username/gemini-flash-api/issues) page for common problems
- Review Google's [Gemini API documentation](https://ai.google.dev/docs)
- Create a new issue for bug reports or feature requests

---

**Made with ❤️ for the AI development community**
