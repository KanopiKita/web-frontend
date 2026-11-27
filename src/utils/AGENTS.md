# AGENTS.md — src/utils

Pure, framework-free helpers.

## Do

- Keep functions deterministic and side-effect free, except explicit browser helpers such as CSV download.
- Use camelCase file names (`format.ts`, `csv.ts`).
- Handle `null`, `undefined`, empty string, and invalid dates/numbers safely.
- Add unit tests for formatting, parsing, and CSV escaping.
- Write comments in English.

## Don't

- Do not import React, MUI, Next.js, or feature modules.
- Do not call APIs from utilities.
- Do not add business-specific rules here; put them in the owning feature.
- Do not reintroduce duplicated CSV or date formatting in pages.
