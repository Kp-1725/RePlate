/**
 * API Server Configuration
 */

export const config = {
  env: process.env.NODE_ENV || "development",
  debug: process.env.DEBUG === "true",
  mongodb: {
    uri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/replate",
    dbName: process.env.MONGODB_DB_NAME || "replate",
  },
  server: {
    port: Number.parseInt(process.env.PORT || "3001", 10),
    host: process.env.HOST || "0.0.0.0",
  },
  auth: {
    tokenExpiry: process.env.TOKEN_EXPIRY || "24h",
  },
  features: {
    autoMatching: process.env.AUTO_MATCHING !== "false",
  },
};
