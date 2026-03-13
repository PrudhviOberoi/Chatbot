import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const Message = ({ message }) => {
  const { text, isUser, timestamp } = message;
  const [showActions, setShowActions] = useState(false);
  const [copied, setCopied] = useState(false);
  const [displayText, setDisplayText] = useState('');
  const [isTypingEffect, setIsTypingEffect] = useState(false);
  
  // Format timestamp
  const formattedTime = timestamp.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });

  // Format date for message groups
  const formattedDate = timestamp.toLocaleDateString([], {
    month: 'short',
    day: 'numeric'
  });

  // Typing effect for new messages (only for AI responses)
  useEffect(() => {
    if (!isUser && message.isNew) {
      setIsTypingEffect(true);
      let i = 0;
      const typingInterval = setInterval(() => {
        if (i < text.length) {
          setDisplayText(text.substring(0, i + 1));
          i++;
        } else {
          clearInterval(typingInterval);
          setIsTypingEffect(false);
        }
      }, 20);
      
      return () => clearInterval(typingInterval);
    } else {
      setDisplayText(text);
    }
  }, [text, isUser, message.isNew]);

  // Copy message to clipboard
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // Custom components for enhanced markdown rendering
  const MarkdownComponents = {
    // Headers with animations
    h1: ({node, ...props}) => (
      <h1 className="markdown-h1" {...props}>
        <span className="header-anchor">#</span> {props.children}
      </h1>
    ),
    h2: ({node, ...props}) => (
      <h2 className="markdown-h2" {...props}>
        <span className="header-anchor">##</span> {props.children}
      </h2>
    ),
    h3: ({node, ...props}) => (
      <h3 className="markdown-h3" {...props}>
        <span className="header-anchor">###</span> {props.children}
      </h3>
    ),
    h4: ({node, ...props}) => (
      <h4 className="markdown-h4" {...props}>
        <span className="header-anchor">####</span> {props.children}
      </h4>
    ),
    
    // Enhanced lists
    ul: ({node, ...props}) => (
      <ul className="markdown-ul" {...props}>
        {props.children}
      </ul>
    ),
    ol: ({node, ...props}) => (
      <ol className="markdown-ol" {...props}>
        {props.children}
      </ol>
    ),
    li: ({node, ...props}) => {
      if (node.properties?.checked !== undefined) {
        // Task list items
        return (
          <li className="markdown-task-item">
            <input 
              type="checkbox" 
              checked={node.properties.checked} 
              readOnly 
              className="task-checkbox"
            />
            <span className="task-text">{props.children}</span>
          </li>
        );
      }
      return <li className="markdown-li" {...props} />;
    },
    
    // Enhanced code blocks with syntax highlighting
    code: ({node, inline, className, children, ...props}) => {
      const match = /language-(\w+)/.exec(className || '');
      const language = match ? match[1] : '';
      
      if (!inline && language) {
        return (
          <div className="code-block-wrapper">
            <div className="code-header">
              <span className="code-language">{language}</span>
              <button 
                className="code-copy-btn"
                onClick={() => copyToClipboard()}
              >
                {copied ? '✓ Copied!' : '📋 Copy'}
              </button>
            </div>
            <SyntaxHighlighter
              style={vscDarkPlus}
              language={language}
              PreTag="div"
              className="code-syntax-highlighter"
              showLineNumbers={true}
              wrapLines={true}
            >
              {String(children).replace(/\n$/, '')}
            </SyntaxHighlighter>
          </div>
        );
      }
      
      return inline ? 
        <code className="markdown-code-inline" {...props}>{children}</code> : 
        <code className="markdown-code-block" {...props}>{children}</code>;
    },
    
    // Enhanced blockquotes
    blockquote: ({node, ...props}) => (
      <blockquote className="markdown-blockquote">
        <span className="quote-icon">"</span>
        <div className="quote-content">{props.children}</div>
      </blockquote>
    ),
    
    // Enhanced paragraphs
    p: ({node, ...props}) => <p className="markdown-p" {...props} />,
    
    // Enhanced links
    a: ({node, ...props}) => (
      <a className="markdown-link" target="_blank" rel="noopener noreferrer" {...props}>
        {props.children} 🔗
      </a>
    ),
    
    // Enhanced tables
    table: ({node, ...props}) => (
      <div className="table-wrapper">
        <table className="markdown-table" {...props} />
      </div>
    ),
    thead: ({node, ...props}) => <thead className="markdown-thead" {...props} />,
    tbody: ({node, ...props}) => <tbody className="markdown-tbody" {...props} />,
    tr: ({node, ...props}) => <tr className="markdown-tr" {...props} />,
    th: ({node, ...props}) => <th className="markdown-th" {...props} />,
    td: ({node, ...props}) => <td className="markdown-td" {...props} />,
    
    // Horizontal rule with animation
    hr: ({node, ...props}) => <hr className="markdown-hr" {...props} />,
    
    // Image handling
    img: ({node, ...props}) => (
      <div className="image-container">
        <img className="markdown-image" loading="lazy" {...props} />
      </div>
    ),
  };

  return (
    <div 
      className={`message-wrapper ${isUser ? 'user-message' : 'ai-message'}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Message Avatar */}
      <div className="message-avatar">
        {isUser ? (
          <div className="user-avatar">
            <span>👤</span>
          </div>
        ) : (
          <div className="ai-avatar">
            <span>🤖</span>
            <div className="avatar-glow"></div>
          </div>
        )}
      </div>

      {/* Message Content */}
      <div className="message-content">
        {/* Message Header */}
        <div className="message-header">
          <span className="message-sender">
            {isUser ? 'You' : 'Prudhvi AI'}
          </span>
          <span className="message-date" title={timestamp.toLocaleString()}>
            {formattedDate} • {formattedTime}
          </span>
        </div>

        {/* Message Bubble */}
        <div
          className={`message-bubble ${isUser ? 'user-bubble' : 'ai-bubble'}`}
        >
          {isUser ? (
            <div className="message-text">{text}</div>
          ) : (
            <div className="markdown-body">
              <ReactMarkdown 
                remarkPlugins={[remarkGfm]}
                components={MarkdownComponents}
              >
                {isTypingEffect ? displayText : text}
              </ReactMarkdown>
            </div>
          )}

          {/* Message Actions */}
          {showActions && (
            <div className="message-actions">
              <button 
                className="action-btn" 
                onClick={copyToClipboard}
                title="Copy message"
              >
                {copied ? '✓' : '📋'}
              </button>
              <button className="action-btn" title="Edit message (coming soon)">
                ✏️
              </button>
              <button className="action-btn" title="Delete message (coming soon)">
                🗑️
              </button>
            </div>
          )}

          {/* Typing Indicator for AI */}
          {isTypingEffect && (
            <div className="typing-effect-indicator">
              <span className="typing-cursor">|</span>
            </div>
          )}
        </div>

        {/* Read Receipt (for user messages) */}
        {isUser && (
          <div className="read-receipt">
            <span className="read-status">✓✓</span>
            <span className="read-time">Sent</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Message;