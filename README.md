# EK-Academy

EK-Academy is a language-learning marketplace built as a Next.js frontend and NestJS modular monolith.

## Requirements

- Node.js 22 or newer
- npm 10 or newer (workspace and lockfile strategy)
- PostgreSQL 15 or newer

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure `backend/.env` using `backend/.env.example`.
3. Generate Prisma Client:

   ```bash
   npm run db:generate
   ```

4. Start development:

   ```bash
   npm run dev
   ```

## Quality checks

```bash
npm test
npm run lint
npm run build
npx tsc -p backend/tsconfig.json --noEmit
npx tsc -p frontend/tsconfig.json --noEmit
```

## Database safety

Do not run destructive migrations or reset commands against a populated database. Migration history is intentionally not applied until the configured PostgreSQL database is available for schema inventory and safe migration baseline generation.

## Documentation

- `docs/audit/MASTER_AUDIT.md`
- `docs/audit/REMEDIATION_PLAN.md`
- `docs/audit/PROGRESS.md`
