import initSqlJs from 'sql.js';
import type { Database } from 'sql.js';
import type { DatabaseSchema } from '@/types';

let db: Database | null = null;

export const SCHEMA: DatabaseSchema = {
  tables: [
    {
      name: 'operators',
      columns: [
        { name: 'id', type: 'INTEGER PRIMARY KEY', description: 'Unique operator ID' },
        { name: 'name', type: 'TEXT', description: 'Full name of the operator' },
        { name: 'employee_id', type: 'TEXT', description: 'Employee badge/ID number' },
        { name: 'shift', type: 'TEXT', description: "Work shift: 'Day', 'Swing', or 'Night'" },
        { name: 'certification_level', type: 'TEXT', description: "Skill level: 'Junior', 'Senior', or 'Lead'" },
        { name: 'hire_date', type: 'TEXT', description: 'Date hired (YYYY-MM-DD format)' },
        { name: 'line_assignment', type: 'INTEGER', description: 'Primary production line assignment (1-4)' },
      ],
    },
    {
      name: 'machines',
      columns: [
        { name: 'id', type: 'INTEGER PRIMARY KEY', description: 'Unique machine ID' },
        { name: 'name', type: 'TEXT', description: 'Machine name/identifier' },
        { name: 'machine_type', type: 'TEXT', description: "Type of machine: 'CNC Mill', 'CNC Lathe', 'Press', 'Assembly', 'Inspection'" },
        { name: 'line', type: 'INTEGER', description: 'Production line number (1-4)' },
        { name: 'install_date', type: 'TEXT', description: 'Installation date' },
        { name: 'last_maintenance', type: 'TEXT', description: 'Last maintenance date' },
        { name: 'status', type: 'TEXT', description: "Current status: 'Running', 'Idle', 'Maintenance', 'Down'" },
      ],
    },
    {
      name: 'production_runs',
      columns: [
        { name: 'id', type: 'INTEGER PRIMARY KEY', description: 'Unique production run ID' },
        { name: 'run_date', type: 'TEXT', description: 'Date of production run (YYYY-MM-DD)' },
        { name: 'shift', type: 'TEXT', description: "Shift during production: 'Day', 'Swing', 'Night'" },
        { name: 'line', type: 'INTEGER', description: 'Production line number (1-4)' },
        { name: 'machine_id', type: 'INTEGER', description: 'Reference to machines.id' },
        { name: 'operator_id', type: 'INTEGER', description: 'Reference to operators.id' },
        { name: 'part_number', type: 'TEXT', description: 'Part number being produced' },
        { name: 'target_count', type: 'INTEGER', description: 'Target production quantity' },
        { name: 'actual_count', type: 'INTEGER', description: 'Actual parts produced' },
        { name: 'good_count', type: 'INTEGER', description: 'Parts passing quality inspection' },
        { name: 'scrap_count', type: 'INTEGER', description: 'Scrapped/rejected parts' },
        { name: 'run_time_minutes', type: 'INTEGER', description: 'Actual running time in minutes' },
        { name: 'planned_time_minutes', type: 'INTEGER', description: 'Planned production time in minutes' },
        { name: 'oee_percentage', type: 'REAL', description: 'Overall Equipment Effectiveness (0-100%)' },
        { name: 'created_at', type: 'TEXT', description: 'Record creation timestamp' },
      ],
    },
    {
      name: 'downtime_events',
      columns: [
        { name: 'id', type: 'INTEGER PRIMARY KEY', description: 'Unique downtime event ID' },
        { name: 'run_id', type: 'INTEGER', description: 'Reference to production_runs.id' },
        { name: 'machine_id', type: 'INTEGER', description: 'Reference to machines.id' },
        { name: 'start_time', type: 'TEXT', description: 'Downtime start timestamp' },
        { name: 'end_time', type: 'TEXT', description: 'Downtime end timestamp' },
        { name: 'downtime_minutes', type: 'INTEGER', description: 'Total downtime duration in minutes' },
        { name: 'downtime_reason', type: 'TEXT', description: 'Reason for downtime' },
        { name: 'downtime_category', type: 'TEXT', description: "Category: 'Planned', 'Unplanned', 'Setup', 'Changeover'" },
        { name: 'shift', type: 'TEXT', description: 'Shift when downtime occurred' },
        { name: 'line', type: 'INTEGER', description: 'Production line number' },
        { name: 'resolved_by', type: 'INTEGER', description: 'Operator who resolved the issue (nullable)' },
      ],
    },
    {
      name: 'quality_defects',
      columns: [
        { name: 'id', type: 'INTEGER PRIMARY KEY', description: 'Unique defect record ID' },
        { name: 'run_id', type: 'INTEGER', description: 'Reference to production_runs.id' },
        { name: 'defect_time', type: 'TEXT', description: 'When defect was detected' },
        { name: 'defect_type', type: 'TEXT', description: "Type of defect: 'Dimensional', 'Surface', 'Material', 'Assembly', 'Cosmetic'" },
        { name: 'defect_count', type: 'INTEGER', description: 'Number of defective parts' },
        { name: 'part_number', type: 'TEXT', description: 'Part number with defect' },
        { name: 'operator_id', type: 'INTEGER', description: 'Operator on duty when defect occurred' },
        { name: 'machine_id', type: 'INTEGER', description: 'Machine that produced defective part' },
        { name: 'root_cause', type: 'TEXT', description: 'Identified root cause (nullable)' },
        { name: 'corrective_action', type: 'TEXT', description: 'Corrective action taken (nullable)' },
      ],
    },
  ],
};

