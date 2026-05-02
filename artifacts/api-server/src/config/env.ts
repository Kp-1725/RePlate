// Load environment variables from .env if present
import dotenv from "dotenv";
import path from "node:path";

// Resolve .env path relative to the package directory
// In the compiled dist, __dirname is set to dist/, so we go up one level
const envPath = path.resolve(__dirname, "../.env");

dotenv.config({ path: envPath });
