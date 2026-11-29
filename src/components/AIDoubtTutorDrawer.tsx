'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { MathText } from './MathText';
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  Trash2, 
  BookOpen, 
  Copy, 
  Check, 
  Atom, 
  TestTubes, 
  Leaf, 
  Dna,
  HelpCircle,
  AlertCircle
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'student' | 'tutor';
  text: string;
  subject?: string;
  timestamp: string;
}

const QUICK_PROMPTS = [
  { text: 'Explain Photoelectric effect formula & stopping potential', subject: 'Physics' },
  { text: 'How do C4 plants bypass photorespiration via Kranz anatomy?', subject: 'Botany' },
  { text: 'First-order kinetics half-life ratios (t99.9% vs t1/2)', subject: 'Chemistry' },
  { text: 'Hardy-Weinberg principle equation & 5 disruption factors', subject: 'Zoology' },
];

export const AIDoubtTutorDrawer: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'tutor',
      text: 'Hello! I am your **AI NEET UG Doubt Tutor**. Ask me any confusing conceptual doubt, formula derivation, or NCERT reaction across **Physics, Chemistry, Botany, and Zoology**!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<'Physics' | 'Chemistry' | 'Botany' | 'Zoology' | 'General'>('Physics');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [quota, setQuota] = useState<{ used: number; remaining: number; limit: number }>({ used: 0, remaining: 20, limit: 20 });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch current remaining daily quota for this student on drawer open
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

      const fetchQuota = async () => {
        try {
          const userKey = user?.id || user?.email || 'anonymous';
          const res = await fetch(`/api/ai-tutor?userId=${encodeURIComponent(userKey)}`);
          const data = await res.json();
          if (data.success) {
            setQuota({
              used: data.used,
              remaining: data.remaining,
              limit: data.limit,
            });
          }
        } catch {
          // ignore
        }
      };

      fetchQuota();
    }
  }, [isOpen, user]);

  const handleSendMessage = async (textToSend?: string) => {
    const qText = (textToSend || inputQuestion).trim();
    if (!qText || isLoading) return;

    if (quota.remaining <= 0) {
      setMessages(prev => [
        ...prev,
        {
          id: 'quota-warn-' + Date.now(),
          sender: 'tutor',
          text: '⚠️ **Daily Limit Reached (20/20 Queries):** You have reached your 20-message fair-use limit for today. Your quota resets at midnight.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
      return;
    }

    const studentMsg: ChatMessage = {
      id: 'msg-' + Date.now(),
      sender: 'student',
      text: qText,
      subject: selectedSubject,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, studentMsg]);
    setInputQuestion('');
    setIsLoading(true);

    const abortController = new AbortController();
    const timeoutId = setTimeout(() => abortController.abort(), 12000);

    try {
      const res = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          question: qText, 
          subject: selectedSubject,
          userId: user?.id,
          email: user?.email,
        }),
        signal: abortController.signal,
      });

      clearTimeout(timeoutId);

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (data.limitReached) {
          setQuota({ used: data.limit || 20, remaining: 0, limit: data.limit || 20 });
          setMessages(prev => [
            ...prev,
            {
              id: 'limit-' + Date.now(),
              sender: 'tutor',
              text: '⚠️ **Daily Quota Reached (20/20 Queries):** You have used all 20 AI Tutor queries for today. Your daily quota will reset at midnight to ensure all 10 students can smoothly share the Gemini quota.',
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            }
          ]);
          return;
        }

        throw new Error(data.error || `Server responded with status ${res.status}`);
      }

      if (data.remaining !== undefined) {
        setQuota({
          used: data.used,
          remaining: data.remaining,
          limit: data.limit || 20,
        });
      }

      const replyText = data.reply || data.answer || 'Sorry, I could not generate an answer right now. Please try again.';
      const tutorMsg: ChatMessage = {
        id: 'tutor-' + Date.now(),
        sender: 'tutor',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, tutorMsg]);
    } catch (err: any) {
      clearTimeout(timeoutId);
      const isTimeout = err?.name === 'AbortError';
      setMessages(prev => [
        ...prev,
        {
          id: 'err-' + Date.now(),
          sender: 'tutor',
          text: isTimeout 
            ? '⚠️ **Response Timeout:** AI Tutor took longer than 12 seconds to resolve. Please re-ask or try a more specific concept.'
            : `⚠️ **Connection Issue:** ${err?.message || 'Failed to connect to AI Tutor. Please verify your connection.'}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: 'welcome',
        sender: 'tutor',
        text: 'Chat history cleared. How else can I assist your NEET preparation?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end bg-black/50 backdrop-blur-xs transition-opacity">
      <div className="flex-1" onClick={onClose} />

      {/* Slide-over panel */}
      <div className="w-full max-w-lg bg-white dark:bg-neutral-900 h-full shadow-2xl flex flex-col justify-between border-l border-neutral-200 dark:border-neutral-800 animate-in slide-in-from-right duration-200">
        
        {/* Header */}
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between shrink-0 bg-neutral-50/50 dark:bg-neutral-900/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-xs">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm text-neutral-900 dark:text-white">
                  AI NEET Doubt Tutor
                </h3>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 font-bold">
                  KaTeX Live
                </span>
              </div>
              
              {/* Daily Quota Counter */}
              <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 mt-0.5">
                <span className={`font-mono font-bold ${quota.remaining <= 3 ? 'text-amber-500' : 'text-purple-600 dark:text-purple-400'}`}>
                  {quota.remaining} / {quota.limit}
                </span>
                <span>queries remaining today</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleClearHistory}
              title="Clear chat history"
              className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Subject Filter Pills */}
        <div className="px-4 py-2 border-b border-neutral-100 dark:border-neutral-800 flex items-center gap-1.5 overflow-x-auto text-xs shrink-0 bg-white dark:bg-neutral-900">
          {(['Physics', 'Chemistry', 'Botany', 'Zoology', 'General'] as const).map(subj => (
            <button
              key={subj}
              onClick={() => setSelectedSubject(subj)}
              className={`px-2.5 py-1 rounded-md font-semibold text-[11px] transition-colors shrink-0 ${
                selectedSubject === subj
                  ? 'bg-purple-600 text-white'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>

        {/* Chat Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'student' ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center gap-1.5 mb-1 text-[10px] text-neutral-400">
                <span className="font-semibold">{msg.sender === 'student' ? 'You' : 'AI Tutor'}</span>
                {msg.subject && msg.sender === 'student' && (
                  <span className="px-1.5 py-0.2 rounded bg-neutral-100 dark:bg-neutral-800 font-mono">
                    {msg.subject}
                  </span>
                )}
                <span>&bull;</span>
                <span>{msg.timestamp}</span>
              </div>

              <div
                className={`max-w-[88%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'student'
                    ? 'bg-purple-600 text-white rounded-br-xs'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 rounded-bl-xs border border-neutral-200 dark:border-neutral-700/60'
                }`}
              >
                {msg.sender === 'student' ? (
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                ) : (
                  <div className="space-y-2">
                    <MathText text={msg.text} block />
                    
                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => handleCopy(msg.text, msg.id)}
                        className="text-[10px] text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 flex items-center gap-1 transition-colors"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span className="text-emerald-500">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex flex-col items-start space-y-1">
              <span className="text-[10px] text-neutral-400 font-semibold">AI Tutor &bull; thinking...</span>
              <div className="p-3.5 rounded-2xl bg-neutral-100 dark:bg-neutral-800 rounded-bl-xs flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-600 animate-pulse" />
                <div className="w-2 h-2 rounded-full bg-purple-600 animate-pulse delay-75" />
                <div className="w-2 h-2 rounded-full bg-purple-600 animate-pulse delay-150" />
                <span className="text-xs text-neutral-400 ml-1">Consulting NCERT & deriving solution...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts Carousel */}
        <div className="px-4 py-2 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 shrink-0">
          <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500" />
            Suggested High-Yield Doubts
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {QUICK_PROMPTS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSelectedSubject(p.subject as any);
                  handleSendMessage(p.text);
                }}
                className="shrink-0 px-2.5 py-1 rounded-full border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 hover:border-purple-500 text-neutral-600 dark:text-neutral-300 text-[10px] transition-colors"
              >
                {p.text}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <form
          onSubmit={e => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center gap-2 bg-white dark:bg-neutral-900 shrink-0"
        >
          <input
            type="text"
            value={inputQuestion}
            onChange={e => setInputQuestion(e.target.value)}
            disabled={quota.remaining <= 0}
            placeholder={
              quota.remaining <= 0
                ? "Daily limit reached (20/20). Resets at midnight."
                : `Ask a doubt in ${selectedSubject}... (e.g. Lens formula, Calvin cycle)`
            }
            className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isLoading || !inputQuestion.trim() || quota.remaining <= 0}
            className="p-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold transition-colors shrink-0 shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
