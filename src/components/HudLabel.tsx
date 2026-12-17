import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, FONT, clamp, EASE } from "../brand/tokens";

/** Small monospace HUD tag with corner ticks; types on from frame `at`. */
export const HudLabel: React.FC<{
  text: string;
  at?: number;
  x: number;
  y: number;
  color?: string;
  size?: number;
  anchor?: "left" | "center" | "right";
  box?: boolean;
  style?: React.CSSProperties;
}> = ({ text, at = 0, x, y, color = C.cyan, size = 30, anchor = "left", box = true, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 10], [0, 1], { ...clamp, easing: EASE });
  const shown = text.slice(0, Math.ceil(p * text.length));
  const tx = anchor === "center" ? "-50%" : anchor === "right" ? "-100%" : "0%";
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        translate: `${tx} -50%`,
        opacity: p > 0 ? 1 : 0,
        fontFamily: FONT.mono,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: 2,
        color,
        whiteSpace: "pre",
        padding: box ? `${size * 0.25}px ${size * 0.45}px` : 0,
        border: box ? `2px solid ${color}` : undefined,
        background: box ? "rgba(10,10,14,0.7)" : undefined,
        textShadow: "0 2px 8px rgba(0,0,0,0.9)",
        ...style,
      }}
    >
      {/* keeps the box at full width while the text types on */}
      <span>{shown}</span>
      <span style={{ opacity: 0 }}>{text.slice(shown.length)}</span>
    </div>
  );
};
