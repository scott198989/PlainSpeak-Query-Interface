import { useState } from 'react';
import { Copy, Check, Code2 } from 'lucide-react';
import { clsx } from 'clsx';

interface SqlDisplayProps {
  sql: string;
  cached?: boolean;
}

export function SqlDisplay({ sql, cached }: SqlDisplayProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Simple SQL syntax highlighting
  const highlightSQL = (code: string): React.ReactNode[] => {
    const keywords = [
      'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER',
      'ON', 'GROUP', 'BY', 'ORDER', 'ASC', 'DESC', 'LIMIT', 'OFFSET', 'AS', 'IN', 'NOT',
      'NULL', 'IS', 'LIKE', 'BETWEEN', 'HAVING', 'DISTINCT', 'COUNT', 'SUM', 'AVG', 'MIN',
      'MAX', 'ROUND', 'COALESCE', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'CAST', 'WITH',
    ];

    const functions = ['date', 'datetime', 'strftime', 'julianday', 'printf'];

    const parts: React.ReactNode[] = [];
    let remaining = code;
    let key = 0;

    while (remaining.length > 0) {
      let matched = false;

      // Match strings (single quotes)
      const stringMatch = remaining.match(/^'[^']*'/);
      if (stringMatch) {
        parts.push(
          <span key={key++} className="text-green-400">
            {stringMatch[0]}
          </span>
        );
        remaining = remaining.slice(stringMatch[0].length);
        matched = true;
        continue;
      }

      // Match numbers
      const numberMatch = remaining.match(/^\d+(\.\d+)?/);
      if (numberMatch) {
        parts.push(
          <span key={key++} className="text-amber-400">
            {numberMatch[0]}
          </span>
        );
        remaining = remaining.slice(numberMatch[0].length);
        matched = true;
        continue;
      }

      // Match keywords
      for (const kw of keywords) {
        const regex = new RegExp(`^${kw}\\b`, 'i');
        const match = remaining.match(regex);
        if (match) {
          parts.push(
            <span key={key++} className="text-purple-400 font-medium">
              {match[0]}
            </span>
          );
          remaining = remaining.slice(match[0].length);
          matched = true;
          break;
        }
      }
      if (matched) continue;

      // Match functions
      for (const fn of functions) {
        const regex = new RegExp(`^${fn}\\s*\\(`, 'i');
        const match = remaining.match(regex);
        if (match) {
          parts.push(
            <span key={key++} className="text-cyan-400">
              {match[0].slice(0, -1)}
            </span>
          );
          parts.push(<span key={key++}>(</span>);
          remaining = remaining.slice(match[0].length);
          matched = true;
          break;
        }
      }
      if (matched) continue;

      // Default: just add the character
      parts.push(<span key={key++}>{remaining[0]}</span>);
      remaining = remaining.slice(1);
    }

    return parts;
  };

  return (
    <div className="relative group">
      <div className="flex items-center gap-2 mb-2">
        <Code2 className="w-4 h-4 text-slate-500" />
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
          Generated SQL
        </span>
        {cached && (
          <span className="px-1.5 py-0.5 text-xs bg-primary-500/20 text-primary-400 rounded">
            Cached
          </span>
        )}
      </div>

      <div className="relative">
        <pre
          className={clsx(
            'p-4 bg-slate-950 rounded-lg border border-slate-800',
            'overflow-x-auto text-sm font-mono leading-relaxed',
            'text-slate-300'
          )}
        >
          <code>{highlightSQL(sql)}</code>
        </pre>

        <button
          onClick={handleCopy}
          className={clsx(
            'absolute top-2 right-2 p-2 rounded-lg transition-all',
            'bg-slate-800 hover:bg-slate-700',
            'opacity-0 group-hover:opacity-100',
            'focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-primary-500'
          )}
          title="Copy SQL"
        >
          {copied ? (
            <Check className="w-4 h-4 text-green-400" />
          ) : (
            <Copy className="w-4 h-4 text-slate-400" />
          )}
        </button>
      </div>
    </div>
  );
}
