import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  X,
  Bot,
  User,
  Trash2,
  Minimize2,
  Maximize2,
  BookOpen,
  Award,
  Compass,
  CheckCircle2,
  HelpCircle,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

const INITIAL_GREETING: Message = {
  id: 'greeting-1',
  role: 'model',
  content: `Hello! I am **Capacity Mentor AI**, your personal guide for skills development, competency benchmarking, and certification on Capacity Connect.

Here are a few things I can help you with:
- **Discover Courses**: Find technical and leadership paths matching your goals.
- **Analyze Competencies**: Diagnose knowledge gaps in SRE, Cloud Security, and DevOps.
- **Exam Readiness**: Prepare for pre-tests and post-tests to earn verifiable credentials.
- **Platform Navigation**: Guidance on instructor portfolios, audit trails, and certificates.

How can I support your learning journey today?`,
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
};

const SUGGESTED_PROMPTS = [
  'What courses are available?',
  'How do I earn a verified certificate?',
  'Help me diagnose my competency gaps',
  'How do pre-tests and post-tests work?',
];

export const GeminiChatbot: React.FC = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([INITIAL_GREETING]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    // Update conversation thread
    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setInputMessage('');
    setIsLoading(true);

    try {
      // Map previous messages to Gemini format (role: 'user' | 'model', content: string)
      const formattedHistory = newHistory.slice(0, -1).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch('/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: formattedHistory,
          userContext: user
            ? { role: user.role, name: user.fullName }
            : { role: 'GUEST', name: 'Guest Trainee' },
        }),
      });

      if (!res.ok) {
        throw new Error(`Chat API responded with status ${res.status}`);
      }

      const data = await res.json();
      const modelMessage: Message = {
        id: `model-${Date.now()}`,
        role: 'model',
        content: data.reply || 'I processed your request. How else may I assist you?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, modelMessage]);
    } catch (err) {
      console.error('Failed to communicate with AI Mentor:', err);
      const errorMessage: Message = {
        id: `err-${Date.now()}`,
        role: 'model',
        content: `I'm currently operating in offline free assistance mode. You can explore all courses directly via the **Courses** directory or take diagnostic assessments in **My Learning Hub**!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        ...INITIAL_GREETING,
        id: `greeting-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const renderFormattedText = (content: string) => {
    // Format simple markdown elements for pleasant reading
    const lines = content.split('\n');
    return (
      <div className="space-y-1.5 text-xs leading-relaxed">
        {lines.map((line, idx) => {
          if (line.startsWith('### ')) {
            return (
              <h4 key={idx} className="font-bold text-sm tracking-tight text-blue-400 mt-2 mb-1">
                {line.replace('### ', '')}
              </h4>
            );
          }
          if (line.startsWith('## ')) {
            return (
              <h3 key={idx} className="font-bold text-sm tracking-tight text-indigo-400 mt-2 mb-1">
                {line.replace('## ', '')}
              </h3>
            );
          }
          if (line.startsWith('- ') || line.startsWith('* ')) {
            return (
              <div key={idx} className="flex items-start gap-2 pl-1">
                <span className="text-blue-400 mt-1 text-[8px]">•</span>
                <span>{renderInlineStyles(line.slice(2))}</span>
              </div>
            );
          }
          if (line.trim() === '') {
            return <div key={idx} className="h-1" />;
          }
          return <p key={idx}>{renderInlineStyles(line)}</p>;
        })}
      </div>
    );
  };

  const renderInlineStyles = (text: string) => {
    // Process bold (**text**) and code (`code`)
    const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-semibold text-white opacity-95">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={i}
            className="px-1.5 py-0.5 rounded bg-white/10 text-[11px] font-mono text-emerald-300"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          id="open-gemini-chat-btn"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 border border-white/20 group"
          title="Open Capacity Mentor AI (Free)"
        >
          <div className="relative">
            <Sparkles className="w-5 h-5 text-amber-300 group-hover:rotate-12 transition-transform" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
          </div>
          <div className="flex flex-col items-start text-left">
            <span className="text-xs font-bold tracking-tight">AI Mentor</span>
            <span className="text-[10px] text-white/80 font-mono flex items-center gap-1 leading-none">
              <Zap className="w-2.5 h-2.5 text-amber-300" /> Powered by Gemini
            </span>
          </div>
        </button>
      )}

      {/* Interactive Chat Window */}
      {isOpen && (
        <div
          id="gemini-chatbot-window"
          className={`fixed bottom-6 right-6 z-50 flex flex-col rounded-3xl shadow-2xl border transition-all duration-300 overflow-hidden ${
            isExpanded
              ? 'w-[92vw] sm:w-[680px] h-[85vh] max-w-2xl'
              : 'w-[92vw] sm:w-[420px] h-[560px] max-w-md'
          } ${
            theme === 'dark'
              ? 'bg-[#0c0d12]/95 backdrop-blur-2xl border-white/15 text-white'
              : 'bg-white/95 backdrop-blur-2xl border-slate-200 text-slate-900 shadow-slate-900/15'
          }`}
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 bg-white/5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-xs sm:text-sm tracking-tight">Capacity Mentor AI</h3>
                </div>
                <div className="text-[10px] text-white/50 font-mono flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Gemini 3.8 Flash • AI Assistant
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 text-white/60">
              <button
                onClick={handleClearHistory}
                className="p-1.5 hover:text-rose-400 rounded-lg hover:bg-white/10 transition-colors"
                title="Reset conversation"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 hover:text-white rounded-lg hover:bg-white/10 transition-colors hidden sm:block"
                title={isExpanded ? 'Collapse size' : 'Expand size'}
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                id="close-gemini-chat-btn"
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
                title="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Guidance Ribbon */}
          <div className="px-3.5 py-2 bg-gradient-to-r from-blue-900/30 via-indigo-900/20 to-purple-900/30 border-b border-white/5 flex items-center justify-between text-[11px] text-white/70">
            <span className="flex items-center gap-1 text-[10px]">
              <Compass className="w-3 h-3 text-blue-400" /> Multi-turn learning advisor
            </span>
            <span className="text-[10px] text-white/40 font-mono">Interactive Assistant</span>
          </div>

          {/* Scrollable Conversation Thread */}
          <div
            id="chat-messages-thread"
            className="flex-1 overflow-y-auto p-4 space-y-3.5 scroll-smooth"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'model' && (
                  <div className="w-6 h-6 rounded-lg bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-blue-300 flex-shrink-0 mt-0.5">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] rounded-2xl p-3 shadow-md ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-xs'
                      : theme === 'dark'
                      ? 'bg-white/8 border border-white/10 text-white/90 rounded-tl-xs'
                      : 'bg-slate-100 border border-slate-200 text-slate-800 rounded-tl-xs'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <p className="text-xs leading-relaxed break-words whitespace-pre-wrap">
                      {msg.content}
                    </p>
                  ) : (
                    renderFormattedText(msg.content)
                  )}

                  <div
                    className={`text-[9px] font-mono mt-1.5 text-right ${
                      msg.role === 'user' ? 'text-white/60' : 'text-white/40'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>

                {msg.role === 'user' && (
                  <div className="w-6 h-6 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 flex-shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex gap-2.5 items-center justify-start text-xs text-white/50">
                <div className="w-6 h-6 rounded-lg bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-blue-300 flex-shrink-0">
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                </div>
                <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce [animation-delay:0.4s]" />
                  <span className="ml-1 text-[10px] font-mono text-white/50">Thinking...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestion Chips (shown if fewer than 4 messages) */}
          {messages.length <= 4 && (
            <div className="px-3 py-1.5 border-t border-white/5 bg-white/2">
              <div className="text-[10px] text-white/40 font-mono mb-1.5 px-1">Suggested prompts:</div>
              <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                {SUGGESTED_PROMPTS.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(prompt)}
                    disabled={isLoading}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-colors text-left"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Box */}
          <div className="p-3 border-t border-white/10 bg-white/5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask about courses, competencies, tests, or skills..."
                disabled={isLoading}
                className={`flex-1 px-3.5 py-2.5 rounded-xl text-xs focus:outline-none transition-colors ${
                  theme === 'dark'
                    ? 'bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:border-blue-500/50'
                    : 'bg-slate-100 border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-blue-500'
                }`}
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isLoading}
                className="p-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white disabled:opacity-40 hover:opacity-90 active:scale-95 transition-all shadow-md"
                title="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            <div className="flex items-center justify-between mt-1.5 px-1 text-[9px] text-white/40 font-mono">
              <span>AI Powered Learning</span>
              <span>Capacity Connect</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
