"use client";

import Image from "next/image";

type Props = {
  resultUrls: string[];
  loading?: boolean;
  loadingProgress?: { current: number; total: number };
  onRegenerate?: () => void;
};

function downloadImage(url: string, index: number) {
  const a = document.createElement("a");
  a.href = url;
  a.download = `conceptfit_${Date.now()}_${index + 1}.png`;
  a.click();
}

export default function ResultViewer({ resultUrls, loading, loadingProgress, onRegenerate }: Props) {
  const hasResults = resultUrls.length > 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* 로딩 상태 */}
      {loading && (
        <div
          style={{
            borderRadius: "20px",
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
            padding: "60px 40px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "20px",
          }}
        >
          <div style={{ position: "relative", width: "56px", height: "56px" }}>
            <div
              style={{
                position: "absolute", inset: 0, borderRadius: "50%",
                border: "2px solid transparent",
                borderTopColor: "#8b5cf6", borderRightColor: "#8b5cf6",
                animation: "spin 1s linear infinite",
              }}
            />
            <div
              style={{
                position: "absolute", inset: "8px", borderRadius: "50%",
                border: "2px solid transparent",
                borderTopColor: "#ec4899",
                animation: "spin 0.7s linear infinite reverse",
              }}
            />
            <div
              style={{
                position: "absolute", inset: "-8px", borderRadius: "50%",
                background: "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)",
                animation: "pulse 2s ease-in-out infinite",
              }}
            />
          </div>
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "15px", fontWeight: 500, color: "#e2e8f0", marginBottom: "4px", letterSpacing: "-0.01em" }}>
              {loadingProgress
                ? `생성 중... (${loadingProgress.current}/${loadingProgress.total})`
                : "생성 중..."}
            </p>
            <p style={{ fontSize: "13px", color: "#6b7280" }}>
              AI가 피팅을 처리하고 있어요
            </p>
          </div>
          {/* 완료된 결과 미리 표시 */}
          {hasResults && (
            <p style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>
              {resultUrls.length}개 완료됨
            </p>
          )}
        </div>
      )}

      {/* 결과 그리드 */}
      {hasResults && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: resultUrls.length === 1
              ? "minmax(0, 380px)"
              : "repeat(auto-fill, minmax(220px, 1fr))",
            gap: "16px",
          }}
        >
          {resultUrls.map((url, i) => (
            <ResultCard key={url} url={url} index={i} />
          ))}
        </div>
      )}

      {/* 다시 생성 버튼 */}
      {hasResults && !loading && onRegenerate && (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <button
            onClick={onRegenerate}
            style={{
              display: "flex", alignItems: "center", gap: "8px",
              padding: "11px 28px", borderRadius: "12px",
              background: "linear-gradient(135deg, rgba(139,92,246,0.2), rgba(236,72,153,0.2))",
              border: "1px solid rgba(139,92,246,0.3)",
              color: "#e2e8f0", fontSize: "14px", fontWeight: 500,
              cursor: "pointer", transition: "all 0.2s ease",
              letterSpacing: "-0.01em", fontFamily: "inherit",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background =
                "linear-gradient(135deg, rgba(139,92,246,0.35), rgba(236,72,153,0.35))";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background =
                "linear-gradient(135deg, rgba(139,92,246,0.2), rgba(236,72,153,0.2))";
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            다시 생성
          </button>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{opacity:.6;transform:scale(1)} 50%{opacity:1;transform:scale(1.05)} }
        .result-card-overlay { opacity: 0; transition: opacity 0.2s; }
        .result-card:hover .result-card-overlay { opacity: 1; }
      `}</style>
    </div>
  );
}

function ResultCard({ url, index }: { url: string; index: number }) {
  return (
    <div
      className="result-card"
      style={{
        borderRadius: "16px",
        overflow: "hidden",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
        position: "relative",
      }}
    >
      {/* 이미지 */}
      <div style={{ aspectRatio: "3/4", position: "relative" }}>
        <Image
          src={url}
          alt={`피팅 결과 ${index + 1}`}
          fill
          style={{ objectFit: "contain" }}
          sizes="(max-width: 768px) 100vw, 380px"
        />

        {/* 호버 오버레이 */}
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
            onClick={() => downloadImage(url, index)}
            style={{
              display: "flex", alignItems: "center", gap: "8px",
              padding: "10px 20px", borderRadius: "10px",
              background: "rgba(255,255,255,0.15)",
              border: "1px solid rgba(255,255,255,0.25)",
              color: "#ffffff", fontSize: "13px", fontWeight: 500,
              cursor: "pointer", transition: "all 0.15s ease",
              backdropFilter: "blur(8px)", fontFamily: "inherit",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.25)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.15)";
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

      {/* 하단 인덱스 표시 (2개 이상일 때만) */}
      <div
        style={{
          padding: "8px 12px",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}
      >
        <span style={{ fontSize: "12px", color: "#6b7280" }}>
          결과 {index + 1}
        </span>
        <button
          onClick={() => downloadImage(url, index)}
          style={{
            display: "flex", alignItems: "center", gap: "6px",
            padding: "5px 10px", borderRadius: "7px",
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "#9ca3af", fontSize: "12px",
            cursor: "pointer", transition: "all 0.15s ease",
            fontFamily: "inherit",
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
