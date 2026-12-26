import React, { useEffect, useState } from 'react';
import { getAIStatus, chatWithAI } from '../api/ai';
import { getErrorMessage } from '../api/client';
import { Sparkles, Send, Bot, User as UserIcon } from 'lucide-react';

interface ChatMsg {
  role: 'user' | 'ai';
  text: string;
}

export const AIAssistant: React.FC = () => {
  const [statusNote, setStatusNote] = useState<string>('');
  const [provider, setProvider] = useState<string>('built-in-assistant');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'ai',
      text: "Hi! I'm your Coding Engineers AI Mentor. Ask me about algorithms, data structures, debugging Wrong Answers, or time/space complexity.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getAIStatus()
      .then((res) => {
        setProvider(res.data?.provider || 'built-in-assistant');
        setStatusNote(res.data?.note || '');
      })
      .catch(() => {});
  }, []);

  const handleSend = async (e?: React.FormEvent, preset?: string) => {
    if (e) e.preventDefault();
    const text = (preset ?? input).trim();
    if (!text || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text }]);
    if (!preset) setInput('');
    setLoading(true);
    try {
      const res = await chatWithAI(text);
      setMessages((prev) => [...prev, { role: 'ai', text: res.data?.reply || 'No reply received.' }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'ai', text: getErrorMessage(err, 'Could not reach AI mentor.') }]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    'Explain how to calculate time and space complexity',
    'How do I debug a Wrong Answer error?',
    'Give me tips for dynamic programming problems',
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-indigo-500" /> AI Coding Mentor
          </h1>
          <p className="text-xs text-slate-500 mt-1">{statusNote || 'Ask questions about DSA, debugging, and complexity.'}</p>
        </div>
        <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 text-xs font-semibold w-fit">
          Mode: {provider}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {quickPrompts.map((p) => (
          <button
            key={p}
            onClick={() => handleSend(undefined, p)}
            className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 text-xs text-slate-600 dark:text-slate-300"
          >
            {p}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col h-[520px]">
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'ai' && (
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[80%] p-3.5 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                }`}
              >
                {m.text}
              </div>
              {m.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-slate-700 text-white flex items-center justify-center shrink-0">
                  <UserIcon className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
          {loading && <p className="text-xs text-slate-400">Thinking...</p>}
        </div>

        <form onSubmit={handleSend} className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a coding question..."
            className="flex-1 px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl flex items-center gap-1.5 disabled:opacity-50"
          >
            <Send className="w-4 h-4" /> Send
          </button>
        </form>
      </div>
    </div>
  );
};
