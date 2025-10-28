# SAUKI DATA - Premium Data Bundles Platform

## Overview

SAUKI DATA is a full-stack web application for selling mobile data bundles with instant delivery. The platform provides a modern, premium dark-themed interface for customers to browse data plans, place orders, and track their purchases. It includes a comprehensive admin dashboard for managing plans, orders, and analytics.

The application is built as a monorepo with a React frontend and Express backend, using PostgreSQL (via Neon serverless) for data persistence and Replit Auth for authentication.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Tooling:**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and dev server for fast HMR and optimized production builds
- **Wouter** for lightweight client-side routing (SPA navigation)
- **TanStack Query (React Query)** for server state management, caching, and data fetching
- **Tailwind CSS** with custom configuration for utility-first styling

**UI Component System:**
- **shadcn/ui** components built on Radix UI primitives (new-york style variant)
- Design system inspired by Stripe, Linear, and Vercel aesthetics
- Glass-morphism effects with dark theme as primary aesthetic
- Inter font family with responsive typography scale
- Custom color palette focused on dark backgrounds with blue/cyan accents

**State Management:**
- Server state handled via React Query with aggressive caching (`staleTime: Infinity`)
- Local state via React hooks and localStorage for session persistence (e.g., selected plan)
- Form state managed through react-hook-form with Zod validation

**Route Structure:**
- Customer routes: `/` (landing), `/plans`, `/checkout`, `/track`
- Admin routes: `/admin`, `/admin/plans`, `/admin/orders`, `/admin/analytics`
- Protected admin routes require Replit Auth authentication

### Backend Architecture

**Framework & Server:**
- **Express.js** as the HTTP server framework
- **TypeScript** with ESM modules (`type: "module"` in package.json)
- Custom middleware for request logging and JSON body parsing with raw body capture
- Development served via Vite middleware; production serves static files

**Database Layer:**
- **Drizzle ORM** for type-safe database queries and schema management
- **Neon Serverless PostgreSQL** as the database provider with WebSocket support
- Connection pooling via `@neondatabase/serverless` Pool
- Schema-driven development with automatic TypeScript type inference

**Database Schema:**
1. **sessions** - Session storage for Replit Auth (required for passport-based auth)
2. **users** - User profiles with OAuth details (id, email, name, profile image)
3. **plans** - Data bundle plans (network, capacity, price, validity, badges, active status)
4. **orders** - Customer orders with status tracking and plan references

**Authentication:**
- **Replit Auth** via OpenID Connect (OIDC) strategy with Passport.js
- Session-based authentication using express-session with PostgreSQL session store
- Protected routes use `isAuthenticated` middleware
- User sessions stored in database with 1-week TTL

**API Design:**
- RESTful endpoints under `/api` prefix
- Auth endpoints: `/api/auth/user`, `/api/login`, `/api/logout`
- Plan endpoints: `GET /api/plans`, `GET /api/plans/:id`, `POST /api/plans` (protected)
- Order endpoints: `GET /api/orders`, `POST /api/orders`, order tracking, status updates
- Analytics endpoint: `GET /api/analytics` (protected) - aggregates revenue, order counts, conversion rates

**Storage Layer Pattern:**
- Repository pattern implemented via `IStorage` interface
- `DatabaseStorage` class encapsulates all database operations
- Methods handle CRUD operations for users, plans, and orders
- Analytics methods perform SQL aggregations (revenue by network, orders by status, time-series data)

### Key Architectural Decisions

**Monorepo Structure:**
- **Problem:** Need to share TypeScript types between frontend and backend
- **Solution:** Shared `/shared` directory with common schemas and types
- **Rationale:** Single source of truth for data contracts, no API type drift

**Drizzle ORM with Zod Integration:**
- **Problem:** Need runtime validation matching database schema constraints
- **Solution:** Use `drizzle-zod` to auto-generate Zod schemas from Drizzle tables
- **Rationale:** DRY principle - schema defined once, both DB and validation derived
- **Tradeoff:** Requires Neon/PostgreSQL; some ORMs offer more features but less type safety

**React Query Configuration:**
- **Problem:** Prevent unnecessary refetches, handle 401 errors gracefully
- **Solution:** `staleTime: Infinity`, custom query function with 401 behavior options
- **Rationale:** Admin dashboard data doesn't change frequently; explicit invalidation preferred
- **Benefit:** Reduced server load, faster perceived performance

**Vite Middleware Mode:**
- **Problem:** Need single dev server for frontend and backend
- **Solution:** Vite runs in middleware mode within Express during development
- **Rationale:** Simplified dev experience, single port, proper HMR
- **Production:** Vite builds to `dist/public`, Express serves static files

**Session-Based Auth (Not JWT):**
- **Problem:** Replit Auth requires session storage for OIDC flow
- **Solution:** PostgreSQL-backed sessions via connect-pg-simple
- **Rationale:** OIDC spec compliance, built-in CSRF protection, server-controlled logout
- **Tradeoff:** Not stateless, requires database query per request (mitigated by connection pooling)

**Dark Theme First:**
- **Problem:** Premium brand positioning in competitive data bundle market
- **Solution:** Dark theme as default with glass-morphism effects and gradient accents
- **Rationale:** Modern aesthetic inspired by Stripe/Vercel builds trust and differentiation
- **Implementation:** CSS variables with HSL values, Tailwind dark mode class strategy

## External Dependencies

**Third-Party Services:**
- **Neon Database** - Serverless PostgreSQL hosting with WebSocket connections
- **Replit Auth** - OAuth 2.0/OIDC authentication provider (requires `ISSUER_URL`, `REPL_ID`)
- **Google Fonts** - Inter font family CDN

**Critical Environment Variables:**
- `DATABASE_URL` - PostgreSQL connection string (required)
- `SESSION_SECRET` - Express session encryption key (required)
- `ISSUER_URL` - Replit OIDC issuer URL (optional, defaults to https://replit.com/oidc)
- `REPL_ID` - Replit project identifier (required for auth)
- `NODE_ENV` - Environment mode (development/production)

**Key NPM Dependencies:**
- **UI:** @radix-ui/* (headless components), tailwindcss, class-variance-authority
- **Data:** @tanstack/react-query, drizzle-orm, zod, date-fns
- **Auth:** passport, openid-client, express-session, connect-pg-simple
- **Dev:** vite, typescript, tsx (TS execution), esbuild (production bundling)

**Build & Deployment:**
- Dev: `npm run dev` starts tsx server with Vite middleware
- Build: `npm run build` compiles frontend (Vite) and backend (esbuild with ESM)
- Production: `npm start` runs compiled `dist/index.js` serving static `dist/public`
- Database migrations: `npm run db:push` applies schema changes via drizzle-kit