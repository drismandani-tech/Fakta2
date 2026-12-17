import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, TEXT_COL, TEXT_OUTLINE, clamp, EASE } from "../../../brand/tokens";
import { GridBackground } from "../../../brand/GridBackground";
import { NumberCounter, Timer } from "../../../components/NumberCounter";
import { HudLabel } from "../../../components/HudLabel";
import { PushIn, Sfx } from "../../../components/motion";
import { StockClip } from "../../../components/StockClip";
import { EarthDot, Stars, SunBall } from "../parts";
import { atOr, endOr, scene } from "../timing";
import { stockFile } from "../stock";

/**
 * 9. Top-down orbit. The Sun implodes; its last light spreads outward while a timer runs to 8:20 and Earth keeps
 * circling an empty point. When the light (and gravity's news) reaches the orbit, Earth leaves in a straight line.
 */
export const S09Vanish: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const O = { x: 540, y: 830 };
  const R = 320;
  const w = (Math.PI * 2) / 170;
  const v = Math.max(6, atOr("vanish", "vanished", 0.15));
  const T = Math.max(v + 50, Math.min(len - 12, atOr("vanish", "speed limit", 0.85)));
  const theta = (fr: number) => -Math.PI / 2 + w * fr;
  const orbitPos = (fr: number) => ({ x: O.x + Math.cos(theta(fr)) * R, y: O.y + Math.sin(theta(fr)) * R });
  let e = orbitPos(frame);
  if (frame > T) {
    const p = orbitPos(T);
    const vx = -Math.sin(theta(T)) * R * w;
    const vy = Math.cos(theta(T)) * R * w;
    e = { x: p.x + vx * (frame - T), y: p.y + vy * (frame - T) };
  }
  const sunScale = frame < v ? 1 : interpolate(frame, [v, v + 3, v + 9], [1, 1.15, 0], clamp);
  const flash = interpolate(frame, [v + 7, v + 9, v + 18], [0, 0.9, 0], clamp);
  const ringR = interpolate(frame, [v + 8, T], [0, R], clamp);
  const ringO = frame < v + 8 ? 0 : frame > T + 10 ? 0 : interpolate(frame, [T, T + 10], [0.9, 0], clamp);
  return (
    <AbsoluteFill>
      <PushIn len={len}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <circle cx={O.x} cy={O.y} r={R} fill="none" stroke={C.gray} strokeOpacity={0.5} strokeWidth={2} strokeDasharray="8 10" />
          {ringO > 0 ? <circle cx={O.x} cy={O.y} r={ringR} fill="none" stroke={C.cyan} strokeWidth={6} opacity={ringO} style={{ filter: `drop-shadow(0 0 12px ${C.cyan})` }} /> : null}
          {frame > v + 9 ? <path d={`M ${O.x - 16} ${O.y} h 32 M ${O.x} ${O.y - 16} v 32`} stroke={C.gray} strokeWidth={2} /> : null}
          <EarthDot x={e.x} y={e.y} r={24} />
        </svg>
        {sunScale > 0 ? (
          <div style={{ position: "absolute", inset: 0, scale: String(sunScale), transformOrigin: `${O.x}px ${O.y}px` }}>
            <SunBall cx={O.x} cy={O.y} r={95} id="orbit" />
          </div>
        ) : null}
      </PushIn>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${O.x}px ${O.y}px, rgba(255,255,255,${flash}) 0%, rgba(255,240,220,${flash * 0.6}) 30%, rgba(255,255,255,0) 70%)` }} />
      <div style={{ position: "absolute", left: TEXT_COL.left, width: TEXT_COL.width, top: 330, display: "flex", flexDirection: "column", alignItems: "center", opacity: frame >= v + 8 ? 1 : 0 }}>
        <Timer toSeconds={500} start={v + 8} end={T} size={110} color={frame >= T ? C.cyan : C.white} />
      </div>
      <HudLabel text="GRAVITY TRAVELS AT LIGHT SPEED" at={T - 6} x={TEXT_COL.center} y={480} anchor="center" size={26} />
      <Sfx name="digital-power-down" at={v} volume={0.5} />
      <Sfx name="time-clock-fast" at={v + 10} volume={0.25} />
      <Sfx name="whoosh-fast-medium" at={T} volume={0.5} />
    </AbsoluteFill>
  );
};

const MoonIcon = () => (
  <svg width={70} height={70} viewBox="-35 -35 70 70">
    <path d="M 10 -28 A 28 28 0 1 0 10 28 A 22 22 0 1 1 10 -28 Z" fill="#DADCE3" />
  </svg>
);
const SunIcon = () => (
  <svg width={70} height={70} viewBox="-35 -35 70 70">
    <circle r={17} fill={C.orange} />
    {Array.from({ length: 8 }).map((_, i) => (
      <line key={i} x1={0} y1={-24} x2={0} y2={-32} stroke={C.orange} strokeWidth={4} strokeLinecap="round" transform={`rotate(${i * 45})`} />
    ))}
  </svg>
);
const StarIcon = () => (
  <svg width={90} height={90} viewBox="-45 -45 90 90">
    <path d="M 0 -40 C 4 -8 8 -4 40 0 C 8 4 4 8 0 40 C -4 8 -8 4 -40 0 C -8 -4 -4 -8 0 -40 Z" fill="#CFF6FF" />
  </svg>
);

const AgeCard: React.FC<{ at: number; y: number; icon: React.ReactNode; name: string; to: number; decimals: number; unit: string; big?: boolean }> = ({ at, y, icon, name, to, decimals, unit, big }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 15, stiffness: 170 } });
  if (frame < at) return null;
  const h = big ? 190 : 140;
  return (
    <div
      style={{
        position: "absolute",
        left: TEXT_COL.left,
        width: TEXT_COL.width,
        top: y - h / 2,
        height: h,
        opacity: p,
        translate: `0 ${(1 - p) * 80}px`,
        display: "flex",
        alignItems: "center",
        gap: 24,
        padding: "0 30px",
        boxSizing: "border-box",
        border: `2px solid ${big ? C.cyan : "rgba(245,245,240,0.35)"}`,
        background: "rgba(10,10,14,0.78)",
        boxShadow: big ? `0 0 40px rgba(92,225,230,0.25)` : undefined,
      }}
    >
      {icon}
      <div style={{ flex: 1, fontFamily: FONT.mono, fontWeight: 700, fontSize: big ? 36 : 32, color: C.white, letterSpacing: 2, lineHeight: 1.1 }}>
        {name}
        <div style={{ fontSize: 20, color: C.gray, marginTop: 6 }}>LIGHT AGE</div>
      </div>
      <NumberCounter to={to} decimals={decimals} start={at + 4} end={at + 18} size={big ? 72 : 58} unit={unit} color={C.cyan} unitColor={C.white} />
    </div>
  );
};

/** 10. Three HUD cards stack bottom → top (Moon 1.3 s, Sun 8 min, nearest star 4.2 yr); the last pulls back into a starfield. */
export const S10Ages: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const a1 = Math.max(3, atOr("ages", "moon", 0.05));
  const a2 = Math.max(a1 + 12, atOr("ages", "sun", 0.35));
  const a3 = Math.max(a2 + 12, atOr("ages", "nearest", 0.65));
  const zoom = interpolate(frame, [a3, a3 + 30], [1.35, 1], { ...clamp, easing: EASE });
  const starsO = interpolate(frame, [a3 - 4, a3 + 16], [0.15, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ scale: String(zoom) }}>
        <Stars opacity={starsO} />
      </AbsoluteFill>
      <PushIn len={len} from={1} to={1.03}>
        <AgeCard at={a1} y={1090} icon={<MoonIcon />} name="MOON" to={1.3} decimals={1} unit="SEC" />
        <AgeCard at={a2} y={890} icon={<SunIcon />} name="SUN" to={8} decimals={0} unit="MIN" />
        <AgeCard at={a3} y={640} icon={<StarIcon />} name={"NEAREST\nSTAR"} to={4.2} decimals={1} unit="YEARS" big />
      </PushIn>
      <HudLabel text="HOW OLD IS THE LIGHT YOU SEE?" at={2} x={TEXT_COL.center} y={420} anchor="center" size={28} color={C.gray} box={false} />
      <Sfx name="pop-medium-in" at={a1} volume={0.5} />
      <Sfx name="pop-medium-in" at={a2} volume={0.5} />
      <Sfx name="shimmer-long-soft" at={a3} volume={0.45} />
    </AbsoluteFill>
  );
};

/** Sun cross-section geometry shared by scenes 11 and 12 (match cut). */
export const CUT = { cx: 540, cy: 880, R: 330 };
const wedge = (r: number) => `M ${CUT.cx} ${CUT.cy} L ${CUT.cx} ${CUT.cy - r} A ${r} ${r} 0 0 1 ${CUT.cx + r} ${CUT.cy} Z`;

const Cutaway: React.FC<{ open: number; labelsAt?: number; t?: number; labels?: boolean }> = ({ open, labelsAt = 0, t, labels = true }) => {
  const { cx, cy, R } = CUT;
  const layers = [
    { r: R, fill: "#B83A0A", name: "CONVECTIVE ZONE", lr: 0.85 },
    { r: R * 0.7, fill: "#F07A1E", name: "RADIATIVE ZONE", lr: 0.48 },
    { r: R * 0.25, fill: "#FFF2B8", name: "CORE", lr: 0.12 },
  ];
  return (
    <>
      <SunBall cx={cx} cy={cy} r={R} id="cut" t={t} glow={0.7} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="wedge">
            <path d={wedge(R + 2)} />
          </clipPath>
        </defs>
        <g clipPath="url(#wedge)" opacity={open}>
          <rect x={cx} y={cy - R} width={R} height={R} fill={C.bg} />
          {layers.map((l) => (
            <circle key={l.name} cx={cx} cy={cy} r={l.r * open} fill={l.fill} />
          ))}
          {/* convection cells */}
          {Array.from({ length: 9 }).map((_, i) => {
            const a = -Math.PI / 2 + ((i + 0.5) / 9) * (Math.PI / 2);
            const rr = R * 0.85 * open;
            return <circle key={i} cx={cx + Math.cos(a) * rr} cy={cy + Math.sin(a) * rr} r={R * 0.11 * open} fill="none" stroke="#FF9A4A" strokeOpacity={0.6} strokeWidth={3} />;
          })}
        </g>
        <path d={wedge(R)} fill="none" stroke={C.white} strokeOpacity={0.7 * open} strokeWidth={2} />
      </svg>
      {labels && layers.map((l, i) => {
        const a = -Math.PI / 4;
        const px = cx + Math.cos(a) * R * l.lr;
        const py = cy + Math.sin(a) * R * l.lr;
        const ly = 400 + i * 62;
        return (
          <React.Fragment key={l.name}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: open }}>
              <path d={`M ${px} ${py} L ${TEXT_COL.left + 360} ${ly}`} stroke={C.cyan} strokeWidth={2} strokeOpacity={0.8} />
              <circle cx={px} cy={py} r={5} fill={C.cyan} />
            </svg>
            <HudLabel text={l.name} at={labelsAt + i * 5} x={TEXT_COL.left + 350} y={ly} anchor="right" size={26} box={false} />
          </React.Fragment>
        );
      })}
    </>
  );
};

/** 11. Zoom into the Sun until it opens into a cutaway: core, radiative zone, convective zone. */
export const S11Cutaway: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, 18], [0.35, 1], { ...clamp, easing: EASE });
  const open = interpolate(frame, [12, 30], [0, 1], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill>
      <PushIn len={len} from={1} to={1.04}>
        <AbsoluteFill style={{ scale: String(z), transformOrigin: `${CUT.cx}px ${CUT.cy}px` }}>
          <Cutaway open={open} labelsAt={22} />
        </AbsoluteFill>
      </PushIn>
      <Sfx name="move-zoom-in" at={0} volume={0.5} />
      <Sfx name="writing-marker-tick" at={22} volume={0.4} />
    </AbsoluteFill>
  );
};

/** Seeded random walk from the core to the surface inside the wedge, biased slightly outward. */
const WALK = (() => {
  // diffusion with a gentle outward drift; reflect off the wedge walls so it never sticks
  const pts: [number, number][] = [[0, 0]];
  let r = 4;
  let th = -Math.PI / 4;
  for (let i = 0; i < 4000 && r < CUT.R - 6; i++) {
    const a = random(`walk${i}`) * Math.PI * 2;
    const step = 8;
    let x = r * Math.cos(th) + Math.cos(a) * step;
    let y = r * Math.sin(th) + Math.sin(a) * step;
    const rr = Math.hypot(x, y) + 0.2; // drift outwards
    let t = Math.atan2(y, x);
    if (t < -Math.PI / 2 + 0.05) t = -Math.PI / 2 + 0.05 + (-Math.PI / 2 + 0.05 - t);
    if (t > -0.05) t = -0.05 - (t + 0.05);
    r = Math.max(4, rr);
    th = t;
    x = r * Math.cos(th);
    y = r * Math.sin(th);
    pts.push([x, y]);
  }
  return pts;
})();

/** 12. Cyan random-walk path from core to surface, drawn faster and denser; counter races, then lands on words, not a number. */
export const S12Walk: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const lockAt = Math.max(30, Math.min(len - 15, endOr("walk", "core", 0.85)));
  const p = interpolate(frame, [4, lockAt], [0, 1], { ...clamp, easing: (t) => t * t });
  const n = Math.max(2, Math.floor(WALK.length * p));
  const d = WALK.slice(0, n)
    .map(([x, y], i) => `${i ? "L" : "M"} ${(CUT.cx + x).toFixed(1)} ${(CUT.cy + y).toFixed(1)}`)
    .join(" ");
  const head = WALK[n - 1];
  const locked = frame >= lockAt;
  const lockP = spring({ frame: frame - lockAt, fps: 30, config: { damping: 14 } });
  const racing = Math.floor(interpolate(frame, [4, lockAt], [0, 38000], clamp) + random(`r${frame}`) * 900);
  return (
    <AbsoluteFill>
      <PushIn len={len} from={1.04} to={1.08}>
        <Cutaway open={1} labels={false} t={scene("cutaway").dur} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d={d} fill="none" stroke={C.cyan} strokeWidth={2.5} strokeOpacity={0.9} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 4px ${C.cyan})` }} />
          <circle cx={CUT.cx + head[0]} cy={CUT.cy + head[1]} r={9} fill="#E8FDFF" />
        </svg>
      </PushIn>
      <div style={{ position: "absolute", left: TEXT_COL.left, width: TEXT_COL.width, top: 300, height: 220, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {!locked ? (
          <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 96, color: C.white, fontVariantNumeric: "tabular-nums", ...TEXT_OUTLINE }}>
            {racing.toLocaleString("en-US")} <span style={{ fontSize: 44, color: C.gray }}>YEARS</span>
          </div>
        ) : (
          <div style={{ textAlign: "center", scale: String(0.8 + 0.2 * lockP), opacity: lockP }}>
            <div style={{ fontFamily: FONT.title, fontSize: 76, lineHeight: 1, color: C.orange, textTransform: "uppercase", ...TEXT_OUTLINE }}>Tens of thousands</div>
            <div style={{ fontFamily: FONT.title, fontSize: 76, lineHeight: 1.1, color: C.white, textTransform: "uppercase", ...TEXT_OUTLINE }}>of years</div>
          </div>
        )}
      </div>
      <HudLabel text="ENERGY · RANDOM WALK" at={6} x={TEXT_COL.left + TEXT_COL.width} y={560} anchor="right" size={24} />
      <Sfx name="data-countup-long" at={4} volume={0.3} />
      <Sfx name="data-number-land" at={lockAt} volume={0.6} />
    </AbsoluteFill>
  );
};

