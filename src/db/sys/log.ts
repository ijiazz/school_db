export type DbLog = {
  name: string;
  level: LogLevel;
  info: Object;
  create_time: Temporal.Instant;
};
export type DbLogCreate = {
  name: string;
  level: LogLevel;
  info: Object;
  create_time?: Temporal.Instant | undefined;
};
export enum LogLevel {
  log = "log",
  info = "info",
  warn = "warn",
  error = "error",
}
