"use client";

import { FlightOffer } from "@/lib/amadeus";
import FlightCard from "./FlightCard";

export default function FlightResults({
  flights,
  loading,
  error,
  searched,
}: {
  flights: FlightOffer[];
  loading: boolean;
  error: string | null;
  searched: boolean;
}) {
  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        <p className="mt-3 text-gray-500">Searching for flights...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
        <p className="text-red-700 font-medium">Something went wrong</p>
        <p className="text-red-500 text-sm mt-1">{error}</p>
        <p className="text-gray-500 text-sm mt-2">
          Please check your search and try again.
        </p>
      </div>
    );
  }

  if (searched && flights.length === 0) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 text-center">
        <p className="text-gray-700 font-medium">No flights found</p>
        <p className="text-gray-500 text-sm mt-1">
          Try different dates or airports. Some routes may not have availability
          on this date.
        </p>
      </div>
    );
  }

  if (flights.length === 0) return null;

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-900">
        {flights.length} flight{flights.length !== 1 ? "s" : ""} found
      </h2>
      {flights.map((flight, i) => (
        <FlightCard key={flight.id} flight={flight} isBest={i === 0} />
      ))}
    </div>
  );
}
