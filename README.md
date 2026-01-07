## Project Structure

- **apps/tracker-server** — Node.js server that collects analytics events
- **apps/tracker-client** — Lightweight browser script
- **apps/site** — Demo website to test the tracker integration
- **packages/shared** — Shared TypeScript types and utilities

## Prerequisites

- Node.js 20+
- pnpm 9+
- MongoDB instance (running and accessible)

### Installing pnpm

If you don't have pnpm installed:

```bash
npm install -g pnpm
```

## Installation

```bash
pnpm install
```

## Environment Setup

Create a `.env` file in `apps/tracker-server`:

```bash
PORT=8888
MONGODB_URI=mongodb://root:root@localhost:27017/?authSource=admin
MONGODB_DB=analytics
```

Adjust `MONGODB_URI` to match your MongoDB connection string.

## MongoDB (dev only, optional)

If you already use Docker in your environment, you can run a local MongoDB instance:

```bash
cd apps/tracker-server
docker compose up -d
```

## Development

Run all applications in development mode with hot reload:

```bash
pnpm dev
```

This starts:

- **tracker-server** on `http://localhost:8888`
- **site** on `http://localhost:50000`

## Production Build

Build all packages:

```bash
pnpm build
```

Start the server:

```bash
cd apps/tracker-server
pnpm start
```
