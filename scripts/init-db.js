import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://cepemqtcuibckeyinqtk.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNlcGVtcXRjdWliY2tleWlucXRrIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NjAzNjk1NiwiZXhwIjoyMDkxNjEyOTU2fQ.1TVr0U1-LIBW6M-6H9jiSfTYQ5aPN9L1_GAuus05moA';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function initializeDatabase() {
  try {
    console.log('[v0] Starting database initialization...');

    // Create users table
    console.log('[v0] Creating users table...');
    const { error: usersError } = await supabase.rpc('exec', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.users (
          id UUID PRIMARY KEY DEFAULT auth.uid(),
          email VARCHAR(255) UNIQUE NOT NULL,
          name VARCHAR(255) NOT NULL,
          department VARCHAR(255),
          role VARCHAR(50) NOT NULL CHECK (role IN ('student', 'librarian', 'admin')),
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        );

        ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

        CREATE POLICY "Users can read own data" ON public.users
          FOR SELECT USING (auth.uid() = id);

        CREATE POLICY "Users can update own data" ON public.users
          FOR UPDATE USING (auth.uid() = id);
      `
    });

    if (usersError && !usersError.message.includes('already exists')) {
      console.error('[v0] Error creating users table:', usersError);
    } else {
      console.log('[v0] Users table ready');
    }

    // Create books table
    console.log('[v0] Creating books table...');
    const { error: booksError } = await supabase.rpc('exec', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.books (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          title VARCHAR(255) NOT NULL,
          author VARCHAR(255) NOT NULL,
          isbn VARCHAR(20) UNIQUE,
          category VARCHAR(100),
          description TEXT,
          total_copies INT DEFAULT 1,
          available_copies INT DEFAULT 1,
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        );

        ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;

        CREATE POLICY "Anyone can read books" ON public.books
          FOR SELECT USING (true);
      `
    });

    if (booksError && !booksError.message.includes('already exists')) {
      console.error('[v0] Error creating books table:', booksError);
    } else {
      console.log('[v0] Books table ready');
    }

    // Create book_inventory table
    console.log('[v0] Creating book_inventory table...');
    const { error: inventoryError } = await supabase.rpc('exec', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.book_inventory (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          book_id UUID REFERENCES public.books(id) ON DELETE CASCADE,
          copy_number INT,
          status VARCHAR(50) DEFAULT 'available' CHECK (status IN ('available', 'borrowed', 'reserved', 'damaged')),
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        );

        ALTER TABLE public.book_inventory ENABLE ROW LEVEL SECURITY;

        CREATE POLICY "Anyone can read inventory" ON public.book_inventory
          FOR SELECT USING (true);
      `
    });

    if (inventoryError && !inventoryError.message.includes('already exists')) {
      console.error('[v0] Error creating book_inventory table:', inventoryError);
    } else {
      console.log('[v0] Book inventory table ready');
    }

    // Create book_requests table
    console.log('[v0] Creating book_requests table...');
    const { error: requestsError } = await supabase.rpc('exec', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.book_requests (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
          book_id UUID REFERENCES public.books(id) ON DELETE CASCADE,
          status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'fulfilled', 'cancelled')),
          request_notes TEXT,
          rejection_reason TEXT,
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW(),
          approved_at TIMESTAMP,
          approved_by UUID REFERENCES public.users(id)
        );

        ALTER TABLE public.book_requests ENABLE ROW LEVEL SECURITY;

        CREATE POLICY "Users can read own requests" ON public.book_requests
          FOR SELECT USING (auth.uid() = user_id OR EXISTS (
            SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('librarian', 'admin')
          ));

        CREATE POLICY "Users can create requests" ON public.book_requests
          FOR INSERT WITH CHECK (auth.uid() = user_id);

        CREATE POLICY "Librarians can update requests" ON public.book_requests
          FOR UPDATE USING (EXISTS (
            SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('librarian', 'admin')
          ));
      `
    });

    if (requestsError && !requestsError.message.includes('already exists')) {
      console.error('[v0] Error creating book_requests table:', requestsError);
    } else {
      console.log('[v0] Book requests table ready');
    }

    // Create notifications table
    console.log('[v0] Creating notifications table...');
    const { error: notificationsError } = await supabase.rpc('exec', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.notifications (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
          type VARCHAR(50),
          title VARCHAR(255),
          message TEXT,
          request_id UUID REFERENCES public.book_requests(id) ON DELETE CASCADE,
          read BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT NOW()
        );

        ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

        CREATE POLICY "Users can read own notifications" ON public.notifications
          FOR SELECT USING (auth.uid() = user_id);
      `
    });

    if (notificationsError && !notificationsError.message.includes('already exists')) {
      console.error('[v0] Error creating notifications table:', notificationsError);
    } else {
      console.log('[v0] Notifications table ready');
    }

    // Create activity_logs table
    console.log('[v0] Creating activity_logs table...');
    const { error: logsError } = await supabase.rpc('exec', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.activity_logs (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
          action VARCHAR(255),
          resource_type VARCHAR(100),
          resource_id UUID,
          details JSONB,
          created_at TIMESTAMP DEFAULT NOW()
        );

        ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

        CREATE POLICY "Admins can read logs" ON public.activity_logs
          FOR SELECT USING (EXISTS (
            SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'
          ));
      `
    });

    if (logsError && !logsError.message.includes('already exists')) {
      console.error('[v0] Error creating activity_logs table:', logsError);
    } else {
      console.log('[v0] Activity logs table ready');
    }

    console.log('[v0] Database initialization complete!');
    return true;
  } catch (error) {
    console.error('[v0] Database initialization failed:', error.message);
    return false;
  }
}

initializeDatabase();
