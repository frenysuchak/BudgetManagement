# SmartBudgetSystem

SmartBudgetSystem is a premium full-stack MERN project for virtual personal finance management. The app combines a polished React dashboard frontend with an Express + MongoDB backend, role-based authentication, analytics, wallet tracking, budgeting, savings goals, investment simulation, and seeded demo data for both client and admin workflows.

## Stack

- Frontend: React, React Scripts, Tailwind CSS, React Router DOM, Axios, Framer Motion, Lucide React, Recharts
- Backend: Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt.js

## Run The Project

1. Copy `.env.example` to `.env`
2. Copy [server/.env.example](/C:/Users/freny/OneDrive/Documents/New%20project/server/.env.example) to `server/.env`
3. Set `MONGODB_URI` in `server/.env`
4. Start the frontend with `npm start`
5. Start the backend with `npm run dev --prefix server`
6. Seed demo data with `npm run seed --prefix server`

## Demo Accounts

- Admin: `admin@smartbudgetsystem.com` / `Admin@123`
- Client: `user@smartbudgetsystem.com` / `User@123`

## Highlights

- Fintech-inspired dashboard UI for digital wallet, budgets, goals, and investments
- Role-based access across admin and client workflows
- CRUD modules for wallet funding, expenses, budgets, goals, investments, and admin options
- Charts, exports, pagination, sorting, modals, toasts, and responsive layouts
- MongoDB-backed REST API with protected routes and seed data
