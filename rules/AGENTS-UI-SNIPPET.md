## UI & Design System Rules

> 将以下内容直接粘贴到项目的 `AGENTS.md`、`CLAUDE.md` 或 `.cursorrules` 中。

- **Read `DESIGN.md` first**: Before creating or modifying any UI component, layout, or stylesheet, read `DESIGN.md` and strictly follow its token, spacing, typography, and restraint rules.
- **Semantic tokens only**: Never hardcode `#hex`, `rgb()`, or `hsl()` colors in feature components or pages. Always use semantic CSS variables from `theme.css` (and verify both light and dark themes).
- **Compose primitives, don't reinvent**: Always reuse shared components from the UI primitive layer (`src/ui/` or `components/ui/`). Never invent new button heights, border radii, or focus ring styles inside feature pages.
- **Fix once at the shared layer**: Prefer deleting and fixing a class of UI issue at the shared token/primitive layer rather than adding `!important` or one-off inline style patches.
- **Restraint by default**: Keep 85%+ of the screen neutral grayscale and whitespace. At most one primary CTA button per screen/dialog. Use subtle alpha borders (`color-mix()`) over heavy drop shadows. Never add decorative gradients or unnecessary icons.
- **Verify all states**: Every interactive element must handle resting, hover, active, focus-visible, disabled, loading, empty, and error states cleanly.
- **Run UI guardrails**: After any frontend/UI change, run `node scripts/check-ui.mjs` and resolve all violations before finishing.
