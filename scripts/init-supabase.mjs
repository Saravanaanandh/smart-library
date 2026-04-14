import fetch from 'node:fetch';

const SUPABASE_URL = 'https://cepemqtcuibckeyinqtk.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNlcGVtcXRjdWliY2tleWlucXRrIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NjAzNjk1NiwiZXhwIjoyMDkxNjEyOTU2fQ.1TVr0U1-LIBW6M-6H9jiSfTYQ5aPN9L1_GAuus05moA';

const SQL_COMMANDS = [
  // Create users table
  `CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255),
    role VARCHAR(50) CHECK (role IN ('student', 'librarian', 'admin')),
    department VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );`,

  // Create books table
  `CREATE TABLE IF NOT EXISTS books (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    isbn VARCHAR(20),
    category VARCHAR(100),
    description TEXT,
    total_copies INT DEFAULT 1,
    available_copies INT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );`,

  // Create book_inventory table
  `CREATE TABLE IF NOT EXISTS book_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    copy_number INT NOT NULL,
    status VARCHAR(50) CHECK (status IN ('available', 'checked_out', 'damaged')) DEFAULT 'available',
    location VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(book_id, copy_number)
  );`,

  // Create book_requests table
  `CREATE TABLE IF NOT EXISTS book_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(50) CHECK (status IN ('pending', 'approved', 'rejected', 'issued', 'returned')) DEFAULT 'pending',
    request_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    approval_date TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    admin_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );`,

  // Create notifications table
  `CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT,
    type VARCHAR(50),
    read BOOLEAN DEFAULT FALSE,
    request_id UUID REFERENCES book_requests(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );`,

  // Create activity_logs table
  `CREATE TABLE IF NOT EXISTS activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(255) NOT NULL,
    entity_type VARCHAR(100),
    entity_id UUID,
    details JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );`,

  // Create indexes for better query performance
  `CREATE INDEX IF NOT EXISTS idx_books_category ON books(category);`,
  `CREATE INDEX IF NOT EXISTS idx_book_requests_user_id ON book_requests(user_id);`,
  `CREATE INDEX IF NOT EXISTS idx_book_requests_status ON book_requests(status);`,
  `CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);`,
  `CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON activity_logs(user_id);`,
];

async function initializeDatabase() {
  console.log('[v0] Starting Supabase database initialization...');
  
  for (const sql of SQL_COMMANDS) {
    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/sql_execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
          'apikey': SERVICE_ROLE_KEY,
        },
        body: JSON.stringify({ query: sql }),
      });

      if (!response.ok) {
        const error = await response.json();
        console.log('[v0] Error executing SQL:', error);
      } else {
        console.log('[v0] Successfully executed SQL command');
      }
    } catch (error) {
      console.log('[v0] Error:', error.message);
    }
  }

  // Now execute via direct Supabase SQL query
  console.log('[v0] Attempting direct SQL execution...');
  
  try {
    const allSql = SQL_COMMANDS.join('\n');
    const response = await fetch(`${SUPABASE_URL}/rest/v1/sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
      },
      body: JSON.stringify({ query: allSql }),
    });

    if (response.ok) {
      console.log('[v0] Database initialization completed successfully!');
      process.exit(0);
    } else {
      const error = await response.json();
      console.log('[v0] Full error:', JSON.stringify(error, null, 2));
    }
  } catch (error) {
    console.log('[v0] Final error:', error.message);
    process.exit(1);
  }
}

initializeDatabase();
