import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function setupDatabase() {
  try {
    console.log('Setting up database schema...')

    // Create users table
    const { error: usersError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS users (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          full_name TEXT NOT NULL,
          role TEXT CHECK (role IN ('student', 'librarian', 'admin')) DEFAULT 'student',
          department TEXT,
          created_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS books (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          title TEXT NOT NULL,
          author TEXT NOT NULL,
          isbn TEXT UNIQUE NOT NULL,
          category TEXT NOT NULL,
          description TEXT,
          total_copies INTEGER DEFAULT 1,
          created_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS book_inventory (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          book_id UUID REFERENCES books(id) ON DELETE CASCADE,
          available_copies INTEGER DEFAULT 0,
          borrowed_copies INTEGER DEFAULT 0,
          damaged_copies INTEGER DEFAULT 0,
          last_updated TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS book_requests (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          student_id UUID REFERENCES users(id) ON DELETE CASCADE,
          book_id UUID REFERENCES books(id) ON DELETE CASCADE,
          request_date TIMESTAMP DEFAULT NOW(),
          request_status TEXT CHECK (request_status IN ('pending', 'approved', 'rejected', 'borrowed', 'returned')) DEFAULT 'pending',
          approval_date TIMESTAMP,
          return_date TIMESTAMP,
          notes TEXT
        );

        CREATE TABLE IF NOT EXISTS notifications (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          message TEXT NOT NULL,
          type TEXT CHECK (type IN ('request_approved', 'request_rejected', 'book_available', 'return_reminder')),
          read BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS activity_logs (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          action TEXT NOT NULL,
          details JSONB,
          timestamp TIMESTAMP DEFAULT NOW()
        );

        CREATE INDEX idx_books_category ON books(category);
        CREATE INDEX idx_book_requests_student ON book_requests(student_id);
        CREATE INDEX idx_book_requests_status ON book_requests(request_status);
        CREATE INDEX idx_notifications_user ON notifications(user_id);
        CREATE INDEX idx_notifications_read ON notifications(read);
      `
    })

    if (usersError) throw usersError
    console.log('Database schema created successfully!')

  } catch (error) {
    console.error('Error setting up database:', error)
    process.exit(1)
  }
}

setupDatabase()
