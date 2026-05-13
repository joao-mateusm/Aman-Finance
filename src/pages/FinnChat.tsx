import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { FinnMascot } from '../components/FinnMascot';
import { useFinnChat } from '../hooks/useFinnChat';
import Markdown from 'react-markdown';

export function FinnChat() {
  const navigate = useNavigate();
  const { messages, isLoading, quickReplies, initChat, sendMessage } = useFinnChat();
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isDemoMode = !process.env.GEMINI_API_KEY;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    initChat();
  }, [initChat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;
    sendMessage(text);
    setInputValue('');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 selection:bg-primary/20">
      <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex flex-col bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
        
        {/* Header */}
        <header className="flex items-center gap-3 px-4 pt-4 pb-3 border-b border-border bg-card z-10">
          <button 
            onClick={() => navigate('/dashboard')}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-foreground"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex items-center justify-between flex-1">
            <div className="flex items-center gap-3">
              <div className="w-[38px] h-[38px] flex items-center justify-center rounded-full bg-primary/5 border border-primary/10 overflow-hidden">
                <FinnMascot size={38} expression="happy" animate={false} hideBubble={true} />
              </div>
              <div>
                <h1 className="text-sm font-bold text-secondary leading-tight">Finn, seu mentor</h1>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-success animate-pulse"></span>
                  <span className="text-[11px] text-success font-medium">online</span>
                </div>
              </div>
            </div>
            {isDemoMode && (
              <span className="text-[10px] font-bold text-muted-foreground bg-muted px-2 py-1 rounded-md">
                Modo Demo
              </span>
            )}
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-hide bg-muted/30">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'finn' && (
                <div className="w-7 h-7 rounded-full bg-primary/5 border border-primary/10 flex items-center justify-center mr-2 shrink-0 overflow-hidden self-end mb-1">
                  <FinnMascot size={28} expression="happy" animate={false} hideBubble={true} />
                </div>
              )}
              <div
                className={`px-3.5 py-2.5 text-sm max-w-[75%] shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-2xl rounded-tr-sm'
                    : 'bg-card border border-primary/10 text-foreground rounded-2xl rounded-tl-sm'
                }`}
              >
                <div className="markdown-body leading-relaxed space-y-2">
                  <Markdown components={{ 
                    p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                    strong: ({node, ...props}) => <strong className="font-bold" {...props} />,
                    ul: ({node, ...props}) => <ul className="list-disc pl-4 mb-2" {...props} />,
                    ol: ({node, ...props}) => <ol className="list-decimal pl-4 mb-2" {...props} />,
                    li: ({node, ...props}) => <li className="mb-1 last:mb-0" {...props} />
                  }}>{msg.text}</Markdown>
                </div>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isLoading && (
            <div className="flex justify-start animate-fade-in">
              <div className="w-7 h-7 rounded-full bg-primary/5 border border-primary/10 flex items-center justify-center mr-2 shrink-0 overflow-hidden self-end mb-1">
                <FinnMascot size={28} expression="thinking" animate={false} hideBubble={true} />
              </div>
              <div className="bg-card border border-primary/10 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1 shadow-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Replies */}
        {quickReplies.length > 0 && !isLoading && (
          <div className="px-4 py-2.5 flex gap-2 overflow-x-auto scrollbar-hide border-t border-border bg-card">
            {quickReplies.map((qr) => (
              <button
                key={qr}
                onClick={() => handleSendMessage(qr)}
                disabled={isLoading}
                className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold text-primary bg-primary/5 border border-primary/15 hover:bg-primary/10 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {qr}
              </button>
            ))}
          </div>
        )}

        {/* Input Area */}
        <div className="px-4 pb-4 pt-2 flex items-center gap-2 bg-card border-t border-border">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
            placeholder="Pergunte ao Finn..."
            disabled={isLoading}
            className="flex-1 h-11 rounded-xl bg-muted border border-border px-4 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all disabled:opacity-50"
          />
          <button
            onClick={() => handleSendMessage(inputValue)}
            disabled={!inputValue.trim() || isLoading}
            className="w-11 h-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-sm disabled:opacity-40 active:scale-90 transition-all"
          >
            <Send size={18} className="ml-0.5" />
          </button>
        </div>

      </div>
    </div>
  );
}
