export interface ProductionRun {
  id: number;
  run_date: string;
  shift: 'Day' | 'Swing' | 'Night';
  line: number;
  machine_id: number;
  operator_id: number;
  part_number: string;
  target_count: number;
  actual_count: number;
  good_count: number;
  scrap_count: number;
  run_time_minutes: number;
  planned_time_minutes: number;
  oee_percentage: number;
  created_at: string;
}

export interface DowntimeEvent {
  id: number;
  run_id: number;
  machine_id: number;
  start_time: string;
  end_time: string;
  downtime_minutes: number;
  downtime_reason: string;
  downtime_category: 'Planned' | 'Unplanned' | 'Setup' | 'Changeover';
  shift: 'Day' | 'Swing' | 'Night';
  line: number;
  resolved_by: number | null;
}

export interface QualityDefect {
  id: number;
  run_id: number;
  defect_time: string;
  defect_type: string;
  defect_count: number;
  part_number: string;
  operator_id: number;
  machine_id: number;
  root_cause: string | null;
  corrective_action: string | null;
}

export interface Operator {
  id: number;
  name: string;
  employee_id: string;
  shift: 'Day' | 'Swing' | 'Night';
  certification_level: 'Junior' | 'Senior' | 'Lead';
  hire_date: string;
  line_assignment: number;
}

export interface Machine {
  id: number;
  name: string;
  machine_type: string;
  line: number;
  install_date: string;
  last_maintenance: string;
  status: 'Running' | 'Idle' | 'Maintenance' | 'Down';
}

export interface QueryMessage {
  id: string;
  type: 'user' | 'assistant' | 'error' | 'system';
  content: string;
  sql?: string;
  data?: Record<string, unknown>[];
  columns?: string[];
  timestamp: Date;
  cached?: boolean;
  processingTime?: number;
}

export interface QueryCache {
  query: string;
  normalizedQuery: string;
  sql: string;
  result: Record<string, unknown>[];
  columns: string[];
  timestamp: number;
  hits: number;
}

export interface NLToSQLResponse {
  sql: string | null;
  explanation: string;
  confidence: 'high' | 'medium' | 'low';
  clarificationNeeded?: string;
  suggestedQueries?: string[];
}

export interface DatabaseSchema {
  tables: {
    name: string;
    columns: {
      name: string;
      type: string;
      description: string;
    }[];
  }[];
}
