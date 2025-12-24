import type { NLToSQLResponse } from '@/types';

interface QueryPattern {
  keywords: string[];
  requiredKeywords?: string[];
  generator: (query: string, matches: PatternMatches) => NLToSQLResponse;
}

interface PatternMatches {
  line?: number;
  shift?: string;
  operator?: string;
  timeframe?: string;
  limit?: number;
}

function extractMatches(query: string): PatternMatches {
  const matches: PatternMatches = {};
  const lowerQuery = query.toLowerCase();

  // Extract line number
  const lineMatch = lowerQuery.match(/line\s*(\d+)/i);
  if (lineMatch) {
    matches.line = parseInt(lineMatch[1]);
  }

  // Extract shift
  if (lowerQuery.includes('day shift') || lowerQuery.includes('day')) {
    matches.shift = 'Day';
  } else if (lowerQuery.includes('swing shift') || lowerQuery.includes('swing')) {
    matches.shift = 'Swing';
  } else if (lowerQuery.includes('night shift') || lowerQuery.includes('night')) {
    matches.shift = 'Night';
  }

  // Extract timeframe
  if (lowerQuery.includes('today')) {
    matches.timeframe = "date('now')";
  } else if (lowerQuery.includes('yesterday')) {
    matches.timeframe = "date('now', '-1 day')";
  } else if (lowerQuery.includes('last week') || lowerQuery.includes('past week')) {
    matches.timeframe = "date('now', '-7 days')";
  } else if (lowerQuery.includes('this week')) {
    matches.timeframe = "date('now', '-7 days')";
  } else if (lowerQuery.includes('last month') || lowerQuery.includes('this month') || lowerQuery.includes('past month')) {
    matches.timeframe = "date('now', '-30 days')";
  }

  // Extract limit
  const topMatch = lowerQuery.match(/top\s*(\d+)/i);
  if (topMatch) {
    matches.limit = parseInt(topMatch[1]);
  }

  return matches;
}

function buildWhereClause(matches: PatternMatches, dateField: string = 'run_date'): string {
  const conditions: string[] = [];

  if (matches.line) {
    conditions.push(`line = ${matches.line}`);
  }
  if (matches.shift) {
    conditions.push(`shift = '${matches.shift}'`);
  }
  if (matches.timeframe) {
    conditions.push(`${dateField} >= ${matches.timeframe}`);
  }

  return conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
}

