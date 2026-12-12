# Anjuman-e-Falah-o-Behbood-e-Jattan Karachi — React migration

This is a separate migration branch. The live `main` branch is intentionally unchanged.

## Stage 1 included
- React 19 + Vite project foundation.
- Original website preserved byte-for-byte at `public/legacy.html`.
- React mounts the preserved site through a compatibility bridge, retaining the existing design, Urdu text, Supabase browser integration, membership application and tracking, admin portal, certificate verification, and public content handlers while native React conversion is staged.
- The browser uses the existing Supabase publishable key only. Never place a service-role key in frontend code.

## Run locally
```bash
npm install
npm run dev
```

## Build and preview
```bash
npm run build
npm run preview
```

## Current status
**Stage 1 — React/Vite foundation and compatibility bridge.** The original UI and event handlers are still hosted within React; the individual page sections have not yet been rewritten as native React components. A real browser acceptance test and production build check are still required. Do not switch the production Cloudflare Worker to this branch until those checks pass.

The original `main` branch and live site have not been changed.