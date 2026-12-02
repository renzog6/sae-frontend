# API integration

The frontend talks to the SAE NestJS backend through `ApiClient`, a wrapper
around native `fetch`.

## Configuration

Set these values in the ignored `.env.local` file:

```env
API_URL=http://localhost:3305/api
NEXT_PUBLIC_API_URL=http://localhost:3305/api
NEXTAUTH_URL=http://localhost:3003
NEXTAUTH_SECRET=<locally-generated-secret>
```

`API_URL` is used by server-side requests and `NEXT_PUBLIC_API_URL` by browser
requests. Both should include the backend `/api` prefix.

## Authentication and requests

`lib/api/auth.ts` configures NextAuth's credentials provider and calls the
backend login endpoint. `ApiClient` attaches the access token from the NextAuth
session when available. On a 401 response it attempts one token refresh and
retries the request; if refresh fails, it signs the user out.

Use `ApiClient` for non-standard requests and `BaseApiService` for common CRUD
operations. It unwraps individual `{ data }` responses and returns paginated
responses as `{ data, meta }`.

```ts
import { CompaniesService } from "@/lib/api/companies/companies.service";

const page = await CompaniesService.getAll({ page: 1, limit: 20 });
const company = await CompaniesService.getById(1);
```

`createApiHooks` provides TanStack Query hooks for services; the companies
service exports `useCompanies`, `useCompanyById`, and mutation hooks.

## File uploads and downloads

Use `ServerFilesService` and pass `FormData` through `ApiClient`. The client
does not set `Content-Type` for `FormData`, allowing the browser to provide the
multipart boundary.

```ts
import { ServerFilesService } from "@/lib/api/server-files/server-files.service";

await ServerFilesService.upload({
  file,
  entityType: "EMPLOYEE",
  entityId: 1,
  description: "Employment document",
});
```

Supported entity types are `EMPLOYEE` and `COMPANY`. The backend enforces file
size, MIME type, and extension limits. Use `downloadById` or `preview` on
`ServerFilesService` to download or open a file.

Reports are downloaded through `ReportsService.generate`:

```ts
import { ReportFormat, ReportType } from "@/lib/types/domain/report";
import { ReportsService } from "@/lib/api/reports/reports.service";

await ReportsService.generate({
  reportType: ReportType.EMPLOYEE_LIST,
  format: ReportFormat.XLSX,
  filter: { status: "ACTIVE" },
  title: "Employee list",
});
```

## OpenAPI types

After changing the backend API contract, export the backend OpenAPI document,
then regenerate the frontend types:

```sh
# In sae-backend
npm run openapi:export

# In sae-frontend
npm run openapi:types
```

The generated types are written to `lib/api/schema.d.ts`.
