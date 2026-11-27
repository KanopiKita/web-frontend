# API Layer

## Client components

```ts
import { apiClient } from '@/libs/api'

const trees = await apiClient.get<Tree[]>('/trees')
const page = await apiClient.getPaginated<Tree>('/trees', { params: { page: 1, limit: 20 } })
```

`apiClient` attaches the bearer token, adds an idempotency key for mutations, rotates the access token once on `401`, and throws `ApiError`.

## Server Components / Server Actions

```ts
import { serverApiClient } from '@/libs/api/apiServerClient'

const tree = await serverApiClient.get<Tree>(`/trees/${id}`, { token })
```

Do not import `apiServerClient` from a client component. It imports `server-only` on purpose.

## Envelope types

- `ApiSuccess<T>`: `{ data, meta?, error: null }`
- `ApiPaginated<T>`: `{ data: T[], meta: { page, limit, total, total_pages } }`
- `ApiErrorResponse`: `{ data: null, error: { code, message, details? } }`

## Rules

- Feature modules own their endpoint functions and DTO types.
- Components do not call Axios directly.
- TanStack Query owns server-state caching. This layer only handles transport.
- Comments are written in English.
