import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "../brand/tokens";

/** Virtual camera: slow continuous push-in 1.00 → 1.06 over the scene (style guide section 4). */
export const PushIn: React.FC<{ len: number; from?: number; to?: number; origin?: string; children: React.ReactNode }> = ({ len, from = 1, to = 1.06, origin = "50% 45%", children }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ scale: String(interpolate(frame, [0, len], [from, to], clamp)), transformOrigin: origin }}>{children}</AbsoluteFill>;
};

/** Digital glitch for `frames` frames starting at `at`: RGB split + horizontal slice offsets. */
export const Glitch: React.FC<{ at: number; frames?: number; children: React.ReactNode }> = ({ at, frames = 4, children }) => {
  const frame = useCurrentFrame();
  const on = frame >= at && frame < at + frames;
  if (!on) return <AbsoluteFill>{children}</AbsoluteFill>;
  const k = frame - at;
  const slices = 7;
  return (
    <AbsoluteFill>
      {Array.from({ length: slices }).map((_, i) => {
        const top = (i / slices) * 100;
        const dx = (random(`g${k}-${i}`) - 0.5) * 90;
        return (
          <AbsoluteFill key={i} style={{ clipPath: `inset(${top}% 0 ${100 - top - 100 / slices}% 0)`, translate: `${dx}px 0` }}>
            <AbsoluteFill style={{ filter: "drop-shadow(8px 0 0 rgba(255,0,60,0.8)) drop-shadow(-8px 0 0 rgba(0,230,255,0.8))" }}>{children}</AbsoluteFill>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/** One SFX from the CC0 sfx-kit (copied to public/sfx/ at build time). */
export const Sfx: React.FC<{ name: string; at: number; volume?: number }> = ({ name, at, volume = 0.5 }) => {
  const { fps } = useVideoConfig();
  return (
    <Sequence from={Math.max(0, Math.round(at))} durationInFrames={fps * 6} layout="none">
      <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
    </Sequence>
  );
};

/** Fade-in helper for elements: 0..1 between at and at+frames with the house easing. */
export const useIn = (at: number, frames = 10) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [at, at + frames], [0, 1], clamp);
};
