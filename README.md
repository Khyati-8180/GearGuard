# GearGuard – The Ultimate Maintenance Tracker

A complete, full-stack maintenance management system for tracking equipment, maintenance teams, and maintenance requests with role-based access control.

## Demo video -  https://drive.google.com/file/d/1QaLoPHbtbqGaPGvFb_2_8CzD2pwMsCqF/view?usp=sharing

## 🚀 Features

### Core Functionality
- **Equipment Management**: Track company assets with serial numbers, warranties, locations, and assigned teams
- **Maintenance Teams**: Organize technicians into specialized teams (Mechanics, Electricians, IT Support, etc.)
- **Maintenance Requests**: Handle both Corrective (breakdown) and Preventive (scheduled) maintenance
- **Kanban Board**: Drag-and-drop interface for managing request workflows
- **Calendar View**: Schedule and visualize preventive maintenance
- **Smart Buttons**: Equipment detail pages show related requests with open count badges

### Business Logic
- **Auto-fill**: Equipment category and team automatically populate when creating requests
- **Team Validation**: Only team members can be assigned to requests
- **Scrap Workflow**: Moving a request to "Scrap" automatically marks equipment as unusable
- **Status Transitions**: New → In Progress → Repaired/Scrap

### User Roles
- **Admin**: Full system access
- **Manager**: Manage teams, equipment, and assign requests
- **Technician**: Work on assigned requests from their team
- **User**: Create maintenance requests

## 🛠️ Technology Stack

### Backend
- Node.js + Express
- PostgreSQL database
- Sequelize ORM
- JWT authentication
- bcryptjs for password hashing

### Frontend
- React 18
- Vite
- React Router v6
- Axios
- React DnD (drag-and-drop)
- FullCalendar
- Modern CSS with glassmorphism effects

## 📋 Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn

## 🔧 Installation & Setup

### 1. Clone the Repository

```bash
cd d:/Odoo-Adani-Online/gearguard
```

### 2. Database Setup

Create a PostgreSQL database:

```bash
# Using psql
psql -U postgres
CREATE DATABASE gearguard;
\q
```

Or using pgAdmin or any PostgreSQL client.

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment variables
# Edit .env file with your database credentials
# The file is already created with default values:
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=gearguard
# DB_USER=postgres
# DB_PASSWORD=postgres

# Start the backend server
npm run dev
```

The backend will run on `http://localhost:5000` and automatically create database tables.

### 4. Frontend Setup

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:5173`

### 5. Access the Application

Open your browser and navigate to:
```
http://localhost:5173
```

## 👤 Default Credentials

After starting the application, register a new user with the Admin role:

1. Click "Sign up" on the login page
2. Fill in the form and select "Admin" as the role
3. Login with your credentials

**Demo credentials** (create these via registration):
- Email: `admin@gearguard.com`
- Password: `admin123`
- Role: Admin

## 📁 Project Structure

```
gearguard/
├── backend/
│   ├── config/
│   │   └── database.js          # Sequelize configuration
│   ├── middleware/
│   │   └── auth.js               # JWT authentication
│   ├── models/
│   │   ├── index.js              # Model initialization & relationships
│   │   ├── User.js               # User model with roles
│   │   ├── MaintenanceTeam.js    # Team model
│   │   ├── Equipment.js          # Equipment model
│   │   └── MaintenanceRequest.js # Request model with workflows
│   ├── routes/
│   │   ├── auth.js               # Authentication endpoints
│   │   ├── equipment.js          # Equipment CRUD + smart button
│   │   ├── teams.js              # Team management
│   │   └── requests.js           # Request CRUD + business logic
│   ├── .env                      # Environment variables
│   ├── package.json
│   └── server.js                 # Express server
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── axios.js          # API client
    │   ├── components/
    │   │   ├── Navbar.jsx        # Navigation bar
    │   │   └── ProtectedRoute.jsx # Route guard
    │   ├── context/
    │   │   └── AuthContext.jsx   # Authentication state
    │   ├── pages/
    │   │   ├── Login.jsx         # Login page
    │   │   ├── Register.jsx      # Registration page
    │   │   ├── Dashboard.jsx     # Main dashboard
    │   │   └── Equipment/        # Equipment module
    │   │       ├── EquipmentList.jsx
    │   │       ├── EquipmentDetail.jsx
    │   │       └── EquipmentForm.jsx
    │   ├── App.jsx               # Main app component
    │   ├── main.jsx              # React entry point
    │   └── index.css             # Design system
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Equipment
- `GET /api/equipment` - List all equipment (with filters)
- `GET /api/equipment/:id` - Get equipment details
- `GET /api/equipment/:id/requests` - Get requests for equipment (Smart Button)
- `POST /api/equipment` - Create equipment (Admin/Manager)
- `PUT /api/equipment/:id` - Update equipment (Admin/Manager)
- `DELETE /api/equipment/:id` - Delete equipment (Admin)

