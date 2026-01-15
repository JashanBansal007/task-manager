# Task Management System

A full-stack web application for managing personal tasks with user authentication, CRUD operations, filtering, and dashboard statistics.

## Overview

This Task Management System allows users to register, log in, and efficiently manage their daily tasks. Features include task creation, categorization, priority levels, status tracking, and a comprehensive dashboard with statistics.

## Tech Stack

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend:** Node.js with Express.js
- **Database:** MySQL
- **Authentication:** JWT (JSON Web Tokens)
- **Password Security:** bcrypt.js

## Features Implemented

### Core Features
- ✅ User Registration and Login
- ✅ JWT-based Authentication
- ✅ Protected Routes
- ✅ Create, Read, Update, Delete Tasks
- ✅ Task Categories/Tags
- ✅ Task Priority Levels (High, Medium, Low)
- ✅ Due Date Functionality
- ✅ Task Status (Pending, In Progress, Completed)
- ✅ Dashboard with Task Statistics
- ✅ Filter Tasks by Status, Priority, Category
- ✅ Search Functionality
- ✅ Responsive Design

### API Endpoints

#### Authentication
```
POST /api/auth/register - User registration
POST /api/auth/login - User login
GET /api/auth/profile - Get user profile (protected)
```

#### Task Management
```
GET /api/tasks - Get all tasks (with filters)
POST /api/tasks - Create new task
GET /api/tasks/:id - Get specific task
PUT /api/tasks/:id - Update task
DELETE /api/tasks/:id - Delete task
GET /api/tasks/stats - Get task statistics
GET /api/categories - Get all categories
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MySQL Server
- npm or yarn

### Database Setup

1. Install MySQL from https://dev.mysql.com/downloads/installer/
2. During installation, set root password to: `bansal123`
3. Create the database:

```sql
CREATE DATABASE taskmanager;
```

The tables will be created automatically when the server starts.

### Backend Setup

1. Navigate to backend directory:
```bash
cd task-manager/backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (optional - defaults are set):
```
JWT_SECRET=your-secret-key
PORT=3000
```

4. Start the server:
```bash
npm start
```

Server will run on http://localhost:3000

### Frontend Setup

1. The frontend is served statically by the backend
2. Open http://localhost:3000 in your browser
3. Or use Live Server extension in VS Code to run frontend separately

### Running the Application

1. Make sure MySQL is running
2. Start the backend server:
```bash
cd backend
npm start
```
3. Open http://localhost:3000 in your browser
4. Register a new account or login
5. Start managing your tasks!

## Project Structure

```
task-manager/
├── backend/
│   ├── server.js          # Express server with all API routes
│   ├── package.json       # Backend dependencies
│   └── .env              # Environment variables
├── frontend/
│   ├── index.html        # Login/Register page
│   ├── css/
│   │   └── style.css     # All styles
│   ├── js/
│   │   ├── app.js        # Common utilities and auth
│   │   ├── auth.js       # Authentication logic
│   │   ├── dashboard.js  # Dashboard functionality
│   │   └── tasks.js      # Tasks management
│   └── pages/
│       ├── dashboard.html # Dashboard page
│       └── tasks.html     # All tasks page
└── README.md
```

## Database Schema

### Users Table
| Column | Type | Description |
|--------|------|-------------|
| id | INT | Primary key, auto-increment |
| name | VARCHAR(100) | User's full name |
| email | VARCHAR(100) | Unique email address |
| password | VARCHAR(255) | Hashed password |
| createdAt | TIMESTAMP | Account creation date |

### Tasks Table
| Column | Type | Description |
|--------|------|-------------|
| id | INT | Primary key, auto-increment |
| title | VARCHAR(200) | Task title |
| description | TEXT | Task description |
| category | VARCHAR(50) | Task category |
| priority | ENUM | High, Medium, Low |
| status | ENUM | Pending, In Progress, Completed |
| dueDate | DATE | Task due date |
| userId | INT | Foreign key to users |
| createdAt | TIMESTAMP | Task creation date |
| updatedAt | TIMESTAMP | Last update date |

## API Documentation

### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
    "email": "john@example.com",
    "password": "password123"
}
```

### Create Task
```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
    "title": "Complete project",
    "description": "Finish the task management system",
    "category": "Work",
    "priority": "High",
    "status": "Pending",
    "dueDate": "2026-01-20"
}
```

### Get Tasks with Filters
```http
GET /api/tasks?status=Pending&priority=High&search=project
Authorization: Bearer <token>
```

## Challenges and Solutions

### Challenge 1: JWT Token Management
**Problem:** Managing JWT tokens across different pages and handling token expiration.

**Solution:** Created a centralized Auth utility in `app.js` that handles token storage in localStorage, provides helper methods for authentication checks, and automatically redirects users to login when tokens are invalid or expired.

### Challenge 2: Real-time Filter Updates
**Problem:** Implementing responsive search and filter functionality without excessive API calls.

**Solution:** Implemented a debounce function for the search input to delay API calls until the user stops typing. Combined multiple filter parameters into a single API request to reduce server load and improve performance.

## Screenshots

### Login Page
- Clean, modern authentication interface
- Tab switching between login and register

### Dashboard
- Statistics cards showing task overview
- Quick add task form
- Recent tasks list

### Tasks Page
- Full task list with table view
- Search and filter functionality
- Edit and delete actions

## Future Enhancements

- Email notifications for due dates
- Task sharing between users
- Dark mode support
- Export tasks to PDF/CSV
- Drag and drop task organization
- Recurring tasks

## Live Demo

- **Frontend:** [Your Vercel/Netlify Link]
- **Backend:** [Your Backend Deployment Link]

## Video Demo

[Link to 2-3 minute video demonstration]

## License

MIT License

---

**Built with ❤️ for the Fullstack Software Development Internship Assignment**
