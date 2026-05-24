# Study Group Finder - Backend

Minimal backend setup for the Study Group Finder application.

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Create `.env` file based on `.env.example`:
   ```
   cp .env.example .env
   ```

3. Update database credentials in `.env`

4. Create PostgreSQL database and run schema:
   ```
   psql -U postgres -d study_group_finder -f src/schema.sql
   ```

5. Start development server:
   ```
   npm run dev
   ```

## Structure

- `src/index.js` - Main entry point
- `src/db.js` - Database connection
- `src/controllers/` - Business logic
- `src/routes/` - API routes
- `src/schema.sql` - Database schema

## TODO Features to Implement

- [ ] User Authentication (Register/Login)
- [ ] Study Groups CRUD
- [ ] Group Members Management
- [ ] Messaging System
- [ ] Notes Upload
- [ ] Scheduling
- [ ] Reminders
- [ ] AI Group Matching
- [ ] Milestones Tracking
