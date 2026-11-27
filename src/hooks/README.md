# Hooks

Shared hooks live here. Feature-specific hooks belong to `features/<domain>/hooks.ts`.

Conventions:

- File names use camelCase: `useDebouncedValue.ts`.
- A hook must not import page components.
- Do not call the API directly from a generic hook. Use a feature API module or a TanStack Query hook.
- Keep server state in TanStack Query, not in local `useState` or Zustand.
