// src/utils/logger.ts

const levels = ["error", "warn", "info", "debug", "trace"] as const;
type LogLevel = (typeof levels)[number];

const envLevel = (import.meta.env.VITE_LOG_LEVEL || "info").toLowerCase() as LogLevel;
const currentLevelIndex = levels.indexOf(envLevel);

function shouldLog(level: LogLevel) {
  return levels.indexOf(level) <= currentLevelIndex;
}

function format(level: LogLevel, message: any) {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level.toUpperCase()}] ${message}`;
}

const logger = {
  error: (msg: any) => shouldLog("error") && console.error(format("error", msg)),
  warn: (msg: any) => shouldLog("warn") && console.warn(format("warn", msg)),
  info: (msg: any) => shouldLog("info") && console.info(format("info", msg)),
  debug: (msg: any) => shouldLog("debug") && console.debug(format("debug", msg)),
  trace: (msg: any) => shouldLog("trace") && console.trace(format("trace", msg)),
};

export { logger };      // named export
export default logger;  // default export
