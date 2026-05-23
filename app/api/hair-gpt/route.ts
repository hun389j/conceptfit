import { NextRequest, NextResponse } from "next/server";
import { getBalance, deductBalance } from "@/lib/credits";
import { createAdminClient } from "@/lib/supabase-admin";

export async function POST(req: NextRequest) {
  const { memberId, memberPhotoUrl, hairColor, hairStyle, hairReferenceUrl, email } = await req.json();

  if (!memberId || !memberPhotoUrl || !email) {
    return NextResponse.json({ error: "필수 파라미터가 누락되었습니다." }, { status: 400 });
  }

  if (!hairColor && !hairStyle && !hairReferenceUrl) {
    return NextResponse.json(
      { error: "헤어 컬러, 스타일, 또는 레퍼런스 이미지 중 하나가 필요합니다." },
      { status: 400 }
    );
  }

  const balance = await getBalance(email);
  if (balance < 380) {
    return NextResponse.json({ error: "잔액이 부족합니다." }, { status: 402 });
  }

  let imageBuffer: ArrayBuffer;
  try {
    const imgRes = await fetch(memberPhotoUrl);
    if (!imgRes.ok) throw new Error("이미지 다운로드 실패");
    imageBuffer = await imgRes.arrayBuffer();
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "이미지 다운로드 실패" },
      { status: 400 }
    );
  }

  let refBuffer: ArrayBuffer | null = null;
  if (hairReferenceUrl) {
    try {
      const refRes = await fetch(hairReferenceUrl);
      if (!refRes.ok) throw new Error("레퍼런스 이미지 다운로드 실패");
      refBuffer = await refRes.arrayBuffer();
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "레퍼런스 이미지 다운로드 실패" },
        { status: 400 }
      );
    }
  }

  let prompt: string;
  if (refBuffer) {
    const colorNote = hairColor ? ` Also apply hair color: ${hairColor}.` : "";
    prompt = `Image 1 is the person. Image 2 is hair reference only. Apply the hair color and style from Image 2 to person in Image 1.${colorNote} Preserve absolutely unchanged from Image 1: face, facial features, skin tone, body, clothing, pose, background. Do not copy face or clothing from Image 2. Kpop idol natural result.`;
  } else {
    const parts: string[] = [];
    if (hairColor) parts.push(`color to ${hairColor}`);
    if (hairStyle) parts.push(`style to ${hairStyle}`);
    prompt = `Change ONLY the hair: ${parts.join(" and ")}. Preserve absolutely unchanged: face, facial features, skin tone, body, clothing, pose, background, lighting, identity. Do not alter the face in any way. Kpop idol natural result.`;
  }

  const formData = new FormData();
  formData.append("model", "gpt-image-2");
  formData.append(
    "image[]",
    new Blob([imageBuffer], { type: "image/png" }),
    "photo.png"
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
    type: "hair_gpt",
    member_id: memberId,
    hair_color: hairColor,
    result_url: resultUrl,
    credits_used: 1,
  });
  if (historyError) {
    console.error("[history insert error]", historyError.message);
  }

  await deductBalance(email, 380);

  return NextResponse.json({ resultUrl });
}
