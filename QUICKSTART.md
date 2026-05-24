# Quick Start Guide - Study Group Finder

## ⚡ 5-Minute Setup

### Step 1: Install Dependencies
```bash
cd /Users/udaricharan/Desktop/groupstudy
npm install
```

Wait for installation to complete (this might take 2-3 minutes).

### Step 2: Setup Backend

```bash
cd backend

# Copy and edit .env file
cp .env.example .env

# If you have PostgreSQL installed, create database:
psql -U postgres -c "CREATE DATABASE study_group_finder;"

# Setup schema (if you have PostgreSQL):
psql -U postgres -d study_group_finder -f src/schema.sql

# Otherwise, install dependencies only:
npm install
```

### Step 3: Start Backend
```bash
npm run dev
# You should see: "Backend server running on port 5001"
```

### Step 4: Start Frontend (in new terminal)
```bash
cd frontend
npm install
npm run dev
# Browser should open at http://localhost:3000
```

## 🎯 What You Can Do Right Now

### Without Database (Frontend Only)
1. Open http://localhost:3000
2. Browse the home page
3. Click "Login / Sign Up" button
4. View all pages and navigation
5. Explore the responsive design

### With Database
1. Register a new account
2. Login with your credentials
3. Create a study group
4. Send messages (in-memory, persists during session)
5. Manage group members

## 📱 Pages to Explore

- **Home** - Landing page with features overview
- **Login/Signup** - Authentication page
- **Dashboard** - Overview with stats and quick access
- **Create Group** - Form to start a new study group
- **Group Details** - Chat, notes, milestones, schedule tabs

## 🧪 Test the API (Optional)

Without running frontend:

```bash
# Health check
curl http://localhost:5001/api/health

# Get all groups
curl http://localhost:5001/api/groups

# Register user
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@test.com",
    "password": "test123",
    "fullName": "Test User"
  }'
```

## 🎨 Light Theme Design

The entire application uses a modern light theme with:
- **Colors:** Purple/Indigo gradient accent (#667eea, #764ba2)
- **Backgrounds:** Soft grays and whites
- **Typography:** Clean, readable fonts
- **Components:** Card-based layout with subtle shadows

## 📂 Key Files to Understand

### Frontend
- `frontend/src/App.js` - Main routing
- `frontend/src/pages/HomePage.js` - Home page
- `frontend/src/pages/DashboardPage.js` - Dashboard
- `frontend/src/pages/LoginPage.js` - Auth
- `frontend/src/styles/` - All CSS files

### Backend
- `backend/src/index.js` - Server setup
- `backend/src/routes/` - API routes
- `backend/src/controllers/` - Business logic
- `backend/src/models/` - Database models
- `backend/API.md` - API documentation

## 🔧 Troubleshooting

### "Port already in use"
```bash
# Kill port 5001
lsof -ti:5001 | xargs kill -9

# Kill port 3000
lsof -ti:3000 | xargs kill -9
```

### "Cannot connect to database"
- Make sure PostgreSQL is running
- Check credentials in `.env`
- If you don't have PostgreSQL, just skip database setup

### "npm: command not found"
- Install Node.js from https://nodejs.org/

### "ENOENT: no such file"
- Make sure you're in the correct directory
- Check file paths match your system

## 📚 Next Steps After Setup

1. ✅ Test the app works
2. ✅ Understand the structure
3. ⬜ Connect frontend to backend API
4. ⬜ Add Notes feature
5. ⬜ Add Scheduling feature
6. ⬜ Implement AI matching
7. ⬜ Add Milestones feature
8. ⬜ Deploy to production

## 🎓 Code Overview

### Frontend Architecture
- React with React Router for navigation
- Functional components with hooks
- CSS modules for styling
- Responsive design for all devices

### Backend Architecture
- Express.js for API server
- MVC pattern (Models, Controllers, Routes)
- PostgreSQL for data persistence
- JWT for authentication
- Middleware for request processing

## 💬 Need Help?

- Check README.md for detailed setup
- See backend/API.md for API endpoints
- Review the code comments
- Check browser console for errors (F12)
- Check terminal output for backend errors

---

**You're all set! Start exploring and building! 🚀**
