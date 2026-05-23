import { NextRequest, NextResponse } from "next/server";
import { getBalance } from "@/lib/credits";

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email");
  if (!email) return NextResponse.json({ error: "email required" }, { status: 400 });

  const amount = await getBalance(email);
  return NextResponse.json({ amount });
}
