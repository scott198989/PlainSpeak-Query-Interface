import { useState } from 'react';
import { ChevronDown, ChevronUp, ArrowUpDown } from 'lucide-react';
import { clsx } from 'clsx';

interface DataTableProps {
  columns: string[];
  data: Record<string, unknown>[];
  maxRows?: number;
}

type SortDirection = 'asc' | 'desc' | null;

export function DataTable({ columns, data, maxRows = 50 }: DataTableProps) {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [showAll, setShowAll] = useState(false);

  if (columns.length === 0 || data.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500">
        No data to display
      </div>
    );
  }

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else if (sortDirection === 'desc') {
        setSortColumn(null);
        setSortDirection(null);
      } else {
        setSortDirection('asc');
      }
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const sortedData = [...data].sort((a, b) => {
    if (!sortColumn || !sortDirection) return 0;

    const aVal = a[sortColumn];
    const bVal = b[sortColumn];

    if (aVal === null || aVal === undefined) return 1;
    if (bVal === null || bVal === undefined) return -1;

    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
    }

    const aStr = String(aVal);
    const bStr = String(bVal);
    return sortDirection === 'asc'
      ? aStr.localeCompare(bStr)
      : bStr.localeCompare(aStr);
  });

  const displayData = showAll ? sortedData : sortedData.slice(0, maxRows);
  const hasMore = data.length > maxRows && !showAll;

  const formatValue = (value: unknown): string => {
    if (value === null || value === undefined) return '—';
    if (typeof value === 'number') {
      if (Number.isInteger(value)) {
        return value.toLocaleString();
      }
      return value.toFixed(2);
    }
    return String(value);
  };

  const getSortIcon = (column: string) => {
    if (sortColumn !== column) {
      return <ArrowUpDown className="w-3 h-3 opacity-0 group-hover:opacity-50" />;
    }
    if (sortDirection === 'asc') {
      return <ChevronUp className="w-3 h-3 text-primary-400" />;
    }
    return <ChevronDown className="w-3 h-3 text-primary-400" />;
  };

  return (
    <div className="overflow-hidden rounded-lg border border-slate-700">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-800">
              {columns.map((col) => (
                <th
                  key={col}
                  onClick={() => handleSort(col)}
                  className={clsx(
                    'group px-4 py-3 text-left font-medium text-slate-300 cursor-pointer',
                    'hover:bg-slate-700/50 transition-colors',
                    'select-none whitespace-nowrap'
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{col}</span>
                    {getSortIcon(col)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {displayData.map((row, i) => (
              <tr
                key={i}
                className="bg-slate-900/50 hover:bg-slate-800/50 transition-colors"
              >
                {columns.map((col) => (
                  <td
                    key={col}
                    className="px-4 py-2.5 text-slate-300 whitespace-nowrap"
                  >
                    {formatValue(row[col])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {hasMore && (
        <div className="px-4 py-3 bg-slate-800/50 border-t border-slate-700">
          <button
            onClick={() => setShowAll(true)}
            className="text-sm text-primary-400 hover:text-primary-300 transition-colors"
          >
            Show all {data.length} rows ({data.length - maxRows} more)
          </button>
        </div>
      )}

      <div className="px-4 py-2 bg-slate-800/30 border-t border-slate-700 text-xs text-slate-500">
        {displayData.length} of {data.length} rows
        {sortColumn && ` • Sorted by ${sortColumn} (${sortDirection})`}
      </div>
    </div>
  );
}
