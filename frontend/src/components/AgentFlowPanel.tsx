import React, { useEffect, useState } from "react";

interface AgentFlowPanelProps {
  currentFlow: string[];
  isProcessing: boolean;
}

export default function AgentFlowPanel({ currentFlow, isProcessing }: AgentFlowPanelProps) {
  const [visibleSteps, setVisibleSteps] = useState<number>(0);

  useEffect(() => {
    if (isProcessing && currentFlow.length > 0) {
      setVisibleSteps(0);
      const timer = setInterval(() => {
        setVisibleSteps(prev => {
          if (prev < currentFlow.length) {
            return prev + 1;
          }
          clearInterval(timer);
          return prev;
        });
      }, 800);
      return () => clearInterval(timer);
    }
  }, [currentFlow, isProcessing]);

  const flowSteps = [
    {
      id: "frontend",
      title: "Frontend UI",
      description: "User submits query",
      icon: "🌐",
      color: "#3b82f6"
    },
    {
      id: "fastapi",
      title: "FastAPI Server",
      description: "Receives HTTP request",
      icon: "⚡",
      color: "#10b981"
    },
    {
      id: "autogen",
      title: "AutoGen Agent",
      description: "AI reasoning & processing",
      icon: "🤖",
      color: "#8b5cf6"
    },
    {
      id: "mcp",
      title: "MCP Server",
      description: "Tool execution",
      icon: "🔗",
      color: "#f59e0b"
    },
    {
      id: "groq",
      title: "Groq LLM",
      description: "Response generation",
      icon: "🧠",
      color: "#ec4899"
    },
    {
      id: "response",
      title: "Response",
      description: "Delivered to user",
      icon: "✅",
      color: "#14b8a6"
    }
  ];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: '16px' }}>
        <h2 style={{ 
          fontSize: '16px', 
          fontWeight: '600', 
          color: '#111827', 
          margin: '0 0 2px 0' 
        }}>
          Agent Flow
        </h2>
        <p style={{ 
          fontSize: '12px', 
          color: '#6b7280', 
          margin: 0 
        }}>
          Real-time processing pipeline
        </p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {flowSteps.map((step, index) => {
            const isActive = index < visibleSteps;
            const isCurrent = index === visibleSteps - 1 && isProcessing;
            
            return (
              <div
                key={step.id}
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px',
                  borderRadius: '8px',
                  backgroundColor: isActive ? '#f9fafb' : 'white',
                  border: isActive ? '1px solid #e5e7eb' : '1px solid #f3f4f6',
                  borderLeft: isActive ? `4px solid ${step.color}` : '4px solid #f3f4f6',
                  boxShadow: isActive ? '0 1px 3px 0 rgba(0, 0, 0, 0.1)' : 'none',
                  transition: 'all 0.5s ease'
                }}
              >
                {/* Connection Line */}
                {index < flowSteps.length - 1 && (
                  <div style={{
                    position: 'absolute',
                    left: '18px',
                    top: '36px',
                    width: '2px',
                    height: '16px',
                    backgroundColor: isActive ? '#d1d5db' : '#f3f4f6',
                    transition: 'all 0.5s ease'
                  }} />
                )}

                {/* Icon */}
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px',
                  backgroundColor: isActive ? step.color : '#f3f4f6',
                  color: isActive ? 'white' : '#9ca3af',
                  boxShadow: isActive ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)' : 'none',
                  transition: 'all 0.5s ease'
                }}>
                  {step.icon}
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{
                    fontSize: '13px',
                    fontWeight: '500',
                    color: isActive ? '#111827' : '#6b7280',
                    margin: '0 0 1px 0',
                    transition: 'color 0.5s ease'
                  }}>
                    {step.title}
                  </h3>
                  <p style={{
                    fontSize: '11px',
                    color: isActive ? '#6b7280' : '#9ca3af',
                    margin: 0,
                    transition: 'color 0.5s ease'
                  }}>
                    {step.description}
                  </p>
                </div>

                {/* Status Indicator */}
                {isCurrent && (
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <div style={{
                      width: '6px',
                      height: '6px',
                      backgroundColor: step.color,
                      borderRadius: '50%',
                      animation: 'bounce 1s infinite'
                    }}></div>
                    <div style={{
                      width: '6px',
                      height: '6px',
                      backgroundColor: step.color,
                      borderRadius: '50%',
                      animation: 'bounce 1s infinite 0.1s'
                    }}></div>
                    <div style={{
                      width: '6px',
                      height: '6px',
                      backgroundColor: step.color,
                      borderRadius: '50%',
                      animation: 'bounce 1s infinite 0.2s'
                    }}></div>
                  </div>
                )}

                {/* Completed Indicator */}
                {isActive && !isCurrent && (
                  <div style={{
                    width: '20px',
                    height: '20px',
                    backgroundColor: '#10b981',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <svg width="12" height="12" fill="none" stroke="white" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      <div style={{ 
        marginTop: '16px',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '8px'
      }}>
        <div style={{
          backgroundColor: 'white',
          borderRadius: '6px',
          padding: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{
            fontSize: '16px',
            fontWeight: '600',
            color: '#111827'
          }}>
            {currentFlow.length > 0 ? visibleSteps : 0}
          </div>
          <div style={{
            fontSize: '10px',
            color: '#6b7280'
          }}>
            Steps Done
          </div>
        </div>
        <div style={{
          backgroundColor: 'white',
          borderRadius: '6px',
          padding: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{
            fontSize: '16px',
            fontWeight: '600',
            color: '#111827'
          }}>
            {isProcessing ? '⚡' : '💤'}
          </div>
          <div style={{
            fontSize: '10px',
            color: '#6b7280'
          }}>
            {isProcessing ? 'Active' : 'Idle'}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
}