/**
 * Configuration Management
 * Centralized configuration for the application
 */

interface Config {
  env: "development" | "production" | "test";
  debug: boolean;
  mongodb: {
    uri: string;
    dbName: string;
  };
  server: {
    port: number;
    host: string;
  };
  api: {
    baseUrl: string;
    timeout: number;
  };
}

function getConfig(): Config {
  const env = (process.env.NODE_ENV || "development") as
    | "development"
    | "production"
    | "test";
  const debug = process.env.DEBUG === "true";

  return {
    env,
    debug,
    mongodb: {
      uri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/replate",
      dbName: process.env.MONGODB_DB_NAME || "replate",
    },
    server: {
      port: parseInt(process.env.PORT || "3001", 10),
      host: process.env.HOST || "0.0.0.0",
    },
    api: {
      baseUrl: process.env.API_BASE_URL || "http://localhost:3001",
      timeout: parseInt(process.env.API_TIMEOUT || "30000", 10),
    },
  };
}

export const config = getConfig();
