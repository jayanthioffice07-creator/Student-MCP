import React from "react";
import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
      <div className="max-w-4xl mx-auto px-6 text-center">
        {/* Hero Section */}
        <div className="mb-12">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-3xl">
              🤖
            </div>
            <h1 className="text-5xl font-bold text-white">
              AI Student Advisor
            </h1>
          </div>
          
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto leading-relaxed">
            Experience the future of learning with our advanced AI system powered by 
            <span className="text-blue-400 font-semibold"> AutoGen</span> and 
            <span className="text-purple-400 font-semibold"> MCP Server</span> technology
          </p>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-2xl mb-4 mx-auto">
                💬
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Smart Chat</h3>
              <p className="text-gray-400 text-sm">
                Ask questions and get instant, intelligent responses about any topic
              </p>
            </div>

            <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-2xl mb-4 mx-auto">
                🔄
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Agent Flow</h3>
              <p className="text-gray-400 text-sm">
                Watch your queries flow through our advanced AI processing pipeline
              </p>
            </div>

            <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center text-2xl mb-4 mx-auto">
                📚
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Study Tools</h3>
              <p className="text-gray-400 text-sm">
                Generate quizzes, flashcards, and study plans tailored to your needs
              </p>
            </div>
          </div>

          {/* CTA Button */}
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-4 rounded-2xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            <span>Launch AI Assistant</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>

        {/* Tech Stack */}
        <div className="border-t border-white/10 pt-8">
          <p className="text-gray-400 text-sm mb-4">Powered by cutting-edge AI technology</p>
          <div className="flex items-center justify-center gap-8 text-gray-500">
            <span className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-500/20 rounded-lg flex items-center justify-center">⚡</div>
              FastAPI
            </span>
            <span className="flex items-center gap-2">
              <div className="w-6 h-6 bg-purple-500/20 rounded-lg flex items-center justify-center">🤖</div>
              AutoGen
            </span>
            <span className="flex items-center gap-2">
              <div className="w-6 h-6 bg-green-500/20 rounded-lg flex items-center justify-center">🔗</div>
              MCP Server
            </span>
            <span className="flex items-center gap-2">
              <div className="w-6 h-6 bg-orange-500/20 rounded-lg flex items-center justify-center">🧠</div>
              Groq LLM
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
