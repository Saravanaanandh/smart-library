import { Pool } from '@neondatabase/serverless';
import * as bcrypt from 'bcryptjs';
import * as fs from 'fs';
import * as path from 'path';

// Read from .env.local manually if running via node script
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

if (!process.env.NEON_URL) {
  throw new Error("NEON_URL is missing in environment variables.");
}

const pool = new Pool({
  connectionString: process.env.NEON_URL,
});

async function main() {
  console.log("Starting database setup...");

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(50) PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL,
      department VARCHAR(255),
      full_name VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS books (
      id VARCHAR(50) PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      author VARCHAR(255) NOT NULL,
      isbn VARCHAR(255) UNIQUE,
      category VARCHAR(255),
      description TEXT,
      total_copies INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS book_inventory (
      id SERIAL PRIMARY KEY,
      book_id VARCHAR(50) REFERENCES books(id) ON DELETE CASCADE,
      available_copies INTEGER DEFAULT 0,
      borrowed_copies INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS book_requests (
      id VARCHAR(50) PRIMARY KEY,
      book_id VARCHAR(50) REFERENCES books(id) ON DELETE CASCADE,
      student_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
      request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      approval_date TIMESTAMP,
      return_date TIMESTAMP,
      request_status VARCHAR(50) DEFAULT 'pending',
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS notifications (
      id VARCHAR(50) PRIMARY KEY,
      user_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
      message TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS activity_logs (
      id SERIAL PRIMARY KEY,
      user_id VARCHAR(50),
      action VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log("Tables created successfully.");

  // Seed default users
  const adminHash = await bcrypt.hash('admin123', 10);
  const librarianHash = await bcrypt.hash('librarian123', 10);
  const studentHash = await bcrypt.hash('student123', 10);

  const insertUser = async (id: string, email: string, hash: string, role: string, fullName: string) => {
    try {
      await pool.query(
        'INSERT INTO users (id, email, password_hash, role, full_name) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING',
        [id, email, hash, role, fullName]
      );
    } catch (err: any) {
      if (err.code !== '23505') throw err; // ignore unique violation
    }
  };

  await insertUser('mock-admin-id', 'admin@demo.com', adminHash, 'admin', 'Admin User');
  await insertUser('mock-librarian-id', 'librarian@demo.com', librarianHash, 'librarian', 'Librarian User');
  await insertUser('mock-student-id', 'student@demo.com', studentHash, 'student', 'Student User');

  console.log("Users seeded.");

  const insertBook = async (id: string, title: string, author: string, isbn: string, category: string, description: string, copies: number) => {
    try {
      await pool.query(
        'INSERT INTO books (id, title, author, isbn, category, description, total_copies) VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO NOTHING',
        [id, title, author, isbn, category, description, copies]
      );
      await pool.query(
        'INSERT INTO book_inventory (book_id, available_copies, borrowed_copies) SELECT CAST($1 AS VARCHAR(50)), $2, 0 WHERE NOT EXISTS (SELECT 1 FROM book_inventory WHERE book_id = CAST($1 AS VARCHAR(50)))',
        [id, copies]
      );
    } catch (err: any) {
      if (err.code !== '23505') throw err;
    }
  };

  await insertBook('book-1', 'The Great Gatsby', 'F. Scott Fitzgerald', '9780743273565', 'Fiction', 'A classic novel of the jazz age.', 5);
  await insertBook('book-2', '1984', 'George Orwell', '9780451524935', 'Science Fiction', 'Dystopian science fiction.', 3);
  await insertBook('book-3', 'To Kill a Mockingbird', 'Harper Lee', '9780060935467', 'Classics', 'A gripping, heart-wrenching classic.', 2);

  console.log("Books seeded.");

  try {
    await pool.query(`
      INSERT INTO book_requests (id, book_id, student_id, request_status)
      VALUES ('req-1', 'book-1', 'mock-student-id', 'pending')
      ON CONFLICT (id) DO NOTHING
    `);
  } catch (err) {}

  try {
    await pool.query(`
      INSERT INTO notifications (id, user_id, message)
      VALUES ('notif-1', 'mock-student-id', 'Welcome to SmartLib! Browse books to request them.')
      ON CONFLICT (id) DO NOTHING
    `);
  } catch (err) {}

  console.log("Mock data completely seeded.");
  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
