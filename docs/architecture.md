# Frontend architecture

The frontend is a modular Next.js App Router application. Its main flow is:

```text
App Router pages
  -> domain components and hooks
  -> API services
  -> ApiClient (native fetch)
  -> SAE NestJS API
```

## Main areas

- `app/`: routes, layouts, and the NextAuth route at
  `app/api/auth/[...nextauth]/route.ts`.
- `components/`: shared UI, forms, and domain components.
- `lib/api/`: `ApiClient`, `BaseApiService`, and domain services.
- `lib/hooks/`: TanStack Query hooks and shared API-hook helpers.
- `lib/types/`: shared API and domain types.
- `lib/validations/`: Zod schemas used by forms.
- `proxy.ts`: route protection and role checks.

## Request and state flow

Domain hooks call API services. Services use `BaseApiService` for common CRUD
operations or call `ApiClient` for domain-specific endpoints. `ApiClient` uses
the browser's `fetch`, attaches the NextAuth access token when available, and
attempts token refresh after a 401 response.

TanStack Query manages server data and cache invalidation. React state is used
for local UI state. Forms use React Hook Form with Zod validation.

## Authentication

NextAuth 4 uses the credentials provider and JWT sessions. `proxy.ts` protects
the configured application routes. The API client calls the backend refresh
endpoint after an expired access token; a failed refresh ends the session and
redirects to login.

## Conventions

- Keep route-specific rendering in `app/` and reusable UI in `components/`.
- Keep backend calls in `lib/api/` services; do not make Prisma/database calls
  from the frontend.
- Use the existing TanStack Query hooks and query keys when adding data flows.
- Keep API/domain types in `lib/types/` and form schemas in `lib/validations/`.
- See [API integration](./api-integration.md) for service and upload examples.
