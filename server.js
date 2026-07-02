import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const AMADEUS_BASE = 'https://test.api.amadeus.com';

async function getAmadeusToken() {
  const clientId = process.env.AMADEUS_CLIENT_ID;
  const clientSecret = process.env.AMADEUS_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  const body = new URLSearchParams();
  body.set('grant_type', 'client_credentials');
  body.set('client_id', clientId);
  body.set('client_secret', clientSecret);

  const response = await fetch(`${AMADEUS_BASE}/v1/security/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!response.ok) return null;
  return response.json();
}

async function fetchFlightOffers(params) {
  const token = await getAmadeusToken();
  if (!token?.access_token) return null;

  const url = new URL(`${AMADEUS_BASE}/v2/shopping/flight-offers`);
  url.searchParams.set('originLocationCode', params.origin);
  url.searchParams.set('destinationLocationCode', params.destination);
  url.searchParams.set('departureDate', params.departureDate);
  url.searchParams.set('adults', String(params.adults || 1));
  if (params.returnDate) url.searchParams.set('returnDate', params.returnDate);
  url.searchParams.set('currencyCode', params.currency || 'USD');
  url.searchParams.set('max', String(params.max || 6));

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });
  if (!response.ok) return null;
  return response.json();
}

app.get('/api/flights', async (req, res) => {
  const { origin, destination, departureDate, returnDate, adults = 1, currency = 'USD' } = req.query;
  if (!origin || !destination || !departureDate) {
    return res.status(400).json({ error: 'origin, destination, and departureDate are required' });
  }

  const data = await fetchFlightOffers({ origin, destination, departureDate, returnDate, adults, currency });
  if (!data?.data?.length) {
    return res.json({
      source: 'fallback',
      results: [
        { id: 'F1', airline: 'Northstar Air', price: 248, duration: '4h 12m', stops: 0 },
        { id: 'F2', airline: 'Blue Horizon', price: 291, duration: '4h 45m', stops: 1 },
        { id: 'F3', airline: 'Sunline', price: 319, duration: '3h 58m', stops: 0 },
      ],
    });
  }

  const results = data.data.slice(0, 6).map((offer) => ({
    id: offer.id,
    airline: offer.itineraries?.[0]?.segments?.[0]?.carrierCode || 'Airline',
    price: Number(offer.price?.total || 0),
    duration: offer.itineraries?.[0]?.duration || 'n/a',
    stops: Math.max((offer.itineraries?.[0]?.segments?.length || 1) - 1, 0),
  }));

  res.json({ source: 'amadeus', results });
});

app.get('/api/cars', (req, res) => {
  const { city = 'your area' } = req.query;
  res.json({
    source: 'inventory',
    results: [
      { id: 'C1', name: 'Compact', vendor: 'DriveNow', price: 44, city },
      { id: 'C2', name: 'SUV', vendor: 'Roadwise', price: 68, city },
      { id: 'C3', name: 'Luxury', vendor: 'Premier Wheels', price: 122, city },
      { id: 'C4', name: 'Electric', vendor: 'Volt Rent', price: 76, city },
    ],
  });
});

app.listen(3001, () => {
  console.log('API server running on http://localhost:3001');
});
