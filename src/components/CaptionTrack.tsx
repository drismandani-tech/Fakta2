import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, TEXT_COL, TEXT_OUTLINE } from "../brand/tokens";
import { Page } from "./captions";

/**
 * Style guide section 3: one 2–4 word page at a time (no faded upcoming words), centred,
 * current word pops 1.0 → 1.08, keywords keep their accent colour.
 * `yAt(frame)` gives the caption centre line (default 66 % of height); `hidden(frame)` suppresses it.
 */
export const CaptionTrack: React.FC<{
  pages: Page[];
  yAt?: (frame: number) => number;
  hidden?: (frame: number) => boolean;
  size?: number;
  /** Fade everything out over the last frames (e.g. so the last frame matches frame 0 for a loop). */
  fadeOut?: { from: number; to: number };
}> = ({ pages, yAt = () => 1267, hidden = () => false, size = 62, fadeOut }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  if (hidden(frame)) return null;
  const page = pages.find((p) => ms >= p.startMs && ms < p.endMs);
  if (!page) return null;
  const pageStart = Math.round((page.startMs / 1000) * fps);
  const inP = spring({ frame: frame - pageStart, fps, config: { damping: 18, stiffness: 260 }, durationInFrames: 8 });
  const out = fadeOut ? interpolate(frame, [fadeOut.from, fadeOut.to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: TEXT_COL.left,
        width: TEXT_COL.width,
        top: yAt(frame),
        translate: `0 -50%`,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        // fixed word spacing that the active word's 8 % pop cannot eat (style guide section 3)
        columnGap: "0.32em",
        rowGap: size * 0.1,
        fontFamily: FONT.caption,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.12,
        color: C.white,
        scale: String(0.92 + 0.08 * inP),
        opacity: inP * out,
        ...TEXT_OUTLINE,
        WebkitTextStroke: "3px rgba(0,0,0,0.9)",
      }}
    >
      {page.words.map((w, i) => {
        const ws = Math.round((w.startMs / 1000) * fps);
        const active = ms >= w.startMs && (i === page.words.length - 1 || ms < page.words[i + 1].startMs);
        const pop = active ? spring({ frame: frame - ws, fps, config: { damping: 12, stiffness: 300 }, durationInFrames: 10 }) : 0;
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 0.07em", color: w.color ?? C.white, scale: String(1 + 0.08 * pop), transformOrigin: "50% 50%" }}>
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
