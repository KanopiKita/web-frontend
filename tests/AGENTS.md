# AGENTS.md — tests

Node-based unit tests. There is no browser E2E suite yet.

## Do

- Use `node:test` and `node:assert/strict`.
- Name files `*.test.ts`.
- Test pure logic: schemas, error mapping, redirects, formatters, session storage.
- Mock `window`, `document`, and storage explicitly when testing browser helpers.
- Keep tests deterministic and independent.

## Don't

- Do not hit real external services, production APIs, or a real database.
- Do not depend on test order.
- Do not import client-only code without providing the necessary browser mocks.
- Do not commit skipped tests unless the reason is documented.
