import { useEffect, useRef } from 'react';
import { MessageSquarePlus, Loader2 } from 'lucide-react';
import type { QueryMessage } from '@/types';
import { MessageBubble } from './MessageBubble';

interface ChatAreaProps {
  messages: QueryMessage[];
  isLoading: boolean;
}

export function ChatArea({ messages, isLoading }: ChatAreaProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary-500/20 to-emerald-500/20 flex items-center justify-center">
            <MessageSquarePlus className="w-10 h-10 text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">
            Ask anything about your production data
          </h2>
          <p className="text-slate-400 mb-6">
            Use natural language to query 30 days of manufacturing metrics.
            Try asking about scrap rates, OEE, downtime, or operator performance.
          </p>
          <div className="grid grid-cols-1 gap-2 text-sm">
            {[
              '"What was the scrap rate on Line 2 last week?"',
              '"Show me downtime by shift"',
              '"Which operator had the highest OEE yesterday?"',
            ].map((example) => (
              <div
                key={example}
                className="px-4 py-2 bg-slate-800/50 rounded-lg text-slate-400 italic"
              >
                {example}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}

      {isLoading && (
        <div className="flex gap-3 animate-fade-in">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <Loader2 className="w-5 h-5 text-white animate-spin" />
          </div>
          <div className="bg-slate-800 rounded-2xl rounded-tl-sm px-4 py-3">
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <span>Translating your query</span>
              <span className="flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
