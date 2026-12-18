import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, TEXT_COL, clamp, EASE } from "../../../brand/tokens";
import { KineticTitle } from "../../../components/KineticTitle";
import { NumberCounter, Timer } from "../../../components/NumberCounter";
import { HudLabel } from "../../../components/HudLabel";
import { MeasureLine } from "../../../components/MeasureLine";
import { Glitch, PushIn, Sfx } from "../../../components/motion";
import { EarthDot, SunBall } from "../parts";
import { atOr, endOr, scene, sceneWords } from "../timing";

/** Hook sun position, reused by scene 2 (freeze) so the cut is invisible. */
export const HOOK_SUN = { cx: 540, cy: 1000, r: 220 };
export const BLACK_FRAMES = 9; // 0.3 s of pure black before the grid lights up

const HookTitle: React.FC = () => {
  const w = sceneWords("hook");
  const a = (i: number) => Math.max(BLACK_FRAMES + 2, w[i]?.at ?? BLACK_FRAMES + 2 + i * 5);
  return (
    <KineticTitle
      top={300}
      lines={[
        { size: 92, words: [{ text: "You", at: a(0) }, { text: "have", at: a(1) }] },
        { size: 150, words: [{ text: "never", at: a(2), color: C.orange }] },
        { size: 92, words: [{ text: "seen", at: a(3) }, { text: "the", at: a(4) }, { text: "Sun", at: a(5) }] },
      ]}
    />
  );
};

/** 1. Black → grid opens from the centre → Sun springs in with a sub-boom → title word by word. */
export const S01Hook: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - BLACK_FRAMES, fps, config: { damping: 13, stiffness: 120 } });
  return (
    <AbsoluteFill>
      <PushIn len={len}>
        <div style={{ position: "absolute", inset: 0, scale: String(s), transformOrigin: `${HOOK_SUN.cx}px ${HOOK_SUN.cy}px` }}>
          <SunBall {...HOOK_SUN} id="hook" />
        </div>
      </PushIn>
      <HookTitle />
      <Sfx name="boom-drop-soft" at={BLACK_FRAMES} volume={0.7} />
    </AbsoluteFill>
  );
};

/** 2. "Not once." Sun freezes, 4-frame glitch, cyan camera timestamp T−08:20 with a tick. */
export const S02NotOnce: React.FC<{ len: number }> = () => {
  const frozenT = scene("hook").dur;
  const stampAt = Math.max(5, atOr("notOnce", "once", 0.3));
  return (
    <AbsoluteFill>
      <Glitch at={0} frames={4}>
        <div style={{ position: "absolute", inset: 0, scale: "1.06", transformOrigin: "50% 45%" }}>
          <SunBall {...HOOK_SUN} t={frozenT} id="frozen" />
        </div>
        {/* frozen frame tint */}
        <AbsoluteFill style={{ background: "rgba(92,225,230,0.05)" }} />
        <KineticTitle
          top={300}
          lines={[
            { size: 92, words: [{ text: "You", at: -99 }, { text: "have", at: -99 }] },
            { size: 150, words: [{ text: "never", at: -99, color: C.orange }] },
            { size: 92, words: [{ text: "seen", at: -99 }, { text: "the", at: -99 }, { text: "Sun", at: -99 }] },
          ]}
        />
      </Glitch>
      <HudLabel text="T−08:20" at={stampAt} x={TEXT_COL.center} y={705} anchor="center" size={52} />
      <HudLabel text="● FROZEN FRAME" at={stampAt + 4} x={TEXT_COL.left} y={1420} size={28} color={C.gray} box={false} />
      <Sfx name="digital-glitch-clear" at={0} volume={0.45} />
      <Sfx name="data-tick" at={stampAt} volume={0.6} />
    </AbsoluteFill>
  );
};

