import { searchFlights } from "@/lib/amadeus";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { origin, destination, date } = body;

    if (!origin || !destination || !date) {
      return NextResponse.json(
        { error: "Missing required fields: origin, destination, date" },
        { status: 400 }
      );
    }

    const offers = await searchFlights(origin, destination, date);
    return NextResponse.json(offers);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
