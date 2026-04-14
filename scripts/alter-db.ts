import { Pool } from '@neondatabase/serverless';
import * as fs from 'fs';
import * as path from 'path';

const envLocalPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envLocalPath)) {
  const envContent = fs.readFileSync(envLocalPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) {
      if (!process.env[key.trim()]) {
        process.env[key.trim()] = value.trim();
      }
    }
  });
}

const pool = new Pool({
  connectionString: process.env.NEON_URL,
});

async function main() {
  console.log("Altering database...");
  try {
    await pool.query('ALTER TABLE users ADD COLUMN department VARCHAR(255);');
    console.log("Successfully added department column to users table.");
  } catch (err: any) {
    if (err.code === '42701') {
      console.log("Column 'department' already exists.");
    } else {
      throw err;
    }
  }
}

main().then(() => process.exit(0)).catch(err => {
  console.error(err);
  process.exit(1);
});
