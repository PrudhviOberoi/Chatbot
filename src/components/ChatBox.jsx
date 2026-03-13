import React, { useState, useRef, useEffect } from 'react';
import { ThreeDots } from 'react-loader-spinner';
import Message from './Message';
import { sendMessageToGemini } from '../services/gemini';

const ChatBox = () => {
  const [messages, setMessages] = useState([
    {
      text: `# 👋 Welcome to Prudhvi AI Chat Assistant!

I'm powered by **Prudhvi AI** and I'm here to help you with:

- 💡 **Answers** to your questions
- 📝 **Content creation** and writing help
- 🔍 **Research** and information gathering
- 💻 **Coding** assistance
- 📚 **Learning** and explanations

**How can I assist you today?** Feel free to ask me anything!`,
      isUser: false,
      timestamp: new Date()
    }
  ]);
  
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [inputMessage]);

  const handleSendMessage = async () => {
    // Prevent empty messages
    if (!inputMessage.trim()) {
      setError('Please enter a message');
      return;
    }

    // Clear any previous errors
    setError(null);

    // Add user message to chat
    const userMessage = {
      text: inputMessage,
      isUser: true,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    setIsTyping(true);

    try {
      // Get AI response
      const aiResponse = await sendMessageToGemini(inputMessage);
      
      // Add AI message to chat
      const aiMessage = {
        text: aiResponse,
        isUser: false,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiMessage]);
    } catch (err) {
      setError('Failed to get response from AI. Please try again.');
      console.error('Chat error:', err);
    } finally {
      setIsLoading(false);
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = () => {
    setMessages([messages[0]]); // Keep only welcome message
  };

  const suggestions = [
    "Tell me a joke",
    "Write a poem",
    "Explain quantum computing",
    "Help me with code",
    "Give me a recipe",
    "Plan a trip"
  ];

  const handleSuggestionClick = (suggestion) => {
    setInputMessage(suggestion);
    textareaRef.current?.focus();
  };

  return (
    <div className="chat-wrapper">
      <div className="chat-container">
        {/* Header */}
        <div className="chat-header">
          <div className="header-content">
            <div className="header-left">
              <div className="avatar-container">
                <span className="avatar-emoji">🤖</span>
                <div className="status-indicator"></div>
              </div>
              <div className="header-info">
                <h4 className="mb-0">Prudhvi AI Assistant</h4>
                <span className="ai-status">
                  <span className="status-dot"></span>
                  Online • Powered by Prudhvi AI
                </span>
              </div>
            </div>
            <div className="header-right">
              <button 
                className="btn-icon" 
                onClick={clearChat}
                title="New Chat"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4 4H20V20H4V4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M8 8H16V16H8V8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className="chat-messages-area">
          <div className="messages-container">
            {messages.map((message, index) => (
              <Message key={index} message={message} />
            ))}
            
            {isLoading && (
              <div className="typing-indicator-container">
                <div className="typing-indicator">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Suggestions */}
        {messages.length === 1 && !isLoading && (
          <div className="suggestions-container">
            <p className="suggestions-title">✨ Suggested questions</p>
            <div className="suggestions-grid">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  className="suggestion-chip"
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="error-alert">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 8V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 16H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Input Area */}
        <div className="chat-input-area">
          <div className="input-wrapper">
            <textarea
              ref={textareaRef}
              className="chat-textarea"
              placeholder="Type your message here..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              rows="1"
              disabled={isLoading}
            />
            <button
              className="send-button"
              onClick={handleSendMessage}
              disabled={isLoading || !inputMessage.trim()}
            >
              {isLoading ? (
                <ThreeDots
                  height="24"
                  width="24"
                  color="white"
                  visible={true}
                />
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </button>
          </div>
          <div className="input-footer">
            <span className="key-hint">
              <kbd>⏎</kbd> to send • <kbd>⇧</kbd> + <kbd>⏎</kbd> for new line
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBox;