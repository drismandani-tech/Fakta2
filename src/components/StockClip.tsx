import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GridBackground, Vignette } from "../brand/GridBackground";
import { clamp } from "../brand/tokens";

/**
 * Stock footage graded to the channel look (contrast up, saturation about -20 %, warm or cool tint)
 * with the grid and a vignette on top, plus a slow push-in. Missing files render as the grid only,
 * so stills can be checked before the stock is downloaded.
 */
export const StockClip: React.FC<{ src: string; trimSeconds?: number; tint?: "warm" | "cool"; zoom?: [number, number]; len: number; exists?: boolean }> = ({
  src,
  trimSeconds = 0,
  tint = "warm",
  zoom = [1.0, 1.06],
  len,
  exists = true,
  origin = "50% 50%",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tintColor = tint === "warm" ? "rgba(255,122,26,0.16)" : "rgba(92,225,230,0.12)";
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {exists ? (
        <OffthreadVideo
          src={staticFile(src)}
          startFrom={Math.round(trimSeconds * fps)}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "contrast(1.18) saturate(0.8) brightness(0.95)",
            scale: String(interpolate(frame, [0, len], zoom, clamp)),
            transformOrigin: origin,
          }}
        />
      ) : (
        <GridBackground />
      )}
      <AbsoluteFill style={{ backgroundColor: tintColor, mixBlendMode: "soft-light" }} />
      <GridBackground solid={false} opacity={0.08} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};
