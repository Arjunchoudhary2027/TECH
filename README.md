# Smart Todo Reminder

Smart Todo Reminder is a full-stack MERN task management application for organizing tasks and delivering reminders through email, browser push notifications, and real-time in-app notifications.

## Features

- Secure registration and login with JWT authentication
- Create, edit, complete, delete, search, filter, and prioritize tasks
- Schedule tasks with timezone-aware due dates and reminder offsets
- Calendar and dashboard views with task statistics
- Real-time notification updates through Socket.IO
- Browser push notifications with a service worker
- Email reminders through configurable SMTP
- Persistent MongoDB reminder jobs with automatic retry and recovery after restarts
- Responsive light and dark themes

## Tech Stack

### Frontend

- React
- Vite
- Tailwind CSS
- React Router
- Axios
- Socket.IO Client
- Recharts
- React Big Calendar

### Backend

- Node.js and Express
- MongoDB and Mongoose
- JSON Web Tokens
- Zod validation
- Socket.IO
- Nodemailer
- Web Push
- Luxon
- Node Cron

## Prerequisites

- Node.js 18 or later
- npm
- MongoDB, either local or hosted (MongoDB Atlas)
- A modern browser for push notifications
- Optional: an SMTP account for email reminders

## Project Structure

```text
smart-todo-reminder/
|-- Backend/
|   |-- config/
|   |-- controllers/
|   |-- jobs/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- services/
|   |-- utils/
|   |-- package.json
|   `-- server.js
|-- Frontend/
|   |-- public/
|   |-- src/
|   |   |-- components/
|   |   |-- context/
|   |   |-- hooks/
|   |   |-- layouts/
|   |   |-- pages/
|   |   |-- services/
|   |   `-- utils/
|   |-- .env.example
|   |-- package.json
|   `-- vite.config.js
`-- README.md
```

## Installation

Open a terminal in the project root.

### 1. Configure the backend

Create `Backend/.env`:

```dotenv
PORT=5000
NODE_ENV=development

MONGO_URI=mongodb://127.0.0.1:27017/smart-todo-reminder
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5173

# Optional SMTP settings
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=

# Optional browser push settings
VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=mailto:admin@example.com

# Optional reminder retry limit
REMINDER_MAX_ATTEMPTS=5
```

Install and start the backend:

```powershell
cd Backend
npm install
npm run dev
```

The API starts on `http://localhost:5000`. Health-check it at `http://localhost:5000/api/health`.

### 2. Configure the frontend

In development, leave `VITE_API_URL` empty because Vite forwards API and Socket.IO traffic to port 5000.

```powershell
cd ../Frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

To use separate deployed frontend and backend origins, set:

```dotenv
VITE_API_URL=https://api.example.com
```

and set `CLIENT_URL` on the backend to the deployed frontend origin.

### 3. Configure browser push notifications

From the `Backend` directory, generate a VAPID key pair:

```powershell
npx web-push generate-vapid-keys
```

Copy the generated public and private keys into `Backend/.env`, then restart the backend.

Browser push works on `localhost` or over HTTPS. From the application Settings page, enable notifications and use **Send test browser notification** to verify the setup.

### Gmail SMTP example

For Gmail, use an account App Password instead of the regular account password:

```dotenv
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=Smart Todo <your-email@gmail.com>
```

## Running in Production

Build and preview the frontend:

```powershell
cd Frontend
npm run build
npm run preview
```

Start the backend with Node:

```powershell
cd Backend
npm start
```

For deployment:

- Use MongoDB Atlas or a managed MongoDB instance
- Set secure production values for `MONGO_URI`, `JWT_SECRET`, and VAPID keys
- Set `NODE_ENV=production`
- Set `CLIENT_URL` to the exact frontend origin
- Set `VITE_API_URL` to the public API origin
- Serve both applications over HTTPS
- Use a process manager or container platform for the backend

## How Reminders Work

- Due dates and reminder dates are stored in MongoDB as UTC values
- A cron cycle starts at server boot and runs every 30 seconds
- Due tasks are claimed atomically so multiple backend instances do not send duplicates
- Delivery is independent for email, browser push, and in-app notifications
- Failed deliveries are retried with exponential backoff
- Pending reminders survive backend restarts
- Edited tasks are re-armed; completed or deleted tasks are not delivered
- Reminders that are more than 24 hours overdue are skipped

## API Overview

All protected routes require:

```text
Authorization: Bearer <jwt-token>
```

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get the current user |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/password` | Change password |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | List and filter tasks |
| GET | `/api/tasks/:id` | Get a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| PATCH | `/api/tasks/:id/complete` | Toggle task completion |
| GET | `/api/notifications` | List notifications |
| PATCH | `/api/notifications/:id/read` | Mark a notification as read |
| PATCH | `/api/notifications/read-all` | Mark all notifications as read |
| DELETE | `/api/notifications/:id` | Delete a notification |
| GET | `/api/dashboard/stats` | Get dashboard statistics |
| GET | `/api/push/public-key` | Get the public VAPID key |
| POST | `/api/push/subscribe` | Subscribe to browser push |
| DELETE | `/api/push/subscribe` | Remove a browser push subscription |
| POST | `/api/push/test` | Send a test browser notification |
| GET | `/api/health` | Check backend availability |

## Available Scripts

### Backend

```text
npm run dev  Start with Nodemon
npm start    Start the server
```

### Frontend

```text
npm run dev      Start the Vite development server
npm run build    Create a production build
npm run preview  Preview the production build
```

## Troubleshooting

### Backend will not start

- Confirm `MONGO_URI` is valid and MongoDB is running
- Confirm `JWT_SECRET` is set
- Check that port 5000 is not already in use

### Frontend cannot reach the backend

- Start the backend before or alongside the frontend
- Confirm the frontend is using port 5173
- Leave `VITE_API_URL` empty for local development

### Email reminders are not delivered

- Confirm `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS`
- For Gmail, use an App Password
- Check the backend logs for SMTP errors

### Browser push is not delivered

- Allow notification permission in the browser
- Confirm both VAPID keys are configured
- Use `localhost` or HTTPS
- Re-enable push notifications from Settings if subscriptions expire