### Teams
- `GET /api/teams` - List all teams
- `GET /api/teams/:id` - Get team details
- `POST /api/teams` - Create team (Admin/Manager)
- `PUT /api/teams/:id` - Update team (Admin/Manager)
- `POST /api/teams/:id/members` - Add member to team
- `DELETE /api/teams/:id/members/:userId` - Remove member
- `DELETE /api/teams/:id` - Delete team (Admin)

### Maintenance Requests
- `GET /api/requests` - List all requests (filtered by team for technicians)
- `GET /api/requests/:id` - Get request details
- `POST /api/requests` - Create request (auto-fills from equipment)
- `PUT /api/requests/:id` - Update request (validates team membership)
- `POST /api/requests/:id/assign` - Assign technician
- `DELETE /api/requests/:id` - Delete request (Admin/Manager)

## 🎯 Key Workflows

### Corrective Maintenance Flow
1. User creates a request with type "Corrective"
2. Selects equipment → category and team auto-fill
3. Request starts in "New" status
4. Manager or technician assigns themselves
5. Status moves to "In Progress"
6. Technician completes work and logs hours
7. Status moves to "Repaired"

### Preventive Maintenance Flow
1. Manager creates request with type "Preventive"
2. Scheduled date is mandatory
3. Request appears on calendar
4. Similar assignment and completion flow

### Scrap Workflow
1. Request status changed to "Scrap"
2. Backend automatically updates equipment status to "Scrapped"
3. Equipment marked as unusable in the system

## 🎨 Design Features

- **Modern Dark Theme**: Sleek dark UI with vibrant accent colors
- **Glassmorphism**: Frosted glass effects on cards and modals
- **Smooth Animations**: Fade-ins, hover effects, and micro-interactions
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Gradient Accents**: Dynamic gradients for visual appeal
- **Custom Icons**: Emoji-based icons for quick recognition

## 🔒 Security

- JWT-based authentication with httpOnly cookies
- Password hashing with bcryptjs
- Role-based access control on all routes
- SQL injection protection via Sequelize ORM
- CORS configuration for API security

## 🐛 Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check database credentials in `.env`
- Ensure database `gearguard` exists

### Port Already in Use
- Backend (5000): Change `PORT` in `.env`
- Frontend (5173): Change port in `vite.config.js`

### Module Not Found
```bash
# Reinstall dependencies
cd backend && npm install
cd ../frontend && npm install
```

## 📝 Development Notes

### Adding New Features
1. Backend: Add routes in `routes/`, update models if needed
2. Frontend: Create components in `src/pages/` or `src/components/`
3. Update API calls in respective components

### Database Migrations
The app uses `sequelize.sync({ alter: true })` which automatically updates tables. For production, use proper migrations.

## 🚀 Production Deployment

### Backend
1. Set `NODE_ENV=production` in `.env`
2. Use a process manager like PM2
3. Set up proper PostgreSQL credentials
4. Configure reverse proxy (nginx)

### Frontend
```bash
cd frontend
npm run build
# Serve the dist/ folder with nginx or similar
```

## 📄 License

This project is created for demonstration purposes.

## 👨‍💻 Support

For issues or questions, please check the code comments or create an issue in the repository.

---

**Built with ❤️ using React, Node.js, and PostgreSQL**

