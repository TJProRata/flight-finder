# Flight Finder

Search the cheapest flights across US airports. Built with Next.js, Tailwind CSS, and the Amadeus API.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Get a free Amadeus API key at [developers.amadeus.com](https://developers.amadeus.com). Create a self-service app to get your API key and secret.

3. Copy the env template and add your credentials:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your Amadeus API key and secret.

4. Run the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How it works

- Type a city or airport name in the From/To fields to get autocomplete suggestions (US airports)
- Date defaults to tomorrow, but you can change it
- Click "Search Flights" to find the cheapest options
- Results show price, airline, times, duration, and stops
- Click "Book Now" to open Google Flights with the same search

## Note

This app uses the Amadeus **test environment** (`test.api.amadeus.com`). Prices and availability are simulated test data. To get real flight data, you need Amadeus production API access.