const QUERY_PATTERNS: QueryPattern[] = [
  // Scrap rate queries
  {
    keywords: ['scrap', 'rate'],
    generator: (_query, matches) => {
      const where = buildWhereClause(matches);
      return {
        sql: `SELECT
  run_date,
  SUM(scrap_count) as total_scrap,
  SUM(actual_count) as total_produced,
  ROUND(SUM(scrap_count) * 100.0 / SUM(actual_count), 2) as scrap_rate_percent
FROM production_runs
${where}
GROUP BY run_date
ORDER BY run_date DESC
LIMIT 30`,
        explanation: `Calculating scrap rate${matches.line ? ` for Line ${matches.line}` : ''}${matches.timeframe ? ' for the specified time period' : ''}.`,
        confidence: 'high',
      };
    },
  },

  // OEE queries
  {
    keywords: ['oee'],
    generator: (query, matches) => {
      const lowerQuery = query.toLowerCase();
      const where = buildWhereClause(matches);

      if (lowerQuery.includes('operator') && (lowerQuery.includes('highest') || lowerQuery.includes('best') || lowerQuery.includes('top'))) {
        return {
          sql: `SELECT
  o.name as operator_name,
  ROUND(AVG(p.oee_percentage), 2) as avg_oee,
  COUNT(*) as run_count
FROM production_runs p
JOIN operators o ON p.operator_id = o.id
${where}
GROUP BY o.id, o.name
ORDER BY avg_oee DESC
LIMIT ${matches.limit || 10}`,
          explanation: 'Showing operators ranked by average OEE.',
          confidence: 'high',
        };
      }

      if (lowerQuery.includes('line')) {
        return {
          sql: `SELECT
  line,
  ROUND(AVG(oee_percentage), 2) as avg_oee,
  ROUND(MIN(oee_percentage), 2) as min_oee,
  ROUND(MAX(oee_percentage), 2) as max_oee,
  COUNT(*) as run_count
FROM production_runs
${where}
GROUP BY line
ORDER BY line`,
          explanation: 'Showing OEE metrics by production line.',
          confidence: 'high',
        };
      }

      if (lowerQuery.includes('below') || lowerQuery.includes('under') || lowerQuery.includes('less than')) {
        const thresholdMatch = query.match(/(\d+)\s*%?/);
        const threshold = thresholdMatch ? parseInt(thresholdMatch[1]) : 80;
        return {
          sql: `SELECT
  run_date,
  shift,
  line,
  oee_percentage,
  actual_count,
  scrap_count
FROM production_runs
WHERE oee_percentage < ${threshold}
${matches.timeframe ? `AND run_date >= ${matches.timeframe}` : ''}
ORDER BY oee_percentage ASC
LIMIT 50`,
          explanation: `Showing production runs with OEE below ${threshold}%.`,
          confidence: 'high',
        };
      }

      return {
        sql: `SELECT
  run_date,
  shift,
  ROUND(AVG(oee_percentage), 2) as avg_oee,
  COUNT(*) as run_count
FROM production_runs
${where}
GROUP BY run_date, shift
ORDER BY run_date DESC, shift
LIMIT 50`,
        explanation: 'Showing OEE by date and shift.',
        confidence: 'high',
      };
    },
  },

  // Downtime queries
  {
    keywords: ['downtime'],
    generator: (query, matches) => {
      const lowerQuery = query.toLowerCase();

      if (lowerQuery.includes('reason') || lowerQuery.includes('why') || lowerQuery.includes('cause')) {
        return {
          sql: `SELECT
  downtime_reason,
  COUNT(*) as occurrence_count,
  SUM(downtime_minutes) as total_minutes,
  ROUND(AVG(downtime_minutes), 1) as avg_minutes
FROM downtime_events
${buildWhereClause(matches, 'start_time')}
GROUP BY downtime_reason
ORDER BY total_minutes DESC
LIMIT ${matches.limit || 10}`,
          explanation: 'Showing top downtime reasons ranked by total minutes.',
          confidence: 'high',
        };
      }

      if (lowerQuery.includes('shift')) {
        return {
          sql: `SELECT
  shift,
  COUNT(*) as event_count,
  SUM(downtime_minutes) as total_minutes,
  ROUND(AVG(downtime_minutes), 1) as avg_minutes_per_event
FROM downtime_events
${buildWhereClause(matches, 'start_time')}
GROUP BY shift
ORDER BY total_minutes DESC`,
          explanation: 'Showing downtime breakdown by shift.',
          confidence: 'high',
        };
      }

      if (lowerQuery.includes('line')) {
        return {
          sql: `SELECT
  line,
  COUNT(*) as event_count,
  SUM(downtime_minutes) as total_minutes,
  ROUND(AVG(downtime_minutes), 1) as avg_minutes
FROM downtime_events
${buildWhereClause(matches, 'start_time')}
GROUP BY line
ORDER BY line`,
          explanation: 'Showing downtime by production line.',
          confidence: 'high',
        };
      }

      if (lowerQuery.includes('category') || lowerQuery.includes('type')) {
        return {
          sql: `SELECT
  downtime_category,
  COUNT(*) as event_count,
  SUM(downtime_minutes) as total_minutes
FROM downtime_events
${buildWhereClause(matches, 'start_time')}
GROUP BY downtime_category
ORDER BY total_minutes DESC`,
          explanation: 'Showing downtime by category (Planned, Unplanned, Setup, Changeover).',
          confidence: 'high',
        };
      }

      return {
        sql: `SELECT
  DATE(start_time) as date,
  shift,
  SUM(downtime_minutes) as total_minutes,
  COUNT(*) as event_count
FROM downtime_events
${buildWhereClause(matches, 'start_time')}
GROUP BY DATE(start_time), shift
ORDER BY date DESC, shift
LIMIT 50`,
        explanation: 'Showing downtime summary by date and shift.',
        confidence: 'high',
      };
    },
  },

  // Defect queries
  {
    keywords: ['defect', 'quality', 'reject'],
    generator: (query, matches) => {
      const lowerQuery = query.toLowerCase();

      if (lowerQuery.includes('type')) {
        return {
          sql: `SELECT
  defect_type,
  COUNT(*) as occurrence_count,
  SUM(defect_count) as total_defects
FROM quality_defects
${buildWhereClause(matches, 'defect_time')}
GROUP BY defect_type
ORDER BY total_defects DESC`,
          explanation: 'Showing defects grouped by type.',
          confidence: 'high',
        };
      }

      if (lowerQuery.includes('root cause') || lowerQuery.includes('cause')) {
        return {
          sql: `SELECT
  COALESCE(root_cause, 'Unknown') as root_cause,
  COUNT(*) as occurrence_count,
  SUM(defect_count) as total_defects
FROM quality_defects
${buildWhereClause(matches, 'defect_time')}
GROUP BY root_cause
ORDER BY total_defects DESC
LIMIT 15`,
          explanation: 'Showing defects by root cause.',
          confidence: 'high',
        };
      }

      return {
        sql: `SELECT
  DATE(defect_time) as date,
  defect_type,
  SUM(defect_count) as total_defects,
  COUNT(*) as occurrences
FROM quality_defects
${buildWhereClause(matches, 'defect_time')}
GROUP BY DATE(defect_time), defect_type
ORDER BY date DESC, total_defects DESC
LIMIT 50`,
        explanation: 'Showing quality defects summary.',
        confidence: 'high',
      };
    },
  },

  // Operator queries
  {
    keywords: ['operator'],
    generator: (query, matches) => {
      const lowerQuery = query.toLowerCase();

      if (lowerQuery.includes('performance') || lowerQuery.includes('production') || lowerQuery.includes('output')) {
        return {
          sql: `SELECT
  o.name as operator_name,
  o.shift,
  o.certification_level,
  COUNT(p.id) as run_count,
  SUM(p.good_count) as total_good_parts,
  ROUND(AVG(p.oee_percentage), 2) as avg_oee,
  ROUND(SUM(p.scrap_count) * 100.0 / SUM(p.actual_count), 2) as scrap_rate
FROM operators o
LEFT JOIN production_runs p ON o.id = p.operator_id
${matches.timeframe ? `WHERE p.run_date >= ${matches.timeframe}` : ''}
GROUP BY o.id, o.name, o.shift, o.certification_level
ORDER BY total_good_parts DESC
LIMIT 20`,
          explanation: 'Showing operator performance metrics.',
          confidence: 'high',
        };
      }

      return {
        sql: `SELECT
  id,
  name,
  employee_id,
  shift,
  certification_level,
  line_assignment
FROM operators
ORDER BY shift, line_assignment`,
        explanation: 'Showing all operators.',
        confidence: 'high',
      };
    },
  },

  // Machine queries
  {
    keywords: ['machine'],
    generator: (query, matches) => {
      const lowerQuery = query.toLowerCase();

      if (lowerQuery.includes('status') || lowerQuery.includes('down')) {
        return {
          sql: `SELECT
  name,
  machine_type,
  line,
  status,
  last_maintenance
FROM machines
ORDER BY
  CASE status
    WHEN 'Down' THEN 1
    WHEN 'Maintenance' THEN 2
    WHEN 'Idle' THEN 3
    ELSE 4
  END,
  line`,
          explanation: 'Showing machine status (prioritizing down/maintenance).',
          confidence: 'high',
        };
      }

      if (lowerQuery.includes('defect') || lowerQuery.includes('quality')) {
        return {
          sql: `SELECT
  m.name as machine_name,
  m.machine_type,
  m.line,
  COUNT(q.id) as defect_occurrences,
  SUM(q.defect_count) as total_defects
FROM machines m
LEFT JOIN quality_defects q ON m.id = q.machine_id
${matches.timeframe ? `WHERE q.defect_time >= ${matches.timeframe}` : ''}
GROUP BY m.id, m.name, m.machine_type, m.line
ORDER BY total_defects DESC
LIMIT 20`,
          explanation: 'Showing machines ranked by defect count.',
          confidence: 'high',
        };
      }

      return {
        sql: `SELECT
  name,
  machine_type,
  line,
  status,
  install_date,
  last_maintenance
FROM machines
ORDER BY line, name`,
        explanation: 'Showing all machines.',
        confidence: 'high',
      };
    },
  },

  // Production queries
  {
    keywords: ['production', 'output', 'parts', 'count'],
    generator: (query, matches) => {
      const lowerQuery = query.toLowerCase();

      if (lowerQuery.includes('compare') || lowerQuery.includes('all lines')) {
        return {
          sql: `SELECT
  line,
  SUM(actual_count) as total_produced,
  SUM(good_count) as good_parts,
  SUM(scrap_count) as scrapped,
  ROUND(AVG(oee_percentage), 2) as avg_oee
FROM production_runs
${buildWhereClause(matches)}
GROUP BY line
ORDER BY line`,
          explanation: 'Comparing production across all lines.',
          confidence: 'high',
        };
      }

      if (lowerQuery.includes('part number') || lowerQuery.includes('part')) {
        return {
          sql: `SELECT
  part_number,
  SUM(actual_count) as total_produced,
  SUM(good_count) as good_parts,
  SUM(scrap_count) as scrapped,
  ROUND(SUM(scrap_count) * 100.0 / SUM(actual_count), 2) as scrap_rate
FROM production_runs
${buildWhereClause(matches)}
GROUP BY part_number
ORDER BY total_produced DESC`,
          explanation: 'Showing production by part number.',
          confidence: 'high',
        };
      }

      return {
        sql: `SELECT
  run_date,
  shift,
  line,
  SUM(actual_count) as total_produced,
  SUM(good_count) as good_parts,
  ROUND(AVG(oee_percentage), 2) as avg_oee
FROM production_runs
${buildWhereClause(matches)}
GROUP BY run_date, shift, line
ORDER BY run_date DESC, shift, line
LIMIT 50`,
        explanation: 'Showing production summary.',
        confidence: 'high',
      };
    },
  },

  // Summary/overview queries
  {
    keywords: ['summary', 'overview', 'dashboard', 'stats', 'statistics'],
    generator: (_query, matches) => {
      return {
        sql: `SELECT
  'Production Runs' as metric,
  COUNT(*) as value
FROM production_runs
${buildWhereClause(matches)}
UNION ALL
SELECT
  'Total Parts Produced',
  SUM(actual_count)
FROM production_runs
${buildWhereClause(matches)}
UNION ALL
SELECT
  'Good Parts',
  SUM(good_count)
FROM production_runs
${buildWhereClause(matches)}
UNION ALL
SELECT
  'Scrapped Parts',
  SUM(scrap_count)
FROM production_runs
${buildWhereClause(matches)}
UNION ALL
SELECT
  'Downtime Events',
  COUNT(*)
FROM downtime_events
UNION ALL
SELECT
  'Total Downtime (minutes)',
  SUM(downtime_minutes)
FROM downtime_events`,
        explanation: 'Showing overall production statistics.',
        confidence: 'high',
      };
    },
  },
];

