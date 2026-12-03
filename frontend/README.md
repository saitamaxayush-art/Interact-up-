# InteractUp frontend

Next.js 16 (App Router), React 19, Tailwind CSS 4, Motion, Lenis, React Three Fiber.

| Path | What's in it |
|---|---|
| `src/app/` | Routes |
| `src/components/` | Design system, motion, 3D, page sections |
| `src/lib/data/`, `src/lib/actions/` | Server-side reads and writes |
| `src/lib/supabase/` | Supabase clients and generated database types |
| `src/proxy.ts` | Session refresh |

```bash
npm install
npm run dev     # local development
npm run build   # production build
npm run lint
```

Environment variables are listed in `.env.example`. Database setup lives in [`../backend`](../backend/README.md).
