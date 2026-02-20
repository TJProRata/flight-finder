"use client";

import { useState } from "react";
import AirportInput from "@/components/AirportInput";
import FlightResults from "@/components/FlightResults";
import { FlightOffer } from "@/lib/amadeus";

function getTomorrow(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

export default function Home() {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState(getTomorrow());
  const [flights, setFlights] = useState<FlightOffer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!origin || !destination) return;

    setLoading(true);
    setError(null);
    setFlights([]);
    setSearched(true);

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ origin, destination, date }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Search failed");
      } else {
        setFlights(data);
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Flight Finder</h1>
          <p className="text-gray-500 mt-2">
            Search the cheapest flights across US airports
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8"
        >
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <AirportInput
              label="From"
              placeholder="City or airport"
              value={origin}
              onSelect={(iata) => setOrigin(iata)}
            />
            <AirportInput
              label="To"
              placeholder="City or airport"
              value={destination}
              onSelect={(iata) => setDestination(iata)}
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={getTomorrow()}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-900"
              />
            </div>
            <button
              type="submit"
              disabled={!origin || !destination || loading}
              className="px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              {loading ? "Searching..." : "Search Flights"}
            </button>
          </div>
        </form>

        <FlightResults
          flights={flights}
          loading={loading}
          error={error}
          searched={searched}
        />
      </div>
    </main>
  );
}
