
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, Sparkle, Send, Mic, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { UserProfile } from '../types';
import { getChatResponse } from '../services/aiService';
import { cn } from '../lib/utils';

interface ChatAssistantProps {
  profile: UserProfile;
  playClick: () => void;
  playSuccess: () => void;
}

const ChatAssistant = ({ 
  profile, 
  playClick, 
  playSuccess
}: ChatAssistantProps) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'model', parts: [{ text: string }], suggestions?: string[] }[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length === 0) {
      const greeting = profile?.preferredPath 
        ? `Greetings. I am the Holistic Architect. I see your preference for ${profile.preferredPath.toLowerCase()}—I have tuned my synthesis engine accordingly. How may I assist your path to equilibrium today?`
        : "Greetings. I am the Holistic Architect. How may I assist your path to equilibrium today?";
      setMessages([{ 
        role: 'model', 
        parts: [{ text: greeting }] 
      }]);
    }
  }, [profile]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const sendText = async (text: string) => {
    if (!text.trim() || isTyping) return;

    playClick();
    
    setMessages(prev => [...prev, { role: 'user', parts: [{ text: text.trim() }] }]);
    setIsTyping(true);

    try {
      const data = await getChatResponse(text.trim(), messages, profile);
      setMessages(prev => [...prev, { role: 'model', parts: [{ text: data.response }], suggestions: data.suggestions }]);
      playSuccess();
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'model', parts: [{ text: "I'm having trouble connecting to the Matrix synthesis engine. Please try again in a moment." }] }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const userMessage = input.trim();
    setInput('');
    sendText(userMessage);
  };

  return (
    <div className="flex flex-col h-[70vh] max-w-4xl mx-auto rounded-[2.5rem] overflow-hidden clay bg-[var(--surface)] border-[var(--border)] shadow-2xl">
      {/* Header */}
      <div className="p-6 sm:p-8 bg-blue-500/5 border-b border-[var(--border)] flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[var(--surface)] shadow-sm flex items-center justify-center border border-[var(--border)]">
            <Bot className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <h2 className="editorial-title text-xl m-0 text-[var(--text-primary)]">Holistic Architect</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="editorial-label text-[10px]">Synthesis Engine Online</span>
            </div>
          </div>
        </div>
        <Bot className="w-5 h-5 text-amber-500 animate-pulse opacity-30" />
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 CustomScroll"
      >
        {messages.map((msg, i) => (
          <div key={i} className="flex flex-col gap-2">
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={cn(
                "flex w-full",
                msg.role === 'user' ? "justify-end" : "justify-start"
              )}
            >
              <div className={cn(
                "max-w-[85%] p-5 rounded-3xl",
                msg.role === 'user' 
                  ? "bg-blue-600 text-white rounded-tr-none shadow-lg shadow-blue-500/30" 
                  : "bg-[var(--surface)] text-[var(--text-primary)] rounded-tl-none clay border-[var(--border)] shadow-sm opacity-90"
              )}>
                <div className="prose prose-sm max-w-none text-inherit">
                  <ReactMarkdown>{msg.parts[0].text}</ReactMarkdown>
                </div>
              </div>
            </motion.div>
            
            {msg.suggestions && msg.suggestions.length > 0 && (
              <div className="flex gap-2 justify-start pl-2 overflow-x-auto pb-2">
                {msg.suggestions.map((sug, idx) => (
                  <button 
                    key={idx}
                    onClick={() => sendText(sug)}
                    className="px-4 py-2 bg-[var(--surface)] hover:bg-white/10 text-blue-500 text-[10px] font-bold uppercase tracking-widest rounded-full border border-blue-500/30 transition-all shadow-sm whitespace-nowrap"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-[var(--surface)] p-4 px-6 rounded-3xl rounded-tl-none clay border-[var(--border)] flex gap-1.5 items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0s' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0.2s' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0.4s' }} />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 sm:p-6 bg-slate-900/5 border-t border-[var(--border)]">
        <form onSubmit={handleSend} className="relative">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Engage the Architect..."
            className="w-full bg-[var(--surface)] rounded-full p-5 pr-20 outline-none border border-[var(--border)] shadow-inner text-sm font-medium focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-[var(--text-secondary)] text-[var(--text-primary)]"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <button 
              type="submit"
              disabled={!input.trim() || isTyping}
              className={cn(
                "p-3 rounded-full transition-all",
                !input.trim() || isTyping ? "text-[var(--text-secondary)] opacity-30 pointer-events-none" : "text-blue-500 hover:bg-blue-500/10"
              )}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatAssistant;