export function getSchemaDescription(): string {
  return SCHEMA.tables
    .map((table) => {
      const cols = table.columns
        .map((col) => `    - ${col.name} (${col.type.split(' ')[0]}): ${col.description}`)
        .join('\n');
      return `TABLE: ${table.name}\n${cols}`;
    })
    .join('\n\n');
}

const CREATE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS operators (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    employee_id TEXT UNIQUE NOT NULL,
    shift TEXT NOT NULL CHECK(shift IN ('Day', 'Swing', 'Night')),
    certification_level TEXT NOT NULL CHECK(certification_level IN ('Junior', 'Senior', 'Lead')),
    hire_date TEXT NOT NULL,
    line_assignment INTEGER NOT NULL CHECK(line_assignment BETWEEN 1 AND 4)
  );

  CREATE TABLE IF NOT EXISTS machines (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    machine_type TEXT NOT NULL,
    line INTEGER NOT NULL CHECK(line BETWEEN 1 AND 4),
    install_date TEXT NOT NULL,
    last_maintenance TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('Running', 'Idle', 'Maintenance', 'Down'))
  );

  CREATE TABLE IF NOT EXISTS production_runs (
    id INTEGER PRIMARY KEY,
    run_date TEXT NOT NULL,
    shift TEXT NOT NULL CHECK(shift IN ('Day', 'Swing', 'Night')),
    line INTEGER NOT NULL CHECK(line BETWEEN 1 AND 4),
    machine_id INTEGER NOT NULL REFERENCES machines(id),
    operator_id INTEGER NOT NULL REFERENCES operators(id),
    part_number TEXT NOT NULL,
    target_count INTEGER NOT NULL,
    actual_count INTEGER NOT NULL,
    good_count INTEGER NOT NULL,
    scrap_count INTEGER NOT NULL,
    run_time_minutes INTEGER NOT NULL,
    planned_time_minutes INTEGER NOT NULL,
    oee_percentage REAL NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS downtime_events (
    id INTEGER PRIMARY KEY,
    run_id INTEGER NOT NULL REFERENCES production_runs(id),
    machine_id INTEGER NOT NULL REFERENCES machines(id),
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    downtime_minutes INTEGER NOT NULL,
    downtime_reason TEXT NOT NULL,
    downtime_category TEXT NOT NULL CHECK(downtime_category IN ('Planned', 'Unplanned', 'Setup', 'Changeover')),
    shift TEXT NOT NULL CHECK(shift IN ('Day', 'Swing', 'Night')),
    line INTEGER NOT NULL CHECK(line BETWEEN 1 AND 4),
    resolved_by INTEGER REFERENCES operators(id)
  );

  CREATE TABLE IF NOT EXISTS quality_defects (
    id INTEGER PRIMARY KEY,
    run_id INTEGER NOT NULL REFERENCES production_runs(id),
    defect_time TEXT NOT NULL,
    defect_type TEXT NOT NULL,
    defect_count INTEGER NOT NULL,
    part_number TEXT NOT NULL,
    operator_id INTEGER NOT NULL REFERENCES operators(id),
    machine_id INTEGER NOT NULL REFERENCES machines(id),
    root_cause TEXT,
    corrective_action TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_runs_date ON production_runs(run_date);
  CREATE INDEX IF NOT EXISTS idx_runs_shift ON production_runs(shift);
  CREATE INDEX IF NOT EXISTS idx_runs_line ON production_runs(line);
  CREATE INDEX IF NOT EXISTS idx_runs_operator ON production_runs(operator_id);
  CREATE INDEX IF NOT EXISTS idx_downtime_shift ON downtime_events(shift);
  CREATE INDEX IF NOT EXISTS idx_downtime_line ON downtime_events(line);
  CREATE INDEX IF NOT EXISTS idx_defects_type ON quality_defects(defect_type);
`;

export async function initDatabase(): Promise<Database> {
  if (db) return db;

  const SQL = await initSqlJs({
    locateFile: (file) => `https://sql.js.org/dist/${file}`,
  });

  db = new SQL.Database();
  db.run(CREATE_TABLES_SQL);

  return db;
}

export async function getDatabase(): Promise<Database> {
  if (!db) {
    return initDatabase();
  }
  return db;
}

export function executeQuery(sql: string): { columns: string[]; values: unknown[][] } {
  if (!db) {
    throw new Error('Database not initialized');
  }

  try {
    const results = db.exec(sql);
    if (results.length === 0) {
      return { columns: [], values: [] };
    }
    return {
      columns: results[0].columns,
      values: results[0].values,
    };
  } catch (error) {
    throw new Error(`SQL Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function queryToObjects(sql: string): Record<string, unknown>[] {
  const { columns, values } = executeQuery(sql);
  return values.map((row) => {
    const obj: Record<string, unknown> = {};
    columns.forEach((col, i) => {
      obj[col] = row[i];
    });
    return obj;
  });
}
