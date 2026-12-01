# Rafiei Academy — redesign preview (v2)

A standalone preview of the new public academy design: home, course list,
course page and course player. It is built separately from the main app and
does not change any existing page, route or data.

- Source: `src/v2/` (own Tailwind config: `tailwind.v2.config.ts`)
- Entry: `v2/index.html`, Vite config: `vite.v2.config.ts`
- Dev: `npx vite -c vite.v2.config.ts` (port 8081)
- Build: `npx vite build -c vite.v2.config.ts` → `dist-v2/`
- `vercel.json` only configures the Vercel preview deployment of this build.

Course data, numbers, reviews and videos are demo placeholders (`src/v2/data.ts`);
learning progress and notes are stored in the browser for the preview.
