# AGENTS.md — src/views

Legacy view layer kept during the migration to `src/features`.

## Do

- Treat these files as migration debt.
- Prefer moving logic into `src/features/<domain>/` when touching a page.
- When a view is fully migrated, update the route and delete the old view.

## Don't

- Do not add new pages or new business features here.
- Do not add new `KanopiApi` calls.
- Do not duplicate components that already exist in a feature module.
- Do not leave dead views after their route has moved.
