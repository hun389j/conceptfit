"use client";

import { useEffect, useState } from "react";

export default function CreditBadge() {
  const [email, setEmail] = useState<string | null>(null);
  const [credits, setCredits] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem("conceptfit_email");
    setEmail(saved);
  }, []);

  useEffect(() => {
    if (!email) return;
    fetch(`/api/credits?email=${encodeURIComponent(email)}`)
      .then((r) => r.json())
      .then((data) => setCredits(data.amount ?? 0));
  }, [email]);

  if (!email) return null;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "7px 16px",
        borderRadius: "999px",
        background: "rgba(139, 92, 246, 0.12)",
        border: "1px solid rgba(139, 92, 246, 0.35)",
        boxShadow:
          "0 0 20px rgba(139, 92, 246, 0.2), inset 0 1px 0 rgba(255,255,255,0.05)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        cursor: "default",
        userSelect: "none",
      }}
    >
      <span
        style={{
          fontSize: "11px",
          background: "linear-gradient(135deg, #8b5cf6, #ec4899)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          lineHeight: 1,
        }}
      >
        ✦
      </span>
      <span
        style={{
          fontSize: "13px",
          fontWeight: 500,
          letterSpacing: "-0.01em",
          color: credits === null ? "#6b7280" : "#e2e8f0",
          transition: "color 0.2s",
        }}
      >
        {credits === null ? "로딩 중..." : `잔여 ${credits.toLocaleString()}원`}
      </span>
    </div>
  );
}
