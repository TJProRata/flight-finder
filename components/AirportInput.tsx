"use client";

import { useState, useRef, useEffect, useCallback } from "react";

type Airport = { iata: string; name: string; city: string };

export default function AirportInput({
  label,
  placeholder,
  value,
  onSelect,
}: {
  label: string;
  placeholder: string;
  value: string;
  onSelect: (iata: string, display: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Airport[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchAirports = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/airports?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setResults(data);
        setOpen(true);
      }
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  function handleInput(val: string) {
    setQuery(val);
    if (value) onSelect("", "");
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchAirports(val), 250);
  }

  function handleSelect(airport: Airport) {
    const display = `${airport.iata} - ${airport.name}`;
    setQuery(display);
    onSelect(airport.iata, display);
    setOpen(false);
  }

  return (
    <div ref={wrapperRef} className="relative flex-1">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        type="text"
        placeholder={placeholder}
        value={query}
        onChange={(e) => handleInput(e.target.value)}
        onFocus={() => results.length > 0 && setOpen(true)}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-900 placeholder-gray-400"
      />
      {loading && (
        <div className="absolute right-3 top-9 text-gray-400 text-sm">...</div>
      )}
      {open && results.length > 0 && (
        <ul className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {results.map((airport) => (
            <li
              key={airport.iata}
              onClick={() => handleSelect(airport)}
              className="px-4 py-3 hover:bg-blue-50 cursor-pointer text-sm text-gray-800"
            >
              <span className="font-semibold">{airport.iata}</span>
              {" - "}
              {airport.name}
              {airport.city && (
                <span className="text-gray-500"> ({airport.city})</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
