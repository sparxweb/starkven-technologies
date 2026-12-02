import { NextResponse } from "next/server";
import { getInrExchangeRates } from "@/lib/currency/exchange-rates";

export async function GET() {
  const snapshot = await getInrExchangeRates();
  return NextResponse.json(snapshot, {
    status: 200,
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
    },
  });
}
