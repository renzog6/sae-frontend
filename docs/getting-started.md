# Getting started

## Requirements

- Node.js 24, as specified by `.nvmrc`.
- npm and Git.
- The SAE backend and its local test database running separately.

Do not use Docker for the local development workflow.

## Install

From the frontend repository:

```powershell
npm ci
Copy-Item .env.example .env.local
```

In Bash, use `cp .env.example .env.local` instead of `Copy-Item`.

Edit `.env.local` for the local services:

```env
NODE_ENV=development
API_URL=http://localhost:3305/api
NEXT_PUBLIC_API_URL=http://localhost:3305/api
NEXTAUTH_URL=http://localhost:3003
NEXTAUTH_SECRET=<generate-a-random-secret>
```

Generate a secret locally, then replace the placeholder:

```sh
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Do not commit `.env.local` or share its values.

## Run locally

Start the backend separately with `npm run start:dev` from `sae-backend`, then
start the frontend from `sae-frontend`:

```sh
npm run dev
```

The frontend is available at `http://localhost:3003`. The backend API defaults
to `http://localhost:3305/api`; verify it with
`http://localhost:3305/api/health`.

## Available frontend scripts

```sh
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
npm run openapi:types
```

There is currently no frontend test script in `package.json`.

## Next guides

- [Architecture](./architecture.md)
- [API integration](./api-integration.md)
- [Contributing](../CONTRIBUTING.md)
