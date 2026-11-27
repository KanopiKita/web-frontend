# AGENTS.md — src/components

Shared presentation components used across features.

## Do

- Use `components/ui/DataTable` for simple read-only lists.
- Use TanStack Table when sorting, filtering, pagination, or column management is required.
- Use `StatusChip` for domain status labels and tones.
- Keep components presentational and reusable.
- Accept data and callbacks through typed props.
- Use MUI components and existing theme tokens.
- Keep accessibility intact: labels, `aria-*`, keyboard behavior, focus states.
- Put feature-specific shared components in `src/features/<domain>/components/` instead.
- Wrap vendored Materialize components here if the app needs a stable API.

## Don't

- Do not call APIs from shared components.
- Do not embed feature business rules, redirects, or session persistence.
- Do not import from `src/features/*` internals.
- Do not hardcode new hex colors; use theme values or existing tokens.
- Do not modify `src/@core`, `src/@menu`, or `src/@layouts` to customize a shared component.

## Naming

- TSX files use PascalCase (`AuthShell.tsx`, `DataTable.tsx`).
- Non-TSX helper files use camelCase.
