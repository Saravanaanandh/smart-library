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
  console.log("Altering database to add notes...");
  try {
    await pool.query('ALTER TABLE book_requests ADD COLUMN notes TEXT;');
    console.log("Successfully added notes column to book_requests table.");
  } catch (err: any) {
    if (err.code === '42701') {
      console.log("Column 'notes' already exists.");
    } else {
      throw err;
    }
  }
}

main().then(() => process.exit(0)).catch(err => {
  console.error(err);
  process.exit(1);
});
