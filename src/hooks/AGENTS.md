# AGENTS.md — src/hooks

Generic hooks shared across features.

## Do

- Keep hooks reusable across domains. Feature-specific hooks belong in `src/features/<domain>/hooks/`.
- Use camelCase file names (`useDebouncedValue.ts`).
- Keep hooks free of JSX.
- Use TanStack Query for server state.
- Use the shared `useOptimistic` hook from `src/hooks/useOptimistic.ts` for mutations that can update the cache optimistically.
- Add tests for pure hook logic where practical.

## Don't

- Do not call APIs directly from a generic hook.
- Do not hand-roll optimistic cache updates in each feature; use the shared `useOptimistic` hook.
- Do not put a feature's business logic here; move it to the owning feature.
- Do not store API responses in local state or Zustand.
- Do not add a global store just to avoid passing props.
