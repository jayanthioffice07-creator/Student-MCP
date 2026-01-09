import React, { useState } from "react";
import AgentFlowPanel from "../components/AgentFlowPanel";
import ModernChatPanel from "../components/ModernChatPanel";

export default function Dashboard() {
  const [currentFlow, setCurrentFlow] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleQueryStart = () => {
    setIsProcessing(true);
    setCurrentFlow([
      "🌐 Frontend UI - Query received",
      "⚡ FastAPI - Processing request",
      "🤖 AutoGen - Initializing agent",
      "🔗 MCP Server - Connecting...",
      "🧠 Groq LLM - Generating response"
    ]);
  };

  const handleQueryComplete = () => {
    setIsProcessing(false);
    setCurrentFlow(prev => [...prev, "✅ Response delivered"]);
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f9fafb' }}>
      {/* Header */}
      <header style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '16px 32px',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              background: 'linear-gradient(to right, #2563eb, #9333ea)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px'
            }}>
              🤖
            </div>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827', margin: 0 }}>
                AI Student Advisor
              </h1>
              <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                Powered by AutoGen + MCP Server
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#6b7280' }}>
            <div style={{ width: '8px', height: '8px', backgroundColor: '#10b981', borderRadius: '50%' }}></div>
            <span>System Online</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div style={{
        flex: 1,
        display: 'flex',
        overflow: 'hidden',
        minHeight: 0
      }}>
        {/* Left Sidebar */}
        <div style={{
          width: '280px',
          backgroundColor: 'white',
          borderRight: '1px solid #e5e7eb',
          padding: '16px',
          overflowY: 'auto'
        }}>
          <AgentFlowPanel
            currentFlow={currentFlow}
            isProcessing={isProcessing}
          />
        </div>

        {/* Main Chat Area */}
        <div style={{
          flex: 1,
          backgroundColor: '#f9fafb',
          overflow: 'hidden',
          minHeight: 0
        }}>
          <ModernChatPanel
            onQueryStart={handleQueryStart}
            onQueryComplete={handleQueryComplete}
          />
        </div>
      </div>
    </div>
  );
}