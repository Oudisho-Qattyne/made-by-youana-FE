# made-by-youana-FE

React + Vite + TypeScript storefront for the "made by youana" handmade
bracelet shop. Tailwind CSS v4.

## Run locally

```bash
npm install
npm run dev        # http://127.0.0.1:5173, proxies /api and /media to :8000
npm run build      # tsc -b && vite build
npm run lint       # eslint, includes the module boundary rule
```

The Django API lives in a separate repo: made-by-youana-BE.

## Configuration

`VITE_API_BASE_URL` defaults to `/api` (proxied in dev). On Render set it to
the full API origin, e.g. `https://made-by-youana-api.onrender.com/api`.

## Deploy to Render (static site)

New -> Static Site, root directory empty, build command `npm ci && npm run
build`, publish directory `dist`, rewrite `/*` to `/index.html`. Set
`VITE_API_BASE_URL` before the build.

## Architecture

- `src/core` is shared code and imports no feature module.
- `src/modules` holds the features (`auth`, `catalog`, `cart`, `orders`,
  `admin`).
- Each module follows domain, infrastructure, application, presentation.
- ESLint (`eslint-rules/module-boundaries.js`) enforces the import rules.

Site name, logo, splash video, announcement, currency and delivery fee come
from `GET /api/site/` through `SiteProvider` in `src/core/infrastructure/site`.
