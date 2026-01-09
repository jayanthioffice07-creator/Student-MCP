import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { askStudentAdvisor } from "../api/studentAdvisor";
import FlashcardComponent from "./FlashcardComponent";
import 'highlight.js/styles/github.css';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isFlashcard?: boolean;
}

interface ModernChatPanelProps {
  onQueryStart: () => void;
  onQueryComplete: () => void;
}

export default function ModernChatPanel({ onQueryStart, onQueryComplete }: ModernChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'assistant',
      content: 'Hello! I\'m your AI Student Advisor. Ask me anything about science, AI, technology, or request study materials like quizzes and flashcards.',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    
    onQueryStart();

    try {
      const response = await askStudentAdvisor(userMessage.content);
      
      // Check if response contains flashcards
      const isFlashcard = response.includes('FLASHCARD') && response.includes('FRONT:') && response.includes('BACK:');
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: response,
        timestamp: new Date(),
        isFlashcard
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      onQueryComplete();
    }
  };

  const quickPrompts = [
    "What is machine learning?",
    "Generate a quiz on AI",
    "Explain quantum physics",
    "Create flashcards for biology"
  ];

  return (
    <div style={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column', 
      backgroundColor: 'white',
      minHeight: 0
    }}>
      {/* Header */}
      <div style={{ 
        padding: '24px', 
        borderBottom: '1px solid #e5e7eb',
        backgroundColor: 'white'
      }}>
        <h2 style={{ 
          fontSize: '18px', 
          fontWeight: '600', 
          color: '#111827', 
          margin: '0 0 4px 0' 
        }}>
          AI Chat Assistant
        </h2>
        <p style={{ 
          fontSize: '14px', 
          color: '#6b7280', 
          margin: 0 
        }}>
          Ask questions and get instant, intelligent answers
        </p>
      </div>

      {/* Messages */}
      <div style={{ 
        flex: 1, 
        overflowY: 'auto', 
        padding: '24px',
        minHeight: 0
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {messages.map((message) => (
            <div key={message.id}>
              {message.isFlashcard ? (
                // Render flashcards with special component
                <div style={{ width: '100%' }}>
                  <FlashcardComponent content={message.content} />
                  <div style={{ 
                    textAlign: 'center',
                    fontSize: '12px',
                    color: '#6b7280',
                    marginTop: '8px'
                  }}>
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              ) : (
                // Regular message display
                <div style={{ 
                  display: 'flex', 
                  justifyContent: message.type === 'user' ? 'flex-end' : 'flex-start' 
                }}>
                  <div style={{
                    maxWidth: '80%',
                    borderRadius: '16px',
                    padding: '12px 16px',
                    backgroundColor: message.type === 'user' ? '#2563eb' : '#f3f4f6',
                    color: message.type === 'user' ? 'white' : '#111827'
                  }}>
                    <div style={{ 
                      fontSize: '14px', 
                      lineHeight: '1.5'
                    }}>
                      {message.type === 'assistant' ? (
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          rehypePlugins={[rehypeHighlight]}
                          components={{
                            // Custom styling for markdown elements
                            h1: ({children}) => <h1 style={{fontSize: '18px', fontWeight: '600', margin: '8px 0', color: '#111827'}}>{children}</h1>,
                            h2: ({children}) => <h2 style={{fontSize: '16px', fontWeight: '600', margin: '6px 0', color: '#111827'}}>{children}</h2>,
                            h3: ({children}) => <h3 style={{fontSize: '15px', fontWeight: '600', margin: '4px 0', color: '#111827'}}>{children}</h3>,
                            p: ({children}) => <p style={{margin: '4px 0', lineHeight: '1.5'}}>{children}</p>,
                            ul: ({children}) => <ul style={{margin: '4px 0', paddingLeft: '16px'}}>{children}</ul>,
                            ol: ({children}) => <ol style={{margin: '4px 0', paddingLeft: '16px'}}>{children}</ol>,
                            li: ({children}) => <li style={{margin: '2px 0'}}>{children}</li>,
                            code: ({inline, children, ...props}) => 
                              inline ? (
                                <code style={{
                                  backgroundColor: '#f1f5f9',
                                  padding: '2px 4px',
                                  borderRadius: '4px',
                                  fontSize: '13px',
                                  fontFamily: 'monospace',
                                  color: '#e11d48'
                                }} {...props}>
                                  {children}
                                </code>
                              ) : (
                                <code style={{
                                  display: 'block',
                                  backgroundColor: '#f8fafc',
                                  padding: '8px',
                                  borderRadius: '6px',
                                  fontSize: '13px',
                                  fontFamily: 'monospace',
                                  border: '1px solid #e2e8f0',
                                  overflow: 'auto'
                                }} {...props}>
                                  {children}
                                </code>
                              ),
                            pre: ({children}) => <pre style={{margin: '8px 0', overflow: 'auto'}}>{children}</pre>,
                            blockquote: ({children}) => (
                              <blockquote style={{
                                borderLeft: '4px solid #e2e8f0',
                                paddingLeft: '12px',
                                margin: '8px 0',
                                fontStyle: 'italic',
                                color: '#64748b'
                              }}>
                                {children}
                              </blockquote>
                            ),
                            table: ({children}) => (
                              <table style={{
                                borderCollapse: 'collapse',
                                width: '100%',
                                margin: '8px 0',
                                fontSize: '13px'
                              }}>
                                {children}
                              </table>
                            ),
                            th: ({children}) => (
                              <th style={{
                                border: '1px solid #e2e8f0',
                                padding: '6px 8px',
                                backgroundColor: '#f8fafc',
                                fontWeight: '600',
                                textAlign: 'left'
                              }}>
                                {children}
                              </th>
                            ),
                            td: ({children}) => (
                              <td style={{
                                border: '1px solid #e2e8f0',
                                padding: '6px 8px'
                              }}>
                                {children}
                              </td>
                            ),
                            strong: ({children}) => <strong style={{fontWeight: '600', color: '#111827'}}>{children}</strong>,
                            em: ({children}) => <em style={{fontStyle: 'italic'}}>{children}</em>,
                            a: ({children, href}) => (
                              <a 
                                href={href} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                style={{
                                  color: '#2563eb',
                                  textDecoration: 'underline'
                                }}
                              >
                                {children}
                              </a>
                            )
                          }}
                        >
                          {message.content}
                        </ReactMarkdown>
                      ) : (
                        <div style={{ whiteSpace: 'pre-wrap' }}>
                          {message.content}
                        </div>
                      )}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      marginTop: '8px',
                      color: message.type === 'user' ? 'rgba(255,255,255,0.7)' : '#6b7280'
                    }}>
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div style={{
                backgroundColor: '#f3f4f6',
                borderRadius: '16px',
                padding: '12px 16px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <div style={{
                      width: '8px',
                      height: '8px',
                      backgroundColor: '#6b7280',
                      borderRadius: '50%',
                      animation: 'bounce 1s infinite'
                    }}></div>
                    <div style={{
                      width: '8px',
                      height: '8px',
                      backgroundColor: '#6b7280',
                      borderRadius: '50%',
                      animation: 'bounce 1s infinite 0.1s'
                    }}></div>
                    <div style={{
                      width: '8px',
                      height: '8px',
                      backgroundColor: '#6b7280',
                      borderRadius: '50%',
                      animation: 'bounce 1s infinite 0.2s'
                    }}></div>
                  </div>
                  <span style={{ fontSize: '14px', color: '#6b7280' }}>AI is thinking...</span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Quick Prompts */}
      {messages.length === 1 && (
        <div style={{ padding: '0 24px 16px 24px' }}>
          <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '12px' }}>
            Try these quick prompts:
          </p>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr 1fr', 
            gap: '8px' 
          }}>
            {quickPrompts.map((prompt, index) => (
              <button
                key={index}
                onClick={() => setInput(prompt)}
                style={{
                  textAlign: 'left',
                  padding: '12px',
                  backgroundColor: '#f9fafb',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#374151',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                  e.currentTarget.style.borderColor = '#d1d5db';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#f9fafb';
                  e.currentTarget.style.borderColor = '#e5e7eb';
                }}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div style={{ 
        padding: '24px', 
        borderTop: '1px solid #e5e7eb',
        backgroundColor: '#f9fafb'
      }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '12px' }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything about science, AI, or request study materials..."
            disabled={isLoading}
            style={{
              flex: 1,
              backgroundColor: 'white',
              border: '1px solid #d1d5db',
              borderRadius: '12px',
              padding: '12px 16px',
              fontSize: '14px',
              color: '#111827',
              outline: 'none'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#2563eb';
              e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#d1d5db';
              e.target.style.boxShadow = 'none';
            }}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            style={{
              backgroundColor: isLoading || !input.trim() ? '#9ca3af' : '#2563eb',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '12px',
              border: 'none',
              fontSize: '14px',
              fontWeight: '500',
              cursor: isLoading || !input.trim() ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'background-color 0.2s'
            }}
            onMouseOver={(e) => {
              if (!isLoading && input.trim()) {
                e.currentTarget.style.backgroundColor = '#1d4ed8';
              }
            }}
            onMouseOut={(e) => {
              if (!isLoading && input.trim()) {
                e.currentTarget.style.backgroundColor = '#2563eb';
              }
            }}
          >
            {isLoading ? (
              <div style={{
                width: '16px',
                height: '16px',
                border: '2px solid rgba(255,255,255,0.3)',
                borderTop: '2px solid white',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }} />
            ) : (
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
            Send
          </button>
        </form>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}