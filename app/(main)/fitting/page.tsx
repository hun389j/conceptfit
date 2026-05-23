"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import CreditBadge from "@/components/CreditBadge";
import MemberSelector from "@/components/MemberSelector";
import OutfitSelector from "@/components/OutfitSelector";

type Tab = "fitting" | "hair" | "pose";
type Member = { id: string; name: string; photo_url: string };
type Outfit = { id: string; name: string; image_url: string; category?: string };
type ResultItem = { url: string; type: Tab; createdAt: Date };

const HAIR_COLORS = [
  { label: "블랙",    value: "black hair",           color: "#1a1a1a" },
  { label: "브라운",  value: "dark brown hair",       color: "#6B3A2A" },
  { label: "금발",    value: "platinum blonde hair",  color: "#C8960C" },
  { label: "애쉬",    value: "ash gray hair",         color: "#B5AFA8" },
  { label: "핑크",    value: "pink hair",             color: "#E8729A" },
  { label: "보라",    value: "purple hair",           color: "#7F77DD" },
  { label: "블루",    value: "blue hair",             color: "#378ADD" },
  { label: "레드",    value: "red hair",              color: "#E24B4A" },
];

const HAIR_STYLES = [
  { label: "단발",     value: "short bob haircut" },
  { label: "장발",     value: "long straight hair" },
  { label: "웨이브",   value: "loose wavy hair" },
  { label: "업스타일", value: "elegant updo hairstyle" },
  { label: "포니테일", value: "high ponytail" },
];

const POSES = [
  { label: "손하트",   value: "finger_heart" },
  { label: "브이샷",   value: "v_sign" },
  { label: "청순",     value: "hands_together" },
  { label: "카리스마", value: "power_stance" },
  { label: "턱괴기",   value: "chin_rest" },
];

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: "fitting", label: "의상피팅", icon: "👗" },
  { key: "hair",    label: "헤어변경", icon: "💇" },
  { key: "pose",    label: "포즈변경", icon: "🧍" },
];

const TAB_LABEL: Record<Tab, string> = {
  fitting: "의상 피팅하기",
  hair:    "헤어 변경하기",
  pose:    "포즈 변경하기",
};

const TAB_PRICE: Record<Tab, string> = {
  fitting: "450원",
  hair:    "380원",
  pose:    "380원",
};

type FittingMode = "fast" | "quality_max";

const FITTING_MODES: {
  key: FittingMode;
  label: string;
  desc: string;
  price: string;
  credits: number;
}[] = [
  { key: "fast",        label: "단품 피팅",  desc: "상의 / 하의 / 원피스 각각 한 장",  price: "250원", credits: 1 },
  { key: "quality_max", label: "코디 피팅",  desc: "전체 코디샷 한 장으로 적용",        price: "450원", credits: 3 },
];

const TYPE_BADGE: Record<Tab, { label: string; bg: string; color: string }> = {
  fitting: { label: "의상피팅", bg: "rgba(139,92,246,0.15)", color: "#a78bfa" },
  hair:    { label: "헤어변경", bg: "rgba(236,72,153,0.15)", color: "#f9a8d4" },
  pose:    { label: "포즈변경", bg: "rgba(59,130,246,0.15)",  color: "#93c5fd" },
};

function formatTime(date: Date): string {
  return date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
}

async function downloadImage(url: string, type: Tab, index: number) {
  const filename = `conceptfit_${type}_${Date.now()}_${index + 1}.png`;
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);
  } catch {
    window.open(url, "_blank");
  }
}

