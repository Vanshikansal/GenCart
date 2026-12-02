# GenCart — Next-Generation AI Multi-Vendor E-Commerce Platform

GenCart is a multi-vendor e-commerce platform built with a clean layered architecture, AI-driven personalized recommendations, vendor and admin analytics, and role-based access control (RBAC).

---

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS (Custom Brand Tokens), Framer Motion, React Router v7, Zustand, TanStack Query, Lucide Icons.
- **Backend:** Node.js, Express, MongoDB with Mongoose.
- **Security:** Helmet, CORS allow-listing, rate limiting, NoSQL query sanitization, Zod schema validation, httpOnly cookie support.
- **Testing:** Jest + Supertest (Backend), Vitest (Frontend).
- **DevOps:** Docker, Docker Compose, ESLint, Prettier.

---

## Monorepo Architecture

```text
GenCart/
├── client/                     # Frontend Vite + React application
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/         # Navbar, Footer
│   │   │   ├── layout/         # RootLayout shell
│   │   │   └── ui/             # Button, Input, Card, Modal, Badge, Skeleton, Toast
│   │   ├── context/            # ThemeContext (dark/light mode), ToastContext
│   │   ├── lib/                # Tailwind merge and utility helpers (cn)
│   │   ├── pages/              # Home, Products, Cart, Login, Register, Dashboards
│   │   ├── routes/             # AppRoutes
│   │   ├── App.jsx
│   │   ├── index.css           # Tailwind directives & CSS variables
│   │   └── main.jsx
│   ├── tailwind.config.js      # Brand color tokens, shadows, animations
│   ├── vite.config.js          # Port 3000 & Express backend proxy
│   └── package.json
│
├── server/                     # Backend Express API server
│   ├── src/
│   │   ├── config/             # Zod environment loader, Mongoose connection
│   │   ├── controllers/        # Health check controller
│   │   ├── middlewares/        # Error handler, rate limiter, logger, sanitizer
│   │   ├── routes/             # Health routes, versioned /api/v1 router
│   │   ├── utils/              # ApiResponse, ApiError, structured logger
│   │   ├── app.js              # Express app bootstrap & security middlewares
│   │   └── server.js           # Entrypoint, DB bootstrap & graceful shutdown
│   ├── tests/                  # Supertest integration tests
│   ├── jest.config.js
│   └── package.json
│
├── docker-compose.yml          # Mongo 7.0, Express Server, and Vite Client
├── package.json                # Monorepo root scripts with concurrently
└── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js**: v20 or higher (v24 recommended)
- **npm**: v10 or higher
- **MongoDB**: Local MongoDB instance (`mongodb://localhost:27017/gencart`) **OR** Docker

---

### Option 1: Run with Local Node.js (Recommended for Fast Development)

1. **Install dependencies across the monorepo:**
   ```bash
   npm run install:all
   ```

2. **Run both Server and Client with one single command:**
   ```bash
   npm run dev
   ```
   - **Frontend App:** [http://localhost:3000](http://localhost:3000)
   - **Backend API:** [http://localhost:5000](http://localhost:5000)
   - **Health Check Endpoint:** [http://localhost:5000/api/v1/health](http://localhost:5000/api/v1/health)

---

### Option 2: Run with Docker Compose

Run all three services (MongoDB, Express Server, Vite Client) in isolated containers:

```bash
docker-compose up --build
```

To stop containers:
```bash
docker-compose down
```

---

## Running Tests

Execute backend integration and health checks:
```bash
npm run test:server
```

---

## Phase 1 Deliverables Summary

- [x] **Monorepo setup:** Client (Vite + React 19 + Tailwind) and Server (Express) orchestrated via root scripts.
- [x] **Server security & core:**
  - Zod-validated environment config loader (`server/src/config/index.js`)
  - MongoDB connection manager with event tracking and graceful shutdown (`server/src/config/database.js`)
  - Centralized error handler converting all errors into standard `ApiError` envelopes (`server/src/middlewares/error.middleware.js`)
  - Request logging with Morgan and structured color logger (`server/src/utils/logger.js`)
  - Helmet security headers and CORS allow-list (`server/src/app.js`)
  - Express rate limiter with custom error response (`server/src/middlewares/rateLimiter.middleware.js`)
  - NoSQL injection sanitizer (`server/src/middlewares/sanitize.middleware.js`)
  - Real-time diagnostics health endpoint `/health` and `/api/v1/health`
  - Standard response and error helpers (`ApiResponse`, `ApiError`)
- [x] **Client design system & layout:**
  - Custom Tailwind tokens (emerald brand palette, indigo accent, slate surfaces, shimmer animations)
  - UI Primitives: `Button`, `Input`, `Card`, `Modal`, `Badge`, `Skeleton`, `Toast`
  - Theme switching: Light and Dark mode with `localStorage` persistence
  - Animated Toast provider with `useToast` hook
  - Responsive `Navbar` with mobile drawer and `Footer` with newsletter trigger
  - React Router navigation with accessible layout shell
  - Interactive Component Playground & Live Backend Telemetry on the Home page
- [x] **DevOps & Tooling:**
  - `docker-compose.yml` linking Mongo, Express, and Vite
  - Environment templates (`.env.example` in root, server, and client)
  - ESLint, Prettier, and `.gitignore` configurations
