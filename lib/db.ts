import { Pool } from '@neondatabase/serverless';

if (!process.env.NEON_URL) {
  throw new Error("NEON_URL is missing in environment variables.");
}

export const pool = new Pool({
  connectionString: process.env.NEON_URL,
});
