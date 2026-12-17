import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, TEXT_COL, clamp, EASE } from "../../../brand/tokens";
import { NumberCounter } from "../../../components/NumberCounter";
import { HudLabel } from "../../../components/HudLabel";
import { PushIn, Sfx } from "../../../components/motion";
import { StockClip } from "../../../components/StockClip";
import { CarIcon, SnackBag } from "../parts";
import { DIAG, DistanceDiagram, diagLine } from "./s01-04";
import { atOr, endOr } from "../timing";
import { stockFile } from "../stock";

/** 5. Same diagram; a car crawls from Earth toward the Sun, progress bar barely moves, 0 → about 150 YEARS, snack bag pops. */
export const S05Drive: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = diagLine();
  const carIn = spring({ frame: frame - 2, fps, config: { damping: 14 } });
  // 70 mph for the length of this scene is nothing: show a token crawl (a few px) so it reads as "moving, barely"
  const crawl = interpolate(frame, [0, len], [0, 0.012], clamp);
  const cx = L.x2 + (L.x1 - L.x2) * crawl;
  const cy = L.y2 + (L.y1 - L.y2) * crawl;
  const ang = (Math.atan2(L.y1 - L.y2, L.x1 - L.x2) * 180) / Math.PI + 180;
  const countStart = Math.max(8, atOr("drive", "about", 0.3));
  const countEnd = Math.max(countStart + 18, endOr("drive", "years", 0.65));
  const snackAt = atOr("drive", "snacks", 0.85);
  const snack = spring({ frame: frame - snackAt, fps, config: { damping: 8, stiffness: 260 } });
  const wob = Math.sin((frame - snackAt) / 2.2) * 10 * Math.max(0, 1 - (frame - snackAt) / 15);
  const pct = interpolate(frame, [0, len], [0, 0.0004], clamp);
  return (
    <AbsoluteFill>
      <PushIn len={len} from={1.04} to={1.08}>
        <DistanceDiagram drawAt={-30}>
          <g opacity={carIn} transform={`translate(${cx} ${cy}) rotate(${ang}) translate(0 -34)`}>
            <g transform="scale(-1 1)">
              <CarIcon x={0} y={0} scale={0.55} />
            </g>
          </g>
          {frame >= snackAt ? <SnackBag x={cx + 10} y={cy - 110} scale={0.9 * snack} rot={wob} /> : null}
        </DistanceDiagram>
      </PushIn>
      <HudLabel text="70 MPH (113 KM/H)" at={4} x={DIAG.earth.x - 10} y={DIAG.earth.y - 120} anchor="right" size={26} />
      <div style={{ position: "absolute", left: TEXT_COL.left, width: TEXT_COL.width, top: 330, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <NumberCounter to={150} start={countStart} end={countEnd} size={130} prefix="~" unit="YEARS" color={C.orange} unitColor={C.white} />
        <div style={{ marginTop: 26, width: 620, height: 18, border: `2px solid ${C.gray}`, position: "relative" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: Math.max(2, 620 * pct * 40), background: C.cyan }} />
        </div>
        <div style={{ marginTop: 10, fontFamily: FONT.mono, fontWeight: 700, fontSize: 26, color: C.gray, letterSpacing: 2 }}>
          TRIP PROGRESS {(pct * 100).toFixed(4)}%
        </div>
      </div>
      <Sfx name="data-countup-short" at={countStart} volume={0.35} />
      <Sfx name="pop-small-in" at={snackAt} volume={0.7} />
    </AbsoluteFill>
  );
};

const Bracket: React.FC<{ x: number; y: number; sx: 1 | -1; sy: 1 | -1 }> = ({ x, y, sx, sy }) => (
  <path d={`M ${x} ${y + sy * 70} L ${x} ${y} L ${x + sx * 70} ${y}`} fill="none" stroke={C.white} strokeWidth={5} strokeOpacity={0.85} />
);

/** 6. Graded sunrise clip with a camera viewfinder: brackets, blinking REC, −08:20 DELAY stamp, slow push-in. */
export const S06Sunrise: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const rec = Math.floor(frame / 12) % 2 === 0;
  const f = stockFile("sunrise");
  return (
    <AbsoluteFill>
      <StockClip src={f.src} exists={f.exists} trimSeconds={f.trim} tint="warm" zoom={[1.0, 1.08]} len={len} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Bracket x={70} y={230} sx={1} sy={1} />
        <Bracket x={1010} y={230} sx={-1} sy={1} />
        <Bracket x={70} y={1500} sx={1} sy={-1} />
        <Bracket x={1010} y={1500} sx={-1} sy={-1} />
        <path d="M 540 830 v 60 M 510 860 h 60" stroke={C.white} strokeOpacity={0.6} strokeWidth={3} />
      </svg>
      <div style={{ position: "absolute", left: TEXT_COL.left + 20, top: 290, display: "flex", alignItems: "center", gap: 14, fontFamily: FONT.mono, fontWeight: 800, fontSize: 34, color: C.white, letterSpacing: 2 }}>
        <div style={{ width: 22, height: 22, borderRadius: 11, background: C.rec, opacity: rec ? 1 : 0.2 }} />
        REC
      </div>
      <HudLabel text="−08:20 DELAY" at={6} x={TEXT_COL.left + TEXT_COL.width - 10} y={310} anchor="right" size={34} />
      <Sfx name="mechanical-shutter-light" at={0} volume={0.6} />
    </AbsoluteFill>
  );
};

