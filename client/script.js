class GeminiChatBot {
    constructor() {
        this.apiBaseUrl = 'http://localhost:3000/api/gemini';
        this.chatId = null;
        this.isWaitingForResponse = false;
        
        this.chatBox = document.getElementById('chatBox');
        this.messageInput = document.getElementById('messageInput');
        this.sendButton = document.getElementById('sendButton');
        this.chatForm = document.getElementById('chatForm');
        this.status = document.getElementById('status');
        
        this.initializeEventListeners();
        this.startChatSession();
    }
    
    initializeEventListeners() {
        this.chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.sendMessage();
        });
        
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
    }
    
    async startChatSession() {
        try {
            this.updateStatus('Initializing chat session...');
            
            const response = await fetch(`${this.apiBaseUrl}/chat/start`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    history: [],
                    options: {
                        temperature: 0.7,
                        maxOutputTokens: 2048
                    }
                }),
            });
            
            if (!response.ok) {
                throw new Error(`Failed to start chat session: ${response.status}`);
            }
            
            const data = await response.json();
            this.chatId = data.chatId;
            this.updateStatus('Chat session ready');
            
            // Clear status after 2 seconds
            setTimeout(() => this.updateStatus(''), 2000);
            
        } catch (error) {
            console.error('Error starting chat session:', error);
            this.showError('Failed to initialize chat session. Please refresh the page.');
        }
    }
    
    async sendMessage() {
        const message = this.messageInput.value.trim();
        
        if (!message || this.isWaitingForResponse) {
            return;
        }
        
        if (!this.chatId) {
            this.showError('Chat session not initialized. Please refresh the page.');
            return;
        }
        
        // Add user message to chat
        this.addMessage(message, 'user');
        
        // Clear input and disable form
        this.messageInput.value = '';
        this.setFormEnabled(false);
        this.isWaitingForResponse = true;
        
        // Show typing indicator
        const typingIndicator = this.addTypingIndicator();
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/chat/${this.chatId}/message`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: message
                }),
            });
            
            if (!response.ok) {
                throw new Error(`API request failed: ${response.status}`);
            }
            
            const data = await response.json();
            
            // Remove typing indicator
            this.removeTypingIndicator(typingIndicator);
            
            if (data.success && data.text) {
                this.addMessage(data.text, 'bot');
            } else {
                throw new Error('Invalid response from API');
            }
            
        } catch (error) {
            console.error('Error sending message:', error);
            this.removeTypingIndicator(typingIndicator);
            this.addMessage('Sorry, I encountered an error. Please try again.', 'bot');
            this.showError('Failed to send message. Please check your connection.');
        } finally {
            this.setFormEnabled(true);
            this.isWaitingForResponse = false;
            this.messageInput.focus();
        }
    }
    
    addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        if (sender === 'bot') {
            messageDiv.innerHTML = `<strong>AI Assistant:</strong> ${this.formatMessage(text)}`;
        } else {
            messageDiv.innerHTML = `<strong>You:</strong> ${this.formatMessage(text)}`;
        }
        
        this.chatBox.appendChild(messageDiv);
        this.scrollToBottom();
    }
    
    addTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot typing-indicator';
        typingDiv.innerHTML = '<strong>AI Assistant:</strong> Thinking...';
        
        this.chatBox.appendChild(typingDiv);
        this.scrollToBottom();
        
        return typingDiv;
    }
    
    removeTypingIndicator(element) {
        if (element && element.parentNode) {
            element.parentNode.removeChild(element);
        }
    }
    
    formatMessage(text) {
        // Basic formatting for line breaks and HTML escaping
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\n/g, '<br>');
    }
    
    scrollToBottom() {
        this.chatBox.scrollTop = this.chatBox.scrollHeight;
    }
    
    setFormEnabled(enabled) {
        this.sendButton.disabled = !enabled;
        this.messageInput.disabled = !enabled;
        
        if (enabled) {
            this.sendButton.textContent = 'Send';
        } else {
            this.sendButton.textContent = 'Sending...';
        }
    }
    
    updateStatus(message) {
        this.status.textContent = message;
    }
    
    showError(message) {
        // Remove any existing error messages
        const existingError = document.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        
        this.chatBox.parentNode.insertBefore(errorDiv, this.chatBox.nextSibling);
        
        // Auto-remove error after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, 5000);
    }
}

// Initialize the chat bot when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new GeminiChatBot();
});

// Handle API connection errors
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    
    // Show user-friendly error for common network issues
    if (event.reason && event.reason.message && 
        (event.reason.message.includes('fetch') || 
         event.reason.message.includes('NetworkError') ||
         event.reason.message.includes('Failed to fetch'))) {
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = 'Cannot connect to the API server. Please make sure the server is running on http://localhost:3000';
        
        document.querySelector('.container').appendChild(errorDiv);
    }
});
