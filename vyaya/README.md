# Vyaya — Personal Expense Tracker

Full-stack expense tracker: Spring Boot + MongoDB backend, React + Vite frontend.

## Features
- JWT authentication (register/login)
- CRUD for income/expense transactions
- MongoDB aggregation pipeline for summary, category breakdown, monthly trend
- Budgets per category with overspend alerts
- CSV export
- Search, filter, sort on transaction list
- Pie chart (spending by category) + bar chart (income vs expense trend), via Recharts
- Dark mode
- Global state via useReducer + useContext, useMemo for filtering

## Prerequisites
- Java 17+
- Maven 3.8+ (see install steps below if you don't have it)
- Node.js 18+ and npm
- MongoDB running locally on port 27017, OR a free MongoDB Atlas cluster

## 1. Install Maven (if you haven't already)
- Download Java JDK 17+ from https://adoptium.net
- Download Maven from https://maven.apache.org/download.cgi (Binary zip archive)
- Extract it, add its `bin` folder to your PATH
- Verify: `mvn -version`

## 2. Set up MongoDB
Option A — local install: https://www.mongodb.com/try/download/community
Option B — free cloud cluster: https://www.mongodb.com/cloud/atlas/register

If using Atlas, update `backend/src/main/resources/application.properties`:
```
spring.data.mongodb.uri=mongodb+srv://<user>:<password>@<cluster-url>/vyaya
```

## 3. Run the backend
```bash
cd backend
mvn spring-boot:run
```
Backend runs on http://localhost:8080

## 4. Run the frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on http://localhost:5173

## 5. Use the app
Open http://localhost:5173, register an account, and start adding transactions.

## Project structure
```
vyaya/
├── backend/
│   └── src/main/java/com/vyaya/expensetracker/
│       ├── model/        # Transaction, User, Budget
│       ├── repository/   # Mongo repositories
│       ├── controller/   # Auth, Transaction, Summary, Budget
│       ├── config/       # JWT + Spring Security
│       └── exception/    # Global exception handler
└── frontend/
    └── src/
        ├── api/          # Axios client
        ├── context/      # Auth + Transaction (useReducer) context
        ├── components/   # Form, List, Charts, SummaryCards
        ├── pages/        # Login, Register, Dashboard
        └── styles/       # app.css
```

## Notes
- JWT secret in `application.properties` is a placeholder — change it before deploying anywhere real.
- CORS is configured for `http://localhost:5173` — update `app.cors.allowed-origins` if you deploy the frontend elsewhere.
