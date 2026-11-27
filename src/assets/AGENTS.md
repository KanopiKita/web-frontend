# AGENTS.md — src/assets

Static assets and generated icon output.

## Do

- Add source icons through the existing icon pipeline.
- Regenerate icons with `npm run build:icons` when adding icons.
- Keep asset names stable once referenced.

## Don't

- Do not edit `src/assets/iconify-icons/generated-icons.css` manually.
- Do not hand-edit generated SVG output.
- Do not import large assets into client bundles without need.
