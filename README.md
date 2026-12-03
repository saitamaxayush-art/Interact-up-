# InteractUp redesign

An original redesign of [interactup.in](https://interactup.in) for Round 1 of the InteractUp National Hackathon: a free, student-led public speaking and leadership community in India.

Live site: https://interactup-redesign-ten.vercel.app

## Folders

| Folder | What's in it |
|---|---|
| [`frontend/`](frontend) | The Next.js 16 app: pages, 3D Speak Booth, motion and design system, plus the server code that talks to Supabase |
| [`backend/`](backend) | The Supabase side: database migrations, access rules, functions, seed data and [backend notes](backend/README.md) |
| [`docs/`](docs) | [Architecture](docs/ARCHITECTURE.md) and [design notes](docs/DESIGN.md) |

There is no separate backend server. Next.js Server Actions in `frontend/src/lib` run on Vercel and call Supabase.

## Run it locally

```bash
cd frontend
npm install
cp .env.example .env.local   # then fill in the two Supabase values
npm run dev
```

Then open http://localhost:3000. Without the Supabase values the site runs on built-in sample content.

## Deployment

Vercel builds `frontend/` on every push to `main` (region Mumbai, `bom1`). Environment variables are stored in the Vercel project settings, never in this repository.