/** One light streak crossing the frame left → right with a blurred tail. */
const Streak: React.FC<{ start: number; y: number; dur: number; thick: number }> = ({ start, y, dur, thick }) => {
  const frame = useCurrentFrame();
  const p = (frame - start) / dur;
  if (p < 0 || p > 1) return null;
  const x = interpolate(p, [0, 1], [-900, 1500]);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 900,
        height: thick,
        borderRadius: thick,
        background: `linear-gradient(90deg, rgba(92,225,230,0) 0%, rgba(92,225,230,0.5) 70%, #E8FDFF 100%)`,
        filter: `blur(${thick * 0.35}px)`,
        boxShadow: `0 0 ${thick * 3}px ${C.cyan}`,
      }}
    />
  );
};

/** 3. Cyan light streaks rip across; counter 0 → 670,000,000, then MPH. */
export const S03Fast: React.FC<{ len: number }> = ({ len }) => {
  const countEnd = Math.max(20, endOr("fast", "hour", 0.85));
  const streaks = Array.from({ length: Math.ceil(len / 4) }).map((_, i) => ({
    start: i * 4 - 4,
    y: 200 + random(`sy${i}`) * 1100,
    dur: 7 + random(`sd${i}`) * 5,
    thick: 4 + random(`st${i}`) * 10,
  }));
  return (
    <AbsoluteFill>
      <PushIn len={len}>
        {streaks.map((s, i) => (
          <Streak key={i} {...s} />
        ))}
      </PushIn>
      <HudLabel text="SPEED OF LIGHT" at={2} x={TEXT_COL.center} y={720} anchor="center" size={34} />
      <div style={{ position: "absolute", left: TEXT_COL.left, width: TEXT_COL.width, top: 800, display: "flex", flexDirection: "column", alignItems: "center", textShadow: "0 0 30px rgba(10,10,14,0.9)" }}>
        <NumberCounter to={670_000_000} start={4} end={countEnd} size={104} unit="MPH" unitBelow color={C.white} unitColor={C.cyan} />
        <ApproxMetric at={countEnd + 6} text="(1.08 BILLION KM/H)" />
      </div>
      <Sfx name="whoosh-fast-soft" at={0} volume={0.5} />
      <Sfx name="data-countup-medium" at={4} volume={0.35} />
    </AbsoluteFill>
  );
};

const ApproxMetric: React.FC<{ at: number; text: string }> = ({ at, text }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 8], [0, 1], clamp);
  return <div style={{ marginTop: 18, fontFamily: FONT.mono, fontWeight: 500, fontSize: 36, color: C.gray, opacity: o, letterSpacing: 1 }}>{text}</div>;
};

/**
 * Diagram geometry shared by scenes 4 and 5 (the second continues the first). About 1.5x the first cut and
 * centred on the frame: the line's midpoint sits at x = 540, y ≈ 930.
 */
export const DIAG = { sun: { cx: 255, cy: 680, r: 150 }, earth: { x: 825, y: 1180, r: 34 } };
const lineStart = () => {
  const { sun, earth } = DIAG;
  const a = Math.atan2(earth.y - sun.cy, earth.x - sun.cx);
  return { x1: sun.cx + Math.cos(a) * (sun.r + 22), y1: sun.cy + Math.sin(a) * (sun.r + 22), x2: earth.x - Math.cos(a) * (earth.r + 18), y2: earth.y - Math.sin(a) * (earth.r + 18), a };
};
export const diagLine = lineStart;
/** Point on the Sun→Earth line at fraction t (0 = Sun side, 1 = Earth side). */
export const onLine = (t: number) => {
  const L = lineStart();
  return { x: L.x1 + (L.x2 - L.x1) * t, y: L.y1 + (L.y2 - L.y1) * t };
};

