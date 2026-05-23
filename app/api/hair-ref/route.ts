import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "file required" }, { status: 400 });

  const buffer = await file.arrayBuffer();
  const ext = file.name.split(".").pop() ?? "jpg";
  const fileName = `hair-ref-${Date.now()}.${ext}`;

  const supabase = createAdminClient();
  const { data, error } = await supabase.storage
    .from("hair-references")
    .upload(fileName, buffer, { contentType: file.type, upsert: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: urlData } = supabase.storage
    .from("hair-references")
    .getPublicUrl(data.path);

  return NextResponse.json({ url: urlData.publicUrl });
}
