# AGENTS.md — src/app

Next.js App Router. Routing, layouts, metadata, and server-side entry points only.

## Do

- Keep `page.tsx` and `layout.tsx` thin.
- Import a feature view/component and render it.
- Keep `metadata` and route-level configuration here.
- Read `searchParams` and pass values into client views.
- Keep server-only code in server components.

## Don't

- Do not put business logic, data fetching, or form state in `page.tsx`.
- Do not call `apiClient` from route files; use feature views or `apiServerClient` in server code.
- Do not create `middleware.ts`; the proxy lives at `src/proxy.ts`.
- Do not import browser-only modules into server components.
- Do not duplicate layout markup; compose shared layout components.

## Route groups

- `(blank-layout-pages)` — login, register, verify email.
- `(dashboard)` — authenticated dashboard pages.
- Keep route names stable unless the task explicitly asks for a rename.
