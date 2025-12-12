import React, { useState, useRef, useEffect } from "react";

export default function ChatWindow({ onClose }) {
  const [messages, setMessages] = useState([
    { text: "Hi! How can I help you today?", sender: "bot", timestamp: new Date() }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      text: inputMessage.trim(),
      sender: "user",
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      // Log the request for debugging
      console.log('Sending request to:', '/api/chat');
      console.log('Request body:', inputMessage.trim());

      // Use the correct API URL
      const apiUrl = 'http://localhost:5000/api/Chat';
      
      console.log('Attempting to connect to:', apiUrl);
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(inputMessage.trim())
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      console.log('Response data:', data);
      
      const botMessage = {
        text: data.response || data || "Sorry, I couldn't process your request.",
        sender: "bot",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Detailed error:', error);
      const errorMessage = {
        text: `Error: ${error.message}. Check browser console for details.`,
        sender: "bot",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div style={styles.chatWindow}>
      <div style={styles.chatWindowHeader}>
        <h3 style={styles.headerTitle}>ChatBot</h3>
        <button onClick={onClose} style={styles.closeButton}>&times;</button>
      </div>
      
      <div style={styles.chatWindowBody}>
        <div style={styles.memoryNotice}>
          <span style={styles.memoryNoticeIcon}>ℹ️</span>
          <span style={styles.memoryNoticeText}>
            This chat doesn't have memory. Please include full context in each question.
          </span>
        </div>
        
        <div style={styles.messagesContainer}>
          {messages.map((message, index) => (
            <div
              key={index}
              style={{
                ...styles.messageWrapper,
                justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start'
              }}
            >
              <div
                style={{
                  ...styles.message,
                  ...(message.sender === 'user' ? styles.userMessage : styles.botMessage)
                }}
              >
                <div style={styles.messageText}>{message.text}</div>
                <div style={styles.messageTime}>{formatTime(message.timestamp)}</div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div style={{ ...styles.messageWrapper, justifyContent: 'flex-start' }}>
              <div style={{ ...styles.message, ...styles.botMessage }}>
                <div style={styles.typingIndicator}>
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div style={styles.inputContainer}>
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message..."
          style={styles.messageInput}
          disabled={isLoading}
        />
        <button
          onClick={sendMessage}
          disabled={!inputMessage.trim() || isLoading}
          style={{
            ...styles.sendButton,
            ...((!inputMessage.trim() || isLoading) ? styles.sendButtonDisabled : {})
          }}
        >
          {isLoading ? '...' : '→'}
        </button>
      </div>
    </div>
  );
}

const styles = {
  chatWindow: {
    position: 'fixed',
    bottom: '90px',
    right: '16px',
    width: '380px',
    height: '500px',
    backgroundColor: 'white',
    border: '1px solid #d1d5db',
    borderRadius: '12px',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
    zIndex: 9999,
    display: 'flex',
    flexDirection: 'column',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  chatWindowHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    borderBottom: '1px solid #e5e7eb',
    backgroundColor: '#f9fafb',
    borderRadius: '12px 12px 0 0'
  },
  headerTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: '600',
    color: '#111827'
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    color: '#6b7280',
    cursor: 'pointer',
    padding: '4px 8px',
    borderRadius: '4px',
    transition: 'all 0.2s'
  },
  chatWindowBody: {
    flex: 1,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column'
  },
  messagesContainer: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px 16px 16px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  memoryNotice: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 12px',
    margin: '12px 16px 0 16px',
    backgroundColor: '#fef3c7',
    border: '1px solid #f59e0b',
    borderRadius: '8px',
    fontSize: '12px'
  },
  memoryNoticeIcon: {
    fontSize: '14px',
    flexShrink: 0
  },
  memoryNoticeText: {
    color: '#92400e',
    lineHeight: '1.3'
  },
  messageWrapper: {
    display: 'flex',
    width: '100%'
  },
  message: {
    maxWidth: '80%',
    padding: '10px 14px',
    borderRadius: '18px',
    fontSize: '14px',
    lineHeight: '1.4'
  },
  userMessage: {
    backgroundColor: '#2563eb',
    color: 'white',
    borderBottomRightRadius: '4px'
  },
  botMessage: {
    backgroundColor: '#f3f4f6',
    color: '#374151',
    borderBottomLeftRadius: '4px'
  },
  messageText: {
    marginBottom: '4px'
  },
  messageTime: {
    fontSize: '11px',
    opacity: 0.7
  },
  inputContainer: {
    display: 'flex',
    padding: '16px',
    borderTop: '1px solid #e5e7eb',
    gap: '8px',
    backgroundColor: '#fafafa'
  },
  messageInput: {
    flex: 1,
    padding: '10px 14px',
    border: '1px solid #d1d5db',
    borderRadius: '20px',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.2s'
  },
  sendButton: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    border: 'none',
    backgroundColor: '#2563eb',
    color: 'white',
    fontSize: '16px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s'
  },
  sendButtonDisabled: {
    backgroundColor: '#9ca3af',
    cursor: 'not-allowed'
  },
  typingIndicator: {
    display: 'flex',
    gap: '4px',
    padding: '4px 0'
  }
};

// Add CSS animation for typing indicator
const styleElement = document.createElement("style");
styleElement.textContent = `
  @keyframes typing {
    0%, 60%, 100% {
      transform: translateY(0);
      opacity: 0.4;
    }
    30% {
      transform: translateY(-10px);
      opacity: 1;
    }
  }
  
  .typing-indicator span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: #6b7280;
    display: inline-block;
    animation: typing 1.4s infinite ease-in-out;
  }
  
  .typing-indicator span:nth-child(1) {
    animation-delay: 0s;
  }
  
  .typing-indicator span:nth-child(2) {
    animation-delay: 0.2s;
  }
  
  .typing-indicator span:nth-child(3) {
    animation-delay: 0.4s;
  }
`;

if (!document.head.querySelector('[data-chat-styles]')) {
  styleElement.setAttribute('data-chat-styles', 'true');
  document.head.appendChild(styleElement);
}