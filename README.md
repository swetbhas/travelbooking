# Travel Booking Demo

This is now a React + Vite travel booking app.

## Run locally

Install dependencies, then start the app:

```bash
./scripts/install.sh
```

Run the app:

```bash
./scripts/run.sh
```

If local server ports are blocked, open the page directly:

```bash
./scripts/open-file.sh
```

Or use:

```bash
pnpm dev
```

The app runs on Vite.

If you prefer manual commands, make sure the bundled Node runtime is on your `PATH` first:

```bash
export PATH="/Users/sb/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH"
```

It includes:

- Expedia-style product tabs
- Roundtrip, one-way, and multi-city controls
- Working swap, search, and bundle interactions
- A chat assistant that responds to travel prompts

## GitHub Push

If you want to publish this folder to GitHub, run:

```bash
git init
git add .
git commit -m "Initial travel booking experience"
git branch -M main
git remote add origin git@github.com:YOUR_USER/YOUR_REPO.git
git push -u origin main
```

Or use the helper script:

```bash
chmod +x push-to-github.sh
./push-to-github.sh git@github.com:YOUR_USER/YOUR_REPO.git main
```
