# HAMOS Frontend — mandatory project instructions

Before planning or changing any frontend work, read `DESIGN.md` and `src/common/DESIGN.md` in full. Do not implement UI before reading them.

- Explicit user instructions take precedence over upstream Apple references.
- Reuse the `HM-*` components exported from `src/common/index.ts`.
- Import Ant Design only inside `src/common`; add a typed `HM-*.tsx` wrapper there when needed.
- Keep shared theme tokens in `src/common/hm-theme.ts` and styles in `src/common/hm-components.css`.
- Primary is HAMO$ pale green, all UI text is 14px, and surfaces use Apple-inspired Liquid Glass. Never restore default Apple/Ant Design blue.
- Prefer `HMDrawer` for create/edit/details/settings/filter flows and `HMConfirmDrawer` for destructive confirmations. Do not add modal forms or `window.confirm`.
- Keep business-specific forms, charts and API calls in feature folders; common components must remain generic.
- Shared application state uses Redux Toolkit in `src/store` and typed `useAppDispatch`/`useAppSelector`. Keep form drafts and temporary Drawer state local. Never put passwords/cookies in Redux actions, state, persistence or DevTools.
- Preserve keyboard access, focus, validation, loading, dark mode and mobile usability.
- Run the production build, appropriate tests and changed interaction checks.

Scope: this frontend directory and descendants. Existing portfolio/login markup may be migrated when touched; do not redesign unrelated pages as part of a bounded dashboard task.
