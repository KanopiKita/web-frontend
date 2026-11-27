# AGENTS.md — src/@menu

Vendored vertical/horizontal menu implementation.

## Do

- Configure menus through the app's navigation/RBAC layer.
- Wrap or extend menu behavior outside this directory when possible.
- Keep changes minimal and documented.

## Don't

- Do not fork menu internals per role.
- Do not hardcode role checks inside the vendored menu components.
- Do not refactor this directory as part of an unrelated feature.
