import { NextRequest, NextResponse } from "next/server";
import { getBalance, deductBalance } from "@/lib/credits";
import { createAdminClient } from "@/lib/supabase-admin";

const FASHN_BASE = "https://api.fashn.ai/v1";

async function pollStatus(id: string): Promise<string> {
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 2000));

    const res = await fetch(`${FASHN_BASE}/status/${id}`, {
      headers: { Authorization: `Bearer ${process.env.FASHN_API_KEY}` },
    });

    if (!res.ok) throw new Error("상태 조회 실패");

    const data = await res.json();

    if (data.status === "completed") return data.output[0] as string;
    if (data.status === "failed") throw new Error(data.error ?? "피팅 처리 실패");
  }

  throw new Error("피팅 처리 시간 초과");
}

export async function POST(req: NextRequest) {
  const { memberId, memberPhotoUrl, outfitId, outfitImageUrl, email, mode } =
    await req.json();

  if (!memberId || !memberPhotoUrl || !outfitId || !outfitImageUrl || !email) {
    return NextResponse.json({ error: "필수 파라미터가 누락되었습니다." }, { status: 400 });
  }

  const isFast = mode !== "quality_max";
  const cost   = isFast ? 250 : 450;

  const balance = await getBalance(email);
  if (balance < cost) {
    return NextResponse.json({ error: "잔액이 부족합니다." }, { status: 402 });
  }

  const runRes = await fetch(`${FASHN_BASE}/run`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.FASHN_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(
      isFast
        ? {
            model_name: "tryon-v1.6",
            inputs: {
              model_image:   memberPhotoUrl,
              garment_image: outfitImageUrl,
              category:      "auto",
            },
          }
        : {
            model_name: "tryon-max",
            inputs: {
              model_image:     memberPhotoUrl,
              product_image:   outfitImageUrl,
              generation_mode: "quality",
            },
          }
    ),
  });

  if (!runRes.ok) {
    const err = await runRes.text();
    return NextResponse.json({ error: `fashn.ai 요청 실패: ${err}` }, { status: 500 });
  }

  const { id } = await runRes.json();

  let resultUrl: string;
  try {
    resultUrl = await pollStatus(id);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "처리 실패" },
      { status: 500 }
    );
  }

  const supabase = createAdminClient();
  const { error: historyError } = await supabase.from("history").insert({
    email,
    type: "fitting",
    member_id: memberId,
    outfit_id: outfitId,
    result_url: resultUrl,
    credits_used: 1,
  });
  if (historyError) {
    console.error("[history insert error]", historyError.message, historyError.details);
  }

  await deductBalance(email, cost);

  return NextResponse.json({ resultUrl });
}
