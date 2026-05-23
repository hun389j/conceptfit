import { createBrowserClient } from "@supabase/ssr";

// 클라이언트 컴포넌트, API Route 모두에서 사용 가능한 브라우저 클라이언트
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
