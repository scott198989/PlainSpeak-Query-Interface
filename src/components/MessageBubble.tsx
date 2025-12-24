import { User, Bot, AlertCircle, Info, Clock, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import type { QueryMessage } from '@/types';
import { SqlDisplay } from './SqlDisplay';
import { DataTable } from './DataTable';

interface MessageBubbleProps {
  message: QueryMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.type === 'user';
  const isError = message.type === 'error';
  const isSystem = message.type === 'system';

  const getIcon = () => {
    if (isUser) return <User className="w-5 h-5" />;
    if (isError) return <AlertCircle className="w-5 h-5" />;
    if (isSystem) return <Info className="w-5 h-5" />;
    return <Bot className="w-5 h-5" />;
  };

  const getIconBg = () => {
    if (isUser) return 'bg-primary-500';
    if (isError) return 'bg-red-500';
    if (isSystem) return 'bg-slate-600';
    return 'bg-gradient-to-br from-emerald-500 to-teal-600';
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <div
      className={clsx(
        'flex gap-3 animate-fade-in',
        isUser ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      <div
        className={clsx(
          'flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center',
          getIconBg(),
          'text-white'
        )}
      >
        {getIcon()}
      </div>

      <div
        className={clsx(
          'flex-1 max-w-[85%] space-y-3',
          isUser ? 'items-end' : 'items-start'
        )}
      >
        <div
          className={clsx(
            'rounded-2xl px-4 py-3',
            isUser
              ? 'bg-primary-500 text-white rounded-tr-sm'
              : isError
              ? 'bg-red-500/10 border border-red-500/30 text-red-200 rounded-tl-sm'
              : isSystem
              ? 'bg-slate-800 text-slate-300 rounded-tl-sm'
              : 'bg-slate-800 text-slate-100 rounded-tl-sm'
          )}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {message.content}
          </p>
        </div>

        {message.sql && (
          <div className="w-full">
            <SqlDisplay sql={message.sql} cached={message.cached} />
          </div>
        )}

        {message.data && message.columns && message.data.length > 0 && (
          <div className="w-full">
            <DataTable columns={message.columns} data={message.data} />
          </div>
        )}

        <div
          className={clsx(
            'flex items-center gap-3 text-xs text-slate-500',
            isUser ? 'justify-end' : 'justify-start'
          )}
        >
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatTime(message.timestamp)}
          </span>
          {message.processingTime && (
            <span className="flex items-center gap-1">
              <Zap className="w-3 h-3" />
              {message.processingTime}ms
            </span>
          )}
          {message.cached && (
            <span className="text-primary-400">cached</span>
          )}
        </div>
      </div>
    </div>
  );
}
