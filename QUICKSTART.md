# SmartLib Quick Start Guide

## 5-Minute Setup

### Step 1: Environment Variables
Your Supabase credentials are already configured. The app will use:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

### Step 2: Start the Development Server
```bash
pnpm dev
```

The application will start on `http://localhost:3000`

### Step 3: Create Test Accounts

#### For Students:
1. Click "Sign up"
2. Full Name: `John Student`
3. Role: `Student`
4. Department: `Computer Science`
5. Email: `student@example.com`
6. Password: `TestPassword123!`

#### For Librarians:
1. Click "Sign up"
2. Full Name: `Jane Librarian`
3. Role: `Librarian`
4. Email: `librarian@example.com`
5. Password: `TestPassword123!`

#### For Admins:
1. Click "Sign up"
2. Full Name: `Admin User`
3. Role: `Admin`
4. Email: `admin@example.com`
5. Password: `TestPassword123!`

### Step 4: Add Sample Books (As Librarian)

1. Login as librarian
2. Go to "Manage Books" tab
3. Fill in book details:
   - Title: "Clean Code"
   - Author: "Robert Martin"
   - ISBN: "978-0132350884"
   - Category: "Programming"
4. Click "Add Book"

Repeat for more books with different categories:
- Science Fiction
- Data Science
- Web Development
- etc.

### Step 5: Test the Workflow

#### As Student:
1. Login as student
2. Browse available books
3. Click "Request Book" on any book
4. Submit the request

#### As Librarian:
1. Switch to librarian account
2. Go to "Book Requests" tab
3. View pending requests
4. Click "Approve" or "Reject"

#### As Admin:
1. Switch to admin account
2. View analytics dashboard
3. See statistics and charts

## Key Features to Try

### Student Features
- **Browse Books**: Filter by category, search by title/author
- **Request Books**: Submit requests with optional notes
- **Track Requests**: View request status in real-time
- **Notifications**: See request approval/rejection updates

### Librarian Features
- **Manage Requests**: Approve or reject with one click
- **Add Books**: Quickly add new books to inventory
- **View Inventory**: Complete book catalog with filters
- **Track Requests**: Filter by status (pending, approved, etc.)

### Admin Features
- **Analytics Dashboard**: View system-wide statistics
- **Charts**: Visualize requests, users, and categories
- **Metrics**: Track total users, books, and requests
- **Insights**: Data-driven decision making

## Troubleshooting

### "Module not found" errors
- Wait for dependencies to install
- Refresh the page after the build completes

### "Missing environment variables"
- Check that Supabase credentials are set in your `.env.local`

### Database errors
- Verify Supabase project is active
- Check that tables exist in your Supabase database

### Authentication issues
- Clear browser cookies
- Try signing up again with a different email

## Common Tasks

### Add Multiple Books at Once
1. Login as librarian
2. Repeat the "Add Book" process for each book
3. All books will be instantly available for students

### View Request History
1. As librarian, change the "Filter by Status" dropdown
2. View all requests in any status

### Export Analytics
1. As admin, take screenshots of charts
2. Save the statistics for reporting

## Database Structure

Your Supabase database will have these tables:
- `users` - User profiles and roles
- `books` - Book catalog
- `book_inventory` - Availability tracking
- `book_requests` - Request tracking
- `notifications` - User notifications
- `activity_logs` - Activity tracking

## Next Steps

1. **Customize**: Modify colors, fonts, and layouts
2. **Add Features**: Email notifications, book reviews, etc.
3. **Deploy**: Push to production with `pnpm build`
4. **Monitor**: Track usage with admin dashboard

## Support Resources

- **Next.js Docs**: https://nextjs.org/docs
- **Supabase Docs**: https://supabase.com/docs
- **shadcn/ui Docs**: https://ui.shadcn.com
- **Tailwind CSS**: https://tailwindcss.com

## Performance Tips

1. **Optimize Images**: Compress book cover images
2. **Enable Caching**: Use Supabase query caching
3. **Limit Results**: Add pagination to book listing
4. **Index Queries**: Optimize database indices

## Security Checklist

- ✅ Use strong passwords
- ✅ Keep environment variables private
- ✅ Enable email verification (in Supabase settings)
- ✅ Set up RLS policies for data protection
- ✅ Regular security audits

---

**You're all set! Start exploring SmartLib now.**

Visit http://localhost:3000 to begin.
