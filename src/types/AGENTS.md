# AGENTS.md — src/types

Shared TypeScript types used by more than one feature.

## Do

- Keep shared domain types here only when they are genuinely cross-feature.
- Prefer feature-local types in `src/features/<domain>/types/index.ts`.
- Mirror backend contracts accurately.
- Use `unknown` instead of `any` when a payload is not known yet.
- Put component props for feature components in the feature's `types/index.ts`, not here.

## Don't

- Do not add runtime logic, functions, or React components here.
- Do not duplicate API envelope types; use `src/libs/api/types.ts`.
- Do not add a type only used by one feature; keep it local to that feature.
