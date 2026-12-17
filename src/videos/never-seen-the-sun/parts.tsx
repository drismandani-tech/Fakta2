import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C } from "../../brand/tokens";

/**
 * Procedural Sun: radial gradient body + two drifting turbulence layers (granulation) + soft corona.
 * `t` is the animation clock in frames (pass a fixed value to freeze it). Drawn centred on (cx, cy).
 */
export const SunBall: React.FC<{ cx: number; cy: number; r: number; t?: number; id?: string; glow?: number; opacity?: number }> = ({ cx, cy, r, t, id = "sun", glow = 1, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const tt = t ?? frame;
  const size = r * 2;
  return (
    <div style={{ position: "absolute", left: cx - r * 2, top: cy - r * 2, width: r * 4, height: r * 4, opacity }}>
      {/* corona */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(255,170,60,${0.55 * glow}) 22%, rgba(255,122,26,${0.22 * glow}) 34%, rgba(255,122,26,0) 60%)`,
        }}
      />
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: "absolute", left: r, top: r, overflow: "visible" }}>
        <defs>
          <radialGradient id={`${id}-body`} cx="45%" cy="42%" r="60%">
            <stop offset="0%" stopColor="#FFF4C2" />
            <stop offset="35%" stopColor="#FFC04A" />
            <stop offset="75%" stopColor={C.orange} />
            <stop offset="100%" stopColor="#C2410C" />
          </radialGradient>
          <filter id={`${id}-noise`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency={(0.9 / r) * 22} numOctaves={3} seed={3} />
            <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.55  0 0 0 0 0.1  0 0 0 -1.4 1.05" />
          </filter>
          <filter id={`${id}-noise2`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="turbulence" baseFrequency={(0.9 / r) * 9} numOctaves={2} seed={11} />
            <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.85  0 0 0 0 0.4  0 0 0 1.3 -0.45" />
          </filter>
          <clipPath id={`${id}-clip`}>
            <circle cx={r} cy={r} r={r} />
          </clipPath>
          <radialGradient id={`${id}-limb`} cx="50%" cy="50%" r="50%">
            <stop offset="70%" stopColor="#000" stopOpacity={0} />
            <stop offset="100%" stopColor="#7A1E00" stopOpacity={0.65} />
          </radialGradient>
        </defs>
        <circle cx={r} cy={r} r={r} fill={`url(#${id}-body)`} />
        <g clipPath={`url(#${id}-clip)`}>
          <rect x={-size + ((tt * 0.6) % size)} y={-size * 0.5} width={size * 3} height={size * 2} filter={`url(#${id}-noise)`} opacity={0.55} />
          <rect x={-size * 1.5 - ((tt * 0.35) % size)} y={-size * 0.5 + ((tt * 0.2) % (size * 0.5))} width={size * 3} height={size * 2} filter={`url(#${id}-noise2)`} opacity={0.35} style={{ mixBlendMode: "screen" }} />
          <circle cx={r} cy={r} r={r} fill={`url(#${id}-limb)`} />
        </g>
      </svg>
    </div>
  );
};

/** Small Earth: blue disc with a lit side and a thin atmosphere ring. SVG group centred on (x, y). */
export const EarthDot: React.FC<{ x: number; y: number; r: number; lightFrom?: number }> = ({ x, y, r, lightFrom = 225 }) => {
  const a = (lightFrom * Math.PI) / 180;
  return (
    <g>
      <defs>
        <radialGradient id={`earth-${r}`} cx={`${50 + Math.cos(a) * 25}%`} cy={`${50 + Math.sin(a) * 25}%`} r="75%">
          <stop offset="0%" stopColor="#9AD7FF" />
          <stop offset="45%" stopColor="#2F7DD1" />
          <stop offset="100%" stopColor="#0B1E3A" />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r * 1.25} fill="none" stroke={C.cyan} strokeOpacity={0.35} strokeWidth={2} />
      <circle cx={x} cy={y} r={r} fill={`url(#earth-${r})`} />
      <path d={`M ${x - r * 0.5} ${y - r * 0.2} q ${r * 0.3} ${-r * 0.4} ${r * 0.6} ${-r * 0.1} q ${r * 0.1} ${r * 0.4} ${-r * 0.3} ${r * 0.5} z`} fill="#3FA45B" opacity={0.85} />
    </g>
  );
};

/** Flat vector car (side view), facing left, ~120 px wide at scale 1. */
export const CarIcon: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M -60 6 L -52 -12 L -26 -14 L -12 -30 L 26 -30 L 42 -14 L 58 -10 L 60 6 Z" fill={C.white} />
    <path d="M -20 -15 L -9 -26 L 6 -26 L 6 -15 Z M 11 -15 L 11 -26 L 23 -26 L 34 -15 Z" fill={C.bg} />
    <rect x={-60} y={-4} width={8} height={5} fill={C.orange} />
    <circle cx={-34} cy={8} r={11} fill={C.bg} stroke={C.white} strokeWidth={4} />
    <circle cx={34} cy={8} r={11} fill={C.bg} stroke={C.white} strokeWidth={4} />
  </g>
);

/** Snack bag (chips) icon. */
export const SnackBag: React.FC<{ x: number; y: number; scale?: number; rot?: number }> = ({ x, y, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    <path d="M -26 -38 L 26 -38 L 22 -30 L 28 30 L 24 38 L -24 38 L -28 30 L -22 -30 Z" fill={C.orange} stroke={C.white} strokeWidth={3} strokeLinejoin="round" />
    <path d="M -24 -30 L 24 -30 M -26 30 L 26 30" stroke={C.white} strokeWidth={2} strokeDasharray="4 4" />
    <circle cx={0} cy={2} r={12} fill="#FFD166" />
    <path d="M -8 2 L 0 -6 L 8 2 L 0 10 Z" fill={C.orange} opacity={0.7} />
  </g>
);

/** Deterministic starfield; twinkles gently. */
export const Stars: React.FC<{ n?: number; seed?: string; opacity?: number }> = ({ n = 260, seed = "stars", opacity = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity }}>
      {Array.from({ length: n }).map((_, i) => {
        const x = random(`${seed}x${i}`) * 1080;
        const y = random(`${seed}y${i}`) * 1920;
        const b = random(`${seed}b${i}`);
        const tw = 0.6 + 0.4 * Math.sin(frame / 9 + i);
        return <circle key={i} cx={x} cy={y} r={b > 0.96 ? 3 : b > 0.8 ? 2 : 1.2} fill={b > 0.93 ? "#CFF6FF" : C.white} opacity={(0.35 + 0.65 * b) * tw} />;
      })}
    </svg>
  );
};