/** HUD analog clock with hands spinning backwards. */
const BackClock: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => {
  const frame = useCurrentFrame();
  const m = -frame * 14;
  const h = -frame * 1.4;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <circle cx={cx} cy={cy} r={r} fill="rgba(10,10,14,0.6)" stroke={C.cyan} strokeWidth={4} />
      <circle cx={cx} cy={cy} r={r + 16} fill="none" stroke={C.cyan} strokeOpacity={0.3} strokeWidth={2} strokeDasharray="4 8" />
      {Array.from({ length: 60 }).map((_, i) => {
        const big = i % 5 === 0;
        return <line key={i} x1={cx} y1={cy - r + 8} x2={cx} y2={cy - r + (big ? 34 : 18)} stroke={big ? C.white : C.gray} strokeWidth={big ? 4 : 2} transform={`rotate(${i * 6} ${cx} ${cy})`} />;
      })}
      <line x1={cx} y1={cy} x2={cx} y2={cy - r * 0.5} stroke={C.white} strokeWidth={9} strokeLinecap="round" transform={`rotate(${h} ${cx} ${cy})`} />
      <line x1={cx} y1={cy} x2={cx} y2={cy - r * 0.8} stroke={C.orange} strokeWidth={6} strokeLinecap="round" transform={`rotate(${m} ${cx} ${cy})`} />
      <path d={`M ${cx + r * 0.62} ${cy - r * 0.62} a ${r * 0.88} ${r * 0.88} 0 0 0 ${-r * 0.5} ${-r * 0.3}`} fill="none" stroke={C.cyan} strokeWidth={4} />
      <circle cx={cx} cy={cy} r={10} fill={C.white} />
    </svg>
  );
};