export const DistanceDiagram: React.FC<{ drawAt?: number; children?: React.ReactNode }> = ({ drawAt = 0, children }) => {
  const L = lineStart();
  const mid = onLine(0.5);
  return (
    <>
      <SunBall {...DIAG.sun} id="diag" glow={0.8} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <MeasureLine {...L} at={drawAt} drawFrames={16} ticks={12} label="93,000,000 MI" sublabel="(150,000,000 KM)" labelAt={{ x: mid.x - 40, y: mid.y + 40, anchor: "end" }} labelSize={44} />
        <EarthDot x={DIAG.earth.x} y={DIAG.earth.y} r={DIAG.earth.r} />
        {children}
      </svg>
      <HudLabel text="SUN" at={drawAt} x={DIAG.sun.cx} y={DIAG.sun.cy + DIAG.sun.r + 60} anchor="center" size={36} color={C.gray} box={false} />
      <HudLabel text="EARTH" at={drawAt + 10} x={DIAG.earth.x - DIAG.earth.r - 24} y={DIAG.earth.y + 6} anchor="right" size={36} color={C.gray} box={false} />
    </>
  );
};

/**
 * 4. Zoom out from the Sun to the diagram; a light dot travels the line while a timer runs 0:00 → 8:20.
 * The camera keeps drifting (slow pan + push) so no frame holds still for more than a moment.
 */
export const S04Distance: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, 22], [2.4, 1], { ...clamp, easing: EASE });
  const dotStart = 22;
  const dotEnd = Math.max(dotStart + 30, Math.min(len - 6, endOr("distance", "minutes", 0.9)));
  const p = interpolate(frame, [dotStart, dotEnd], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const L = lineStart();
  const d = onLine(p);
  const hit = frame >= dotEnd;
  const flash = interpolate(frame, [dotEnd, dotEnd + 10], [1, 0], clamp);
  // camera follows the light dot a little (pan) while pushing in
  const panX = interpolate(frame, [dotStart, dotEnd], [30, -30], { ...clamp, easing: EASE });
  const panY = interpolate(frame, [dotStart, dotEnd], [20, -20], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ translate: `${panX}px ${panY}px` }}>
        <PushIn len={len} from={1} to={1.08} origin="50% 48%">
          <AbsoluteFill style={{ scale: String(z), transformOrigin: `${DIAG.sun.cx}px ${DIAG.sun.cy}px` }}>
            <DistanceDiagram drawAt={14}>
              {frame >= dotStart && !hit ? (
                <g>
                  <line x1={L.x1} y1={L.y1} x2={d.x} y2={d.y} stroke={C.cyan} strokeWidth={5} strokeOpacity={0.7} />
                  <circle cx={d.x} cy={d.y} r={14} fill="#E8FDFF" />
                  <circle cx={d.x} cy={d.y} r={32} fill={C.cyan} opacity={0.35} />
                </g>
              ) : null}
              {hit ? <circle cx={DIAG.earth.x} cy={DIAG.earth.y} r={44 + (1 - flash) * 50} fill="none" stroke={C.cyan} strokeWidth={5} opacity={flash} /> : null}
            </DistanceDiagram>
          </AbsoluteFill>
        </PushIn>
      </AbsoluteFill>
      <HudLabel text="LIGHT TRAVEL TIME" at={dotStart} x={TEXT_COL.center} y={350} anchor="center" size={28} color={C.gray} box={false} />
      <div style={{ position: "absolute", left: TEXT_COL.left, width: TEXT_COL.width, top: 390, display: "flex", justifyContent: "center", opacity: frame >= dotStart ? 1 : 0 }}>
        <Timer toSeconds={500} start={dotStart} end={dotEnd} size={110} color={hit ? C.cyan : C.white} style={{ textShadow: "0 0 20px rgba(10,10,14,0.95)" }} />
      </div>
      <Sfx name="move-zoom-out" at={0} volume={0.5} />
      <Sfx name="time-clock-fast" at={dotStart} volume={0.3} />
      <Sfx name="data-number-land" at={dotEnd} volume={0.55} />
    </AbsoluteFill>
  );
};
