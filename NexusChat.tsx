import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Trash2, Copy, Check, Code2 } from 'lucide-react';
import { generateNexusResponse } from './geminiService';
import { Message, User as UserType } from './types';

interface NexusChatProps {
  language: string;
  user: UserType;
  deductCredits: (amount: number) => boolean;
}

const CodeBlock: React.FC<{ code: string; lang: string }> = ({ code, lang }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-4 rounded-xl overflow-hidden bg-zinc-950 border border-zinc-800">
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-b border-zinc-800">
        <span className="text-[10px] font-bold text-zinc-500">{lang || 'CODE'}</span>
        <button onClick={handleCopy} className="text-zinc-500 hover:text-white transition-colors">
          {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
        </button>
      </div>
      <div className="p-4 overflow-x-auto">
        <pre className="text-xs font-mono text-zinc-300"><code>{code}</code></pre>
      </div>
    </div>
  );
};

const NexusChat: React.FC<NexusChatProps> = ({ language, user, deductCredits }) => {
  const translations: any = {
    fr: { title: "Nexus Chat", welcome: "Bonjour, comment puis-je vous aider ?", placeholder: "Message...", error: "Erreur IA." },
    en: { title: "Nexus Chat", welcome: "Hello, how can I help you?", placeholder: "Message...", error: "AI Error." }
  };
  const t = translations[language] || translations.fr;
  const [messages, setMessages] = useState<Message[]>([{ id: '1', role: 'assistant', content: t.welcome, timestamp: Date.now() }]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    if (!deductCredits(1)) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await generateNexusResponse(input);
      setMessages(prev => [...prev, { id: (Date.now()+1).toString(), role: 'assistant', content: response, timestamp: Date.now() }]);
    } catch {
      setMessages(prev => [...prev, { id: (Date.now()+1).toString(), role: 'assistant', content: t.error, timestamp: Date.now() }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-zinc-900 flex justify-between items-center">
        <h2 className="font-heading font-bold text-xl">{t.title}</h2>
        <button onClick={() => setMessages([])}><Trash2 className="w-5 h-5 text-zinc-500" /></button>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map(msg => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${msg.role === 'assistant' ? 'bg-zinc-900' : 'bg-indigo-600'}`}>
              {msg.role === 'assistant' ? <Bot /> : <User />}
            </div>
            <div className={`p-4 rounded-2xl max-w-[80%] ${msg.role === 'assistant' ? 'bg-zinc-900' : 'bg-indigo-600'}`}>
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && <Loader2 className="animate-spin text-indigo-500" />}
      </div>
      <div className="p-6 border-t border-zinc-900">
        <div className="relative">
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder={t.placeholder} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-4 pr-12 outline-none focus:border-indigo-500" />
          <button onClick={handleSend} className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-500"><Send /></button>
        </div>
      </div>
    </div>
  );
};

export default NexusChat;