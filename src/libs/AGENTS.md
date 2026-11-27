# AGENTS.md — src/libs

Shared infrastructure. No React and no feature-specific business logic.

## Do

- Keep transport concerns here: HTTP clients, API envelope types, error normalization, config, and session persistence.
- Use `src/libs/api/apiClient.ts` for browser requests.
- Use `src/libs/api/apiServerClient.ts` for Server Components, Server Actions, and Route Handlers.
- Keep the client/server split explicit.
- Use `src/libs/auth/session.ts` for token storage helpers.
- Add tests for pure helpers such as envelope parsing and error normalization.

## Don't

- Do not import React, MUI, or Next.js UI components.
- Do not add domain endpoints here. Put them in `src/features/<domain>/api.ts`.
- Do not hardcode base URLs. Use `src/libs/api/config.ts`.
- Do not import `server-only` modules from client code.
- Do not put business rules or validation schemas here unless they are truly cross-feature.
- Do not add new code to the legacy `src/libs/apiClient.ts`; migrate callers instead.

Read `src/libs/api/README.md` before changing the API layer.