/** 7. Grid wipe: a wave front bends the grid as it sweeps down the frame; riser underneath. */
export const S07Weirder: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const front = interpolate(frame, [0, len], [-300, 2300], { ...clamp, easing: EASE });
  const step = 60;
  const env = (d: number) => Math.exp(-(d * d) / (2 * 180 * 180));
  const hLines: string[] = [];
  for (let y = 0; y <= 1920; y += step) {
    let d = "";
    for (let x = -30; x <= 1110; x += 30) {
      const e = env(y - front);
      const yy = y + Math.sin(x / 90 + frame / 3) * 40 * e + e * 30;
      d += `${d ? "L" : "M"} ${x} ${yy.toFixed(1)} `;
    }
    hLines.push(d);
  }
  const vLines: string[] = [];
  for (let x = 0; x <= 1080; x += step) {
    let d = "";
    for (let y = -30; y <= 1950; y += 30) {
      const e = env(y - front);
      const xx = x + Math.sin(y / 70 + frame / 2) * 30 * e;
      d += `${d ? "L" : "M"} ${xx.toFixed(1)} ${y} `;
    }
    vLines.push(d);
  }
  const glow = (y: number) => Math.max(0.06, env(y - front) * 0.9);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <svg width={1080} height={1920}>
        {hLines.map((d, i) => (
          <path key={`h${i}`} d={d} fill="none" stroke={glow(i * step) > 0.2 ? C.cyan : "#fff"} strokeOpacity={glow(i * step)} strokeWidth={glow(i * step) > 0.2 ? 2.5 : 1} />
        ))}
        {vLines.map((d, i) => (
          <path key={`v${i}`} d={d} fill="none" stroke="#fff" strokeOpacity={0.07} strokeWidth={1} />
        ))}
        <rect x={0} y={front - 4} width={1080} height={8} fill={C.cyan} opacity={0.5} style={{ filter: "blur(6px)" }} />
      </svg>
      <Sfx name="riser-1s-soft" at={0} volume={0.5} />
    </AbsoluteFill>
  );
};

export const HORIZON_Y = Math.round(1920 * 0.6); // 1152

/**
 * 8. Cross-section: horizon at y = 60 %, thin atmosphere band. Visible Sun (solid orange) sits on the horizon,
 * the real Sun (dashed cyan) is below it. Light curves up through the air into the observer's eye; on "ghost"
 * the visible Sun flickers.
 */
