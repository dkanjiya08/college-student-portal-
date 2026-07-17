import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, UserProfile } from '../types';
import { Send, Sparkles, MessageSquare, Book, Lightbulb, GraduationCap, ChevronRight, Loader2, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface AssistantTabProps {
  chatHistory: ChatMessage[];
  user: UserProfile;
  onSendChatMessage: (message: string) => Promise<void>;
}

const SUGGESTIONS = [
  {
    icon: <Lightbulb className="w-4 h-4 text-amber-500" />,
    title: "Explain Big O in simple language",
    prompt: "Can you explain Big O notation and time complexities in simple, freshman-friendly terms with some easy analogies?"
  },
  {
    icon: <Book className="w-4 h-4 text-blue-500" />,
    title: "Generate HTTP status flashcards",
    prompt: "Generate a list of 5 interactive study flashcards for common HTTP methods and status codes. Format them nicely with front and back definitions."
  },
  {
    icon: <GraduationCap className="w-4 h-4 text-purple-500" />,
    title: "Review calculus strategy",
    prompt: "I have a linear algebra/calculus exam in 2 weeks and my topic confidence is medium. Can you suggest a high-impact daily study revision strategy?"
  }
];

export default function AssistantTab({
  chatHistory,
  user,
  onSendChatMessage
}: AssistantTabProps) {
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat thread
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isTyping]);

  const handleSendSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isTyping) return;

    const userText = inputText;
    setInputText('');
    setIsTyping(true);

    try {
      await onSendChatMessage(userText);
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSuggestionClick = async (promptText: string) => {
    if (isTyping) return;
    setIsTyping(true);
    try {
      await onSendChatMessage(promptText);
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 font-sans">
      
      {/* LEFT 1/4: QUICK CHIPS SUGGESTIONS */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-3">
          <h3 className="font-display font-bold text-gray-900 dark:text-white flex items-center gap-2 text-sm uppercase tracking-wide font-mono">
            <Sparkles className="w-4 h-4 text-blue-500 fill-blue-100 dark:fill-none" />
            AI Coach Prompts
          </h3>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-normal">
            Select an immediate study template to have Gemini draft flashcards, teach core topics, or recommend revisions.
          </p>

          <div className="space-y-2.5 pt-2">
            {SUGGESTIONS.map((sug, idx) => (
              <button
                key={idx}
                disabled={isTyping}
                onClick={() => handleSuggestionClick(sug.prompt)}
                className="w-full text-left p-3 bg-gray-50 dark:bg-gray-950 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 rounded-xl border border-gray-100 dark:border-gray-850 transition-all flex items-start gap-2.5 cursor-pointer disabled:opacity-50"
              >
                <div className="p-1.5 bg-white dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-800 shrink-0 shadow-sm">
                  {sug.icon}
                </div>
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-gray-850 dark:text-gray-200 leading-snug">{sug.title}</div>
                  <span className="text-[10px] text-blue-500 font-semibold font-mono flex items-center gap-0.5">
                    Trigger AI <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT 3/4: CHAT THREAD PORTAL */}
      <div className="lg:col-span-3 bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col justify-between overflow-hidden h-[540px]">
        {/* Chat Header */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-850/60 bg-gray-50 dark:bg-gray-950/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600">
              <Sparkles className="w-4 h-4 fill-blue-500 stroke-none" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-gray-950 dark:text-white flex items-center gap-1.5">
                StudySphere Tutor Assistant
              </h4>
              <span className="text-[10px] font-mono text-emerald-500 font-semibold uppercase">● Online</span>
            </div>
          </div>
          <span className="text-[9px] font-mono text-gray-400 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 px-2.5 py-1 rounded-full">
            Model: Gemini-3.5-Flash
          </span>
        </div>

        {/* Conversation flow */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 max-h-[410px]">
          {chatHistory.map(msg => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Avatar bubble */}
                <div className={`w-7.5 h-7.5 rounded-full flex items-center justify-center overflow-hidden border shrink-0 ${isUser ? 'bg-indigo-100 border-indigo-200' : 'bg-blue-100 border-blue-200'}`}>
                  {isUser ? (
                    <img src={user.avatar} alt="Me" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  ) : (
                    <GraduationCap className="w-4 h-4 text-blue-600" />
                  )}
                </div>

                {/* Content body */}
                <div className="space-y-1">
                  <div
                    className={`p-3.5 rounded-2xl text-xs leading-relaxed space-y-2 whitespace-pre-line ${
                      isUser 
                        ? 'bg-blue-600 text-white rounded-tr-none shadow-sm' 
                        : 'bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-850 text-gray-800 dark:text-gray-200 rounded-tl-none font-sans'
                    }`}
                  >
                    {msg.content}
                  </div>
                  <div className={`text-[9px] font-mono text-gray-400 text-right ${isUser ? 'mr-1' : 'ml-1'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex gap-3 max-w-[85%] mr-auto items-center">
              <div className="w-7.5 h-7.5 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center shrink-0">
                <Loader2 className="w-3.5 h-3.5 text-blue-600 animate-spin" />
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-850 rounded-2xl rounded-tl-none text-xs font-mono text-gray-400 animate-pulse">
                StudySphere Tutor is drafting response...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Typing send input */}
        <form onSubmit={handleSendSubmit} className="p-3 border-t border-gray-100 dark:border-gray-850/60 bg-gray-50 dark:bg-gray-950/40 flex gap-2">
          <input
            type="text"
            required
            value={inputText}
            disabled={isTyping}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your homework doubts, syllabus conceptual questions..."
            className="flex-1 text-xs bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isTyping}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-xl p-2.5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>
      </div>

    </div>
  );
}
