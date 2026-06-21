# Employee Task Management
A real-time employee task management application built for the Skipli coding challenge. Owners can manage employees, assign tasks, set work schedules, and chat with employees in real time. Employees can log in, view and complete assigned tasks, edit their profile, and chat with their manager.

## Frontend
- ReactJS (Vite)
- Tailwind CSS
- React Router
- Axios
- Socket io client

## Backend
- Node.js + Express
- Firebase (database)
- Socket.io
- JWT
- bcryptjs
- Infobip
- Nodemailer

## Project Structure

**Real-Time-Employee-Task-Backend/src**
- routes/ - defines API endpoints and attaches middleware
- controllers/ - handles request/response, input validation
- services/ - core business logic (ownerService, employeeService, taskService)
- socket/ - socket.io initialization, separated into chat and task realtime handlers
- middleware/ - auth middleware (verifyToken, ownerOnly)
- utils/ - shared helpers like createError

**Real-Time-Employee-Task/src/**
- pages/owner, pages/employee - main pages split by role
- components/ - EmployeeForm, ChatBox, ScheduleForm, TaskForm, ConfirmModal
- services/ - ownerApi, employeeApi, taskApi, axiosClient, socket

## How to Run

### 1. Backend

cd Real-Time-Employee-Task-Backend
npm install

Create a .env file in server/:
PORT=5000
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173

# Firebase
# (place your serviceAccountKey.json in Real-Time-Employee-Task-Backend/ — see Firebase setup below)

# Infobip (SMS OTP)
INFOBIP_BASE_URL=your_subdomain.api.infobip.com
INFOBIP_API_KEY=your_infobip_api_key

# Email (Gmail + App Password)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password

Register an owner phone number (required before logging in as Owner):

node scripts/seedOwner.js

Start the server:

npm run dev

### 2. Frontend

cd Real-Time-Employee-Task
npm install
npm run dev

App runs at http://localhost:5173, API at http://localhost:5000.

### 3. Firebase Setup

1. Create a project at console.firebase.google.com
2. Enable Firestore Database
3. Go to Project Settings → Service Accounts → Generate new private key
4. Save the downloaded file as server/serviceAccountKey.json

## Core Features

### Owner Flow
- Login via phone number + SMS OTP (auto-generated, saved to Firestore, sent via Infobip)
- Employee management: create, edit, delete employees (name, email, phone, department, role)
- Set per-day work schedules for each employee (different hours per day)
- Assign tasks to employees with title, description, and priority
- Real-time chat with each employee (Socket.io)

### Employee Flow
- Receives a setup email with a unique link after being added by the Owner
- Sets username/password on first login (bcrypt-hashed)
- Can log in via either:
  - Email + OTP (matches the explicitly required backend functions)
  - Email + Password (matches the account setup flow description)
- Views assigned tasks (real-time — new tasks appear instantly without refresh)
- Marks tasks as "Done"
- Views and edits own profile (name, phone, email)
- Views assigned work schedule
- Real-time chat with Owner

## Important Implementation Notes

### Owner Access Control
Due to Infobip trial account limitations, SMS messages can only be sent to one verified phone number. To test the login function, please enter my phone number +84345662511 and contact me so I can provide the OTP for testing.

## Screenshots
See the /screenshots folder in this repo for UI screenshots of each flow (Owner login, dashboard, employee management, chat, employee dashboard, task management, schedule setup).
