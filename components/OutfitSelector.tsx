"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
type Outfit = {
  id: string;
  name: string;
  image_url: string;
  category?: string;
};

type Props = {
  onSelect: (outfit: Outfit) => void;
  selectedIds?: string[];
};

export default function OutfitSelector({ onSelect, selectedIds = [] }: Props) {
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [loading, setLoading] = useState(true);
  const [hovered, setHovered] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const loadOutfits = () => {
    fetch("/api/outfits")
      .then((r) => r.json())
      .then((data) => {
        setOutfits(Array.isArray(data) ? data : []);
        setLoading(false);
      });
  };

  const deleteOutfit = async (outfit: Outfit, e: React.MouseEvent) => {
    e.stopPropagation();
    await fetch("/api/outfits", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: outfit.id, image_url: outfit.image_url }),
    });
    loadOutfits();
  };

  useEffect(() => { loadOutfits(); }, []);

  return (
    <>
      <div>
        <h2
          style={{
            fontSize: "13px",
            fontWeight: 500,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#6b7280",
            marginBottom: "16px",
          }}
        >
          의상 선택
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {loading
            ? [...Array(6)].map((_, i) => (
                <div
                  key={i}
                  style={{
                    aspectRatio: "3/4",
                    borderRadius: "12px",
                    background: "rgba(255,255,255,0.05)",
                    animation: "pulse 1.5s ease-in-out infinite",
                    animationDelay: `${i * 0.08}s`,
                  }}
                />
              ))
            : outfits.map((outfit) => {
                const isSelected = selectedIds.includes(outfit.id);
                const isHov = hovered === outfit.id;
                return (
                  <div
                    key={outfit.id}
                    style={{ position: "relative" }}
                    onMouseEnter={() => setHovered(outfit.id)}
                    onMouseLeave={() => setHovered(null)}
                  >
                    {/* 삭제 버튼 */}
                    {isHov && (
                      <button
                        onClick={(e) => deleteOutfit(outfit, e)}
                        style={{
                          position: "absolute", top: "6px", right: "6px",
                          zIndex: 10, width: "22px", height: "22px",
                          borderRadius: "50%", border: "none",
                          background: "rgba(0,0,0,0.7)",
                          backdropFilter: "blur(4px)",
                          color: "#ffffff", cursor: "pointer",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          transition: "background 0.15s",
                        }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.85)"; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(0,0,0,0.7)"; }}
                      >
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
                          stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  <button
                    onClick={() => onSelect(outfit)}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: 0,
                      textAlign: "left",
                      width: "100%",
                      transition: "transform 0.2s cubic-bezier(0.34,1.56,0.64,1)",
                      transform: isHov && !isSelected ? "translateY(-3px)" : "none",
                    }}
                  >
                    <div
                      style={{
                        aspectRatio: "3/4",
                        borderRadius: "12px",
                        overflow: "hidden",
                        position: "relative",
                        padding: isSelected ? "2.5px" : "0",
                        background: isSelected
                          ? "linear-gradient(135deg, #8b5cf6, #ec4899)"
                          : "rgba(255,255,255,0.06)",
                        boxShadow: isSelected
                          ? "0 0 24px rgba(139,92,246,0.4), 0 0 48px rgba(236,72,153,0.15)"
                          : isHov
                            ? "0 8px 24px rgba(0,0,0,0.4)"
                            : "0 2px 8px rgba(0,0,0,0.3)",
                        transition: "all 0.25s ease",
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          height: "100%",
                          borderRadius: isSelected ? "10px" : "12px",
                          overflow: "hidden",
                          position: "relative",
                          background: "rgba(18,18,20,0.9)",
                        }}
                      >
                        {outfit.image_url ? (
                          <Image
                            src={outfit.image_url}
                            alt={outfit.name}
                            fill
                            style={{ objectFit: "cover" }}
                            sizes="110px"
                          />
                        ) : (
                          <div
                            style={{
                              width: "100%",
                              height: "100%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              background: "linear-gradient(135deg, rgba(139,92,246,0.15), rgba(236,72,153,0.15))",
                            }}
                          >
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
                              stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z" />
                            </svg>
                          </div>
                        )}

                        {outfit.category && (
                          <div
                            style={{
                              position: "absolute", top: "8px", left: "8px",
                              padding: "2px 8px", borderRadius: "999px",
                              background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)",
                              fontSize: "10px", color: "#9ca3af",
                              fontWeight: 500, letterSpacing: "0.02em",
                            }}
                          >
                            {outfit.category}
                          </div>
                        )}
                      </div>
                    </div>

                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: isSelected ? 500 : 400,
                        color: isSelected ? "#e2e8f0" : "#9ca3af",
                        paddingLeft: "2px",
                        transition: "color 0.2s",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        width: "100%",
                      }}
                    >
                      {outfit.name}
                    </span>
                  </button>
                  </div>
                );
              })}

          {/* 의상 추가 버튼 */}
          {!loading && (
            <button
              onClick={() => setShowModal(true)}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 0,
                textAlign: "left",
              }}
            >
              <div
                style={{
                  aspectRatio: "3/4",
                  borderRadius: "12px",
                  border: "1.5px dashed rgba(255,255,255,0.1)",
                  background: "rgba(255,255,255,0.03)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(139,92,246,0.08)";
                  (e.currentTarget as HTMLElement).style.borderColor = "rgba(139,92,246,0.35)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)";
                  (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.1)";
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                  stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </div>
              <span style={{ fontSize: "12px", color: "#4b5563", paddingLeft: "2px" }}>
                의상 추가
              </span>
            </button>
          )}
        </div>
      </div>

      {/* 모달 */}
      {showModal && (
        <AddOutfitModal
          onClose={() => setShowModal(false)}
          onSaved={() => { setShowModal(false); loadOutfits(); }}
        />
      )}

      <style>{`
        @keyframes pulse { 0%,100%{opacity:.4} 50%{opacity:.8} }
      `}</style>
    </>
  );
}

