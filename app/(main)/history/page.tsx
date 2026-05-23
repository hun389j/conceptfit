"use client";

import { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

type HistoryItem = {
  id: string;
  type: "fitting" | "hair";
  result_url: string;
  hair_color?: string;
  created_at: string;
  member_id?: string;
  outfit_id?: string;
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const TYPE_LABEL: Record<string, string> = {
  fitting: "의상 피팅",
  hair: "헤어 컬러",
};

export default function HistoryPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState("");
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const fetchHistory = useCallback(async () => {
    if (!email.trim()) return;
    setLoading(true);
    setSearched(false);
    const res = await fetch(`/api/history?email=${encodeURIComponent(email.trim())}`);
    const data = await res.json();
    setItems(Array.isArray(data) ? data : []);
    setLoading(false);
    setSearched(true);
  }, [email]);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("conceptfit_email");
      if (saved) setEmail(saved);
    }
  }, []);

  useEffect(() => {
    if (email) fetchHistory();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email]);

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("conceptfit_email");
    }
    setEmail("");
    setItems([]);
    setSearched(false);
    router.push("/fitting");
  };

  const handleDownload = async (url: string) => {
    const filename = `conceptfit_${Date.now()}.png`;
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
  };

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
          background: "rgba(0,0,0,0.8)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {/* 뒤로가기 버튼 */}
          <button
            onClick={() => router.push("/fitting")}
            style={{
              display: "flex", alignItems: "center", gap: "6px",
              padding: "8px 14px", borderRadius: "10px",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#9ca3af", fontSize: "13px", fontWeight: 500,
              cursor: "pointer", transition: "all 0.2s ease",
              letterSpacing: "-0.01em", fontFamily: "inherit",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.09)";
              (e.currentTarget as HTMLElement).style.color = "#e2e8f0";
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.18)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
              (e.currentTarget as HTMLElement).style.color = "#9ca3af";
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.1)";
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            피팅으로 돌아가기
          </button>
          <div
            style={{
              width: "28px", height: "28px", borderRadius: "8px",
              background: "linear-gradient(135deg, #8b5cf6, #ec4899)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 0 16px rgba(139,92,246,0.4)",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z" />
            </svg>
          </div>
          <span
            style={{
              fontSize: "18px", fontWeight: 700, letterSpacing: "-0.04em",
              background: "linear-gradient(135deg, #ffffff 40%, #a78bfa)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
            }}
          >
            ConceptFit
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {mounted && email && (
            <span style={{ fontSize: "13px", color: "#6b7280", letterSpacing: "-0.01em" }}>
              {email}
            </span>
          )}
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
      </header>

      <main
        className="px-4 md:px-8"
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          paddingTop: "48px",
          display: "flex",
          flexDirection: "column",
          gap: "40px",
        }}
      >
        {/* 제목 */}
        <div>
          <h1
            style={{
              fontSize: "32px",
              fontWeight: 700,
              letterSpacing: "-0.04em",
              color: "#ffffff",
              marginBottom: "8px",
            }}
          >
            히스토리
          </h1>
          {mounted && !email && (
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              gap: "16px", padding: "60px 0",
            }}>
              <p style={{ fontSize: "15px", color: "#6b7280", letterSpacing: "-0.01em" }}>
                로그인이 필요합니다
              </p>
              <button
                onClick={() => router.push("/fitting")}
                style={{
                  padding: "10px 24px", borderRadius: "12px",
                  background: "linear-gradient(135deg, #8b5cf6, #ec4899)",
                  border: "none", color: "#ffffff",
                  fontSize: "14px", fontWeight: 600, fontFamily: "inherit",
                  cursor: "pointer", letterSpacing: "-0.01em",
                  boxShadow: "0 4px 20px rgba(139,92,246,0.3)",
                }}
              >
                피팅 페이지로 이동
              </button>
            </div>
          )}
        </div>

        {/* 로딩 스켈레톤 */}
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                style={{
                  borderRadius: "16px",
                  background: "rgba(255,255,255,0.04)",
                  overflow: "hidden",
                  animation: "pulse 1.5s ease-in-out infinite",
                  animationDelay: `${i * 0.08}s`,
                }}
              >
                <div style={{ aspectRatio: "3/4", background: "rgba(255,255,255,0.03)" }} />
                <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div style={{ height: "12px", borderRadius: "6px", background: "rgba(255,255,255,0.06)", width: "60%" }} />
                  <div style={{ height: "10px", borderRadius: "5px", background: "rgba(255,255,255,0.04)", width: "40%" }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 빈 상태 */}
        {!loading && searched && items.length === 0 && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "20px",
              padding: "80px 0",
            }}
          >
            <div
              style={{
                width: "72px",
                height: "72px",
                borderRadius: "20px",
                background: "rgba(139,92,246,0.08)",
                border: "1px solid rgba(139,92,246,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="rgba(139,92,246,0.5)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
            <div style={{ textAlign: "center" }}>
              <p
                style={{
                  fontSize: "17px",
                  fontWeight: 600,
                  color: "#e2e8f0",
                  marginBottom: "6px",
                  letterSpacing: "-0.02em",
                }}
              >
                아직 생성 기록이 없습니다
              </p>
              <p style={{ fontSize: "14px", color: "#4b5563" }}>
                피팅 페이지에서 첫 번째 결과를 만들어보세요
              </p>
            </div>
          </div>
        )}

        {/* 결과 그리드 */}
        {!loading && items.length > 0 && (
          <>
            {/* 통계 */}
            <div
              style={{
                display: "flex",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              {[
                { label: "총 생성", value: `${items.length}건` },
                {
                  label: "의상 피팅",
                  value: `${items.filter((i) => i.type === "fitting").length}건`,
                },
                {
                  label: "헤어 컬러",
                  value: `${items.filter((i) => i.type === "hair").length}건`,
                },
                { label: "사용 크레딧", value: `${items.length} 크레딧` },
              ].map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    padding: "12px 20px",
                    borderRadius: "12px",
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.07)",
                  }}
                >
                  <span style={{ fontSize: "12px", color: "#6b7280", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                    {stat.label}
                  </span>
                  <p
                    style={{
                      fontSize: "20px",
                      fontWeight: 700,
                      color: "#ffffff",
                      letterSpacing: "-0.03em",
                      marginTop: "2px",
                    }}
                  >
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* 카드 그리드 */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {items.map((item) => (
                <HistoryCard
                  key={item.id}
                  item={item}
                  onDownload={handleDownload}
                />
              ))}
            </div>
          </>
        )}
      </main>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

function HistoryCard({
  item,
  onDownload,
}: {
  item: HistoryItem;
  onDownload: (url: string) => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: "16px",
        background: "rgba(255,255,255,0.04)",
        border: `1px solid ${hovered ? "rgba(139,92,246,0.3)" : "rgba(255,255,255,0.07)"}`,
        overflow: "hidden",
        transition: "all 0.25s ease",
        transform: hovered ? "translateY(-4px)" : "none",
        boxShadow: hovered
          ? "0 16px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(139,92,246,0.15)"
          : "0 2px 8px rgba(0,0,0,0.3)",
      }}
    >
      {/* 이미지 */}
      <div
        style={{
          aspectRatio: "3/4",
          position: "relative",
          background: "rgba(255,255,255,0.02)",
          overflow: "hidden",
        }}
      >
        <Image
          src={item.result_url}
          alt="결과 이미지"
          fill
          style={{ objectFit: "cover", transition: "transform 0.4s ease" }}
          sizes="220px"
        />
        {/* 타입 배지 */}
        <div
          style={{
            position: "absolute",
            top: "10px",
            left: "10px",
            padding: "4px 10px",
            borderRadius: "999px",
            background: "rgba(0,0,0,0.65)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            gap: "5px",
          }}
        >
          {item.type === "hair" && item.hair_color && (
            <div
              style={{
                width: "9px",
                height: "9px",
                borderRadius: "50%",
                background: item.hair_color,
                border: "1px solid rgba(255,255,255,0.3)",
                flexShrink: 0,
              }}
            />
          )}
          <span style={{ fontSize: "11px", color: "#d1d5db", fontWeight: 500 }}>
            {TYPE_LABEL[item.type] ?? item.type}
          </span>
        </div>
      </div>

      {/* 하단 정보 */}
      <div style={{ padding: "14px 16px" }}>
        <p
          style={{
            fontSize: "12px",
            color: "#9ca3af",
            letterSpacing: "-0.01em",
            marginBottom: "10px",
            lineHeight: 1.4,
          }}
        >
          {formatDate(item.created_at)}
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              padding: "3px 9px",
              borderRadius: "999px",
              background: "rgba(139,92,246,0.1)",
              border: "1px solid rgba(139,92,246,0.2)",
            }}
          >
            <span
              style={{
                fontSize: "10px",
                background: "linear-gradient(135deg, #8b5cf6, #ec4899)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              ✦
            </span>
            <span style={{ fontSize: "11px", color: "#a78bfa", fontWeight: 500 }}>
              1 크레딧
            </span>
          </div>

          <button
            onClick={() => onDownload(item.result_url)}
            title="다운로드"
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "8px",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#9ca3af",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.2s ease",
              flexShrink: 0,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(139,92,246,0.2)";
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(139,92,246,0.4)";
              (e.currentTarget as HTMLElement).style.color = "#a78bfa";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)";
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.1)";
              (e.currentTarget as HTMLElement).style.color = "#9ca3af";
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