export function translateQueryDemo(query: string): NLToSQLResponse {
  const lowerQuery = query.toLowerCase().trim();
  const matches = extractMatches(query);

  // Find matching pattern
  for (const pattern of QUERY_PATTERNS) {
    const hasKeyword = pattern.keywords.some((kw) => lowerQuery.includes(kw));
    const hasRequired = !pattern.requiredKeywords ||
      pattern.requiredKeywords.every((kw) => lowerQuery.includes(kw));

    if (hasKeyword && hasRequired) {
      return pattern.generator(query, matches);
    }
  }

  // Default fallback - try to provide something useful
  if (lowerQuery.includes('show') || lowerQuery.includes('list') || lowerQuery.includes('all')) {
    if (lowerQuery.includes('run')) {
      return {
        sql: `SELECT * FROM production_runs ${buildWhereClause(matches)} ORDER BY run_date DESC, shift LIMIT 50`,
        explanation: 'Showing recent production runs.',
        confidence: 'medium',
      };
    }
  }

  // Can't understand the query
  return {
    sql: null,
    explanation: "I couldn't understand that query. Try asking about specific metrics.",
    confidence: 'low',
    clarificationNeeded: 'What would you like to know about your manufacturing data?',
    suggestedQueries: [
      'What was the scrap rate last week?',
      'Show me downtime by shift',
      'Which operator had the highest OEE?',
      'Show defects by type',
      'Compare production across all lines',
    ],
  };
}
