# Smart Expense Tracker Web App

A full-stack MERN-style finance tracker for recording income, expenses, budgets, and spending summaries. It includes JWT authentication, transaction CRUD, budget alerts, category totals, and a dashboard UI.

## Tech Stack

- Frontend: React, React Router, Tailwind CSS
- Backend: Node.js, Express.js, JWT, bcrypt
- Database: MongoDB with Mongoose, or built-in memory mode for instant local testing

## Features

- Register and login
- Add income and expense transactions
- Delete transactions
- Categorize spending by Food, Rent, Travel, Shopping, Bills, Education, and Other
- Set monthly category budgets
- Show income, expenses, net balance, budget status, category totals, and monthly totals
- Run locally without MongoDB by using `USE_MEMORY_DB=true`

## Folder Structure

```text
Smart-Expense-Tracker-Web-App/
  client/        React frontend
  server/        Express backend
  README.md      Project guide
```

## Quick Start In VS Code

Open this folder in VS Code:

```powershell
H:\oncons-pro-fixed-run\Smart-Expense-Tracker-Web-App-clean\Smart-Expense-Tracker-Web-App
```

Install dependencies:

```powershell
cd server
npm install

cd ..\client
npm install
```

Start the backend in one terminal:

```powershell
cd server
npm run dev
```

Start the frontend in a second terminal:

```powershell
cd client
npm start
```

Open the app:

```text
http://localhost:3000
```

Backend health check:

```text
http://localhost:5000/api/health
```

## Environment Variables

Copy `server/.env.example` to `server/.env`.

Default local testing mode:

```env
USE_MEMORY_DB=true
```

MongoDB mode:

```env
USE_MEMORY_DB=false
MONGO_URI=mongodb://127.0.0.1:27017/smart_expense_tracker
```

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/transactions`
- `POST /api/transactions`
- `DELETE /api/transactions/:id`
- `GET /api/budgets`
- `POST /api/budgets`
- `GET /api/dashboard/summary`

## Testing Flow

1. Register a new user.
2. Add one income transaction, for example salary or stipend.
3. Add expense transactions for Food, Rent, Travel, Shopping, and Bills.
4. Set a category budget lower than one expense category to trigger an alert.
5. Delete one transaction and confirm the dashboard totals update.

## GitHub Notes

Do not commit `server/.env` or `node_modules`. Commit `server/.env.example`, source code, and screenshots.
