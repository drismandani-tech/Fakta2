import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C } from "./tokens";

export const GRID_STEP = 60;

/**
 * Channel signature: near-black background with a thin 60 px grid drifting very slowly (parallax).
 * `reveal` 0..1 opens the grid from the centre outwards (0 = no grid, 1 = full screen).
 * `drift` px per frame; keep it tiny.
 */
export const GridBackground: React.FC<{ reveal?: number; opacity?: number; drift?: number; color?: string; solid?: boolean }> = ({
  reveal = 1,
  opacity = 0.06,
  drift = 0.25,
  color = "255,255,255",
  solid = true,
}) => {
  const frame = useCurrentFrame();
  const off = (frame * drift) % GRID_STEP;
  const line = `rgba(${color},${opacity})`;
  const r = reveal * 1250; // px, enough to cover the corners from the centre
  const mask = reveal >= 1 ? undefined : `radial-gradient(circle at 50% 50%, black ${Math.max(0, r - 160)}px, transparent ${r}px)`;
  return (
    <AbsoluteFill style={{ backgroundColor: solid ? C.bg : undefined }}>
      {reveal > 0 ? (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`,
            backgroundSize: `${GRID_STEP}px ${GRID_STEP}px`,
            backgroundPosition: `${(-off * 0.5) % GRID_STEP}px ${-off}px`,
            WebkitMaskImage: mask,
            maskImage: mask,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/** Dark edges so footage and diagrams sit inside the frame. */
export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.6 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,${strength}) 100%)` }} />
);
