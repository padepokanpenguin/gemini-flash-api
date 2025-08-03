# Chat Bot Client

A simple, responsive web-based chat interface for the Gemini Flash API.

## 🌟 Features

- **Real-time Chat**: Interactive conversation with Gemini AI
- **Session Management**: Maintains conversation context across messages
- **Responsive Design**: Works on desktop and mobile devices
- **Error Handling**: Graceful error handling with user-friendly messages
- **Typing Indicators**: Visual feedback during AI response generation
- **Auto-scroll**: Automatically scrolls to latest messages

## 🚀 Getting Started

### Prerequisites

1. **Gemini Flash API Server**: Make sure your API server is running on `http://localhost:3000`
2. **Web Browser**: Any modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. **Start the API server** (from the root directory):
```bash
npm start
```

2. **Start the chat client** (choose one option):

   **Option 1: Using npm script (from root directory)**
   ```bash
   npm run client
   ```
   *Note: This uses npx http-server and will auto-install if needed*

   **Option 2: Manual setup**
   ```bash
   # Navigate to client directory
   cd client
   
   # Use any local web server:
   npx http-server -p 8080         # Node.js http-server (recommended)
   python -m http.server 8080      # Python 3
   php -S localhost:8080           # PHP built-in server
   ```

   **Option 3: Direct browser access**
   ```bash
   # Simply open the file directly in your browser
   open client/index.html          # macOS
   start client/index.html         # Windows
   xdg-open client/index.html      # Linux
   ```

3. **Access the chat bot:**
   - Local server: `http://localhost:8080`
   - Direct file: `file:///path/to/client/index.html`

**Note:** The API server includes CORS headers, so both direct file access and local server hosting should work. However, using a local server is recommended for a more realistic development environment.

## 🎯 Usage

1. **Start Chatting**: Type your message in the input field and press Enter or click Send
2. **Wait for Response**: The AI will show a "Thinking..." indicator while processing
3. **Continue Conversation**: The chat maintains context across the entire session
4. **Error Recovery**: If there are connection issues, error messages will guide you

## 🛠️ Configuration

### API Endpoint Configuration

The client is configured to connect to the API server at `http://localhost:3000` by default. To change this:

1. Open `script.js`
2. Modify the `apiBaseUrl` in the `GeminiChatBot` constructor:

```javascript
constructor() {
    this.apiBaseUrl = 'http://your-api-server:port/api/gemini';
    // ... rest of constructor
}
```

### Chat Settings

You can customize the chat behavior by modifying the options in the `startChatSession()` method:

```javascript
body: JSON.stringify({
    history: [],
    options: {
        temperature: 0.7,        // Creativity level (0.0-2.0)
        maxOutputTokens: 2048    // Maximum response length
    }
}),
```

## 📁 File Structure

```
client/
├── index.html          # Main HTML structure
├── styles.css          # Styling and layout
├── script.js           # Chat functionality and API integration
└── README.md          # This file
```

## 🎨 Customization

### Styling

The interface uses the provided CSS styling. You can customize:

- **Colors**: Modify the background colors in `.message.user` and `.message.bot`
- **Layout**: Adjust the `.container` max-width and margins
- **Typography**: Change font family and sizes in the `body` selector

### Functionality

Key areas you can extend:

- **Message Formatting**: Enhance the `formatMessage()` method for rich text support
- **File Uploads**: Add image upload functionality using the `/generate-with-image` endpoint
- **Chat History**: Implement local storage to persist conversations
- **Multiple Models**: Add model selection UI

## 🚨 Troubleshooting

### Common Issues

1. **"Cannot connect to API server"**
   - Ensure the Gemini Flash API server is running on port 3000
   - Check that your `.env` file contains a valid `GEMINI_API_KEY`

2. **"Chat session not initialized"**
   - Refresh the page to restart the chat session
   - Check browser console for detailed error messages

3. **Empty or error responses**
   - Verify your Gemini API key is valid and has sufficient quota
   - Check the API server logs for detailed error information

### Browser Console

Open browser Developer Tools (F12) and check the Console tab for detailed error messages and network request information.

## 🔗 API Integration

This client integrates with the following API endpoints:

- `POST /api/gemini/chat/start` - Initialize chat session
- `POST /api/gemini/chat/{chatId}/message` - Send chat messages

For complete API documentation, see the main [README.md](../README.md) file.

## 🤝 Contributing

Feel free to enhance the chat interface:

1. **UI Improvements**: Better responsive design, dark mode, animations
2. **Features**: File uploads, message history, typing indicators
3. **Error Handling**: More specific error messages and recovery options
4. **Accessibility**: ARIA labels, keyboard navigation, screen reader support

## 📄 License

This chat client is part of the Gemini Flash API project and uses the same ISC license.