export const S08Sunset: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r = 62;
  const vis = { x: 250, y: HORIZON_Y - r - 4 };
  const real = { x: 250, y: HORIZON_Y + r + 4 };
  const eye = { x: 840, y: HORIZON_Y - 46 };
  // control point on the sight line eye→visible Sun, so the ray's last direction points back at the "ghost"
  const ctrl = { x: eye.x + (vis.x - eye.x) * 0.55, y: eye.y + (vis.y - eye.y) * 0.55 };
  const ray = `M ${real.x + r * 0.7} ${real.y - r * 0.7} Q ${ctrl.x} ${ctrl.y} ${eye.x - 14} ${eye.y}`;
  const realAt = Math.max(10, atOr("sunset", "real", 0.35));
  const bendAt = Math.max(realAt + 10, atOr("sunset", "bends", 0.6));
  const ghostAt = atOr("sunset", "ghost", 0.9);
  const rayP = interpolate(frame, [bendAt, bendAt + 20], [0, 1], { ...clamp, easing: EASE });
  const realIn = spring({ frame: frame - realAt, fps, config: { damping: 16 } });
  const g = frame - ghostAt;
  const ghostOpacity = g < 0 ? 1 : g < 16 ? [0.15, 1, 0.1, 0.9, 0.2, 1, 0.3, 0.8][Math.floor(g / 2)] : 0.75;
  const sunIn = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill>
      <PushIn len={len} origin="50% 60%">
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="atmo" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor={C.cyan} stopOpacity={0.22} />
              <stop offset="100%" stopColor={C.cyan} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#15151C" />
              <stop offset="100%" stopColor={C.bg} />
            </linearGradient>
          </defs>
          <rect x={0} y={HORIZON_Y - 300} width={1080} height={300} fill="url(#atmo)" />
          <rect x={0} y={HORIZON_Y} width={1080} height={400} fill="url(#ground)" opacity={0.9} />
          {/* real Sun (dashed, cyan) */}
          <g opacity={realIn}>
            <circle cx={real.x} cy={real.y} r={r} fill="rgba(92,225,230,0.08)" stroke={C.cyan} strokeWidth={4} strokeDasharray="12 9" />
          </g>
          <line x1={0} y1={HORIZON_Y} x2={1080} y2={HORIZON_Y} stroke={C.white} strokeOpacity={0.8} strokeWidth={3} />
          {/* line of sight back to where the Sun appears */}
          <line x1={eye.x - 14} y1={eye.y} x2={vis.x} y2={vis.y} stroke={C.gray} strokeWidth={2.5} strokeDasharray="6 10" opacity={rayP} />
          {/* refracted ray */}
          <path d={ray} fill="none" stroke={C.cyan} strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - rayP} style={{ filter: `drop-shadow(0 0 8px ${C.cyan})` }} />
          {rayP > 0.98 ? <path d={`M ${eye.x - 14} ${eye.y} l -22 -14 M ${eye.x - 14} ${eye.y} l -24 10`} stroke={C.cyan} strokeWidth={5} strokeLinecap="round" /> : null}
          {/* observer */}
          <g transform={`translate(${eye.x + 22} ${HORIZON_Y})`} stroke={C.white} strokeWidth={5} strokeLinecap="round" fill="none">
            <circle cx={0} cy={-58} r={13} fill={C.bg} />
            <path d="M 0 -45 L 0 -18 M 0 -18 L -12 0 M 0 -18 L 12 0 M 0 -38 L -14 -26" />
          </g>
        </svg>
        <div style={{ opacity: ghostOpacity * sunIn }}>
          <SunDisc x={vis.x} y={vis.y} r={r} />
        </div>
      </PushIn>
      <HudLabel text="ATMOSPHERE" at={4} x={TEXT_COL.left + 10} y={HORIZON_Y - 250} size={24} color={C.gray} box={false} />
      <HudLabel text="WHAT YOU SEE" at={6} x={vis.x} y={vis.y - r - 50} anchor="center" size={28} color={C.orange} />
      <HudLabel text="REAL POSITION" at={realAt + 4} x={vis.x + r + 30} y={real.y + 20} size={28} />
      <HudLabel text="HORIZON" at={2} x={TEXT_COL.left + TEXT_COL.width} y={HORIZON_Y + 30} anchor="right" size={22} color={C.gray} box={false} />
      <Sfx name="shimmer-short-soft" at={realAt} volume={0.45} />
      <Sfx name="digital-glitch-subtle" at={ghostAt} volume={0.5} />
    </AbsoluteFill>
  );
};

const SunDisc: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <div
    style={{
      position: "absolute",
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: "50%",
      background: `radial-gradient(circle at 45% 40%, #FFE7A3 0%, #FFB347 40%, ${C.orange} 80%)`,
      boxShadow: `0 0 60px 18px rgba(255,122,26,0.45)`,
    }}
  />
);
