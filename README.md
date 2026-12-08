# Paris Study Spots

A directory of study spots in Paris with reviews, crowd check-ins, and search. Built with Next.js, Prisma 7, and PostgreSQL.

## Requirements

- Node.js 20 or newer
- Docker Desktop with Docker Compose

## Set up from a fresh clone

Run these commands from the project root:

```bash
docker compose up -d
cp .env.example .env
npm ci
npx prisma migrate deploy
npm run reset-data
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000).

The local PostgreSQL connection is configured in `.env.example`. The `.env` file contains local settings and should not be committed. `npm run reset-data` repopulates the database from the seed JSON files in `data/`.

## Development

Start PostgreSQL and create the local environment file once:

```bash
docker compose up -d
cp .env.example .env
```

Install dependencies and apply migrations:

```bash
npm ci
npx prisma migrate deploy
npm run reset-data
```

Start the development server:

```bash
npm run dev
```

For schema changes during development, create and apply a migration with:

```bash
npm run db:migrate -- --name describe-your-change
```

## Useful commands

```bash
npm run lint          # Lint the project
npm run build         # Build the production app
npm start             # Serve the production build
npx prisma studio     # Browse the local database
npm run reset-data    # Reset and reseed the database
```

## Database notes

The Docker Compose service runs PostgreSQL locally on `127.0.0.1:5432` and stores its data in a named volume. Prisma schema and committed migrations are in `prisma/`; the generated client is written to `generated/` and is not committed.
