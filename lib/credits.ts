import { createAdminClient } from "./supabase-admin";

export async function getBalance(email: string): Promise<number> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("credit_accounts")
    .select("balance")
    .eq("email", email)
    .single();

  if (error || !data) return 0;
  return data.balance as number;
}

export async function deductBalance(email: string, amount: number): Promise<void> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("credit_accounts")
    .select("balance")
    .eq("email", email)
    .single();

  if (error || !data) throw new Error("잔액 정보를 찾을 수 없습니다.");
  if ((data.balance as number) < amount) throw new Error("잔액이 부족합니다.");

  const { error: updateError } = await supabase
    .from("credit_accounts")
    .update({ balance: (data.balance as number) - amount })
    .eq("email", email);

  if (updateError) throw new Error("잔액 차감에 실패했습니다.");
}

export async function addBalance(email: string, amount: number): Promise<void> {
  const supabase = createAdminClient();

  const { data } = await supabase
    .from("credit_accounts")
    .select("balance")
    .eq("email", email)
    .single();

  if (!data) {
    const { error } = await supabase.from("credit_accounts").insert({ email, balance: amount });
    if (error) throw new Error("잔액 추가에 실패했습니다: " + error.message);
    return;
  }

  const { error } = await supabase
    .from("credit_accounts")
    .update({ balance: (data.balance as number) + amount })
    .eq("email", email);

  if (error) throw new Error("잔액 추가에 실패했습니다: " + error.message);
}
