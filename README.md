# Ai Influencer Studio

Create and manage AI influencers with consistent identity using local Stable Diffusion via ComfyUI.

## Quick Start

See [SETUP.md](./SETUP.md) for full installation instructions.

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

## Features

- Multi-influencer management with fixed seed + base prompt consistency
- Image generation via local ComfyUI REST API
- Scene presets & style presets
- Per-influencer galleries with tagging
- Dark luxury UI theme
- 100% local — no paid APIs

## Tech Stack

- Next.js 14 + Tailwind CSS
- SQLite via Prisma
- ComfyUI (localhost:8188)
- Local filesystem storage
