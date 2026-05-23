import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";

export async function GET() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("outfits")
    .select("*")
    .order("name");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const name = formData.get("name") as string | null;
  const category = formData.get("category") as string | null;
  const file = formData.get("file") as File | null;

  if (!name) return NextResponse.json({ error: "name is required" }, { status: 400 });

  const supabase = createAdminClient();

  let image_url = "";
  if (file && file.size > 0) {
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
    const buffer = await file.arrayBuffer();
    const { error: uploadError } = await supabase.storage
      .from("outfits-images")
      .upload(path, buffer, { contentType: file.type, cacheControl: "3600", upsert: false });
    if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 500 });
    const { data: urlData } = supabase.storage.from("outfits-images").getPublicUrl(path);
    image_url = urlData.publicUrl;
  }

  const { data, error } = await supabase
    .from("outfits")
    .insert({ name, category: category || null, image_url })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const { id, image_url } = await req.json();
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

  const supabase = createAdminClient();

  if (image_url) {
    const path = image_url.split("/outfits-images/").at(-1);
    if (path) await supabase.storage.from("outfits-images").remove([path]);
  }

  const { error } = await supabase.from("outfits").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
