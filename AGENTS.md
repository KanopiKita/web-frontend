# AGENTS.md — Kanopi Kita Web Frontend

This file is the contract for AI coding agents working in this repository. Read the nearest `AGENTS.md` first; a nested file overrides this one.

## Stack

- Next.js 16 App Router, React 19
- MUI 7 + Materialize admin template
- TanStack Query 5 for server state
- TanStack Table 9 for advanced/sortable data tables
- React Hook Form 7 + Zod 3 for forms
- Axios for HTTP
- Zustand for client/UI state only

## Architecture

- `src/app` is routing only. Keep `page.tsx` and `layout.tsx` thin.
- Domain code lives in `src/features/<domain>/`.
- Domain types live in `src/features/<domain>/types/index.ts`, including component props.
- Domain static data and pure helpers live in `src/features/<domain>/lib.ts`.
- Shared transport/config lives in `src/libs/`.
- Shared UI lives in `src/components/`.
- Shared pure helpers live in `src/utils/`.
- `src/views` is legacy and is being migrated into `src/features`.

## Do

- Keep `app/**/page.tsx` under roughly 60 lines. Compose feature views there.
- Put API calls, types, schemas, hooks, and components inside the owning feature.
- Put all domain types in `features/<domain>/types/index.ts`, including DTOs, models, form values, view models, and component props.
- Put static domain data (menus, filters, labels) and pure domain helpers in `features/<domain>/lib.ts`.
- Keep `schemas.ts`, `errors.ts`, `queryKeys.ts`, and `api.ts` as separate files; do not merge them into `lib.ts`.
- Use `apiClient` from `@/libs/api` for client-side calls.
- Use `serverApiClient` from `@/libs/api/apiServerClient` only in server code.
- Use TanStack Query for server state: `useQuery`, `useMutation`, `queryClient`.
- Use the shared `useOptimistic` hook for mutations that should update cached list/detail data immediately.
- Use Zustand only for client/UI state such as filters, dialogs, drafts, and sidebar state.
- Use React Hook Form with `zodResolver` for all forms.
- Use `ApiSuccess<T>`, `ApiPaginated<T>`, and `ApiError` from `@/libs/api`.
- Handle errors explicitly. Show user-facing messages and keep `ApiError.code` intact.
- Use `components/ui/DataTable` for simple lists. Use TanStack Table when sorting, filtering, pagination, or column management is required.
- Show loading, empty, and error states for every data view.
- Keep changes scoped to the requested slice. Do not refactor unrelated pages.
- Preserve the current visual design unless the task explicitly asks for a redesign.
- Write code comments in English.
- Run `npm run verify` before claiming the task is complete.

## Don't

- Do not add new methods or imports to the legacy `src/libs/apiClient.ts`. It is migration-only.
- Do not call `fetch` or `axios` directly from components, pages, or feature hooks.
- Do not store server state in Zustand or component state.
- Do not hand-roll optimistic cache updates per feature; use `useOptimistic` from `src/hooks/useOptimistic.ts`.
- Do not import `apiServerClient` or any `server-only` module from a client component.
- Do not create `middleware.ts`. Use `src/proxy.ts`.
- Do not modify `src/@core`, `src/@menu`, or `src/@layouts` unless absolutely necessary. Wrap or extend them instead.
- Do not edit generated files: `.next`, `src/assets/iconify-icons/generated-icons.css`, or generated icon SVG output.
- Do not add fake fallback data, placeholder users, or fabricated dates when the API returns empty.
- Do not swallow errors with empty `catch` blocks or `catch(() => [])`.
- Do not use `any` in new code. Use `unknown` and narrow it.
- Do not put types in `lib.ts`; types belong in `types/index.ts`.
- Do not export component prop types from component files; define them in `types/index.ts`.
- Do not merge schema validation, error mapping, or query keys into `lib.ts`.
- Do not hardcode API base URLs; use `src/libs/api/config.ts`.
- Do not hardcode new hex colors in feature components. Use theme tokens or existing palette values.
- Do not manually edit `package-lock.json`.
- Do not run `npm audit fix --force`.
- Do not mix a visual redesign with a refactor.

## Naming

- Non-TSX files: camelCase (`useAuth.ts`, `apiClient.ts`, `queryKeys.ts`).
- TSX files outside `app/`: PascalCase (`LoginPage.tsx`, `AuthShell.tsx`).
- Files inside `app/`: follow Next.js conventions (`page.tsx`, `layout.tsx`).
- React hooks start with `use`.

## Commands

```bash
npm run dev          # Next.js dev server on port 3001
npm run typecheck    # tsc --noEmit
npm run test:auth    # auth unit tests
npm run test:dashboard
npm run verify       # typecheck + tests + production build
npm run lint
```

## Definition of done

- The requested slice is implemented without unrelated rewrites.
- No new `any`, no swallowed errors, no fabricated data.
- Comments are in English.
- `npm run verify` passes.
- New pure logic has tests where practical.
- Relevant `AGENTS.md` rules were followed.
