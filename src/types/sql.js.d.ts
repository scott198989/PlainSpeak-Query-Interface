declare module 'sql.js' {
  export interface SqlJsStatic {
    Database: typeof Database;
  }

  export interface QueryExecResult {
    columns: string[];
    values: unknown[][];
  }

  export interface ParamsObject {
    [key: string]: unknown;
  }

  export interface ParamsCallback {
    (obj: ParamsObject): void;
  }

  export interface Statement {
    bind(params?: unknown[] | ParamsObject): boolean;
    step(): boolean;
    getAsObject(params?: ParamsObject): ParamsObject;
    get(params?: ParamsObject): unknown[];
    getColumnNames(): string[];
    free(): boolean;
    reset(): void;
    run(params?: unknown[] | ParamsObject): void;
  }

  export class Database {
    constructor(data?: ArrayLike<number> | Buffer | null);
    run(sql: string, params?: unknown[] | ParamsObject): Database;
    exec(sql: string, params?: unknown[] | ParamsObject): QueryExecResult[];
    each(
      sql: string,
      params: unknown[] | ParamsObject,
      callback: ParamsCallback,
      done?: () => void
    ): Database;
    each(sql: string, callback: ParamsCallback, done?: () => void): Database;
    prepare(sql: string, params?: unknown[] | ParamsObject): Statement;
    export(): Uint8Array;
    close(): void;
    getRowsModified(): number;
    create_function(name: string, func: (...args: unknown[]) => unknown): Database;
    create_aggregate(
      name: string,
      init: () => unknown,
      step: (state: unknown, ...args: unknown[]) => unknown,
      finalize: (state: unknown) => unknown
    ): Database;
  }

  export interface SqlJsConfig {
    locateFile?: (file: string) => string;
  }

  export default function initSqlJs(config?: SqlJsConfig): Promise<SqlJsStatic>;
}
