import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, TEXT_COL, TEXT_OUTLINE } from "../brand/tokens";

/**
 * Archivo Black, uppercase, tight tracking. Lines of words; each word springs in at its own frame
 * (usually the frame the voice says it). Words with `color` get the accent.
 */
export const KineticTitle: React.FC<{
  lines: { words: { text: string; at: number; color?: string }[]; size: number }[];
  top: number;
}> = ({ lines, top }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", left: TEXT_COL.left, width: TEXT_COL.width, top, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      {lines.map((l, li) => (
        <div key={li} style={{ display: "flex", gap: l.size * 0.28, fontFamily: FONT.title, fontSize: l.size, lineHeight: 1, letterSpacing: -1, textTransform: "uppercase", ...TEXT_OUTLINE }}>
          {l.words.map((w, wi) => {
            const p = spring({ frame: frame - w.at, fps, config: { damping: 14, stiffness: 220 } });
            return (
              <span key={wi} style={{ display: "inline-block", color: w.color ?? C.white, opacity: Math.min(1, p * 1.5), scale: String(0.6 + 0.4 * p), translate: `0 ${(1 - p) * 30}px` }}>
                {w.text}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
