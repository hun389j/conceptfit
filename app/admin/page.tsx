"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase";

// ─── Types ───────────────────────────────────────────────────────────────────

type Member = { id: string; name: string; photo_url: string };
type Outfit = { id: string; name: string; image_url: string; category?: string };
type HistoryItem = {
  id: string;
  email: string;
  type: string;
  result_url: string;
  hair_color?: string;
  created_at: string;
};

type Tab = "members" | "outfits" | "credits" | "usage";

const TABS: { id: Tab; label: string }[] = [
  { id: "members", label: "멤버 관리" },
  { id: "outfits", label: "의상 라이브러리" },
  { id: "credits", label: "크레딧 관리" },
  { id: "usage", label: "사용 현황" },
];

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("ko-KR", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ─── Upload helper ─────────────────────────────────────────────────────────

async function uploadImage(file: File, bucket: string): Promise<string> {
  const supabase = createClient();
  const ext = file.name.split(".").pop();
  const path = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

// ─── Root Component ────────────────────────────────────────────────────────

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [tab, setTab] = useState<Tab>("members");

  const handleLogin = async () => {
    setAuthLoading(true);
    setAuthError("");
    try {
      const res = await fetch(`/api/admin/credits?p=${encodeURIComponent(password)}`);
      if (!res.ok) {
        setAuthError("비밀번호가 올바르지 않습니다.");
        return;
      }
      setAuthed(true);
    } finally {
      setAuthLoading(false);
    }
  };

  if (!authed) {
    return <LoginScreen
      password={password}
      onChange={setPassword}
      onLogin={handleLogin}
      loading={authLoading}
      error={authError}
    />;
  }

  return (
    <div style={{ minHeight: "100dvh", background: "#000000", paddingBottom: "80px" }}>
      {/* 헤더 */}
      <header
        className="px-4 md:px-8"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: "20px",
          paddingBottom: "20px",
          background: "rgba(0,0,0,0.85)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <LogoMark />
          <span
            style={{
              fontSize: "18px",
              fontWeight: 700,
              letterSpacing: "-0.04em",
              background: "linear-gradient(135deg, #ffffff 40%, #a78bfa)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            ConceptFit
          </span>
          <span
            style={{
              padding: "3px 10px",
              borderRadius: "999px",
              background: "rgba(139,92,246,0.15)",
              border: "1px solid rgba(139,92,246,0.3)",
              fontSize: "11px",
              fontWeight: 600,
              color: "#a78bfa",
              letterSpacing: "0.04em",
              textTransform: "uppercase",
            }}
          >
            Admin
          </span>
        </div>
        <button
          onClick={() => setAuthed(false)}
          style={{
            padding: "7px 16px",
            borderRadius: "10px",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "#6b7280",
            fontSize: "13px",
            cursor: "pointer",
            fontFamily: "inherit",
            transition: "all 0.2s",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.color = "#e2e8f0";
            (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.color = "#6b7280";
            (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
          }}
        >
          로그아웃
        </button>
      </header>

      <main className="px-4 md:px-8" style={{ maxWidth: "1100px", margin: "0 auto", paddingTop: "48px" }}>
        {/* 탭 */}
        <div
          className="grid grid-cols-2 md:flex w-full md:w-fit"
          style={{
            gap: "4px",
            padding: "5px",
            borderRadius: "14px",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.07)",
            marginBottom: "40px",
          }}
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="w-full md:w-auto"
              style={{
                padding: "9px 20px",
                borderRadius: "10px",
                border: "none",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: tab === t.id ? 600 : 400,
                fontFamily: "inherit",
                letterSpacing: "-0.01em",
                transition: "all 0.2s ease",
                background:
                  tab === t.id
                    ? "linear-gradient(135deg, rgba(139,92,246,0.3), rgba(236,72,153,0.3))"
                    : "transparent",
                color: tab === t.id ? "#e2e8f0" : "#6b7280",
                boxShadow:
                  tab === t.id
                    ? "0 0 0 1px rgba(139,92,246,0.3)"
                    : "none",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* 탭 콘텐츠 */}
        {tab === "members" && <MembersPanel />}
        {tab === "outfits" && <OutfitsPanel />}
        {tab === "credits" && <CreditsPanel />}
        {tab === "usage" && <UsagePanel />}
      </main>
    </div>
  );
}

// ─── Login Screen ──────────────────────────────────────────────────────────

function LoginScreen({
  password,
  onChange,
  onLogin,
  loading,
  error,
}: {
  password: string;
  onChange: (v: string) => void;
  onLogin: () => void;
  loading: boolean;
  error: string;
}) {
  return (
    <div
      style={{
        minHeight: "100dvh",
        background: "#000000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "380px",
          padding: "40px",
          borderRadius: "24px",
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.08)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          boxShadow: "0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)",
        }}
      >
        {/* 로고 */}
        <div
          style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", marginBottom: "36px" }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              background: "linear-gradient(135deg, #8b5cf6, #ec4899)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 32px rgba(139,92,246,0.4), 0 0 64px rgba(236,72,153,0.15)",
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <div style={{ textAlign: "center" }}>
            <h1
              style={{
                fontSize: "22px",
                fontWeight: 700,
                letterSpacing: "-0.04em",
                color: "#ffffff",
                marginBottom: "4px",
              }}
            >
              관리자 로그인
            </h1>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>ConceptFit Admin</p>
          </div>
        </div>

        {/* 비밀번호 입력 */}
        <div style={{ marginBottom: "16px" }}>
          <label
            style={{
              display: "block",
              fontSize: "12px",
              fontWeight: 500,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "#6b7280",
              marginBottom: "10px",
            }}
          >
            비밀번호
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onLogin()}
            placeholder="••••••••"
            autoFocus
            style={{
              width: "100%",
              height: "48px",
              padding: "0 18px",
              borderRadius: "12px",
              background: "rgba(255,255,255,0.05)",
              border: `1px solid ${error ? "rgba(239,68,68,0.4)" : "rgba(255,255,255,0.1)"}`,
              color: "#ffffff",
              fontSize: "16px",
              fontFamily: "inherit",
              letterSpacing: "0.08em",
              outline: "none",
              transition: "border-color 0.2s, box-shadow 0.2s",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "rgba(139,92,246,0.5)";
              e.currentTarget.style.boxShadow = "0 0 0 3px rgba(139,92,246,0.12)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = error
                ? "rgba(239,68,68,0.4)"
                : "rgba(255,255,255,0.1)";
              e.currentTarget.style.boxShadow = "none";
            }}
          />
          {error && (
            <p style={{ marginTop: "8px", fontSize: "13px", color: "#f87171" }}>{error}</p>
          )}
        </div>

        <button
          onClick={onLogin}
          disabled={!password || loading}
          style={{
            width: "100%",
            height: "50px",
            borderRadius: "13px",
            background:
              password && !loading
                ? "linear-gradient(135deg, #8b5cf6, #ec4899)"
                : "rgba(255,255,255,0.06)",
            border: "none",
            color: password && !loading ? "#ffffff" : "#4b5563",
            fontSize: "15px",
            fontWeight: 600,
            fontFamily: "inherit",
            letterSpacing: "-0.01em",
            cursor: password && !loading ? "pointer" : "not-allowed",
            transition: "all 0.2s ease",
            boxShadow:
              password && !loading
                ? "0 8px 24px rgba(139,92,246,0.35)"
                : "none",
          }}
        >
          {loading ? "확인 중..." : "로그인"}
        </button>
      </div>
    </div>
  );
}

// ─── Members Panel ─────────────────────────────────────────────────────────

function MembersPanel() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    const supabase = createClient();
    const { data } = await supabase.from("members").select("*").order("name");
    setMembers(data ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleAdd = async () => {
    if (!name.trim() || !file) return;
    setAdding(true);
    setError("");
    try {
      const photoUrl = await uploadImage(file, "members-photos");
      const supabase = createClient();
      const { error: err } = await supabase.from("members").insert({
        name: name.trim(),
        photo_url: photoUrl,
      });
      if (err) throw new Error(err.message);
      setName("");
      setFile(null);
      setPreview(null);
      if (fileRef.current) fileRef.current.value = "";
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "추가 실패");
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    await supabase.from("members").delete().eq("id", id);
    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
      {/* 추가 폼 */}
      <Section title="새 멤버 추가">
        <div style={{ display: "flex", gap: "16px", alignItems: "flex-start", flexWrap: "wrap" }}>
          {/* 이미지 업로드 */}
          <div
            onClick={() => fileRef.current?.click()}
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "50%",
              border: `2px dashed ${preview ? "rgba(139,92,246,0.5)" : "rgba(255,255,255,0.15)"}`,
              overflow: "hidden",
              cursor: "pointer",
              flexShrink: 0,
              position: "relative",
              background: preview ? "transparent" : "rgba(255,255,255,0.04)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "border-color 0.2s",
            }}
          >
            {preview ? (
              <Image src={preview} alt="preview" fill style={{ objectFit: "cover" }} sizes="80px" />
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} style={{ display: "none" }} />

          {/* 텍스트 필드들 */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", flex: 1, minWidth: "200px" }}>
            <AdminInput
              placeholder="멤버 이름"
              value={name}
              onChange={setName}
            />
          </div>

          <AdminButton
            onClick={handleAdd}
            disabled={!name.trim() || !file || adding}
            loading={adding}
            label="추가"
          />
        </div>
        {error && <ErrorMsg>{error}</ErrorMsg>}
      </Section>

      {/* 멤버 목록 */}
      <Section title={`멤버 목록 (${members.length}명)`}>
        {loading ? (
          <SkeletonList />
        ) : members.length === 0 ? (
          <EmptyState message="등록된 멤버가 없습니다." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {members.map((m) => (
              <MemberRow key={m.id} member={m} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}

function MemberRow({ member, onDelete }: { member: Member; onDelete: (id: string) => void }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "14px",
        padding: "12px 16px",
        borderRadius: "12px",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <div style={{ width: "40px", height: "40px", borderRadius: "50%", overflow: "hidden", flexShrink: 0, background: "rgba(255,255,255,0.05)", position: "relative" }}>
        {member.photo_url && (
          <Image src={member.photo_url} alt={member.name} fill style={{ objectFit: "cover" }} sizes="40px" />
        )}
      </div>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: "14px", fontWeight: 500, color: "#e2e8f0", letterSpacing: "-0.01em" }}>{member.name}</p>
      </div>
      {confirm ? (
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={() => onDelete(member.id)} style={dangerBtnStyle}>삭제 확인</button>
          <button onClick={() => setConfirm(false)} style={ghostBtnStyle}>취소</button>
        </div>
      ) : (
        <button onClick={() => setConfirm(true)} style={ghostBtnStyle}>삭제</button>
      )}
    </div>
  );
}

// ─── Outfits Panel ─────────────────────────────────────────────────────────

function OutfitsPanel() {
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    const supabase = createClient();
    const { data } = await supabase.from("outfits").select("*").order("name");
    setOutfits(data ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleAdd = async () => {
    if (!name.trim() || !file) return;
    setAdding(true);
    setError("");
    try {
      const imageUrl = await uploadImage(file, "outfits-images");
      const supabase = createClient();
      const { error: err } = await supabase.from("outfits").insert({
        name: name.trim(),
        category: category.trim() || null,
        image_url: imageUrl,
      });
      if (err) throw new Error(err.message);
      setName("");
      setCategory("");
      setFile(null);
      setPreview(null);
      if (fileRef.current) fileRef.current.value = "";
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "추가 실패");
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    await supabase.from("outfits").delete().eq("id", id);
    setOutfits((prev) => prev.filter((o) => o.id !== id));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
      <Section title="새 의상 추가">
        <div style={{ display: "flex", gap: "16px", alignItems: "flex-start", flexWrap: "wrap" }}>
          {/* 이미지 업로드 */}
          <div
            onClick={() => fileRef.current?.click()}
            style={{
              width: "72px",
              height: "96px",
              borderRadius: "10px",
              border: `2px dashed ${preview ? "rgba(139,92,246,0.5)" : "rgba(255,255,255,0.15)"}`,
              overflow: "hidden",
              cursor: "pointer",
              flexShrink: 0,
              position: "relative",
              background: preview ? "transparent" : "rgba(255,255,255,0.04)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {preview ? (
              <Image src={preview} alt="preview" fill style={{ objectFit: "cover" }} sizes="72px" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} style={{ display: "none" }} />

          <div style={{ display: "flex", flexDirection: "column", gap: "10px", flex: 1, minWidth: "200px" }}>
            <AdminInput placeholder="의상 이름" value={name} onChange={setName} />
            <AdminInput placeholder="카테고리 (예: tops, bottoms)" value={category} onChange={setCategory} />
          </div>

          <AdminButton
            onClick={handleAdd}
            disabled={!name.trim() || !file || adding}
            loading={adding}
            label="추가"
          />
        </div>
        {error && <ErrorMsg>{error}</ErrorMsg>}
      </Section>

      <Section title={`의상 목록 (${outfits.length}개)`}>
        {loading ? (
          <SkeletonList />
        ) : outfits.length === 0 ? (
          <EmptyState message="등록된 의상이 없습니다." />
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
              gap: "12px",
            }}
          >
            {outfits.map((o) => (
              <OutfitCard key={o.id} outfit={o} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}

function OutfitCard({ outfit, onDelete }: { outfit: Outfit; onDelete: (id: string) => void }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <div
      style={{
        borderRadius: "12px",
        overflow: "hidden",
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <div style={{ aspectRatio: "3/4", position: "relative", background: "rgba(255,255,255,0.02)" }}>
        {outfit.image_url && (
          <Image src={outfit.image_url} alt={outfit.name} fill style={{ objectFit: "cover" }} sizes="120px" />
        )}
      </div>
      <div style={{ padding: "10px 12px" }}>
        <p style={{ fontSize: "12px", fontWeight: 500, color: "#e2e8f0", marginBottom: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {outfit.name}
        </p>
        {outfit.category && (
          <p style={{ fontSize: "11px", color: "#6b7280", marginBottom: "8px" }}>{outfit.category}</p>
        )}
        {confirm ? (
          <div style={{ display: "flex", gap: "6px" }}>
            <button
              onClick={() => onDelete(outfit.id)}
              style={{ ...dangerBtnStyle, fontSize: "11px", padding: "4px 8px" }}
            >
              삭제
            </button>
            <button
              onClick={() => setConfirm(false)}
              style={{ ...ghostBtnStyle, fontSize: "11px", padding: "4px 8px" }}
            >
              취소
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirm(true)}
            style={{ ...ghostBtnStyle, fontSize: "11px", padding: "4px 8px", width: "100%" }}
          >
            삭제
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Credits Panel ─────────────────────────────────────────────────────────

function CreditsPanel() {
  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState("");
  const [password, setPassword] = useState("");
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const fetchBalance = async () => {
    if (!email.trim()) return;
    setBalanceLoading(true);
    const res = await fetch(`/api/credits?email=${encodeURIComponent(email.trim())}`);
    const data = await res.json();
    setBalance(data.amount ?? 0);
    setBalanceLoading(false);
  };

  const handleAdd = async () => {
    const n = parseInt(amount, 10);
    if (!email.trim() || isNaN(n) || n <= 0 || !password.trim()) return;
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/admin/credits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), amount: n, adminPassword: password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "실패");
      setBalance(data.balance);
      setSuccess(`${n.toLocaleString()}원 충전 완료 (잔액: ${data.balance.toLocaleString()}원)`);
      setAmount("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "오류 발생");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "32px", maxWidth: "520px" }}>
      <Section title="잔액 충전">
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", gap: "10px" }}>
            <div style={{ flex: 2 }}>
              <AdminInput
                placeholder="이메일"
                value={email}
                onChange={(v) => { setEmail(v); setBalance(null); setSuccess(""); setError(""); }}
                type="email"
              />
            </div>
            <button
              onClick={fetchBalance}
              disabled={!email.trim() || balanceLoading}
              style={{
                ...ghostBtnStyle,
                padding: "0 16px",
                height: "44px",
                whiteSpace: "nowrap",
                opacity: email.trim() ? 1 : 0.4,
              }}
            >
              {balanceLoading ? "..." : "잔액 조회"}
            </button>
          </div>

          {balance !== null && (
            <div
              style={{
                padding: "12px 16px",
                borderRadius: "12px",
                background: "rgba(139,92,246,0.08)",
                border: "1px solid rgba(139,92,246,0.2)",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <span style={{ fontSize: "12px", color: "#6b7280" }}>현재 잔액</span>
              <span
                style={{
                  fontSize: "20px",
                  fontWeight: 700,
                  color: "#a78bfa",
                  letterSpacing: "-0.03em",
                  marginLeft: "auto",
                }}
              >
                {balance.toLocaleString()}
              </span>
              <span style={{ fontSize: "13px", color: "#6b7280" }}>원</span>
            </div>
          )}

          <AdminInput
            placeholder="충전 금액 (원)  예: 100000 = 10만원"
            value={amount}
            onChange={setAmount}
            type="number"
          />
          <AdminInput
            placeholder="관리자 비밀번호"
            value={password}
            onChange={setPassword}
            type="password"
          />

          <AdminButton
            onClick={handleAdd}
            disabled={!email.trim() || !amount || parseInt(amount) <= 0 || !password || loading}
            loading={loading}
            label="잔액 충전"
            fullWidth
          />

          {success && (
            <div style={{
              padding: "12px 16px", borderRadius: "12px",
              background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.25)",
              fontSize: "13px", color: "#86efac",
            }}>
              {success}
            </div>
          )}
          {error && <ErrorMsg>{error}</ErrorMsg>}
        </div>
      </Section>
    </div>
  );
}

// ─── Usage Panel ───────────────────────────────────────────────────────────

function UsagePanel() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("history")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data }) => {
        setItems(data ?? []);
        setLoading(false);
      });
  }, []);

  const totalCredits = items.length;
  const fittingCount = items.filter((i) => i.type === "fitting").length;
  const hairCount = items.filter((i) => i.type === "hair").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
      {/* 통계 카드 */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px" }}>
        {[
          { label: "총 사용 크레딧", value: totalCredits, color: "#a78bfa" },
          { label: "의상 피팅", value: fittingCount, color: "#f9a8d4" },
          { label: "헤어 컬러", value: hairCount, color: "#67e8f9" },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              padding: "20px 22px",
              borderRadius: "16px",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <p style={{ fontSize: "12px", color: "#6b7280", letterSpacing: "0.04em", textTransform: "uppercase", marginBottom: "8px" }}>
              {s.label}
            </p>
            <p style={{ fontSize: "32px", fontWeight: 700, letterSpacing: "-0.04em", color: s.color }}>
              {loading ? "–" : s.value}
            </p>
          </div>
        ))}
      </div>

      {/* 최근 기록 */}
      <Section title="최근 20건">
        {loading ? (
          <SkeletonList count={5} />
        ) : items.length === 0 ? (
          <EmptyState message="사용 기록이 없습니다." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "12px 16px",
                  borderRadius: "12px",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                {/* 썸네일 */}
                <div
                  style={{
                    width: "36px",
                    height: "48px",
                    borderRadius: "6px",
                    overflow: "hidden",
                    flexShrink: 0,
                    position: "relative",
                    background: "rgba(255,255,255,0.05)",
                  }}
                >
                  <Image
                    src={item.result_url}
                    alt="result"
                    fill
                    style={{ objectFit: "cover" }}
                    sizes="36px"
                  />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    fontSize: "13px", fontWeight: 500, color: "#e2e8f0",
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}>
                    {item.email}
                  </p>
                  <p style={{ fontSize: "12px", color: "#6b7280", marginTop: "2px" }}>
                    {formatDate(item.created_at)}
                  </p>
                </div>

                <div style={{
                  padding: "3px 10px",
                  borderRadius: "999px",
                  background: item.type === "fitting" ? "rgba(139,92,246,0.1)" : "rgba(6,182,212,0.1)",
                  border: `1px solid ${item.type === "fitting" ? "rgba(139,92,246,0.25)" : "rgba(6,182,212,0.25)"}`,
                }}>
                  <span style={{
                    fontSize: "11px", fontWeight: 500,
                    color: item.type === "fitting" ? "#a78bfa" : "#67e8f9",
                  }}>
                    {item.type === "fitting" ? "의상" : "헤어"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}

// ─── Shared UI Primitives ──────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        padding: "28px",
        borderRadius: "20px",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
      }}
    >
      <h2
        style={{
          fontSize: "13px",
          fontWeight: 500,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "#6b7280",
          marginBottom: "20px",
        }}
      >
        {title}
      </h2>
      {children}
    </div>
  );
}

function AdminInput({
  placeholder,
  value,
  onChange,
  type = "text",
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        width: "100%",
        height: "44px",
        padding: "0 16px",
        borderRadius: "10px",
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.1)",
        color: "#ffffff",
        fontSize: "14px",
        fontFamily: "inherit",
        letterSpacing: "-0.01em",
        outline: "none",
        transition: "border-color 0.2s, box-shadow 0.2s",
      }}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = "rgba(139,92,246,0.5)";
        e.currentTarget.style.boxShadow = "0 0 0 3px rgba(139,92,246,0.1)";
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
        e.currentTarget.style.boxShadow = "none";
      }}
    />
  );
}

function AdminButton({
  onClick,
  disabled,
  loading,
  label,
  fullWidth,
}: {
  onClick: () => void;
  disabled: boolean;
  loading: boolean;
  label: string;
  fullWidth?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        height: "44px",
        padding: fullWidth ? "0" : "0 20px",
        width: fullWidth ? "100%" : "auto",
        borderRadius: "10px",
        background: !disabled
          ? "linear-gradient(135deg, #8b5cf6, #ec4899)"
          : "rgba(255,255,255,0.06)",
        border: "none",
        color: !disabled ? "#ffffff" : "#4b5563",
        fontSize: "14px",
        fontWeight: 600,
        fontFamily: "inherit",
        letterSpacing: "-0.01em",
        cursor: !disabled ? "pointer" : "not-allowed",
        transition: "all 0.2s ease",
        flexShrink: 0,
        boxShadow: !disabled ? "0 4px 16px rgba(139,92,246,0.3)" : "none",
      }}
    >
      {loading ? "처리 중..." : label}
    </button>
  );
}

function SkeletonList({ count = 4 }: { count?: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          style={{
            height: "56px",
            borderRadius: "12px",
            background: "rgba(255,255,255,0.04)",
            animation: "pulse 1.5s ease-in-out infinite",
            animationDelay: `${i * 0.08}s`,
          }}
        />
      ))}
      <style>{`@keyframes pulse { 0%,100%{opacity:.4} 50%{opacity:.8} }`}</style>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <p style={{ fontSize: "14px", color: "#4b5563", padding: "16px 0", textAlign: "center" }}>
      {message}
    </p>
  );
}

function ErrorMsg({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      padding: "10px 14px", borderRadius: "10px",
      background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
      fontSize: "13px", color: "#fca5a5",
    }}>
      {children}
    </div>
  );
}

function LogoMark() {
  return (
    <div style={{
      width: "28px", height: "28px", borderRadius: "8px",
      background: "linear-gradient(135deg, #8b5cf6, #ec4899)",
      display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: "0 0 16px rgba(139,92,246,0.4)",
    }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z" />
      </svg>
    </div>
  );
}

// ─── Shared button styles ──────────────────────────────────────────────────

const ghostBtnStyle: React.CSSProperties = {
  padding: "6px 14px",
  borderRadius: "8px",
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.1)",
  color: "#9ca3af",
  fontSize: "12px",
  fontWeight: 500,
  cursor: "pointer",
  fontFamily: "inherit",
  transition: "all 0.15s ease",
  letterSpacing: "-0.01em",
};

const dangerBtnStyle: React.CSSProperties = {
  padding: "6px 14px",
  borderRadius: "8px",
  background: "rgba(239,68,68,0.12)",
  border: "1px solid rgba(239,68,68,0.3)",
  color: "#fca5a5",
  fontSize: "12px",
  fontWeight: 500,
  cursor: "pointer",
  fontFamily: "inherit",
  transition: "all 0.15s ease",
  letterSpacing: "-0.01em",
};
