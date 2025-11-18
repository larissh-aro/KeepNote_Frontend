const levels = ["error", "warn", "info", "debug", "trace"] as const;
type LogLevel = (typeof levels)[number];

const rawEnv = (import.meta as any).env?.VITE_LOG_LEVEL || "info";
const normalized = String(rawEnv).toLowerCase();
const envLevel = (levels.includes(normalized as LogLevel) ? (normalized as LogLevel) : "info") as LogLevel;
const currentLevelIndex = levels.indexOf(envLevel);

function shouldLog(level: LogLevel) {
  return levels.indexOf(level) <= currentLevelIndex;
}

function format(level: LogLevel, message: any) {
  const timestamp = new Date().toISOString();
  let msg: string;
  try {
    msg = typeof message === 'object' ? JSON.stringify(message) : String(message);
  } catch (e) {
    msg = String(message);
  }
  return `[${timestamp}] [${level.toUpperCase()}] ${msg}`;
}

const logger = {
  error: (msg: any) => shouldLog("error") && console.error(format("error", msg)),
  warn: (msg: any) => shouldLog("warn") && console.warn(format("warn", msg)),
  info: (msg: any) => shouldLog("info") && console.info(format("info", msg)),
  debug: (msg: any) => shouldLog("debug") && console.debug(format("debug", msg)),
  trace: (msg: any) => shouldLog("trace") && console.trace(format("trace", msg)),
};

export default logger;
