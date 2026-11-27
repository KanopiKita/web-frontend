# AGENTS.md — src/providers

Client-side providers for the application shell.

## Do

- Mark client providers with `'use client'`.
- Create the `QueryClient` inside a `useState` initializer so each request gets a stable client.
- Compose providers in `src/components/Providers.tsx`.
- Keep provider defaults explicit: `staleTime`, retry policy, window focus behavior.

## Don't

- Do not fetch data inside a provider.
- Do not store session or API data in a provider.
- Do not create a global Zustand store here; use per-feature stores when needed.
- Do not import server-only modules into client providers.
