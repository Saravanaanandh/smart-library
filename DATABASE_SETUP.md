# Database Setup Instructions

## Quick Setup (Manual)

Your tables haven't been created yet. Follow these steps to set them up:

1. **Go to your Supabase Dashboard**
   - Navigate to https://app.supabase.com
   - Select your project

2. **Open SQL Editor**
   - Click "SQL Editor" in the left sidebar
   - Click "New Query"

3. **Copy and Paste This SQL**
   ```sql
   -- Create users table
   CREATE TABLE IF NOT EXISTS users (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     email VARCHAR(255) UNIQUE NOT NULL,
     full_name VARCHAR(255),
     role VARCHAR(50) CHECK (role IN ('student', 'librarian', 'admin')),
     department VARCHAR(100),
     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
   );

   -- Create books table
   CREATE TABLE IF NOT EXISTS books (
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
   );

   -- Create book_inventory table
   CREATE TABLE IF NOT EXISTS book_inventory (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
     copy_number INT NOT NULL,
     status VARCHAR(50) CHECK (status IN ('available', 'checked_out', 'damaged')) DEFAULT 'available',
     location VARCHAR(100),
     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
     UNIQUE(book_id, copy_number)
   );

   -- Create book_requests table
   CREATE TABLE IF NOT EXISTS book_requests (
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
   );

   -- Create notifications table
   CREATE TABLE IF NOT EXISTS notifications (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     title VARCHAR(255) NOT NULL,
     message TEXT,
     type VARCHAR(50),
     read BOOLEAN DEFAULT FALSE,
     request_id UUID REFERENCES book_requests(id) ON DELETE CASCADE,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
   );

   -- Create activity_logs table
   CREATE TABLE IF NOT EXISTS activity_logs (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     user_id UUID REFERENCES users(id) ON DELETE SET NULL,
     action VARCHAR(255) NOT NULL,
     entity_type VARCHAR(100),
     entity_id UUID,
     details JSONB,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
   );

   -- Create indexes for performance
   CREATE INDEX IF NOT EXISTS idx_books_category ON books(category);
   CREATE INDEX IF NOT EXISTS idx_book_requests_user_id ON book_requests(user_id);
   CREATE INDEX IF NOT EXISTS idx_book_requests_status ON book_requests(status);
   CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
   CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON activity_logs(user_id);
   ```

4. **Click "Run"**
   - Wait for the success message
   - You should see "x queries executed successfully"

5. **Done!**
   - Return to the app
   - You can now create accounts and use all features

## Expected Output

After running the SQL, you should see success messages. The app will then work properly.

## Troubleshooting

If you get any errors:
- Make sure you're in the right project
- Check that you're using the SQL Editor, not something else
- Copy the entire SQL block (all CREATE TABLE statements)
- If an individual query fails, you can run them one at a time

## What Gets Created

- **users** - Stores user profiles (students, librarians, admins)
- **books** - Book catalog
- **book_inventory** - Physical copies tracking
- **book_requests** - Request workflow
- **notifications** - User notifications
- **activity_logs** - System activity tracking

All tables include timestamps and proper relationships.
