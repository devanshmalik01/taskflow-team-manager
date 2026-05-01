# TaskFlow — Team Task Manager

A full-stack web application for team task management with role-based access control (Admin/Member). Built with React, Express.js, and PostgreSQL.

![TaskFlow Dashboard](https://img.shields.io/badge/Status-Live-brightgreen) ![Node.js](https://img.shields.io/badge/Node.js-18+-green) ![React](https://img.shields.io/badge/React-18+-blue) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-336791)

## ✨ Features

### Authentication
- User registration and login with JWT tokens
- First registered user automatically becomes Admin
- Secure password hashing with bcrypt

### Project Management
- Create, edit, and delete projects (Admin only)
- Add/remove team members to projects
- Track project progress with visual progress bars
- Project status tracking (Active, Completed, Archived)

### Task Management
- Create tasks within projects
- Kanban board view (To Do → In Progress → Done)
- Task priority levels (Low, Medium, High)
- Due date tracking with overdue highlighting
- Assign tasks to team members
- Filter tasks by status, priority, and project

### Dashboard
- Overview stats: Total tasks, In Progress, Completed, Overdue
- Task distribution visualization
- Recent tasks list
- Active projects count

### Role-Based Access Control
| Action | Admin | Member |
|--------|-------|--------|
| Create/Delete projects | ✅ | ❌ |
| Add/Remove team members | ✅ | ❌ |
| Create tasks | ✅ | ✅ (assigned projects) |
| Update task status | ✅ | ✅ (own tasks) |
| Delete tasks | ✅ | ❌ |
| Manage user roles | ✅ | ❌ |
| View dashboard | ✅ (all data) | ✅ (own data) |

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express.js |
| Database | PostgreSQL + Sequelize ORM |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Styling | Vanilla CSS (Dark theme) |

## 📁 Project Structure

```
team-task-manager/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # Auth context
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service
│   │   ├── App.jsx
│   │   └── index.css       # Design system
│   └── package.json
├── server/                 # Express backend
│   ├── config/             # Database config
│   ├── middleware/          # Auth & role middleware
│   ├── models/             # Sequelize models
│   ├── routes/             # API routes
│   ├── index.js            # Server entry point
│   └── package.json
└── README.md
```

## 🚀 Local Development Setup

### Prerequisites
- Node.js 18+
- npm

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd team-task-manager
```

### 2. Install dependencies
```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 3. Configure environment
Create `server/.env`:
```env
PORT=5000
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

> **Note**: For local development, the app uses SQLite automatically (no PostgreSQL setup needed). For production, set `DATABASE_URL` to your PostgreSQL connection string.

### 4. Start the app
```bash
# Terminal 1 - Backend
cd server
node index.js

# Terminal 2 - Frontend
cd client
npm run dev
```

The app will be available at `http://localhost:5173`

### 5. First user
The first user to register automatically becomes an **Admin**. All subsequent users are **Members** by default. Admins can promote members from the Team page.

## 🌐 API Documentation

### Auth Routes
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login | Public |
| GET | `/api/auth/me` | Get current user | Private |

### Project Routes
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/projects` | List projects | Private |
| POST | `/api/projects` | Create project | Admin |
| GET | `/api/projects/:id` | Get project | Private |
| PUT | `/api/projects/:id` | Update project | Admin |
| DELETE | `/api/projects/:id` | Delete project | Admin |
| POST | `/api/projects/:id/members` | Add member | Admin |
| DELETE | `/api/projects/:id/members/:userId` | Remove member | Admin |

### Task Routes
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/tasks` | List tasks (filterable) | Private |
| POST | `/api/tasks` | Create task | Private |
| GET | `/api/tasks/:id` | Get task | Private |
| PUT | `/api/tasks/:id` | Update task | Private |
| DELETE | `/api/tasks/:id` | Delete task | Admin |
| GET | `/api/tasks/dashboard/stats` | Dashboard stats | Private |

### User Routes
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/users` | List all users | Private |
| PUT | `/api/users/:id/role` | Update user role | Admin |

## 🚄 Railway Deployment

### Step 1: Create Railway Account
1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub
3. Create a new project

### Step 2: Add PostgreSQL
1. In your Railway project, click "New" → "Database" → "PostgreSQL"
2. The `DATABASE_URL` will be automatically set

### Step 3: Deploy Backend
1. Connect your GitHub repository
2. Set the root directory to `server`
3. Add environment variables:
   - `JWT_SECRET` = your secure secret key
   - `NODE_ENV` = production
4. Railway will auto-detect and deploy

### Step 4: Deploy Frontend
1. Build the frontend: `cd client && npm run build`
2. The backend serves the frontend build in production mode
3. Set `VITE_API_URL` in the client build to your Railway backend URL

### Alternative: Single Service Deployment
You can serve both from a single Railway service:
1. Build frontend: `cd client && npm run build`
2. The Express server already serves `client/dist` in production
3. Deploy the entire project to Railway

## 📄 License
MIT
