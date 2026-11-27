# AGENTS.md — src/features

Domain modules. Each feature owns its API, types, schemas, hooks, components, and views.

## Structure

```text
features/<domain>/
  api.ts
  types/
    index.ts       # all domain types, including component props
  schemas.ts
  errors.ts        # optional feature error mapping
  queryKeys.ts     # optional
  lib.ts           # static domain data + pure domain helpers
  hooks/
    useXxx.ts
  components/
    SharedXxx.tsx
  views/
    XxxPage.tsx
```

## Do

- Keep `app/**/page.tsx` thin and render a feature view from here.
- Put page-specific composition in `views/`.
- Put reusable, feature-shared components in `components/`.
- Put all domain types in `types/index.ts`, including DTOs, models, form values, view models, and component props.
- Put TanStack Query logic in `hooks/use<Domain>.ts` (for example `useAuth.ts`).
- Put page/component orchestration in `hooks/use<Page>.ts` (for example `useLoginPage.ts`).
- Keep hooks free of JSX.
- Use the feature `api.ts` and the shared `apiClient`; never call Axios directly.
- Use TanStack Query for server state. For mutations that can update cached data immediately, use the shared `useOptimistic` hook from `src/hooks/useOptimistic.ts`.
- Use Zod schemas and React Hook Form for forms.
- Map backend error codes in the feature `errors.ts` when the feature needs custom messages.
- Keep `schemas.ts`, `errors.ts`, and `queryKeys.ts` as separate concerns; do not merge them into `lib.ts`.
- Put static domain data (menu items, filter options, labels) and pure domain helpers (for example `normalizeEmail`, `getUserAvatar`) in `lib.ts`.
- Keep comments in English.

## Don't

- Do not import another feature's internal components or hooks. Move shared code to `libs/` or `components/`.
- Do not add new calls to the legacy `KanopiApi` or `src/libs/apiClient.ts`.
- Do not put server state in Zustand.
- Do not create a single global "utils" or "store" dumping ground inside a feature.
- Do not mix page-specific components into `components/`; keep them in `views/`.
- Do not duplicate API envelope types. Reuse `src/libs/api/types.ts`.
- Do not export component prop types from component files; define them in `types/index.ts`.
- Do not put types in `lib.ts`; `lib.ts` is for data and pure helpers only.

## Example: auth

- `api.ts` — login and `/me` endpoints.
- `types/index.ts` — auth DTOs, form values, view props, and component props.
- `schemas.ts` — login validation.
- `errors.ts` — auth error message mapping.
- `queryKeys.ts` — TanStack query keys.
- `lib.ts` — login brand data and `normalizeEmail`.
- `hooks/useAuth.ts` — TanStack mutation/query only.
- `hooks/useLoginPage.ts` — form, session persistence, navigation.
- `components/AuthShell.tsx` — layout shared by auth pages.
- `components/LoginForm.tsx` — presentational login form.
- `views/LoginPage.tsx` — composition only.