/** 13. Split screen: Sun "SEEN" vs a backwards clock "PAST", VS badge; on "or just its past?" the right side takes over. */
export const S13Honest: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const takeAt = atOr("honest", "or just", 0.7);
  const div = interpolate(frame, [takeAt, takeAt + 14], [540, 0], { ...clamp, easing: EASE });
  const rightCx = (div + 1080) / 2;
  const inP = spring({ frame, fps, config: { damping: 16 } });
  const vsO = interpolate(div, [300, 540], [0, 1], clamp);
  const clockR = interpolate(div, [0, 540], [250, 175], clamp);
  return (
    <AbsoluteFill>
      <PushIn len={len} from={1} to={1.04}>
        {/* left: SEEN */}
        <AbsoluteFill style={{ clipPath: `inset(0 ${1080 - div}px 0 0)` }}>
          <SunBall cx={270} cy={800} r={165 * inP} id="seen" />
          <div style={{ position: "absolute", left: 270, top: 1030, translate: "-50% 0", fontFamily: FONT.title, fontSize: 84, color: C.white, ...TEXT_OUTLINE }}>SEEN</div>
        </AbsoluteFill>
        {/* right: PAST */}
        <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${div}px)`, background: "rgba(92,225,230,0.04)" }}>
          <GridBackground solid={false} opacity={0.05} />
          <BackClock cx={rightCx} cy={800} r={clockR * inP} />
          <div style={{ position: "absolute", left: Math.min(rightCx, 700), top: 1030, translate: "-50% 0", fontFamily: FONT.title, fontSize: 84, color: C.orange, ...TEXT_OUTLINE }}>PAST</div>
        </AbsoluteFill>
        <div style={{ position: "absolute", left: div - 2, top: 0, width: 4, height: 1920, background: C.cyan, boxShadow: `0 0 18px ${C.cyan}` }} />
        <div
          style={{
            position: "absolute",
            left: 540 - 62,
            top: 800 - 62,
            width: 124,
            height: 124,
            borderRadius: 62,
            background: C.bg,
            border: `4px solid ${C.cyan}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT.title,
            fontSize: 52,
            color: C.white,
            opacity: vsO * inP,
          }}
        >
          VS
        </div>
      </PushIn>
      <Sfx name="swipe-fast-firm" at={0} volume={0.4} />
      <Sfx name="whoosh-medium-soft" at={takeAt} volume={0.5} />
    </AbsoluteFill>
  );
};

/** 14. Silhouette walking toward a sunrise, sub drop; ends on the exact black-and-grid state of frame 0 so the Short loops. */
export const S14Outro: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const f = stockFile("walker");
  const toGrid = interpolate(frame, [len - 26, len - 12], [0, 1], { ...clamp, easing: EASE });
  const gridOut = interpolate(frame, [len - 11, len - 2], [1, 0], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill>
      <StockClip src={f.src} exists={f.exists} trimSeconds={f.trim} tint="warm" zoom={[1.0, 1.07]} len={len} />
      <AbsoluteFill style={{ opacity: toGrid }}>
        <GridBackground reveal={gridOut} />
      </AbsoluteFill>
      <Sfx name="boom-drop-medium" at={0} volume={0.55} />
    </AbsoluteFill>
  );
};
