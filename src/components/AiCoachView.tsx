import React, { useState, useRef, useEffect } from 'react';
import { Mic, Send, Sparkles, Frown, Moon, Droplets, Zap, HelpCircle, Bot, User } from 'lucide-react';
import { AiChatMessage } from '../types';
import { fetchAiMessages, getAiMessages, addAiMessage } from '../lib/supabase';

export const AiCoachView: React.FC = () => {
  const [messages, setMessages] = useState<AiChatMessage[]>(getAiMessages());
  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadMessages() {
      const msgs = await fetchAiMessages();
      setMessages(msgs);
    }
    loadMessages();
  }, []);

  const quickPrompts = [
    { text: 'I feel stressed', icon: Frown },
    { text: "I can't focus", icon: HelpCircle },
    { text: "I can't sleep", icon: Moon },
    { text: 'I feel low', icon: Droplets },
    { text: 'I need motivation', icon: Zap },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (promptText?: string) => {
    const textToSend = promptText || inputPrompt;
    if (!textToSend.trim() || isLoading) return;

    // Add user message
    const updatedUserMsgs = await addAiMessage('user', textToSend);
    setMessages([...updatedUserMsgs]);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          history: updatedUserMsgs.slice(-6),
        }),
      });

      const data = await response.json();
      const reply = data.reply || "I am here with you. Take a soft deep breath. Let's find quiet together.";
      const updatedAiMsgs = await addAiMessage('assistant', reply);
      setMessages([...updatedAiMsgs]);
    } catch (err) {
      console.error('AI Coach fetch error:', err);
      const updatedAiMsgs = await addAiMessage(
        'assistant',
        'I am listening. Take a gentle breath and tell me what is on your mind.'
      );
      setMessages([...updatedAiMsgs]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="pb-24 pt-2 px-5 text-slate-100 max-w-md mx-auto flex flex-col h-[calc(100vh-120px)] justify-between">
      {/* Top Title Section */}
      <div className="text-center pt-2 pb-1">
        <h2 className="text-xl font-bold font-serif text-white">MindEase AI</h2>
        <p className="text-xs text-slate-400 mt-0.5">Talk. Reflect. Reset.</p>
      </div>

      {/* Messages / Orb Container */}
      <div className="flex-1 overflow-y-auto no-scrollbar my-2 space-y-4">
        {messages.length <= 1 ? (
          /* Initial Central Glowing Pulsing Orb */
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <div className="relative w-48 h-48 my-4 flex items-center justify-center">
              {/* Outer pulsing glow rings */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-600/30 via-[#10b981]/30 to-cyan-500/30 blur-2xl animate-pulse" />
              <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-[#10b981]/20 to-purple-500/20 blur-xl animate-spin" style={{ animationDuration: '12s' }} />

              {/* Main Glowing Circle */}
              <div className="relative w-36 h-36 rounded-full bg-gradient-to-tr from-[#0f131d] via-[#1c2232] to-[#0f131d] border border-[#4edea3]/40 flex items-center justify-center shadow-[0_0_30px_rgba(78,222,163,0.2)]">
                {/* Visualizer Wave Lines */}
                <div className="flex items-center gap-1.5 h-10">
                  <span className="w-1 bg-[#4edea3] rounded-full animate-bounce h-6" style={{ animationDelay: '0ms' }} />
                  <span className="w-1 bg-cyan-400 rounded-full animate-bounce h-10" style={{ animationDelay: '150ms' }} />
                  <span className="w-1 bg-purple-400 rounded-full animate-bounce h-8" style={{ animationDelay: '300ms' }} />
                  <span className="w-1 bg-[#4edea3] rounded-full animate-bounce h-5" style={{ animationDelay: '450ms' }} />
                </div>
              </div>
            </div>

            <p className="text-sm font-semibold text-slate-200 mb-4">
              How are you feeling right now?
            </p>

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap justify-center gap-2 max-w-xs mx-auto">
              {quickPrompts.map((chip, idx) => {
                const Icon = chip.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(chip.text)}
                    className="px-3.5 py-2 rounded-full bg-[#171b26] hover:bg-[#1c2232] border border-white/10 text-xs text-slate-200 font-medium flex items-center gap-2 transition-all active:scale-95"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#4edea3]" />
                    <span>{chip.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Chat Transcript */
          <div className="space-y-3 py-2">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${
                    isUser ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {!isUser && (
                    <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-[#4edea3] flex items-center justify-center text-xs shrink-0 mt-1">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`p-3.5 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                      isUser
                        ? 'bg-[#10b981] text-[#003824] font-medium rounded-tr-none shadow-md'
                        : 'bg-[#171b26] text-slate-100 border border-white/5 rounded-tl-none shadow-lg'
                    }`}
                  >
                    {msg.content}
                  </div>

                  {isUser && (
                    <div className="w-7 h-7 rounded-full bg-white/10 text-slate-300 flex items-center justify-center text-xs shrink-0 mt-1">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-[#4edea3] py-2 animate-pulse">
                <Sparkles className="w-4 h-4" /> Lumina is tuning into your guidance...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div className="relative pt-2">
        <div className="relative flex items-center">
          <button className="absolute left-3.5 text-slate-400 hover:text-[#4edea3]">
            <Mic className="w-5 h-5" />
          </button>

          <input
            type="text"
            placeholder="Or type what's on your mind"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            className="w-full bg-[#171b26] border border-white/10 rounded-full py-3.5 pl-11 pr-12 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#4edea3] transition-colors"
          />

          <button
            onClick={() => handleSendMessage()}
            disabled={!inputPrompt.trim() || isLoading}
            className={`absolute right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
              inputPrompt.trim() && !isLoading
                ? 'bg-[#10b981] text-[#003824] scale-100'
                : 'bg-white/10 text-slate-500 scale-90'
            }`}
          >
            <Send className="w-4 h-4 fill-current ml-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