function ResultCard({ item, index }: { item: ResultItem; index: number }) {
  const badge = TYPE_BADGE[item.type];
  return (
    <div
      className="result-card"
      style={{
        borderRadius: "16px", overflow: "hidden",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
        position: "relative",
      }}
    >
      <div style={{ aspectRatio: "3/4", position: "relative", overflow: "hidden" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.url}
          alt={`결과 ${index + 1}`}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <div
          className="result-card-overlay"
          style={{
            position: "absolute", inset: 0,
            background: "rgba(0,0,0,0.5)",
            backdropFilter: "blur(2px)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >
          <button
            onClick={() => downloadImage(item.url, item.type, index)}
            style={{
              display: "flex", alignItems: "center", gap: "8px",
              padding: "10px 20px", borderRadius: "10px",
              background: "rgba(255,255,255,0.15)",
              border: "1px solid rgba(255,255,255,0.25)",
              color: "#ffffff", fontSize: "13px", fontWeight: 500,
              cursor: "pointer", backdropFilter: "blur(8px)", fontFamily: "inherit",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            다운로드
          </button>
        </div>
      </div>

      <div style={{
        padding: "12px 14px",
        borderTop: "1px solid rgba(255,255,255,0.06)",
        display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{
            display: "inline-block", padding: "3px 8px", borderRadius: "6px",
            background: badge.bg, color: badge.color,
            fontSize: "11px", fontWeight: 600, letterSpacing: "0.02em", flexShrink: 0,
          }}>{badge.label}</span>
          <span style={{ fontSize: "12px", color: "#4b5563" }}>
            {formatTime(item.createdAt)}
          </span>
        </div>
        <button
          onClick={() => downloadImage(item.url, item.type, index)}
          style={{
            display: "flex", alignItems: "center", gap: "4px",
            padding: "5px 10px", borderRadius: "7px",
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "#9ca3af", fontSize: "12px",
            cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.color = "#e2e8f0";
            (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.1)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.color = "#9ca3af";
            (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)";
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          저장
        </button>
      </div>
    </div>
  );
}

export default function FittingPage() {
  const router = useRouter();

  const [mounted, setMounted]               = useState(false);
  const [email, setEmail]                   = useState("");
  const [emailDraft, setEmailDraft]         = useState("");
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [activeTab, setActiveTab]           = useState<Tab>("fitting");
  const [results, setResults]               = useState<ResultItem[]>([]);
  const [loading, setLoading]               = useState(false);
  const [error, setError]                   = useState<string | null>(null);

  const [selectedOutfits, setSelectedOutfits]     = useState<Outfit[]>([]);
  const [fittingMode, setFittingMode]             = useState<FittingMode>("fast");
  const [loadingProgress, setLoadingProgress]     = useState<{ current: number; total: number } | null>(null);

  const [selectedHairColor, setSelectedHairColor] = useState<string | null>(null);
  const [selectedHairStyle, setSelectedHairStyle] = useState<string | null>(null);
  const [hairRefUrl, setHairRefUrl]               = useState<string | null>(null);
  const [hairRefPreview, setHairRefPreview]       = useState<string | null>(null);
  const [hairRefUploading, setHairRefUploading]   = useState(false);
  const hairRefInputRef = useRef<HTMLInputElement>(null);

  const [selectedPose, setSelectedPose]           = useState<string | null>(null);
  const [poseRefUrl, setPoseRefUrl]               = useState<string | null>(null);
  const [poseRefPreview, setPoseRefPreview]       = useState<string | null>(null);
  const [poseRefUploading, setPoseRefUploading]   = useState(false);
  const poseRefInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("conceptfit_email");
      if (saved) setEmail(saved);
    }
  }, []);

  const handleLogin = () => {
    const trimmed = emailDraft.trim();
    if (!trimmed) return;
    if (typeof window !== "undefined") {
      localStorage.setItem("conceptfit_email", trimmed);
    }
    setEmail(trimmed);
    setEmailDraft("");
  };

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("conceptfit_email");
    }
    setEmail("");
  };

  const handleOutfitToggle = (outfit: Outfit) => {
    setSelectedOutfits((prev) =>
      prev.some((o) => o.id === outfit.id)
        ? prev.filter((o) => o.id !== outfit.id)
        : [...prev, outfit]
    );
  };

  const canGenerate = (() => {
    if (!email || !selectedMember || loading) return false;
    if (activeTab === "fitting") return selectedOutfits.length > 0;
    if (activeTab === "hair")    return !!(selectedHairColor || selectedHairStyle || hairRefUrl);
    if (activeTab === "pose")    return !!(selectedPose || poseRefUrl);
    return false;
  })();

  const handleHairRefUpload = async (file: File) => {
    setHairRefUploading(true);
    setHairRefPreview(URL.createObjectURL(file));
    setSelectedHairStyle(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res  = await fetch("/api/hair-ref", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "업로드 실패");
      setHairRefUrl(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "업로드 실패");
      setHairRefPreview(null);
    } finally {
      setHairRefUploading(false);
    }
  };

  const handlePoseRefUpload = async (file: File) => {
    setPoseRefUploading(true);
    setPoseRefPreview(URL.createObjectURL(file));
    setSelectedPose(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res  = await fetch("/api/pose-ref", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "업로드 실패");
      setPoseRefUrl(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "업로드 실패");
      setPoseRefPreview(null);
    } finally {
      setPoseRefUploading(false);
    }
  };

  const addResult = (url: string, type: Tab) => {
    setResults((prev) =>
      [{ url, type, createdAt: new Date() }, ...prev].slice(0, 10)
    );
  };

  const handleGenerate = async () => {
    if (!canGenerate) return;
    setLoading(true);
    setError(null);
    setLoadingProgress(null);
    try {
      if (activeTab === "fitting") {
        for (let i = 0; i < selectedOutfits.length; i++) {
          const outfit = selectedOutfits[i];
          setLoadingProgress({ current: i + 1, total: selectedOutfits.length });
          const res  = await fetch("/api/fitting", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email,
              memberId:       selectedMember!.id,
              memberPhotoUrl: selectedMember!.photo_url,
              outfitId:       outfit.id,
              outfitImageUrl: outfit.image_url,
              category:       outfit.category ?? "auto",
              mode:           fittingMode,
            }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error ?? "피팅 생성 실패");
          addResult(data.resultUrl, "fitting");
        }
      } else if (activeTab === "hair") {
        const res  = await fetch("/api/hair-gpt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            memberId:         selectedMember!.id,
            memberPhotoUrl:   selectedMember!.photo_url,
            hairColor:        selectedHairColor  ?? undefined,
            hairStyle:        selectedHairStyle  ?? undefined,
            hairReferenceUrl: hairRefUrl         ?? undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "헤어 변경 실패");
        addResult(data.resultUrl, "hair");
      } else if (activeTab === "pose") {
        const res  = await fetch("/api/pose-gpt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            memberId:         selectedMember!.id,
            memberPhotoUrl:   selectedMember!.photo_url,
            poseType:         selectedPose ?? undefined,
            poseReferenceUrl: poseRefUrl  ?? undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "포즈 변경 실패");
        addResult(data.resultUrl, "pose");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "오류가 발생했습니다.");
    } finally {
      setLoading(false);
      setLoadingProgress(null);
    }
  };

  const switchTab = (tab: Tab) => {
    setActiveTab(tab);
    setError(null);
  };

  return (
    <div style={{ minHeight: "100dvh", background: "#000000", paddingBottom: "80px" }}>

      {/* ── 헤더 ── */}
      <header
        className="px-4 md:px-8"
        style={{
          position: "sticky", top: 0, zIndex: 40,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          paddingTop: "20px", paddingBottom: "20px",
          background: "rgba(0,0,0,0.8)",
          backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "28px", height: "28px", borderRadius: "8px",
            background: "linear-gradient(135deg, #8b5cf6, #ec4899)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 0 16px rgba(139,92,246,0.4)",
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z" />
            </svg>
          </div>
          <span style={{
            fontSize: "18px", fontWeight: 700, letterSpacing: "-0.04em",
            background: "linear-gradient(135deg, #ffffff 40%, #a78bfa)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
          }}>ConceptFit</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <CreditBadge />
          <button
            onClick={() => router.push("/history")}
            style={{
              display: "flex", alignItems: "center", gap: "7px",
              padding: "8px 16px", borderRadius: "10px",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#9ca3af", fontSize: "13px", fontWeight: 500,
              cursor: "pointer", transition: "all 0.2s ease",
              letterSpacing: "-0.01em", fontFamily: "inherit",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.09)";
              (e.currentTarget as HTMLElement).style.color = "#e2e8f0";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
              (e.currentTarget as HTMLElement).style.color = "#9ca3af";
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
            </svg>
            기록 보기
          </button>
        </div>
      </header>

      {/* ── 메인 ── */}
      <main
        className="px-4 md:px-8"
        style={{
          maxWidth: "1100px", margin: "0 auto",
          paddingTop: "48px",
          display: "flex", flexDirection: "column", gap: "40px",
        }}
      >

        {/* 이메일 / 로그인 */}
        {mounted && (
          <section>
            {email ? (
              <div style={{
                display: "flex", alignItems: "center", gap: "14px",
                padding: "14px 18px", borderRadius: "14px",
                background: "rgba(139,92,246,0.08)",
                border: "1px solid rgba(139,92,246,0.2)",
              }}>
                <div style={{ flex: 1 }}>
                  <p style={{
                    fontSize: "11px", color: "#6b7280",
                    letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: "2px",
                  }}>로그인됨</p>
                  <p style={{
                    fontSize: "14px", color: "#a78bfa",
                    fontWeight: 500, letterSpacing: "-0.01em",
                  }}>{email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  style={{
                    padding: "7px 14px", borderRadius: "9px",
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "#6b7280", fontSize: "13px",
                    cursor: "pointer", fontFamily: "inherit",
                    transition: "all 0.2s", letterSpacing: "-0.01em",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.color = "#e2e8f0";
                    (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.09)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.color = "#6b7280";
                    (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
                  }}
                >
                  로그아웃
                </button>
              </div>
            ) : (
              <>
                <label style={{
                  display: "block", fontSize: "13px", fontWeight: 500,
                  letterSpacing: "0.08em", textTransform: "uppercase",
                  color: "#6b7280", marginBottom: "12px",
                }}>이메일</label>
                <div style={{ display: "flex", gap: "10px", alignItems: "center", maxWidth: "400px" }}>
                  <input
                    type="email"
                    value={emailDraft}
                    onChange={(e) => setEmailDraft(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                    placeholder="your@email.com"
                    style={{
                      flex: 1, height: "48px",
                      padding: "0 18px", borderRadius: "12px",
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "#ffffff", fontSize: "15px", fontFamily: "inherit",
                      letterSpacing: "-0.01em", outline: "none",
                      transition: "border-color 0.2s, box-shadow 0.2s",
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = "rgba(139,92,246,0.5)";
                      e.currentTarget.style.boxShadow   = "0 0 0 3px rgba(139,92,246,0.12)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                      e.currentTarget.style.boxShadow   = "none";
                    }}
                  />
                  <button
                    onClick={handleLogin}
                    disabled={!emailDraft.trim()}
                    style={{
                      height: "48px", padding: "0 22px", borderRadius: "12px",
                      background: emailDraft.trim()
                        ? "linear-gradient(135deg, #8b5cf6, #ec4899)"
                        : "rgba(255,255,255,0.06)",
                      border: "none",
                      color: emailDraft.trim() ? "#ffffff" : "#4b5563",
                      fontSize: "14px", fontWeight: 600, fontFamily: "inherit",
                      letterSpacing: "-0.01em",
                      cursor: emailDraft.trim() ? "pointer" : "not-allowed",
                      transition: "all 0.2s ease", whiteSpace: "nowrap",
                      boxShadow: emailDraft.trim()
                        ? "0 4px 20px rgba(139,92,246,0.3)"
                        : "none",
                    }}
                  >
                    로그인
                  </button>
                </div>
              </>
            )}
          </section>
        )}

        {/* 멤버 선택 */}
        <section style={{
          padding: "28px", borderRadius: "20px",
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.07)",
          backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
        }}>
          <MemberSelector onSelect={setSelectedMember} selectedId={selectedMember?.id} />
          {selectedMember && (
            <div style={{
              marginTop: "16px", padding: "10px 14px", borderRadius: "10px",
              background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.2)",
              fontSize: "13px", color: "#a78bfa",
              display: "flex", alignItems: "center", gap: "6px",
            }}>
              <span style={{ opacity: 0.6 }}>✓</span>
              {selectedMember.name} 선택됨
            </div>
          )}
        </section>

        {/* 기능 탭 */}
        <section style={{
          padding: "28px", borderRadius: "20px",
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.07)",
          backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
        }}>
          {/* 탭 바 */}
          <div style={{
            display: "flex", gap: "6px", marginBottom: "32px",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "14px", padding: "5px",
          }}>
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => switchTab(tab.key)}
                  className="text-xs sm:text-sm"
                  style={{
                    flex: 1,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    gap: "8px", padding: "10px 8px", borderRadius: "10px",
                    background: isActive
                      ? "linear-gradient(135deg, rgba(139,92,246,0.3), rgba(236,72,153,0.3))"
                      : "transparent",
                    border: isActive
                      ? "1px solid rgba(139,92,246,0.35)"
                      : "1px solid transparent",
                    color: isActive ? "#e2e8f0" : "#6b7280",
                    fontWeight: isActive ? 600 : 400,
                    cursor: "pointer", transition: "all 0.2s ease",
                    fontFamily: "inherit", letterSpacing: "-0.01em",
                    boxShadow: isActive ? "0 4px 16px rgba(139,92,246,0.2)" : "none",
                  }}
                >
                  <span className="hidden sm:inline" style={{ fontSize: "16px" }}>{tab.icon}</span>
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* 탭 콘텐츠 ─ 의상피팅 */}
          {activeTab === "fitting" && (
            <>
              {/* 피팅 모드 선택 */}
              <div style={{ marginBottom: "28px" }}>
                <p style={{
                  fontSize: "12px", fontWeight: 500, letterSpacing: "0.08em",
                  textTransform: "uppercase", color: "#6b7280", marginBottom: "14px",
                }}>피팅 모드</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {FITTING_MODES.map((m) => {
                    const isSelected = fittingMode === m.key;
                    return (
                      <button
                        key={m.key}
                        onClick={() => setFittingMode(m.key)}
                        style={{
                          display: "flex", flexDirection: "column", alignItems: "flex-start",
                          gap: "6px", padding: "16px 18px", borderRadius: "14px",
                          background: isSelected
                            ? "linear-gradient(135deg, rgba(139,92,246,0.18), rgba(236,72,153,0.18))"
                            : "rgba(255,255,255,0.04)",
                          border: isSelected
                            ? "1px solid rgba(139,92,246,0.45)"
                            : "1px solid rgba(255,255,255,0.1)",
                          cursor: "pointer", transition: "all 0.2s ease",
                          fontFamily: "inherit", textAlign: "left",
                          boxShadow: isSelected ? "0 0 20px rgba(139,92,246,0.15)" : "none",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                          <span style={{
                            fontSize: "14px", fontWeight: 600, letterSpacing: "-0.01em",
                            color: isSelected ? "#e2e8f0" : "#9ca3af",
                          }}>{m.label}</span>
                          <span style={{
                            fontSize: "13px", fontWeight: 700, letterSpacing: "-0.02em",
                            color: isSelected ? "#a78bfa" : "#6b7280",
                          }}>{m.price}</span>
                        </div>
                        <span style={{
                          fontSize: "12px", color: isSelected ? "#9ca3af" : "#4b5563",
                          letterSpacing: "-0.01em",
                        }}>{m.desc}</span>
                        {isSelected && (
                          <span style={{
                            fontSize: "11px", color: "#a78bfa",
                            background: "rgba(139,92,246,0.15)",
                            border: "1px solid rgba(139,92,246,0.3)",
                            padding: "2px 8px", borderRadius: "5px",
                            fontWeight: 500,
                          }}>{m.credits}크레딧</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <OutfitSelector
                onSelect={handleOutfitToggle}
                selectedIds={selectedOutfits.map((o) => o.id)}
              />
              {selectedOutfits.length > 0 && (
                <div style={{
                  marginTop: "16px", padding: "10px 14px", borderRadius: "10px",
                  background: "rgba(236,72,153,0.08)", border: "1px solid rgba(236,72,153,0.2)",
                  fontSize: "13px", color: "#f9a8d4",
                  display: "flex", alignItems: "center", gap: "6px",
                }}>
                  <span style={{ opacity: 0.6 }}>✓</span>
                  {selectedOutfits.length === 1
                    ? `${selectedOutfits[0].name} 선택됨`
                    : `${selectedOutfits.length}개 선택됨`}
                </div>
              )}
            </>
          )}

          {/* 탭 콘텐츠 ─ 헤어변경 */}
          {activeTab === "hair" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
              {/* 컬러 */}
              <div>
                <p style={{
                  fontSize: "12px", fontWeight: 500, letterSpacing: "0.08em",
                  textTransform: "uppercase", color: "#6b7280", marginBottom: "18px",
                }}>컬러</p>
                <div className="grid grid-cols-4 gap-4">
                  {HAIR_COLORS.map((c) => {
                    const isSelected = selectedHairColor === c.value;
                    return (
                      <button
                        key={c.value}
                        onClick={() => setSelectedHairColor(isSelected ? null : c.value)}
                        title={c.label}
                        style={{
                          display: "flex", flexDirection: "column", alignItems: "center",
                          gap: "8px", background: "none", border: "none",
                          cursor: "pointer", padding: 0,
                          transition: "transform 0.2s cubic-bezier(0.34,1.56,0.64,1)",
                          transform: isSelected ? "scale(1.15)" : "scale(1)",
                        }}
                      >
                        <div style={{
                          width: "40px", height: "40px", borderRadius: "50%",
                          background: c.color,
                          border: isSelected
                            ? "2.5px solid #ffffff"
                            : "2px solid rgba(255,255,255,0.12)",
                          boxShadow: isSelected
                            ? `0 0 16px ${c.color}90, 0 0 32px ${c.color}40`
                            : "0 2px 8px rgba(0,0,0,0.5)",
                          transition: "all 0.25s ease",
                        }} />
                        <span style={{
                          fontSize: "11px",
                          color: isSelected ? "#e2e8f0" : "#6b7280",
                          fontWeight: isSelected ? 600 : 400,
                          whiteSpace: "nowrap",
                          transition: "color 0.2s",
                        }}>{c.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 스타일 */}
              <div>
                <p style={{
                  fontSize: "12px", fontWeight: 500, letterSpacing: "0.08em",
                  textTransform: "uppercase", color: "#6b7280", marginBottom: "18px",
                }}>스타일</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                  {HAIR_STYLES.map((s) => {
                    const isSelected = selectedHairStyle === s.value;
                    return (
                      <button
                        key={s.value}
                        onClick={() => {
                          const next = isSelected ? null : s.value;
                          setSelectedHairStyle(next);
                          if (next) { setHairRefUrl(null); setHairRefPreview(null); }
                        }}
                        style={{
                          padding: "10px 22px", borderRadius: "12px",
                          background: isSelected
                            ? "linear-gradient(135deg, rgba(139,92,246,0.3), rgba(236,72,153,0.3))"
                            : "rgba(255,255,255,0.04)",
                          border: isSelected
                            ? "1px solid rgba(139,92,246,0.5)"
                            : "1px solid rgba(255,255,255,0.1)",
                          color: isSelected ? "#e2e8f0" : "#9ca3af",
                          fontSize: "14px", fontWeight: isSelected ? 600 : 400,
                          cursor: "pointer", transition: "all 0.2s ease",
                          fontFamily: "inherit", letterSpacing: "-0.01em",
                          boxShadow: isSelected ? "0 0 16px rgba(139,92,246,0.2)" : "none",
                        }}
                      >{s.label}</button>
                    );
                  })}
                </div>
              </div>

              {/* 헤어 레퍼런스 업로드 */}
              <div>
                <p style={{
                  fontSize: "12px", fontWeight: 500, letterSpacing: "0.08em",
                  textTransform: "uppercase", color: "#6b7280", marginBottom: "18px",
                }}>레퍼런스 사진</p>

                <input
                  ref={hairRefInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleHairRefUpload(file);
                  }}
                />

                {hairRefPreview ? (
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
                    <div style={{
                      width: "80px", height: "80px", borderRadius: "12px",
                      overflow: "hidden", position: "relative", flexShrink: 0,
                      border: "1px solid rgba(255,255,255,0.12)",
                    }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={hairRefPreview}
                        alt="헤어 레퍼런스"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                      {hairRefUploading && (
                        <div style={{
                          position: "absolute", inset: 0,
                          background: "rgba(0,0,0,0.65)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          <div style={{
                            width: "20px", height: "20px", borderRadius: "50%",
                            border: "2px solid transparent",
                            borderTopColor: "#8b5cf6",
                            animation: "spin 0.8s linear infinite",
                          }} />
                        </div>
                      )}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px", paddingTop: "4px" }}>
                      <span style={{
                        fontSize: "13px",
                        color: hairRefUploading ? "#6b7280" : "#a78bfa",
                        fontWeight: 500,
                      }}>
                        {hairRefUploading ? "업로드 중..." : "업로드 완료"}
                      </span>
                      <button
                        onClick={() => {
                          setHairRefPreview(null);
                          setHairRefUrl(null);
                          if (hairRefInputRef.current) hairRefInputRef.current.value = "";
                        }}
                        style={{
                          padding: "6px 14px", borderRadius: "8px",
                          background: "rgba(239,68,68,0.1)",
                          border: "1px solid rgba(239,68,68,0.2)",
                          color: "#fca5a5", fontSize: "12px",
                          cursor: "pointer", fontFamily: "inherit",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.2)";
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.1)";
                        }}
                      >삭제</button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => hairRefInputRef.current?.click()}
                    style={{
                      display: "flex", alignItems: "center", gap: "10px",
                      padding: "12px 20px", borderRadius: "12px",
                      background: "rgba(255,255,255,0.04)",
                      border: "1px dashed rgba(255,255,255,0.18)",
                      color: "#6b7280", fontSize: "14px",
                      cursor: "pointer", transition: "all 0.2s ease",
                      fontFamily: "inherit", letterSpacing: "-0.01em",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.borderColor = "rgba(139,92,246,0.45)";
                      (e.currentTarget as HTMLElement).style.color = "#a78bfa";
                      (e.currentTarget as HTMLElement).style.background = "rgba(139,92,246,0.06)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.18)";
                      (e.currentTarget as HTMLElement).style.color = "#6b7280";
                      (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    레퍼런스 사진 업로드
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 탭 콘텐츠 ─ 포즈변경 */}
          {activeTab === "pose" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
              {/* 프리셋 */}
              <div>
                <p style={{
                  fontSize: "12px", fontWeight: 500, letterSpacing: "0.08em",
                  textTransform: "uppercase", color: "#6b7280", marginBottom: "18px",
                }}>포즈 선택</p>
                <div className="grid grid-cols-3 gap-[10px]">
                  {POSES.map((p) => {
                    const isSelected = selectedPose === p.value;
                    return (
                      <button
                        key={p.value}
                        onClick={() => {
                          const next = isSelected ? null : p.value;
                          setSelectedPose(next);
                          if (next) { setPoseRefUrl(null); setPoseRefPreview(null); }
                        }}
                        style={{
                          padding: "12px 26px", borderRadius: "14px",
                          background: isSelected
                            ? "linear-gradient(135deg, rgba(139,92,246,0.3), rgba(236,72,153,0.3))"
                            : "rgba(255,255,255,0.04)",
                          border: isSelected
                            ? "1px solid rgba(139,92,246,0.5)"
                            : "1px solid rgba(255,255,255,0.1)",
                          color: isSelected ? "#e2e8f0" : "#9ca3af",
                          fontSize: "14px", fontWeight: isSelected ? 600 : 400,
                          cursor: "pointer", transition: "all 0.2s ease",
                          fontFamily: "inherit", letterSpacing: "-0.01em",
                          boxShadow: isSelected ? "0 0 16px rgba(139,92,246,0.2)" : "none",
                        }}
                      >{p.label}</button>
                    );
                  })}
                </div>
              </div>

              {/* 레퍼런스 업로드 */}
              <div>
                <p style={{
                  fontSize: "12px", fontWeight: 500, letterSpacing: "0.08em",
                  textTransform: "uppercase", color: "#6b7280", marginBottom: "18px",
                }}>레퍼런스 사진</p>

                <input
                  ref={poseRefInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handlePoseRefUpload(file);
                  }}
                />

                {poseRefPreview ? (
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
                    {/* 썸네일 */}
                    <div style={{
                      width: "80px", height: "80px", borderRadius: "12px",
                      overflow: "hidden", position: "relative", flexShrink: 0,
                      border: "1px solid rgba(255,255,255,0.12)",
                    }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={poseRefPreview}
                        alt="레퍼런스"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                      {poseRefUploading && (
                        <div style={{
                          position: "absolute", inset: 0,
                          background: "rgba(0,0,0,0.65)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          <div style={{
                            width: "20px", height: "20px", borderRadius: "50%",
                            border: "2px solid transparent",
                            borderTopColor: "#8b5cf6",
                            animation: "spin 0.8s linear infinite",
                          }} />
                        </div>
                      )}
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "10px", paddingTop: "4px" }}>
                      <span style={{
                        fontSize: "13px",
                        color: poseRefUploading ? "#6b7280" : "#a78bfa",
                        fontWeight: 500,
                      }}>
                        {poseRefUploading ? "업로드 중..." : "업로드 완료"}
                      </span>
                      <button
                        onClick={() => {
                          setPoseRefPreview(null);
                          setPoseRefUrl(null);
                          if (poseRefInputRef.current) poseRefInputRef.current.value = "";
                        }}
                        style={{
                          padding: "6px 14px", borderRadius: "8px",
                          background: "rgba(239,68,68,0.1)",
                          border: "1px solid rgba(239,68,68,0.2)",
                          color: "#fca5a5", fontSize: "12px",
                          cursor: "pointer", fontFamily: "inherit",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.2)";
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.1)";
                        }}
                      >삭제</button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => poseRefInputRef.current?.click()}
                    style={{
                      display: "flex", alignItems: "center", gap: "10px",
                      padding: "12px 20px", borderRadius: "12px",
                      background: "rgba(255,255,255,0.04)",
                      border: "1px dashed rgba(255,255,255,0.18)",
                      color: "#6b7280", fontSize: "14px",
                      cursor: "pointer", transition: "all 0.2s ease",
                      fontFamily: "inherit", letterSpacing: "-0.01em",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.borderColor = "rgba(139,92,246,0.45)";
                      (e.currentTarget as HTMLElement).style.color = "#a78bfa";
                      (e.currentTarget as HTMLElement).style.background = "rgba(139,92,246,0.06)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.18)";
                      (e.currentTarget as HTMLElement).style.color = "#6b7280";
                      (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    레퍼런스 사진 업로드
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {/* 생성하기 버튼 */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
          <button
            onClick={handleGenerate}
            disabled={!canGenerate}
            className="w-full sm:w-auto"
            style={{
              padding: "16px 56px", borderRadius: "14px",
              background: canGenerate
                ? "linear-gradient(135deg, #8b5cf6, #ec4899)"
                : "rgba(255,255,255,0.06)",
              border: "none",
              color: canGenerate ? "#ffffff" : "#4b5563",
              fontSize: "16px", fontWeight: 600,
              fontFamily: "inherit", letterSpacing: "-0.02em",
              cursor: canGenerate ? "pointer" : "not-allowed",
              transition: "all 0.25s ease",
              boxShadow: canGenerate
                ? "0 8px 32px rgba(139,92,246,0.35), 0 0 0 1px rgba(139,92,246,0.2)"
                : "none",
            }}
            onMouseEnter={(e) => {
              if (!canGenerate) return;
              (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
              (e.currentTarget as HTMLElement).style.boxShadow =
                "0 12px 40px rgba(139,92,246,0.45), 0 0 0 1px rgba(139,92,246,0.25)";
            }}
            onMouseLeave={(e) => {
              if (!canGenerate) return;
              (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
              (e.currentTarget as HTMLElement).style.boxShadow =
                "0 8px 32px rgba(139,92,246,0.35), 0 0 0 1px rgba(139,92,246,0.2)";
            }}
          >
            {loading
              ? (loadingProgress
                  ? `생성 중... (${loadingProgress.current}/${loadingProgress.total})`
                  : "생성 중...")
              : activeTab === "fitting"
                ? `${TAB_LABEL.fitting}  ·  ${FITTING_MODES.find((m) => m.key === fittingMode)!.price}`
                : `${TAB_LABEL[activeTab]}  ·  ${TAB_PRICE[activeTab]}`}
          </button>
          <p style={{ fontSize: "12px", color: "#4b5563", letterSpacing: "-0.01em" }}>
            {activeTab === "fitting"
              ? `1회 ${FITTING_MODES.find((m) => m.key === fittingMode)!.price}`
              : activeTab === "hair"
              ? "1회 380원"
              : "1회 380원"}
          </p>
        </div>

        {/* 에러 */}
        {error && (
          <div style={{
            padding: "14px 18px", borderRadius: "12px",
            background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)",
            color: "#fca5a5", fontSize: "14px",
            display: "flex", alignItems: "center", gap: "10px",
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              style={{ flexShrink: 0 }}>
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            {error}
          </div>
        )}

        {/* 이번 세션 결과 */}
        <section style={{
          padding: "28px", borderRadius: "20px",
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.07)",
          backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
        }}>
          {/* 헤더 */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            marginBottom: "24px",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <h2 style={{
                fontSize: "13px", fontWeight: 500, letterSpacing: "0.08em",
                textTransform: "uppercase", color: "#6b7280", margin: 0,
              }}>이번 세션 결과</h2>
              {results.length > 0 && (
                <span style={{
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                  width: "20px", height: "20px", borderRadius: "50%",
                  background: "rgba(139,92,246,0.2)", border: "1px solid rgba(139,92,246,0.35)",
                  fontSize: "11px", fontWeight: 600, color: "#a78bfa",
                }}>{results.length}</span>
              )}
            </div>
            {results.length > 0 && (
              <button
                onClick={() => setResults([])}
                style={{
                  padding: "5px 12px", borderRadius: "8px",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "#6b7280", fontSize: "12px",
                  cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.color = "#e2e8f0";
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.color = "#6b7280";
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
                }}
              >전체 삭제</button>
            )}
          </div>

          {/* 생성 중 인디케이터 */}
          {loading && (
            <div style={{
              display: "flex", alignItems: "center", gap: "14px",
              padding: "14px 18px", borderRadius: "12px", marginBottom: "20px",
              background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.2)",
            }}>
              <div style={{
                width: "18px", height: "18px", flexShrink: 0, borderRadius: "50%",
                border: "2px solid transparent",
                borderTopColor: "#8b5cf6", borderRightColor: "#8b5cf6",
                animation: "spin 0.8s linear infinite",
              }} />
              <span style={{ fontSize: "14px", color: "#a78bfa", fontWeight: 500 }}>
                {loadingProgress
                  ? `생성 중... (${loadingProgress.current}/${loadingProgress.total})`
                  : "생성 중..."}
              </span>
            </div>
          )}

          {/* 빈 상태 */}
          {results.length === 0 && !loading && (
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              justifyContent: "center", gap: "12px", padding: "48px 0",
            }}>
              <div style={{
                width: "48px", height: "48px", borderRadius: "14px",
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                  stroke="#4b5563" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </div>
              <p style={{ fontSize: "14px", color: "#4b5563", letterSpacing: "-0.01em", margin: 0 }}>
                아직 생성된 결과가 없어요
              </p>
            </div>
          )}

          {/* 결과 그리드 */}
          {results.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {results.map((item, i) => (
                <ResultCard key={`${item.url}-${i}`} item={item} index={i} />
              ))}
            </div>
          )}
        </section>
      </main>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .result-card-overlay { opacity: 0; transition: opacity 0.2s; }
        .result-card:hover .result-card-overlay { opacity: 1; }
      `}</style>
    </div>
  );
}
