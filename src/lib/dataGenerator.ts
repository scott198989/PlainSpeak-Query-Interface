import { getDatabase } from './database';

const FIRST_NAMES = [
  'James', 'Maria', 'Robert', 'Linda', 'Michael', 'Patricia', 'David', 'Jennifer',
  'William', 'Elizabeth', 'Carlos', 'Susan', 'Ahmed', 'Jessica', 'Wei', 'Sarah',
  'Juan', 'Karen', 'Raj', 'Nancy', 'Ivan', 'Lisa', 'Yuki', 'Betty',
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Anderson', 'Taylor', 'Thomas', 'Moore', 'Jackson', 'Lee',
  'Patel', 'Kim', 'Nguyen', 'Chen', 'Singh', 'Kumar', 'Yamamoto', 'Wilson',
];

const MACHINE_TYPES = ['CNC Mill', 'CNC Lathe', 'Press', 'Assembly', 'Inspection'];

const PART_NUMBERS = [
  'PN-1001-A', 'PN-1002-B', 'PN-1003-C', 'PN-2001-A', 'PN-2002-B',
  'PN-3001-A', 'PN-3002-B', 'PN-4001-A', 'PN-4002-B', 'PN-5001-A',
];

const DOWNTIME_REASONS = [
  'Material shortage', 'Tool change', 'Quality hold', 'Mechanical failure',
  'Electrical issue', 'Operator break', 'Shift changeover', 'Preventive maintenance',
  'Setup adjustment', 'Software error', 'Coolant issue', 'Fixture problem',
  'Part jam', 'Inspection hold', 'Training session',
];

const DEFECT_TYPES = ['Dimensional', 'Surface', 'Material', 'Assembly', 'Cosmetic'];

const ROOT_CAUSES = [
  'Tool wear', 'Incorrect setup', 'Material defect', 'Temperature variation',
  'Operator error', 'Machine calibration', 'Programming error', null,
];

const CORRECTIVE_ACTIONS = [
  'Tool replaced', 'Setup corrected', 'Material rejected', 'Process adjusted',
  'Retraining completed', 'Machine recalibrated', 'Program updated', null,
];

function random(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number, decimals: number = 2): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateDate(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
}

function generateTimestamp(date: string, shift: string): string {
  let hour: number;
  if (shift === 'Day') {
    hour = random(6, 13);
  } else if (shift === 'Swing') {
    hour = random(14, 21);
  } else {
    hour = random(22, 23) || random(0, 5);
  }
  const minute = random(0, 59);
  return `${date}T${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:00`;
}

