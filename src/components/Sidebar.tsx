import { useState } from 'react';
import {
  MessageSquare,
  Lightbulb,
  ChevronRight,
  Database,
  Brain,
  Cpu,
  ArrowRight,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import { clsx } from 'clsx';

interface SidebarProps {
  onQueryClick: (query: string) => void;
  disabled: boolean;
}

const SAMPLE_QUERIES = [
  {
    category: 'Scrap & Quality',
    icon: '🎯',
    queries: [
      'What was the scrap rate on Line 2 last week?',
      'Show me defect counts by type this month',
      'Which machine has the highest defect rate?',
    ],
  },
  {
    category: 'Downtime Analysis',
    icon: '⏱️',
    queries: [
      'Show me downtime by shift',
      'What are the top 5 downtime reasons today?',
      'Total unplanned downtime this week by line',
    ],
  },
  {
    category: 'OEE & Performance',
    icon: '📊',
    queries: [
      'Which operator had the highest OEE yesterday?',
      'Average OEE by line this month',
      'Show production runs with OEE below 80%',
    ],
  },
  {
    category: 'Production Metrics',
    icon: '🏭',
    queries: [
      'Compare production across all lines today',
      'Total parts produced on Night shift last week',
      'Which part number has the highest scrap?',
    ],
  },
];

const PIPELINE_STEPS = [
  {
    icon: MessageSquare,
    title: 'Natural Language Input',
    description: 'You ask a question in plain English about your manufacturing data.',
  },
  {
    icon: Brain,
    title: 'AI Translation',
    description: 'Claude AI analyzes your question against the database schema.',
  },
  {
    icon: Database,
    title: 'SQL Generation',
    description: 'A precise SQL query is generated to answer your question.',
  },
  {
    icon: Cpu,
    title: 'Local Execution',
    description: 'Query runs in-browser against SQLite — no data leaves your machine.',
  },
  {
    icon: Sparkles,
    title: 'Results Display',
    description: 'Data is formatted and displayed with the generated SQL shown.',
  },
];

export function Sidebar({ onQueryClick, disabled }: SidebarProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(
    SAMPLE_QUERIES[0].category
  );
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  return (
    <aside className="w-80 flex-shrink-0 bg-slate-900 border-l border-slate-800 overflow-y-auto">
      <div className="p-4 space-y-6">
        {/* Sample Queries Section */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="w-5 h-5 text-yellow-400" />
            <h2 className="font-semibold text-white">Sample Queries</h2>
          </div>

          <div className="space-y-2">
            {SAMPLE_QUERIES.map((category) => (
              <div key={category.category}>
                <button
                  onClick={() =>
                    setExpandedCategory(
                      expandedCategory === category.category
                        ? null
                        : category.category
                    )
                  }
                  className={clsx(
                    'w-full flex items-center gap-2 px-3 py-2 rounded-lg',
                    'text-left text-sm font-medium transition-colors',
                    expandedCategory === category.category
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                  )}
                >
                  <span>{category.icon}</span>
                  <span className="flex-1">{category.category}</span>
                  <ChevronRight
                    className={clsx(
                      'w-4 h-4 transition-transform',
                      expandedCategory === category.category && 'rotate-90'
                    )}
                  />
                </button>

                {expandedCategory === category.category && (
                  <div className="mt-1 ml-4 space-y-1">
                    {category.queries.map((query) => (
                      <button
                        key={query}
                        onClick={() => !disabled && onQueryClick(query)}
                        disabled={disabled}
                        className={clsx(
                          'w-full flex items-center gap-2 px-3 py-2 rounded-lg',
                          'text-left text-xs transition-colors',
                          'text-slate-400 hover:bg-primary-500/10 hover:text-primary-300',
                          'disabled:opacity-50 disabled:cursor-not-allowed',
                          'group'
                        )}
                      >
                        <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <span className="flex-1">{query}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* How It Works Section */}
        <div className="border-t border-slate-800 pt-4">
          <button
            onClick={() => setShowHowItWorks(!showHowItWorks)}
            className="w-full flex items-center gap-2 text-left"
          >
            <HelpCircle className="w-5 h-5 text-primary-400" />
            <h2 className="font-semibold text-white flex-1">How This Works</h2>
            <ChevronRight
              className={clsx(
                'w-4 h-4 text-slate-400 transition-transform',
                showHowItWorks && 'rotate-90'
              )}
            />
          </button>

          {showHowItWorks && (
            <div className="mt-4 space-y-4">
              {PIPELINE_STEPS.map((step, index) => (
                <div key={step.title} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center">
                      <step.icon className="w-4 h-4 text-primary-400" />
                    </div>
                    {index < PIPELINE_STEPS.length - 1 && (
                      <div className="w-0.5 flex-1 bg-slate-700 my-1" />
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <h3 className="text-sm font-medium text-white">
                      {step.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}

              <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                <p className="text-xs text-slate-400">
                  <span className="text-primary-400 font-medium">Privacy Note:</span>{' '}
                  Your manufacturing data stays in your browser. Only your natural
                  language questions are sent to Claude AI for translation.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Schema Info */}
        <div className="border-t border-slate-800 pt-4">
          <div className="flex items-center gap-2 mb-3">
            <Database className="w-5 h-5 text-emerald-400" />
            <h2 className="font-semibold text-white">Database Schema</h2>
          </div>

          <div className="space-y-2 text-xs">
            {[
              { name: 'production_runs', desc: 'Production metrics, OEE, counts' },
              { name: 'downtime_events', desc: 'Downtime tracking by reason' },
              { name: 'quality_defects', desc: 'Defect types and root causes' },
              { name: 'operators', desc: 'Operator info and certifications' },
              { name: 'machines', desc: 'Machine details by line' },
            ].map((table) => (
              <div
                key={table.name}
                className="px-3 py-2 bg-slate-800/50 rounded-lg"
              >
                <span className="font-mono text-emerald-400">{table.name}</span>
                <p className="text-slate-500 mt-0.5">{table.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
