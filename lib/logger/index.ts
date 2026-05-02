/**
 * Logger Utility
 * Provides structured logging with timestamps and log levels
 */

export enum LogLevel {
  DEBUG = "DEBUG",
  INFO = "INFO",
  WARN = "WARN",
  ERROR = "ERROR",
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  module: string;
  message: string;
  data?: Record<string, any>;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV !== "production";

  private format(entry: LogEntry): string {
    const { timestamp, level, module, message, data } = entry;
    const dataStr = data ? ` ${JSON.stringify(data)}` : "";
    return `[${timestamp}] [${level}] [${module}]${dataStr ? ` ${message}${dataStr}` : ` ${message}`}`;
  }

  private log(
    level: LogLevel,
    module: string,
    message: string,
    data?: Record<string, any>,
  ) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      module,
      message,
      data,
    };

    const formatted = this.format(entry);

    switch (level) {
      case LogLevel.DEBUG:
        if (this.isDevelopment) console.log(formatted);
        break;
      case LogLevel.INFO:
        console.log(formatted);
        break;
      case LogLevel.WARN:
        console.warn(formatted);
        break;
      case LogLevel.ERROR:
        console.error(formatted);
        break;
    }
  }

  debug(module: string, message: string, data?: Record<string, any>) {
    this.log(LogLevel.DEBUG, module, message, data);
  }

  info(module: string, message: string, data?: Record<string, any>) {
    this.log(LogLevel.INFO, module, message, data);
  }

  warn(module: string, message: string, data?: Record<string, any>) {
    this.log(LogLevel.WARN, module, message, data);
  }

  error(module: string, message: string, data?: Record<string, any>) {
    this.log(LogLevel.ERROR, module, message, data);
  }
}

export const logger = new Logger();