// ── 모달 컴포넌트 ────────────────────────────────────────────────

const CATEGORIES = ["tops", "bottoms", "one-pieces", "shoes", "accessory", "auto"];
const CATEGORY_LABELS: Record<string, string> = {
  tops: "상의",
  bottoms: "하의",
  "one-pieces": "원피스",
  shoes: "신발",
  accessory: "액세서리",
  auto: "자동감지",
};

function AddOutfitModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSave = async () => {
    if (!name.trim() || !file) return;
    setSaving(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      if (category.trim()) formData.append("category", category.trim());
      formData.append("file", file);
      const res = await fetch("/api/outfits", { method: "POST", body: formData });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "저장 실패");
      }
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "저장 실패");
      setSaving(false);
    }
  };

  const handleBackdrop = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  const canSave = !!name.trim() && !!file && !saving;

  return (
    <div
      onClick={handleBackdrop}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        background: "rgba(0,0,0,0.75)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          borderRadius: "24px",
          background: "rgba(18,18,20,0.95)",
          border: "1px solid rgba(255,255,255,0.1)",
          boxShadow: "0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.05)",
          padding: "32px",
        }}
      >
        {/* 헤더 */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "28px" }}>
          <h3 style={{ fontSize: "18px", fontWeight: 700, letterSpacing: "-0.03em", color: "#ffffff" }}>
            의상 추가
          </h3>
          <button
            onClick={onClose}
            style={{
              width: "32px", height: "32px", borderRadius: "8px",
              background: "rgba(255,255,255,0.06)", border: "none",
              color: "#6b7280", cursor: "pointer", display: "flex",
              alignItems: "center", justifyContent: "center",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 이미지 업로드 */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "24px" }}>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            style={{
              width: "120px", height: "160px",
              borderRadius: "14px",
              border: `2px dashed ${preview ? "rgba(139,92,246,0.6)" : "rgba(255,255,255,0.12)"}`,
              background: "rgba(255,255,255,0.03)",
              overflow: "hidden", cursor: "pointer", position: "relative",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              if (!preview) (e.currentTarget as HTMLElement).style.borderColor = "rgba(139,92,246,0.5)";
            }}
            onMouseLeave={(e) => {
              if (!preview) (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.12)";
            }}
          >
            {preview ? (
              <>
                <Image src={preview} alt="preview" fill style={{ objectFit: "cover" }} sizes="120px" />
                <div
                  style={{
                    position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    opacity: 0, transition: "opacity 0.2s",
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = "1"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = "0"; }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                    stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </div>
              </>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                  stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.2)" }}>이미지 선택</span>
              </div>
            )}
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />
        </div>

        {/* 입력 필드 */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "24px" }}>
          <OutfitInput
            placeholder="의상 이름 *"
            value={name}
            onChange={setName}
            autoFocus
          />

          {/* 카테고리 버튼 그룹 */}
          <div>
            <p style={{ fontSize: "12px", color: "#6b7280", marginBottom: "8px", letterSpacing: "0.04em" }}>
              카테고리
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(category === cat ? "" : cat)}
                  style={{
                    padding: "5px 12px",
                    borderRadius: "999px",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "12px",
                    fontFamily: "inherit",
                    fontWeight: 500,
                    transition: "all 0.15s ease",
                    background: category === cat
                      ? "linear-gradient(135deg, rgba(139,92,246,0.3), rgba(236,72,153,0.3))"
                      : "rgba(255,255,255,0.06)",
                    color: category === cat ? "#e2e8f0" : "#6b7280",
                    boxShadow: category === cat ? "0 0 0 1px rgba(139,92,246,0.4)" : "none",
                  }}
                >
                  {CATEGORY_LABELS[cat] ?? cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <div style={{
            padding: "10px 14px", borderRadius: "10px", marginBottom: "16px",
            background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)",
            fontSize: "13px", color: "#fca5a5",
          }}>
            {error}
          </div>
        )}

        {/* 저장 버튼 */}
        <button
          onClick={handleSave}
          disabled={!canSave}
          style={{
            width: "100%", height: "50px", borderRadius: "13px", border: "none",
            background: canSave
              ? "linear-gradient(135deg, #8b5cf6, #ec4899)"
              : "rgba(255,255,255,0.06)",
            color: canSave ? "#ffffff" : "#4b5563",
            fontSize: "15px", fontWeight: 600, fontFamily: "inherit",
            letterSpacing: "-0.01em",
            cursor: canSave ? "pointer" : "not-allowed",
            transition: "all 0.2s ease",
            boxShadow: canSave ? "0 8px 24px rgba(139,92,246,0.35)" : "none",
          }}
        >
          {saving ? "저장 중..." : "저장"}
        </button>
      </div>
    </div>
  );
}

function OutfitInput({
  placeholder, value, onChange, autoFocus,
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  autoFocus?: boolean;
}) {
  return (
    <input
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      autoFocus={autoFocus}
      style={{
        width: "100%", height: "46px", padding: "0 16px",
        borderRadius: "11px",
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.1)",
        color: "#ffffff", fontSize: "15px", fontFamily: "inherit",
        letterSpacing: "-0.01em", outline: "none",
        transition: "border-color 0.2s, box-shadow 0.2s",
      }}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = "rgba(139,92,246,0.5)";
        e.currentTarget.style.boxShadow = "0 0 0 3px rgba(139,92,246,0.12)";
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
        e.currentTarget.style.boxShadow = "none";
      }}
    />
  );
}
