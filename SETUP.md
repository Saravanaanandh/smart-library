# SmartLib - Smart Library Management System

A comprehensive, modern library management system built with Next.js, React, TypeScript, and Supabase.

## Features

### Student Portal
- Browse and search library catalog
- Filter books by category
- Request books with custom notes
- Track request status (pending, approved, rejected, borrowed)
- View notification history
- Manage personal book loans

### Librarian Dashboard
- View and manage pending book requests
- Approve or reject student requests
- Add new books to inventory
- Track book availability
- Manage book inventory and categories
- View request history with student details

### Admin Analytics
- System-wide statistics and analytics
- Dashboard charts and visualizations:
  - Request status distribution
  - User breakdown by role
  - Books distribution by category
- Real-time data monitoring
- Performance metrics

## Technology Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **UI Components**: shadcn/ui, Radix UI
- **Styling**: Tailwind CSS 4
- **Database**: Supabase (PostgreSQL)
- **Charts**: Recharts
- **Authentication**: Supabase Auth
- **Form Handling**: React Hook Form, Zod

## Getting Started

### Prerequisites

1. Node.js 18+ and pnpm installed
2. Supabase account (free tier works)
3. Supabase credentials:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

### Installation

1. **Install dependencies**:
```bash
pnpm install
```

2. **Set up environment variables**:
Create a `.env.local` file with your Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

3. **Initialize database schema**:
The database tables will be created automatically when you first interact with them. Alternatively, you can manually create the schema in Supabase by running the SQL migrations.

Required tables:
- `users` - Store user profiles and roles
- `books` - Book catalog
- `book_inventory` - Track book availability
- `book_requests` - Student book requests
- `notifications` - User notifications
- `activity_logs` - System activity tracking

### Running the Application

```bash
# Development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

Visit `http://localhost:3000` to access the application.

## User Roles & Access

### Student Role
- Can browse and search books
- Can request books
- View request status
- Track borrowed books
- Receive notifications

### Librarian Role
- Manage book requests
- Add/edit books in catalog
- Approve or reject requests
- Track inventory
- Monitor request queue

### Admin Role
- View analytics dashboard
- Monitor system statistics
- User and book metrics
- Request distribution charts
- System-wide insights

## Database Schema

### Users Table
```
- id (UUID, Primary Key)
- email (String, Unique)
- full_name (String)
- role (student | librarian | admin)
- department (String, Optional)
- created_at (Timestamp)
```

### Books Table
```
- id (UUID, Primary Key)
- title (String)
- author (String)
- isbn (String, Unique)
- category (String)
- description (String, Optional)
- total_copies (Integer)
- created_at (Timestamp)
```

### Book Requests Table
```
- id (UUID, Primary Key)
- student_id (UUID, FK)
- book_id (UUID, FK)
- request_date (Timestamp)
- request_status (pending | approved | rejected | borrowed | returned)
- approval_date (Timestamp, Optional)
- return_date (Timestamp, Optional)
- notes (String, Optional)
```

### Book Inventory Table
```
- id (UUID, Primary Key)
- book_id (UUID, FK)
- available_copies (Integer)
- borrowed_copies (Integer)
- damaged_copies (Integer)
- last_updated (Timestamp)
```

### Notifications Table
```
- id (UUID, Primary Key)
- user_id (UUID, FK)
- title (String)
- message (String)
- type (request_approved | request_rejected | book_available | return_reminder)
- read (Boolean)
- created_at (Timestamp)
```

### Activity Logs Table
```
- id (UUID, Primary Key)
- user_id (UUID, FK)
- action (String)
- details (JSONB, Optional)
- timestamp (Timestamp)
```

## Authentication Flow

1. Users sign up with email and password
2. Supabase creates a user account
3. User profile is created in the `users` table with selected role
4. Role-based routing determines which dashboard is shown
5. Logout clears the session

## Features in Detail

### Book Request System
- Students submit requests with optional notes
- Librarians review requests
- Automatic notifications on approval/rejection
- Track request status in real-time

### Inventory Management
- Track available, borrowed, and damaged copies
- Automatic inventory updates
- Category-based organization
- Search and filter capabilities

### Analytics Dashboard
- Real-time statistics
- Visual charts and graphs
- Request trends
- User demographics
- Book category distribution

## Development

### Project Structure
```
/app
  /page.tsx - Main entry point
  /layout.tsx - Root layout

/components
  /auth - Authentication components
  /dashboard - Role-based dashboards
  /navigation - Navigation components
  /modals - Modal dialogs
  /ui - shadcn/ui components

/lib
  /supabase.ts - Supabase client setup

/scripts
  /setup-db.js - Database initialization
```

### Key Components

- **AuthPage**: Login/signup interface with role selection
- **StudentDashboard**: Book browsing and request management
- **LibrarianDashboard**: Request approval and inventory management
- **AdminDashboard**: Analytics and system statistics

## Troubleshooting

### Database Connection Issues
- Verify Supabase credentials in `.env.local`
- Check Supabase project is active
- Ensure tables exist in your Supabase database

### Authentication Errors
- Clear browser cookies/local storage
- Verify email is correct and verified
- Check Supabase Auth settings

### Missing Data
- Ensure user role is set correctly during signup
- Verify Row Level Security policies if enabled
- Check database indices are created

## Future Enhancements

- [ ] Email notifications
- [ ] Book reviews and ratings
- [ ] Wishlist functionality
- [ ] Fine calculation for overdue books
- [ ] Reservation system
- [ ] Advanced search filters
- [ ] Mobile app
- [ ] QR code scanning
- [ ] Integration with ISBN database
- [ ] Analytics reports export

## Contributing

This is a demonstration project. Feel free to fork, modify, and use for your library needs.

## License

MIT

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review Supabase documentation
3. Check Next.js documentation
4. Verify database schema matches expected structure

---

**SmartLib** - Making library management smart and simple.
