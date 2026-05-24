# Study Group Finder

A platform where students create or join study groups by subject, exam, or project. Share notes, schedule study sessions, and find study partners with complementary skills.

## 📋 Project Overview

**Difficulty Level:** EASY  
**Team Size:** 3-4 students  
**Tech Stack:** React.js | Express.js | PostgreSQL

### About This Project

Students can create or join study groups, set availability, preferred mode (online/offline), and skill levels. The AI component suggests compatible study partners based on complementary skill gaps and scheduling overlap. Groups can share notes, set session reminders, and track progress through milestones.

## ✨ Features Implemented

### ✅ Core Features
- ✓ User Authentication (Register/Login with JWT)
- ✓ Create and join study groups by subject
- ✓ Group chat messaging system
- ✓ View and manage group members
- ✓ User profiles with skill tags
- ✓ Browse groups by subject and mode
- ✓ Create and manage study groups
- ✓ Group settings management

### 🚀 Coming Soon
- [ ] Notes upload and sharing
- [ ] Availability scheduling
- [ ] Session reminders and calendar
- [ ] AI group matching algorithm
- [ ] Group milestones tracking
- [ ] Real-time WebSocket chat
- [ ] File upload system
- [ ] Advanced search and filtering

## 🏗️ Tech Stack

| Component | Technology |
|-----------|-----------|
| Frontend | React.js 18 |
| Backend | Express.js |
| Database | PostgreSQL |
| Authentication | JWT |
| Styling | CSS3 (Light Theme) |

## 📁 Project Structure

```
groupstudy/
├── frontend/                    # React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── pages/              # Page components
│   │   │   ├── HomePage.js
│   │   │   ├── LoginPage.js
│   │   │   ├── DashboardPage.js
│   │   │   ├── CreateGroupPage.js
│   │   │   └── GroupDetailsPage.js
│   │   ├── components/         # Reusable components
│   │   ├── styles/             # CSS modules
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── backend/                     # Express backend
│   ├── src/
│   │   ├── controllers/        # Business logic
│   │   ├── routes/             # API endpoints
│   │   ├── models/             # Database models
│   │   ├── middleware/         # Auth middleware
│   │   ├── index.js
│   │   ├── db.js
│   │   └── schema.sql
│   ├── .env.example
│   ├── API.md
│   └── package.json
├── package.json                # Root workspace config
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 16+
- PostgreSQL 12+
- npm or yarn

### Installation

#### 1. Clone and Setup Root
```bash
cd groupstudy
npm install
```

#### 2. Backend Setup

```bash
cd backend

# Copy environment file
cp .env.example .env

# Edit .env with your database credentials
# nano .env  (or use your preferred editor)

# Install dependencies
npm install
```

#### 3. Database Setup

```bash
# Create PostgreSQL database
psql -U postgres -c "CREATE DATABASE study_group_finder;"

# Run schema
psql -U postgres -d study_group_finder -f src/schema.sql
```

#### 4. Frontend Setup

```bash
cd ../frontend
npm install
```

### 5. Run the Application

From the root directory:

```bash
# Run both frontend and backend (requires concurrently)
npm run dev
```

Or separately:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Access the Application
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5001/api
- **Health Check:** http://localhost:5001/api/health

## 📝 Environment Variables

### Backend (.env)
```
PORT=5001
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=study_group_finder
DB_USER=postgres
DB_PASSWORD=your_password_here

# JWT Configuration
JWT_SECRET=your_secret_key_here
JWT_EXPIRY=7d

# API Configuration
API_URL=http://localhost:5001
CLIENT_URL=http://localhost:3000
```

## 🎯 Key Pages & Routes

### Frontend Routes
- `/` - Home page
- `/login` - Login/Sign up
- `/dashboard` - User dashboard (protected)
- `/create-group` - Create new group (protected)
- `/groups/:groupId` - Group details and chat (protected)

### Backend API Routes
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/groups` - Get all groups
- `POST /api/groups` - Create new group
- `GET /api/groups/:id` - Get group details
- `POST /api/messages` - Send message
- `GET /api/users/profile` - Get user profile

See [API.md](./backend/API.md) for complete API documentation.

## 💻 Development Workflow

### Adding a New Feature

1. **Backend:**
   - Create model in `backend/src/models/`
   - Add controller in `backend/src/controllers/`
   - Create routes in `backend/src/routes/`
   - Test with Postman or curl

2. **Frontend:**
   - Create component/page in `frontend/src/pages/`
   - Add CSS styling in `frontend/src/styles/`
   - Update routes in `App.js`
   - Test in browser

### Code Style
- Use consistent naming conventions
- Add comments for complex logic
- Keep functions small and focused
- Separate concerns (models, controllers, routes)

## 🧪 Testing

### Backend Testing with cURL

**Register:**
```bash
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "testpass",
    "fullName": "Test User"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testpass"
  }'
```

**Get Groups:**
```bash
curl http://localhost:5001/api/groups
```

## 📚 Database Schema

### Users Table
- id, username, email, password, full_name, profile_picture_url, bio, preferred_mode, created_at

### Study Groups Table
- id, name, description, subject, creator_id, max_members, mode, meeting_location, created_at

### Group Members Table
- id, group_id, user_id, joined_at, role

### Messages Table
- id, group_id, user_id, content, created_at

### User Skills Table
- id, user_id, skill_name, proficiency, created_at

### Notes Table
- id, group_id, user_id, title, content, file_url, created_at

### Schedules Table
- id, user_id, day_of_week, start_time, end_time, created_at

See `backend/src/schema.sql` for complete schema.

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/new-feature`
2. Make changes and test locally
3. Commit: `git commit -m "Add new feature"`
4. Push: `git push origin feature/new-feature`
5. Create Pull Request

## 📖 Learning Objectives

By completing this project, you'll learn:
- Full-stack web development
- RESTful API design
- Database design and SQL
- User authentication & JWT
- React component architecture
- Express.js backend development
- Git workflow and collaboration

## � Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5001 (macOS/Linux)
lsof -ti:5001 | xargs kill -9

# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### Database Connection Error
- Check PostgreSQL is running
- Verify database credentials in .env
- Ensure database exists: `psql -U postgres -l`

### Dependencies Issue
```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📄 License

This project is part of VCE Summer Projects 2024-25.

## 🎓 Next Steps

1. **Test the application** - Register, create a group, send messages
2. **Explore the code** - Understand the structure and flow
3. **Implement missing features** - Add notes, scheduling, etc.
4. **Optimize and refactor** - Improve code quality
5. **Deploy** - Get it live on the internet

---

**Happy coding! 🚀 Feel free to ask for help or feature upgrades anytime!**

