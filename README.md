# Skybirsk ERP Enterprise

A production-ready, full-stack Enterprise Resource Planning (ERP) application built with React, Vite, TailwindCSS, Express, and MongoDB.

## Features

- **Executive Dashboard**: Real-time KPI counters, revenue area charts, and an AI-style business insights engine.
- **Activity & Notification Center**: Real-time logging of every system action, presented in a sleek chronological timeline and topbar notification bell.
- **Report Generation**: Export live sales, inventory, and customer data directly to PDF and Excel.
- **Complete Module Suite**:
  - Products & Inventory Management
  - Customers & Suppliers Directory
  - Sales Orders & Purchase Orders
  - Goods Receipt Notes (GRN)
  - Invoices & Billing
- **Role-Based Access Control**: Secure JWT authentication supporting Admin, Manager, Editor, and Viewer roles.
- **Premium UI/UX**: Glassmorphism aesthetic, responsive sidebars, dark/light mode toggle, and micro-animations.

## Tech Stack

**Frontend:**
- React 18 + Vite
- TypeScript
- Tailwind CSS
- Material UI (MUI) components
- React Query (Data Fetching & Caching)
- Recharts (Data Visualization)
- jsPDF & SheetJS (Exports)

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Zod (Validation)

## Installation & Setup

1. **Clone the repository**
2. **Setup Backend:**
   ```bash
   cd backend
   npm install
   ```
   Create a `.env` file in the `backend` directory:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/skybirsk_erp
   JWT_SECRET=your_super_secret_jwt_key
   JWT_EXPIRE=30d
   ```
   Run the seeder to populate dummy data:
   ```bash
   npm run seed
   ```
   Start the backend server:
   ```bash
   npm run dev
   ```

3. **Setup Frontend:**
   Open a new terminal at the project root:
   ```bash
   npm install
   ```
   Create a `.env` file in the root directory:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
   Start the frontend server:
   ```bash
   npm run dev
   ```

## Design Philosophy

This ERP discards the outdated, clunky aesthetic of traditional enterprise software. We prioritize a consumer-grade, SaaS-style experience that drastically reduces training time while maximizing user engagement.
