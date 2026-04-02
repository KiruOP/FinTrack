# 💰 FinTrack — Personal Finance Tracker

A full-stack personal finance tracker built with **React**, **Node.js/Express**, and **SQLite**.

---

## 🚀 Setup & Execution (Get Running in 5 Mins)

### 1. Prerequisites
- **Node.js** (v18.x or later)
- **npm** (v9.x or later)

### 2. Installation
Install all dependencies for both backend and frontend from the root folder:
```bash
npm run install:all
```
*(Or manually run `npm install` in the root and then `cd client && npm install`)*

### 3. Environment Variables
A `.env` file is included in the root with these defaults:
```env
JWT_SECRET=finance_tracker_super_secret_key_2024
PORT=5000
```

### 4. Database Setup
**No manual setup required.** 
The SQLite database (`finance.db`) is automatically initialized and configured with the correct schema on the first server start.

### 5. Command to Start
Start both backend and frontend simultaneously:
```bash
npm run dev
```

### 6. How to Verify It Works
1. Open **http://localhost:5173** in your browser.
2. Click **"Create one"** to sign up with a test account.
3. Add a transaction (e.g., Salary +50000).
4. Verify the **Charts** update and the **Transaction List** shows your entry.
5. Click **"⬇ Export CSV"** to verify data download.

---

## 🌟 Features
- 🔐 **JWT Authentication** — Secure signup/login with bcrypt
- 📝 **Transaction Management** — Trace income & expenses with categories
- 🔍 **Filtering** — Search by date range, category, and type
- 📊 **Visual Insights** — Pie chart (spending) + Line chart (monthly trend)
- 📈 **Savings Rate** — Real-time calculation of financial health
- 📥 **CSV Export** — Download your data for external use
- 🔒 **Data Privacy** — Users only see their own isolated data

## 🛠 Tech Stack
- **Frontend:** React 19, Vite, Chart.js, Axios
- **Backend:** Node.js, Express
- **Database:** SQLite (better-sqlite3)
- **Auth:** JWT, bcryptjs

## 📂 Project Structure
```
Personal Finance Tracker/
├── server/
│   ├── index.js              # Express entry point
│   ├── db.js                 # SQLite setup & schema
│   ├── routes/               # API endpoints (Auth, Transactions)
├── client/
│   ├── src/
│   │   ├── components/       # UI Components (Charts, Lists, Modals)
│   │   ├── pages/            # Login, Signup, Dashboard
│   │   ├── context/          # Auth State Management
│   └── vite.config.js        # Proxy configuration
├── .env                      # Config variables
└── package.json              # Main project dependencies
```

## 🔐 Security Details
- Passwords are hashed with **bcrypt** (12 salt rounds).
- All transaction APIs require a valid **Bearer JWT**.
- SQLite queries use **parameterized statements** to prevent SQL injection.
- Strict **User-ID scoping** ensures cross-user data access is impossible.
