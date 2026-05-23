import { NextRequest, NextResponse } from "next/server";
import { getBalance, deductBalance } from "@/lib/credits";
import { createAdminClient } from "@/lib/supabase-admin";

const SEGMIND_WORKFLOW = "https://api.segmind.com/workflows/66721b60458d41fc488fa95d-v5";

async function pollResult(pollUrl: string): Promise<string> {
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 7000));

    const res = await fetch(pollUrl, {
      headers: { Authorization: `Bearer ${process.env.SEGMIND_API_KEY}` },
    });

    if (!res.ok) throw new Error("폴링 요청 실패");

    const result = await res.json();

    if (result.status === "COMPLETED") {
      const output = typeof result.output === "string"
        ? JSON.parse(result.output)
        : result.output;
      const url = output?.image ?? output?.url ?? output?.[0];
      if (!url) throw new Error("결과 이미지 URL을 찾을 수 없습니다.");
      return url as string;
    }

    if (result.status === "FAILED") {
      throw new Error(result.error ?? "헤어 컬러 처리 실패");
    }
  }

  throw new Error("헤어 컬러 처리 시간 초과");
}

export async function POST(req: NextRequest) {
  const { memberId, photoUrl, hairColor, email } = await req.json();

  if (!memberId || !photoUrl || !hairColor || !email) {
    return NextResponse.json({ error: "필수 파라미터가 누락되었습니다." }, { status: 400 });
  }

  const balance = await getBalance(email);
  if (balance < 380) {
    return NextResponse.json({ error: "잔액이 부족합니다." }, { status: 402 });
  }

  const runRes = await fetch(SEGMIND_WORKFLOW, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.SEGMIND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      face_image: photoUrl,
      hair_color: hairColor,
    }),
  });

  if (!runRes.ok) {
    const err = await runRes.text();
    return NextResponse.json({ error: `Segmind 요청 실패: ${err}` }, { status: 500 });
  }

  const { poll_url } = await runRes.json();
  if (!poll_url) {
    return NextResponse.json({ error: "poll_url을 받지 못했습니다." }, { status: 500 });
  }

  let resultUrl: string;
  try {
    resultUrl = await pollResult(poll_url);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "처리 실패" },
      { status: 500 }
    );
  }

  const supabase = createAdminClient();
  const { error: historyError } = await supabase.from("history").insert({
    email,
    type: "hair",
    member_id: memberId,
    hair_color: hairColor,
    result_url: resultUrl,
    credits_used: 1,
  });
  if (historyError) {
    console.error("[history insert error]", historyError.message, historyError.details);
  }

  await deductBalance(email, 380);

  return NextResponse.json({ resultUrl });
}
