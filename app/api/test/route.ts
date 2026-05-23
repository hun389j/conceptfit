import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase-admin'

export async function GET() {
  const supabase = createAdminClient()

  // history INSERT 테스트 (실제 스키마 기준)
  const { error: insertError } = await supabase.from('history').insert({
    email: 'test@test.com',
    type: 'fitting',
    member_id: null,
    outfit_id: null,
    result_url: 'https://test.example.com/test.png',
    credits_used: 1,
  })

  // history SELECT 테스트
  const { data: selectData, error: selectError } = await supabase
    .from('history')
    .select('*')
    .eq('email', 'test@test.com')
    .order('created_at', { ascending: false })
    .limit(3)

  return NextResponse.json({
    insert_ok: !insertError,
    insert_error: insertError?.message ?? null,
    insert_details: (insertError as Record<string, unknown> | null)?.details ?? null,
    select_ok: !selectError,
    select_error: selectError?.message ?? null,
    rows: selectData ?? [],
  })
}
