import { useState, useRef, useEffect } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';

interface QueryInputProps {
  onSubmit: (query: string) => void;
  isLoading: boolean;
  disabled: boolean;
}

const PLACEHOLDER_QUERIES = [
  'What was the scrap rate on Line 2 last week?',
  'Show me downtime by shift',
  'Which operator had the highest OEE yesterday?',
  'What are the top defect types this month?',
  'Compare production across all lines today',
];

export function QueryInput({ onSubmit, isLoading, disabled }: QueryInputProps) {
  const [query, setQuery] = useState('');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % PLACEHOLDER_QUERIES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && !isLoading && !disabled) {
      onSubmit(query.trim());
      setQuery('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="relative flex items-end gap-3 p-4 bg-slate-800/50 rounded-xl border border-slate-700 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20 transition-all">
        <textarea
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={PLACEHOLDER_QUERIES[placeholderIndex]}
          disabled={disabled || isLoading}
          rows={1}
          className={clsx(
            'flex-1 bg-transparent resize-none outline-none text-white placeholder-slate-500',
            'text-base leading-relaxed',
            'disabled:opacity-50 disabled:cursor-not-allowed'
          )}
          style={{
            minHeight: '24px',
            maxHeight: '120px',
          }}
        />

        <button
          type="submit"
          disabled={!query.trim() || isLoading || disabled}
          className={clsx(
            'flex items-center justify-center p-2.5 rounded-lg transition-all',
            'bg-primary-500 hover:bg-primary-600 text-white',
            'disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed',
            'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-slate-900'
          )}
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
        </button>
      </div>

      <p className="mt-2 text-xs text-slate-500 text-center">
        Press Enter to send • Shift+Enter for new line
      </p>
    </form>
  );
}