export async function generateData(): Promise<void> {
  const db = await getDatabase();

  // Check if data already exists
  const result = db.exec('SELECT COUNT(*) as count FROM operators');
  if (result.length > 0 && (result[0].values[0][0] as number) > 0) {
    console.log('Data already exists, skipping generation');
    return;
  }

  const shifts: ('Day' | 'Swing' | 'Night')[] = ['Day', 'Swing', 'Night'];

  // Generate operators - 24 operators (6 per shift covering 4 lines)
  const operators: { id: number; name: string; shift: string; line: number }[] = [];
  for (let i = 1; i <= 24; i++) {
    const firstName = randomChoice(FIRST_NAMES);
    const lastName = randomChoice(LAST_NAMES);
    const shift = shifts[(i - 1) % 3];
    const line = ((i - 1) % 4) + 1;
    const certLevel = i <= 8 ? 'Lead' : i <= 16 ? 'Senior' : 'Junior';
    const hireDate = generateDate(random(100, 2000));

    operators.push({ id: i, name: `${firstName} ${lastName}`, shift, line });

    db.run(
      `INSERT INTO operators (id, name, employee_id, shift, certification_level, hire_date, line_assignment)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [i, `${firstName} ${lastName}`, `EMP${i.toString().padStart(4, '0')}`, shift, certLevel, hireDate, line]
    );
  }

  // Generate machines - 20 machines (5 per line)
  const machines: { id: number; type: string; line: number }[] = [];
  for (let line = 1; line <= 4; line++) {
    for (let m = 0; m < 5; m++) {
      const id = (line - 1) * 5 + m + 1;
      const machineType = MACHINE_TYPES[m];
      const installDate = generateDate(random(365, 1825));
      const lastMaintenance = generateDate(random(1, 30));
      const statuses = ['Running', 'Running', 'Running', 'Running', 'Idle', 'Maintenance'];
      const status = randomChoice(statuses);

      machines.push({ id, type: machineType, line });

      db.run(
        `INSERT INTO machines (id, name, machine_type, line, install_date, last_maintenance, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, `${machineType}-L${line}-${m + 1}`, machineType, line, installDate, lastMaintenance, status]
      );
    }
  }

  // Generate 30 days of production data
  let runId = 1;
  let downtimeId = 1;
  let defectId = 1;

  for (let daysAgo = 29; daysAgo >= 0; daysAgo--) {
    const runDate = generateDate(daysAgo);

    for (const shift of shifts) {
      for (let line = 1; line <= 4; line++) {
        // Get operators and machines for this line
        const lineOperators = operators.filter((o) => o.line === line && o.shift === shift);
        const lineMachines = machines.filter((m) => m.line === line);

        // 2-4 production runs per line per shift
        const numRuns = random(2, 4);

        for (let r = 0; r < numRuns; r++) {
          const operator = lineOperators.length > 0 ? randomChoice(lineOperators) : operators[0];
          const machine = randomChoice(lineMachines);
          const partNumber = randomChoice(PART_NUMBERS);

          // Generate realistic production metrics
          const plannedTime = random(60, 180); // 1-3 hours planned
          const targetCount = Math.floor(plannedTime * randomFloat(2, 5)); // 2-5 parts per minute target

          // OEE typically 85-95%, occasionally lower
          const oeeBase = randomFloat(85, 95);
          const oeeVariance = Math.random() < 0.15 ? randomFloat(-15, -5) : 0;
          const oee = Math.max(60, Math.min(100, oeeBase + oeeVariance));

          // Calculate actual metrics based on OEE
          const availability = randomFloat(0.85, 0.98);
          const performance = randomFloat(0.88, 0.99);

          const runTime = Math.floor(plannedTime * availability);
          const actualCount = Math.floor(targetCount * performance * availability);
          const scrapRate = randomFloat(0.02, 0.05); // 2-5% scrap rate
          const scrapCount = Math.floor(actualCount * scrapRate);
          const goodCount = actualCount - scrapCount;

          const createdAt = generateTimestamp(runDate, shift);

          db.run(
            `INSERT INTO production_runs (id, run_date, shift, line, machine_id, operator_id, part_number,
             target_count, actual_count, good_count, scrap_count, run_time_minutes, planned_time_minutes,
             oee_percentage, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              runId,
              runDate,
              shift,
              line,
              machine.id,
              operator.id,
              partNumber,
              targetCount,
              actualCount,
              goodCount,
              scrapCount,
              runTime,
              plannedTime,
              oee,
              createdAt,
            ]
          );

          // Generate downtime events (more likely at shift changes)
          const isShiftChange = shift === 'Day' || shift === 'Night';
          const downtimeChance = isShiftChange ? 0.4 : 0.25;

          if (Math.random() < downtimeChance) {
            const numDowntimes = random(1, 3);
            for (let d = 0; d < numDowntimes; d++) {
              const downtimeMinutes = random(5, 45);
              const startTime = generateTimestamp(runDate, shift);
              const endDate = new Date(startTime);
              endDate.setMinutes(endDate.getMinutes() + downtimeMinutes);
              const endTime = endDate.toISOString().replace('.000Z', '');

              const reason = randomChoice(DOWNTIME_REASONS);
              const categories: ('Planned' | 'Unplanned' | 'Setup' | 'Changeover')[] = [
                'Planned',
                'Unplanned',
                'Unplanned',
                'Setup',
                'Changeover',
              ];
              const category = randomChoice(categories);
              const resolvedBy = Math.random() > 0.3 ? operator.id : null;

              db.run(
                `INSERT INTO downtime_events (id, run_id, machine_id, start_time, end_time, downtime_minutes,
                 downtime_reason, downtime_category, shift, line, resolved_by)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                  downtimeId++,
                  runId,
                  machine.id,
                  startTime,
                  endTime,
                  downtimeMinutes,
                  reason,
                  category,
                  shift,
                  line,
                  resolvedBy,
                ]
              );
            }
          }

          // Generate quality defects (matches scrap count approximately)
          if (scrapCount > 0 && Math.random() < 0.7) {
            const numDefects = random(1, Math.min(3, scrapCount));
            for (let q = 0; q < numDefects; q++) {
              const defectTime = generateTimestamp(runDate, shift);
              const defectType = randomChoice(DEFECT_TYPES);
              const defectCount = Math.floor(scrapCount / numDefects);
              const rootCause = randomChoice(ROOT_CAUSES);
              const correctiveAction = rootCause ? randomChoice(CORRECTIVE_ACTIONS) : null;

              db.run(
                `INSERT INTO quality_defects (id, run_id, defect_time, defect_type, defect_count, part_number,
                 operator_id, machine_id, root_cause, corrective_action)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                  defectId++,
                  runId,
                  defectTime,
                  defectType,
                  defectCount,
                  partNumber,
                  operator.id,
                  machine.id,
                  rootCause,
                  correctiveAction,
                ]
              );
            }
          }

          runId++;
        }
      }
    }
  }

  console.log(`Generated data: ${runId - 1} production runs, ${downtimeId - 1} downtime events, ${defectId - 1} defects`);
}

export async function getDataStats(): Promise<{ runs: number; downtimes: number; defects: number; operators: number; machines: number }> {
  try {
    const db = await getDatabase();

    const runs = db.exec('SELECT COUNT(*) FROM production_runs')[0]?.values[0][0] as number || 0;
    const downtimes = db.exec('SELECT COUNT(*) FROM downtime_events')[0]?.values[0][0] as number || 0;
    const defects = db.exec('SELECT COUNT(*) FROM quality_defects')[0]?.values[0][0] as number || 0;
    const operators = db.exec('SELECT COUNT(*) FROM operators')[0]?.values[0][0] as number || 0;
    const machines = db.exec('SELECT COUNT(*) FROM machines')[0]?.values[0][0] as number || 0;

    return { runs, downtimes, defects, operators, machines };
  } catch {
    return { runs: 0, downtimes: 0, defects: 0, operators: 0, machines: 0 };
  }
}
