import { NextRequest, NextResponse } from "next/server";
import { getBalance, deductBalance } from "@/lib/credits";
import { createAdminClient } from "@/lib/supabase-admin";

const POSE_PROMPTS: Record<string, string> = {
  finger_heart:
    "Change ONLY the hand pose to a finger heart gesture (cross index finger and thumb to make a small heart). Keep the face, expression, hairstyle, clothing, body position, and background completely unchanged. Kpop idol natural result.",
  v_sign:
    "Change ONLY the hand pose to a V-sign (peace sign, two fingers raised). Keep the face, expression, hairstyle, clothing, body position, and background completely unchanged. Kpop idol natural result.",
  hands_together:
    "Change ONLY the hand pose to hands clasped together in front of the chest. Keep the face, expression, hairstyle, clothing, body position, and background completely unchanged. Kpop idol natural result.",
  power_stance:
    "Change ONLY the body stance to a confident power pose with hands on hips. Keep the face, expression, hairstyle, clothing, and background completely unchanged. Kpop idol natural result.",
  chin_rest:
    "Change ONLY the pose to one hand gently resting under the chin in a cute/elegant pose. Keep the face, expression, hairstyle, clothing, body, and background completely unchanged. Kpop idol natural result.",
};

export async function POST(req: NextRequest) {
  const { memberId, memberPhotoUrl, poseType, poseReferenceUrl, email } = await req.json();

  if (!memberId || !memberPhotoUrl || !email) {
    return NextResponse.json({ error: "필수 파라미터가 누락되었습니다." }, { status: 400 });
  }

  if (!poseType && !poseReferenceUrl) {
    return NextResponse.json(
      { error: "poseType 또는 poseReferenceUrl 중 하나가 필요합니다." },
      { status: 400 }
    );
  }

  const balance = await getBalance(email);
  if (balance < 380) {
    return NextResponse.json({ error: "잔액이 부족합니다." }, { status: 402 });
  }

  let mainBuffer: ArrayBuffer;
  try {
    const imgRes = await fetch(memberPhotoUrl);
    if (!imgRes.ok) throw new Error("멤버 이미지 다운로드 실패");
    mainBuffer = await imgRes.arrayBuffer();
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "이미지 다운로드 실패" },
      { status: 400 }
    );
  }

  let refBuffer: ArrayBuffer | null = null;
  if (poseReferenceUrl) {
    try {
      const refRes = await fetch(poseReferenceUrl);
      if (!refRes.ok) throw new Error("포즈 참고 이미지 다운로드 실패");
      refBuffer = await refRes.arrayBuffer();
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "참고 이미지 다운로드 실패" },
        { status: 400 }
      );
    }
  }

  const prompt = poseReferenceUrl
    ? "Change ONLY the pose to match the pose shown in the reference image. Keep the face, expression, hairstyle, clothing, skin tone, and background completely unchanged. Kpop idol natural result."
    : (POSE_PROMPTS[poseType] ?? `Change ONLY the pose to ${poseType}. Keep everything else completely unchanged. Kpop idol natural result.`);

  const formData = new FormData();
  formData.append("model", "gpt-image-2");
  formData.append(
    "image[]",
    new Blob([mainBuffer], { type: "image/png" }),
    "main.png"
  );
  if (refBuffer) {
    formData.append(
      "image[]",
      new Blob([refBuffer], { type: "image/png" }),
      "reference.png"
    );
  }
  formData.append("prompt", prompt);
  formData.append("size", "1024x1024");
  formData.append("quality", "high");
  formData.append("n", "1");

  let resultUrl: string;
  try {
    const openaiRes = await fetch("https://api.openai.com/v1/images/edits", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: formData,
    });

    if (!openaiRes.ok) {
      const err = await openaiRes.text();
      return NextResponse.json({ error: `OpenAI 요청 실패: ${err}` }, { status: 500 });
    }

    const result = await openaiRes.json();
    const item = result?.data?.[0];
    if (!item) throw new Error("OpenAI 응답에 이미지 데이터가 없습니다.");

    if (item.url) {
      resultUrl = item.url;
    } else if (item.b64_json) {
      resultUrl = `data:image/png;base64,${item.b64_json}`;
    } else {
      throw new Error("결과 이미지 URL을 찾을 수 없습니다.");
    }
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "처리 실패" },
      { status: 500 }
    );
  }

  const supabase = createAdminClient();
  const { error: historyError } = await supabase.from("history").insert({
    email,
    type: "pose_gpt",
    member_id: memberId,
    result_url: resultUrl,
    credits_used: 1,
  });
  if (historyError) {
    console.error("[history insert error]", historyError.message);
  }

  await deductBalance(email, 380);

  return NextResponse.json({ resultUrl });
}
