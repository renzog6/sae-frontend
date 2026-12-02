# SAE Frontend

A comprehensive enterprise web application built with **Next.js 16 (App Router)**, **TypeScript 5.x**, and **Tailwind CSS 4.0**. Modern, responsive, and accessible interface integrating JWT authentication, user management, companies, employees, equipment, tires, contacts, and locations.

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Development](#-development)
- [Production Build](#-production-build)
- [Docker](#-docker)
- [Backend Integration](#-backend-integration)
- [Authentication](#-authentication)
- [API Integration](#-api-integration)
- [Project Structure](#-project-structure)
- [Documentation](#-documentation)
- [Contributing](#-contributing)
- [License](#-license)

## 🚀 Overview

SAE Frontend is a Next.js 16 App Router application using TypeScript 5.x, Tailwind CSS 4, NextAuth.js credentials authentication, Zod forms, and TanStack Query for server data.

### 📊 Project Statistics

- **Version**: 1.1.0
- **License**: MIT
- **Framework**: Next.js 16.4.3 (App Router)
- **Language**: TypeScript 5.x (strict mode)
- **UI Framework**: Tailwind CSS 4 + shadcn/ui

## ✨ Features

### 🔐 Enterprise Authentication & Security

- **NextAuth.js**: JWT authentication with the credentials provider
- **Route Protection**: Protected application routes and role checks in `proxy.ts`
- **Session Management**: Access/refresh tokens with automatic expiration
- **Role Checks**: Role-aware navigation and protected application routes
- **Dynamic Navigation**: Menu filtered by user roles
- **CSRF Protection**: Configured for additional security

### 📊 Complete Data Management

- **👥 Users**: Full CRUD with roles and permissions (USER, ADMIN)
- **🏢 Companies**: Complete management with business categories and subcategories
- **👷 Employees**: HR with categories, positions, vacations, and documents.
  Administrators can register a termination from the employee profile with a
  reason and effective date, preserving the employee file and showing the event
  in its history.
- **💵 Treasury**: The authenticated `/treasury` workspace supports cash boxes,
  balances, income/expense movements, company/employee payments, transfers,
  advances, and employee expense renditions. ADMIN manages financial approvals;
  USER can operate assigned boxes and submit renditions. Cash movement receipts
  for income, expense, and adjustment entries are downloadable as internal PDFs
  from the movement history; transfer receipts are outside this phase.
- **📞 Contacts**: Polymorphic system for companies and people (email, phone, WhatsApp, etc.)
- **👤 People & Families**: Physical person management with family relationships
- **📍 Locations**: Complete geographic system (countries, provinces, cities, addresses)
- **🏷️ Catalogs**: Brands, units, equipment, categories, and types
- **🛞 Tires**: Specialized lifecycle management with assignments, rotations, recaps, and inspections
- **📋 History**: Incidents, maintenance, events, and complete auditing

### 🎨 Enterprise Professional UI

- **🎯 Accessible UI**: shadcn/ui and Radix UI components
- **🌓 Dynamic Enterprise Theme**: Light/dark/professional with next-themes, automatic persistence, and branding
- **📝 Advanced Forms**: Real-time validation with Zod + React Hook Form + contextual visual feedback
- **📊 Interactive Enterprise Tables**: TanStack Table with multi-column sorting, advanced filters, intelligent pagination, and export
- **🔔 Professional Notifications**: Toast system with Framer Motion, fluid animations, and success/warning/error/info categories
- **📱 Complete Responsive Design**: Adaptive layout with optimized breakpoints for desktop/tablet/mobile/printing
- **🧭 Intelligent Sidebar**: Contextual navigation with automatic collapse, dynamic breadcrumbs, and persistent state
- **🔍 Enterprise Global Search**: Command palette with fuzzy search, quick navigation, and keyboard shortcuts
- **📈 Executive Dashboard**: Overview with key metrics, interactive charts, and quick access to critical modules
- **🛞 Visual Axle Diagram**: Interactive component for visual tire position configuration
- **⚡ Visual Performance**: Lazy loading, skeleton states, optimized loading states, and fluid transitions

### 🏗️ Advanced Enterprise Technical Architecture

- **🚀 Next.js 16 App Router**: Modern routing with nested layouts, loading states, and error boundaries
- **📝 TypeScript**: Strong typing with strict mode
- **💾 TanStack Query Enterprise**: Optimized server/client state management with intelligent caching, background refetching, and optimistic updates
- **🌐 API Client**: Shared native `fetch` client with JWT handling, one token-refresh retry on 401, and request timeouts
- **🧩 Modular Components**: Reusable UI organized by business domain
- **🎣 Enterprise Custom Hooks**: Business logic separated, testable, and reusable with advanced composition
- **✅ Robust Enterprise Validations**: Zod schemas for complete type safety with complex business validations
- **🏷️ Centralized Constants**: Enums, labels, configurations, and metadata organized by domain
- **🔄 State Management**: TanStack Query for server data and React state for local UI state
- **🛡️ Error Boundaries**: Granular error handling with automatic recovery and structured logging
- **📊 Business Logic Layer**: Clear separation between UI, business logic, and API services

## 🏗️ Architecture

### Modular Application Architecture

The project separates route rendering, reusable UI, API access, server-data hooks, and validation into focused areas:

#### **🏗️ Domain-Driven Structure**

- **🗂️ App Router Enterprise**: Routes organized by nested directories with layouts, loading states, and error boundaries
- **🧩 Components by Module**: UI components grouped by business functionality with advanced composition
- **🔀 Enterprise Concerns Separation**: API, hooks, validations, constants, and business logic in specialized layers
- **📝 Enterprise Type Safety**: Shared types, centralized enums, and business validations
- **💾 State Management**: TanStack Query for server data and React state for local UI state

#### **🔄 Optimized Enterprise Data Flow**

1. **🔐 Authentication**: NextAuth.js manages credentials and JWT sessions
2. **📡 API Calls**: `ApiClient` uses native `fetch`, attaches the session token, and refreshes it after a 401
3. **💾 Intelligent State Management**: TanStack Query with intelligent cache, background refetching, and optimistic updates
4. **🔄 Reactive UI Updates**: Custom React hooks with composition for complex business logic
5. **✅ Enterprise Validations**: Zod schemas with business validations, complete type safety, and contextual feedback

#### **🛡️ Enterprise-Level Security**

- **🚧 Route Protection**: `proxy.ts` protects configured routes and applies role checks
- **🔑 JWT Sessions**: NextAuth JWT sessions with refresh attempts after API 401 responses
- **👥 Role Checks**: Admin-only application routes are checked in `proxy.ts`; backend authorization remains authoritative
- **🔍 Dual Input Validation**: Client/server synchronized validations with real-time visual feedback
- **🛡️ XSS/CSRF Protection**: Automatic sanitization, security headers, and strict input validations
- **📊 Audit Trail**: Complete logging of critical actions with traceability and accountability

## 🛠 Tech Stack

### 🚀 Core Enterprise Framework

- **Next.js** 16.4.3 - React framework with App Router
- **React** 19.3.1
- **TypeScript** 5.x - Strict static typing

### 🎨 Professional UI & Styling

- **Tailwind CSS** 4.1.17 - Cutting-edge utility-first CSS framework
- **shadcn/ui** - Customizable and accessible UI components (200+ components)
- **Radix UI** - Headless primitives for maximum accessibility
- **Lucide React** 0.560.0 - Consistent and modern iconography
- **Framer Motion** 12.23.26 - Fluid and professional animations
- **next-themes** 0.4.6 - Theme management with automatic persistence

### 📊 Advanced State & Data Management

- **TanStack Query** 5.90.12 - Intelligent server/client state management
- **Native Fetch** - HTTP transport used by the shared `ApiClient`
- **@tanstack/react-table** 8.21.3 - Data tables with virtualization and filters

### 📝 Forms & Validation

- **React Hook Form** 7.68.0 - Performant form management
- **@hookform/resolvers** 5.2.1 - Zod integration with RHF
- **Zod** 4.1.13 - Schema validation with type inference

### 🔐 Enterprise Authentication

- **NextAuth.js** 4.24.13 - Credentials provider with JWT sessions
- **JWT Management**: Access/refresh tokens with automatic renewal
- **Session Handling**: Session persistence and management

### 🛠️ Utilities & Tools

- **class-variance-authority** 0.7.1 - Dynamic CSS variant system
- **clsx** 2.1.1 - Optimized conditional class utilities
- **tailwind-merge** 3.4.0 - Intelligent Tailwind class merging
- **cmdk** 1.1.1 - Command palette for global search

### 💻 Enterprise Development & Quality

- **ESLint**: Project linting through `npm run lint`
- **TypeScript**: Type checking through `npm run typecheck`
- **OpenAPI Types**: Regenerate API types with `npm run openapi:types`

## 📋 Prerequisites

- Node.js 24 (see `.nvmrc`)
- npm
- Git
- SAE backend and its local test database for authenticated features

## 🚀 Installation

```bash
# Clone the repository
git clone <repository-url>
cd sae-frontend

# Install dependencies from the lockfile
npm ci
```

## 🔧 Environment Variables

Create a `.env.local` file in the project root with the following variables:

```env
# Environment
NODE_ENV=development

# Backend API (NestJS)
NEXT_PUBLIC_API_URL=http://localhost:3305/api
API_URL=http://localhost:3305/api

# NextAuth
NEXTAUTH_URL=http://localhost:3003
# Generate a unique local secret; do not commit it.
NEXTAUTH_SECRET=<generated-secret>


# Optional: Additional configuration
# NEXT_PUBLIC_APP_NAME=SAE Frontend
# NEXT_PUBLIC_APP_VERSION=1.1.0
```

### Environment Variables Explanation

- `NEXT_PUBLIC_API_URL`: Public URL for the SAE backend API (used in browser)
- `API_URL`: Backend URL for server-side calls
- `NEXTAUTH_URL`: Complete URL where the app is running
- `NEXTAUTH_SECRET`: Local secret for NextAuth (generate a random value)

## 💻 Development

```bash
# Start the frontend development server
npm run dev

# Server will be available at http://localhost:3003
```

### Development Scripts

```bash
npm run dev          # Development server (port 3003)
npm run build        # Production build
npm run start        # Production server (port 3003)
npm run lint         # Code linting with ESLint
npm run typecheck    # TypeScript type check
npm run openapi:types # Regenerate OpenAPI types
```

## 🏗️ Production Build

```bash
# Build for production
npm run build

# Start production server
npm run start
```

Next.js produces the production bundle with the configured project build.

## 🐳 Docker

The repository includes a `Dockerfile` for container packaging. It is not part
of local development: run the frontend and backend with their npm scripts and
use the existing local test database. Production container deployment is not
documented here until a deployment target is selected.

## 🔗 Backend Integration

The frontend connects to the SAE NestJS API using `API_URL` for server-side
requests and `NEXT_PUBLIC_API_URL` in the browser. Domain services under
`lib/api/` define backend paths and response types.

## 🔐 Authentication

### NextAuth.js Configuration

The application uses NextAuth.js 4 with the credentials provider:

- **JWT Strategy**: Stateless authentication with access/refresh tokens
- **Automatic Refresh**: `ApiClient` attempts token refresh after a 401 response
- **Session Management**: Secure session handling with persistence
- **Route Checks**: `proxy.ts` protects configured routes; backend permissions are authoritative

### Authentication Flow

1. User submits credentials on login page
2. NextAuth calls backend `/auth/login` endpoint
3. Tokens are held in the NextAuth JWT session
4. `proxy.ts` checks configured protected routes
5. `ApiClient` attempts a refresh after a 401 response

## 📡 API Integration

### ApiClient Architecture

The application uses `ApiClient`, a wrapper around native `fetch`:

```typescript
// Example API call
import { CompaniesService } from "@/lib/api/companies/companies.service";

const companies = await CompaniesService.getAll({ page: 1, limit: 10 });
```

### Key Features

- Adds the NextAuth access token when available
- Attempts one refresh and request retry after a 401
- Uses a 10-second request timeout
- Supports JSON and `FormData` requests

### Custom Hooks Pattern

Services can expose TanStack Query hooks through `createApiHooks`; see
`lib/api/companies/companies.service.ts` and `lib/hooks/createApiHooks.ts`.

## 📁 Project Structure

```
sae-frontend/
├── app/                               # Next.js App Router
│   ├── api/
│   │   └── auth/[...nextauth]/        # NextAuth API routes
│   ├── companies/                     # Company management
│   │   ├── [id]/                      # Company detail/edit
│   │   ├── business-categories/       # Business categories
│   │   └── list/                      # Company list
│   ├── dashboard/                     # Main dashboard
│   ├── employees/                     # Employee management
│   │   ├── [id]/                      # Employee detail
│   │   ├── categories/                # Employee categories
│   │   └── vacations/                 # Vacation management
│   ├── equipments/                    # Equipment management
│   ├── treasury/                      # Cash management workspace
│   ├── login/                         # Authentication page
│   ├── settings/                      # System settings
│   └── tires/                         # Tire management
│       ├── assignments/               # Tire assignments
│       ├── inspections/               # Tire inspections
│       └── stock/                     # Tire inventory
├── components/                        # React components
│   ├── ui/                            # shadcn/ui primitives
│   ├── layouts/                       # Layout components
│   ├── treasury/                      # Cash, payment, and rendition panels
│   ├── forms/                         # Reusable forms
│   └── data-table.tsx                 # Generic data table
├── lib/                               # Business logic & utilities
│   ├── api/                           # API services
│   │   ├── apiClient.ts               # HTTP client
│   │   ├── auth.ts                    # NextAuth configuration
│   │   ├── treasury/                  # Treasury API service
│   │   ├── server-files/              # Upload and download services
│   │   └── reports/                   # Report downloads
│   ├── hooks/                         # Custom React hooks
│   │   └── useTreasury.ts              # Treasury queries and mutations
│   ├── types/                         # TypeScript definitions
│   │   └── domain/treasury.ts          # Treasury domain types
│   ├── validations/                   # Zod schemas
│   └── utils/                         # Utility functions
├── proxy.ts                           # Protected route checks
├── next.config.ts                     # Next.js configuration
├── tailwind.config.js                 # Tailwind CSS config
├── components.json                    # shadcn/ui config
├── Dockerfile                         # Docker configuration
└── package.json                       # Dependencies & scripts
```

## 📚 Documentation

- [Documentation index](./docs/README.md)
- [Getting started](./docs/getting-started.md)
- [Architecture](./docs/architecture.md)
- [API integration](./docs/api-integration.md)
- [Treasury implementation plan](../PLAN-TESORERIA-CAJAS.md)

## 🤝 Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the repository contribution
workflow.

### Development Workflow

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/your-feature`
3. **Make** your changes following the established patterns
4. **Test** your changes thoroughly
5. **Commit** with conventional commits: `git commit -m "feat: add new feature"`
6. **Push** to your branch: `git push origin feature/your-feature`
7. **Create** a Pull Request

### Code Standards

- **TypeScript**: Strict mode enabled, no `any` types
- **ESLint**: Follow all linting rules (configured for enterprise standards)
- **Formatting**: Follow the formatting already used in the touched files
- **Components**: PascalCase, `.tsx` extension
- **Hooks**: camelCase, `use` prefix
- **Utilities**: camelCase, `.ts` extension
- **Types**: All components and functions must be fully typed
- **Naming**: Use descriptive names, avoid abbreviations

### Commit Convention

This project follows [Conventional Commits](https://conventionalcommits.org/):

```
type(scope): description

Types:
- feat: New features
- fix: Bug fixes
- docs: Documentation
- style: Code style changes
- refactor: Code refactoring
- test: Testing
- chore: Maintenance
- perf: Performance improvements
- deps: Dependency updates

Scopes:
- api: API services and clients
- components: UI components
- hooks: Custom React hooks
- types: TypeScript definitions
- utils: Utility functions
- docs: Documentation
```

### Pull Request Guidelines

- Include a clear description of changes
- Reference related issues with `Fixes #issue-number`
- Run `npm run lint` and `npm run typecheck`; this frontend currently has no test script
- Update documentation if needed
- Follow the established code patterns
- Keep PRs focused on a single feature/fix

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Developed by**: Renzo O. Gorosito
**Version**: 1.1.0
**Last Reviewed**: 2026-12-02
