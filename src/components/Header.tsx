import { Factory, Database, Zap } from 'lucide-react';

interface HeaderProps {
  dbStats: {
    runs: number;
    downtimes: number;
    defects: number;
    operators: number;
    machines: number;
  };
  isDbReady: boolean;
}

export function Header({ dbStats, isDbReady }: HeaderProps) {
  return (
    <header className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-500/20 rounded-lg">
              <Factory className="w-8 h-8 text-primary-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                PlainSpeak
              </h1>
              <p className="text-sm text-slate-400">
                Natural Language Manufacturing Query Interface
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded-lg border border-slate-700">
                <Database className="w-4 h-4 text-primary-400" />
                <span className="text-slate-300">
                  {isDbReady ? (
                    <>
                      {dbStats.runs.toLocaleString()} runs
                    </>
                  ) : (
                    'Loading...'
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded-lg border border-slate-700">
                <Zap className="w-4 h-4 text-yellow-400" />
                <span className="text-slate-300">30 days of data</span>
              </div>
            </div>

            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
                isDbReady
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                  : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isDbReady ? 'bg-green-400 animate-pulse' : 'bg-yellow-400'
                }`}
              />
              {isDbReady ? 'Ready' : 'Initializing'}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
