const AMADEUS_BASE = "https://test.api.amadeus.com";

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  const res = await fetch(`${AMADEUS_BASE}/v1/security/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.AMADEUS_API_KEY!,
      client_secret: process.env.AMADEUS_API_SECRET!,
    }),
  });

  if (!res.ok) {
    throw new Error(`Amadeus auth failed: ${res.status} ${await res.text()}`);
  }

  const data = await res.json();
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  };
  return cachedToken.token;
}

export type FlightOffer = {
  id: string;
  price: number;
  currency: string;
  airline: string;
  flightNumber: string;
  departure: { iata: string; time: string };
  arrival: { iata: string; time: string };
  duration: string;
  stops: number;
  stopCodes: string[];
};

function parseDuration(iso: string): string {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  if (!match) return iso;
  const hours = match[1] || "0";
  const minutes = match[2] || "0";
  return `${hours}h ${minutes}m`;
}

function parseFlightOffers(data: Record<string, unknown>): FlightOffer[] {
  const dictionaries = data.dictionaries as Record<string, Record<string, string>> | undefined;
  const offers = (data.data as Array<Record<string, unknown>>) || [];

  return offers.map((offer) => {
    const price = offer.price as { total: string; currency: string };
    const itineraries = offer.itineraries as Array<{
      duration: string;
      segments: Array<{
        departure: { iataCode: string; at: string };
        arrival: { iataCode: string; at: string };
        carrierCode: string;
        number: string;
      }>;
    }>;
    const firstItinerary = itineraries[0];
    const segments = firstItinerary.segments;
    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1];

    const carrierCode = firstSegment.carrierCode;
    const airlineName =
      dictionaries?.carriers?.[carrierCode] || carrierCode;

    const stopCodes = segments.length > 1
      ? segments.slice(0, -1).map((s) => s.arrival.iataCode)
      : [];

    return {
      id: offer.id as string,
      price: parseFloat(price.total),
      currency: price.currency,
      airline: airlineName,
      flightNumber: `${carrierCode}${firstSegment.number}`,
      departure: {
        iata: firstSegment.departure.iataCode,
        time: firstSegment.departure.at,
      },
      arrival: {
        iata: lastSegment.arrival.iataCode,
        time: lastSegment.arrival.at,
      },
      duration: parseDuration(firstItinerary.duration),
      stops: segments.length - 1,
      stopCodes,
    };
  });
}

export async function searchFlights(
  origin: string,
  destination: string,
  date: string
): Promise<FlightOffer[]> {
  const token = await getAccessToken();
  const params = new URLSearchParams({
    originLocationCode: origin,
    destinationLocationCode: destination,
    departureDate: date,
    adults: "1",
    max: "5",
    currencyCode: "USD",
    nonStop: "false",
  });

  const res = await fetch(
    `${AMADEUS_BASE}/v2/shopping/flight-offers?${params}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Flight search failed: ${res.status} ${body}`);
  }

  const data = await res.json();
  const offers = parseFlightOffers(data);
  return offers.sort((a, b) => a.price - b.price);
}

export type AirportResult = {
  iata: string;
  name: string;
  city: string;
};

const airportCache = new Map<string, { data: AirportResult[]; expiresAt: number }>();

export async function searchAirports(keyword: string): Promise<AirportResult[]> {
  const cacheKey = keyword.toUpperCase();
  const cached = airportCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  const token = await getAccessToken();
  const params = new URLSearchParams({
    keyword,
    subType: "AIRPORT",
    "page[limit]": "10",
    countryCode: "US",
  });

  const res = await fetch(
    `${AMADEUS_BASE}/v1/reference-data/locations?${params}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Airport search failed: ${res.status} ${body}`);
  }

  const json = await res.json();
  const results: AirportResult[] = (json.data || []).map(
    (item: { iataCode: string; name: string; address: { cityName: string } }) => ({
      iata: item.iataCode,
      name: item.name,
      city: item.address?.cityName || "",
    })
  );

  airportCache.set(cacheKey, {
    data: results,
    expiresAt: Date.now() + 5 * 60 * 1000,
  });

  return results;
}
