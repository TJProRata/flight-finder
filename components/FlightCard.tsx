import { FlightOffer } from "@/lib/amadeus";

function formatTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function buildGoogleFlightsUrl(
  origin: string,
  dest: string,
  date: string
): string {
  const d = date.replace(/-/g, "-");
  return `https://www.google.com/flights?hl=en#flt=${origin}.${dest}.${d}`;
}

export default function FlightCard({
  flight,
  isBest,
}: {
  flight: FlightOffer;
  isBest: boolean;
}) {
  const depDate = flight.departure.time.split("T")[0];
  const stopsLabel =
    flight.stops === 0
      ? "Nonstop"
      : `${flight.stops} stop${flight.stops > 1 ? "s" : ""}${flight.stopCodes.length > 0 ? ` in ${flight.stopCodes.join(", ")}` : ""}`;

  return (
    <div
      className={`rounded-xl border p-5 ${
        isBest
          ? "border-blue-500 bg-blue-50 shadow-md"
          : "border-gray-200 bg-white"
      }`}
    >
      {isBest && (
        <div className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-2">
          Best Deal
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="text-sm text-gray-500 mb-1">
            {flight.airline} &middot; {flight.flightNumber}
          </div>
          <div className="flex items-center gap-3 text-lg font-semibold text-gray-900">
            <div className="text-center">
              <div>{formatTime(flight.departure.time)}</div>
              <div className="text-xs font-normal text-gray-500">
                {flight.departure.iata}
              </div>
            </div>
            <div className="flex flex-col items-center flex-1 min-w-[60px]">
              <div className="text-xs font-normal text-gray-400">
                {flight.duration}
              </div>
              <div className="w-full h-px bg-gray-300 my-1" />
              <div className="text-xs font-normal text-gray-400">
                {stopsLabel}
              </div>
            </div>
            <div className="text-center">
              <div>{formatTime(flight.arrival.time)}</div>
              <div className="text-xs font-normal text-gray-500">
                {flight.arrival.iata}
              </div>
            </div>
          </div>
          <div className="text-xs text-gray-400 mt-1">
            {formatDate(flight.departure.time)}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 sm:ml-6">
          <div className="text-2xl font-bold text-gray-900">
            ${flight.price.toFixed(0)}
          </div>
          <a
            href={buildGoogleFlightsUrl(
              flight.departure.iata,
              flight.arrival.iata,
              depDate
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            Book Now
          </a>
        </div>
      </div>
    </div>
  );
}
