import { NextRequest, NextResponse } from "next/server";
import { addBalance, getBalance } from "@/lib/credits";

function authorized(password: string) {
  return password === process.env.ADMIN_PASSWORD;
}

export async function POST(req: NextRequest) {
  try {
    const { email, amount, adminPassword } = await req.json();

    if (!authorized(adminPassword)) {
      return NextResponse.json({ error: "인증 실패" }, { status: 401 });
    }
    if (!email || typeof amount !== "number" || amount <= 0) {
      return NextResponse.json({ error: "올바른 이메일과 금액을 입력하세요." }, { status: 400 });
    }

    await addBalance(email, amount);
    const balance = await getBalance(email);

    return NextResponse.json({ success: true, balance });
  } catch (e) {
    const message = e instanceof Error ? e.message : "서버 오류";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// 비밀번호 검증용
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams.get("p") ?? "";
  if (!authorized(p)) {
    return NextResponse.json({ error: "인증 실패" }, { status: 401 });
  }
  return NextResponse.json({ ok: true });
}
