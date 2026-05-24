# Study Group Finder - API Documentation

## Base URL
`http://localhost:5001/api`

## Authentication
Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Auth Endpoints

### Register User
**POST** `/auth/register`

Request body:
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securepassword",
  "fullName": "John Doe",
  "preferredMode": "online"
}
```

Response:
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "fullName": "John Doe"
  }
}
```

### Login User
**POST** `/auth/login`

Request body:
```json
{
  "email": "john@example.com",
  "password": "securepassword"
}
```

Response:
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "fullName": "John Doe"
  }
}
```

---

## Study Group Endpoints

### Create Group
**POST** `/groups` *(Requires Authentication)*

Request body:
```json
{
  "name": "Math - Calculus II",
  "subject": "math",
  "description": "Study group for Calculus II exam",
  "mode": "hybrid",
  "maxMembers": 10,
  "meetingLocation": "Library Room 205"
}
```

### Get All Groups
**GET** `/groups`

Query parameters (optional):
- `subject`: Filter by subject
- `mode`: Filter by study mode (online, offline, hybrid)

Example: `/groups?subject=math&mode=online`

### Get Group by ID
**GET** `/groups/:id`

### Get User's Groups
**GET** `/groups/user-groups` *(Requires Authentication)*

### Update Group
**PUT** `/groups/:id` *(Requires Authentication, Admin only)*

Request body:
```json
{
  "name": "Updated Group Name",
  "description": "Updated description",
  "subject": "math",
  "mode": "online",
  "maxMembers": 15,
  "meetingLocation": "Online"
}
```

### Delete Group
**DELETE** `/groups/:id` *(Requires Authentication, Creator only)*

### Get Group Members
**GET** `/groups/:id/members`

### Add Member to Group
**POST** `/groups/:id/members` *(Requires Authentication)*

Request body:
```json
{
  "userId": 2
}
```

### Remove Member from Group
**DELETE** `/groups/:id/members/:memberId` *(Requires Authentication)*

---

## User Endpoints

### Get User Profile
**GET** `/users/profile` *(Requires Authentication)*

Response:
```json
{
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "fullName": "John Doe",
    "bio": "Student passionate about mathematics",
    "preferredMode": "online",
    "skills": [
      {
        "id": 1,
        "skillName": "Calculus",
        "proficiency": "strong"
      }
    ]
  }
}
```

### Update User Profile
**PUT** `/users/profile` *(Requires Authentication)*

Request body:
```json
{
  "fullName": "John Doe",
  "bio": "Updated bio",
  "preferredMode": "hybrid"
}
```

### Get User Skills
**GET** `/users/skills` *(Requires Authentication)*

### Add User Skill
**POST** `/users/skills` *(Requires Authentication)*

Request body:
```json
{
  "skillName": "Algebra",
  "proficiency": "weak"
}
```

---

## Message Endpoints

### Send Message
**POST** `/messages` *(Requires Authentication)*

Request body:
```json
{
  "groupId": 1,
  "content": "Has anyone solved problem 5 yet?"
}
```

### Get Group Messages
**GET** `/messages/:groupId`

Query parameters (optional):
- `limit`: Number of messages to fetch (default: 50)

### Delete Message
**DELETE** `/messages/:id` *(Requires Authentication)*

---

## Health Check

### Check Backend Status
**GET** `/health`

Response:
```json
{
  "status": "Backend is running"
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "error": "Error description"
}
```

Common HTTP Status Codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Server Error

---

## Example Workflow

1. **Register/Login** to get a JWT token
2. **Create a group** with your token
3. **Add members** to the group
4. **Send messages** in the group
5. **Get group members** and manage them

---

## Features To Implement Later

- [ ] Notes upload and management
- [ ] Scheduling endpoints
- [ ] Milestones tracking
- [ ] Real-time chat with WebSockets
- [ ] AI group matching algorithm
- [ ] File upload endpoints
- [ ] Search functionality
- [ ] User recommendations
