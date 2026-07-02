# Travel Booking Demo

Individual traveler flight-price monitoring and booking assist. Northstar booking completed. Trip search: "Austin to Paris, 5 nights, starting July 30 to August 4, 1 adults, starting in the evening, budget $2,000".

Open `index.html` in a browser to use the demo travel experience.
This is now a React + Vite travel booking app.

## Run locally

Install dependencies, then start the frontend and backend:

```bash
pnpm install
```

Run the backend in one terminal:

```bash
pnpm start
```

Run the React UI in another terminal:

```bash
pnpm dev
```

The React UI runs on Vite, and the backend runs on port `3001`.

It includes:

- Expedia-style product tabs
- Roundtrip, one-way, and multi-city controls
- Working swap, search, and bundle interactions
- A chat assistant that responds to travel prompts
- Live flight search integration through Amadeus when credentials are available
- Backend car inventory endpoint for a real request/response flow

## API credentials

For live flight data, set:

```bash
AMADEUS_CLIENT_ID=your_client_id
AMADEUS_CLIENT_SECRET=your_client_secret
```

Without those credentials, the backend returns structured fallback flight offers so the app still works.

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
