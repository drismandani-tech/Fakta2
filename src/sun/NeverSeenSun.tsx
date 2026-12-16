import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import plan from "../../videos/never-seen-the-sun/shots.json";
import selection from "../../videos/never-seen-the-sun/selection.json";
import selectionLandscape from "../../videos/never-seen-the-sun/selection-landscape.json";

const { fontFamily } = loadFont("normal", { weights: ["700", "900"], subsets: ["latin"] });

export const FPS = 30;
export const TOTAL_FRAMES = Math.round(plan.duration_s * FPS);

const SLUG = "never-seen-the-sun";
const ACCENT = "#ff8a1f";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Layout (1080x1920). Safe zone: text x 8–82% (86–886 px), y <= 76% (1459 px); subjects above 65% (1248 px).
const TEXT_LEFT = 86;
const TEXT_WIDTH = 800;
// Two layouts of the same video so they can be compared:
// portrait = native vertical clips full screen; letterbox = landscape clips in a band (the old channel style).
type Layout = {
  variant: "portrait" | "letterbox";
  bandTop: number;
  bandHeight: number;
  headlineBottom: number;
  gradient: boolean;
  clockPadTop: number;
  streakTop: number;
  streakStep: number;
  distTop: number;
  distLeft: number;
  labelBottom: number;
  headlineLineHeight: number;
  /** y of the clock centre inside the band (VS badge sits on it) */
  clockCenterY: number;
  /** subtitle anchored by its top (letterbox) or by its bottom edge so long lines grow upward (portrait) */
  subTop?: number;
  subBottomY?: number;
  clockViewBox: string;
  stockDir: string;
  selection: Record<string, { trim_s?: number }>;
};
export const PORTRAIT: Layout = {
  variant: "portrait", bandTop: 0, bandHeight: 1920, headlineBottom: 480, gradient: true, clockPadTop: 980,
  streakTop: 620, streakStep: 110, distTop: 900, distLeft: 160, labelBottom: 740, clockViewBox: "-150 -470 300 1067",
  headlineLineHeight: 1.14, clockCenterY: 846, subBottomY: 1392,
  stockDir: SLUG, selection,
};
export const LETTERBOX: Layout = {
  variant: "letterbox", bandTop: 500, bandHeight: 730, headlineBottom: 470, gradient: false, clockPadTop: 550,
  streakTop: 120, streakStep: 115, distTop: 360, distLeft: 220, labelBottom: 30, clockViewBox: "-150 -203 300 406",
  headlineLineHeight: 1.02, subBottomY: 1398, clockCenterY: 365,
  stockDir: `${SLUG}-landscape`, selection: selectionLandscape,
};
const LayoutCtx = React.createContext<Layout>(PORTRAIT);
const useL = () => React.useContext(LayoutCtx);

type Shot = (typeof plan.shots)[number];
const f = (s: number) => Math.round(s * FPS);

// One grade for every clip so the stock footage matches.
const GRADE = "contrast(1.12) saturate(1.12) brightness(0.96)";

const Clip: React.FC<{ shot: string; trim?: number; zoom?: [number, number]; len: number }> = ({
  shot,
  trim,
  zoom = [1.04, 1.12],
  len,
}) => {
  const frame = useCurrentFrame();
  const L = useL();
  const start = trim ?? L.selection[shot]?.trim_s ?? 1;
  return (
    <OffthreadVideo
      src={staticFile(`stock/${L.stockDir}/${shot}.mp4`)}
      startFrom={f(start)}
      muted
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        filter: GRADE,
        transform: `scale(${interpolate(frame, [0, len], zoom, clamp)})`,
      }}
    />
  );
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }}
  />
);

/** Middle band that holds footage and animations. */
const Band: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const L = useL();
  return (
    <div style={{ position: "absolute", left: 0, top: L.bandTop, width: 1080, height: L.bandHeight, overflow: "hidden" }}>
      {children}
      <Vignette />
      {/* keeps the headline and subtitles readable over full-screen footage */}
      {L.gradient ? (
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.8) 80%)" }} />
      ) : null}
    </div>
  );
};

// Keep every headline line on one row inside the 800 px text column.
const size = (line: string) => (line.length > 15 ? 62 : line.length > 10 ? 74 : 92);

/** Big headline in the top band. Wipes in left to right with a short blur, like the channel's style. */
const Headline: React.FC<{ text: string; instant?: boolean }> = ({ text, instant }) => {
  const frame = useCurrentFrame();
  const L = useL();
  const [l1, l2] = text.split(" / ");
  const p = instant ? 1 : interpolate(frame, [0, 6], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div
      style={{
        position: "absolute",
        left: TEXT_LEFT,
        width: TEXT_WIDTH,
        bottom: 1920 - L.headlineBottom,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        alignItems: "center",
        textAlign: "center",
        fontFamily,
        fontWeight: 900,
        textTransform: "uppercase",
        color: "white",
        lineHeight: L.headlineLineHeight,
        letterSpacing: L.variant === "portrait" ? 1.5 : 0,
        rotate: "-1.5deg",
        // readable over bright footage (the orange line sits on an orange Sun)
        WebkitTextStroke: "3px rgba(0,0,0,0.85)",
        paintOrder: "stroke fill",
        textShadow: "0 6px 24px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.9)",
        clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
        filter: `blur(${(1 - p) * 8}px)`,
      }}
    >
      <div style={{ fontSize: size(l1) }}>{l1}</div>
      {l2 ? <div style={{ fontSize: size(l2), color: ACCENT }}>{l2}</div> : null}
    </div>
  );
};

/** Spoken line as a subtitle under the band, for viewers watching muted. */
/**
 * Spoken line as a karaoke subtitle, for viewers watching muted. Words pop in as they are spoken and the
 * current word is highlighted. Word start times come from the voiceover (shots.json voiceover.word_starts,
 * measured with faster-whisper); without them they are estimated from character counts.
 */
const Subtitle: React.FC<{ text: string; speakFrames: number; wordStarts?: number[] }> = ({ text, speakFrames, wordStarts }) => {
  const frame = useCurrentFrame();
  const L = useL();
  const words = text.replace(/\.\.\./g, "…").split(" ");
  const weight = (w: string) => w.length + 2 + (w.endsWith("…") ? 8 : /[.,?!]$/.test(w) ? 3 : 0);
  const total = words.reduce((a, w) => a + weight(w), 0);
  let acc = 0;
  const estimated = words.map((w) => {
    const t = (acc / total) * speakFrames;
    acc += weight(w);
    return t;
  });
  const starts = wordStarts && wordStarts.length === words.length ? wordStarts : estimated;
  return (
    <div
      style={{
        position: "absolute",
        left: TEXT_LEFT,
        width: TEXT_WIDTH,
        ...(L.subBottomY ? { bottom: 1920 - L.subBottomY } : { top: L.subTop }),
        textAlign: "center",
        fontFamily,
        fontWeight: 800,
        fontSize: 44,
        lineHeight: L.variant === "portrait" ? 1.28 : 1.18,
        color: "white",
        WebkitTextStroke: "2px rgba(0,0,0,0.85)",
        paintOrder: "stroke fill",
        textShadow: "0 3px 10px rgba(0,0,0,0.9)",
      }}
    >
      {words.map((w, i) => {
        const local = frame - starts[i];
        const next = i + 1 < words.length ? starts[i + 1] : speakFrames;
        const active = frame >= starts[i] && frame < next + 2;
        const pop = interpolate(local, [0, 4], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              margin: "0 7px",
              // upcoming words wait dimmed in place (stable layout), then pop up when spoken
              opacity: interpolate(frame, [0, 3], [0, 1], clamp) * (0.32 + 0.68 * interpolate(local, [0, 2], [0, 1], clamp)),
              transform: `translateY(${(1 - pop) * 10}px) scale(${0.9 + pop * 0.1 + (active ? 0.08 : 0)})`,
              color: active ? ACCENT : "white",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Watermark: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: TEXT_LEFT,
      width: TEXT_WIDTH,
      top: 1420,
      textAlign: "center",
      fontFamily,
      fontWeight: 700,
      fontSize: 28,
      color: "rgba(255,255,255,0.45)",
    }}
  >
    @OutlierGrid
  </div>
);

/** Short white flash on hard cuts. */
const CutFlash: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ background: "white", opacity: interpolate(frame, [0, 3], [0.35, 0], clamp) }} />;
};

/** Scanline glitch used on the big turn ("Wait, what?"). */
const Glitch: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const on = interpolate(frame, [0, len], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: on }}>
      {new Array(24).fill(0).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${(i / 24) * 100}%`,
            height: `${100 / 48}%`,
            background: i % 2 ? "rgba(0,0,0,0.85)" : "rgba(255,255,255,0.12)",
            translate: `${((i * 37 + frame * 53) % 120) - 60}px 0px`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

const Counter: React.FC<{ to: number; len: number; suffix: string; size?: number }> = ({ to, len, suffix, size = 150 }) => {
  const frame = useCurrentFrame();
  const v = Math.round(interpolate(frame, [4, len * 0.75], [0, to], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      <div style={{ fontFamily, fontWeight: 900, fontSize: size, color: "white", textShadow: "0 6px 30px rgba(0,0,0,0.9)" }}>
        {v.toLocaleString("en-US")}
      </div>
      <div style={{ fontFamily, fontWeight: 900, fontSize: 56, color: ACCENT, textShadow: "0 4px 20px rgba(0,0,0,0.9)" }}>
        {suffix}
      </div>
    </AbsoluteFill>
  );
};

/** -8:20 delay clock over the Sun. */
const DelayClock: React.FC = () => {
  const frame = useCurrentFrame();
  const L = useL();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: L.clockPadTop }}>
      <div
        style={{
          fontFamily: "monospace",
          fontWeight: 700,
          fontSize: 110,
          color: "white",
          background: "rgba(0,0,0,0.55)",
          padding: "6px 28px",
          borderRadius: 14,
          border: `4px solid ${ACCENT}`,
          transform: `scale(${interpolate(frame, [0, 8], [1.3, 1], { ...clamp, easing: Easing.out(Easing.back(2)) })})`,
        }}
      >
        −8:20
        <span style={{ opacity: frame % FPS < FPS / 2 ? 1 : 0.2 }}> ●</span>
      </div>
    </AbsoluteFill>
  );
};

/** Light streaks racing across a starfield. */
const LightStreaks: React.FC = () => {
  const frame = useCurrentFrame();
  const L = useL();
  return (
    <AbsoluteFill>
      {[0, 1, 2, 3, 4].map((i) => {
        const t = ((frame + i * 9) % 30) / 30;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: L.streakTop + i * L.streakStep,
              left: 0,
              width: 520,
              height: 6 + (i % 2) * 4,
              borderRadius: 6,
              background: "linear-gradient(90deg, rgba(255,255,255,0), #fff6d8 70%, #ffffff)",
              boxShadow: "0 0 24px #ffd27a",
              translate: `${interpolate(t, [0, 1], [-600, 1300])}px 0px`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Distance line from Earth to the (off-screen) Sun. */
const DistanceLine: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const L = useL();
  const w = interpolate(frame, [6, len * 0.6], [0, 760], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: L.distLeft, top: L.distTop, width: w, borderTop: "6px dashed white" }} />
      <div
        style={{
          position: "absolute",
          left: L.distLeft + w - 20,
          top: L.distTop - 20,
          width: 46,
          height: 46,
          borderRadius: 23,
          background: ACCENT,
          boxShadow: `0 0 40px ${ACCENT}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: L.distLeft + 40,
          top: L.distTop + 30,
          fontFamily,
          fontWeight: 900,
          fontSize: 54,
          color: "white",
          opacity: interpolate(frame, [len * 0.5, len * 0.65], [0, 1], clamp),
          textShadow: "0 4px 16px black",
        }}
      >
        93,000,000 MI
      </div>
    </AbsoluteFill>
  );
};

/** Cut-away Sun: a photon zig-zags out from the core. */
const SunCutaway: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [4, len], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "black", alignItems: "center", justifyContent: "center" }}>
      <svg width={700} height={700} viewBox="-350 -350 700 700" style={{ transform: `scale(${interpolate(frame, [0, len], [0.9, 1.05], clamp)})` }}>
        <circle r={330} fill="#c2410c" />
        <circle r={250} fill="#ea580c" />
        <circle r={110} fill="#fde68a" />
        <path
          d="M0 0 L40 -30 L10 -70 L70 -90 L50 -140 L120 -150 L110 -200 L180 -210 L190 -260 L250 -250 L280 -290 L330 -300"
          fill="none"
          stroke="white"
          strokeWidth={8}
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={draw}
          style={{ filter: "drop-shadow(0 0 10px white)" }}
        />
        <text x={0} y={60} textAnchor="middle" fill="#7c2d12" fontFamily={fontFamily} fontWeight={900} fontSize={44}>
          CORE
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/** Split screen for the debate question: the Sun (SEEN) vs a clock running backwards (PAST). */
const SeenVsPast: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const L = useL();
  const hand = -frame * 12;
  const label = (t: string, color: string) => (
    <div
      style={{
        position: "absolute",
        bottom: L.labelBottom,
        width: "100%",
        textAlign: "center",
        fontFamily,
        fontWeight: 900,
        fontSize: 64,
        color,
        textShadow: "0 4px 16px black",
      }}
    >
      {t}
    </div>
  );
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 0, width: 540, height: "100%", overflow: "hidden" }}>
        <Clip shot="S01" trim={1} len={len} />
        {label("SEEN", "white")}
      </div>
      <div style={{ position: "absolute", left: 540, top: 0, width: 540, height: "100%", background: "#0b0b0b" }}>
        <svg width={540} height={L.bandHeight} viewBox={L.clockViewBox}>
          <circle r={120} fill="none" stroke="white" strokeWidth={8} />
          {new Array(12).fill(0).map((_, i) => (
            <line key={i} x1={0} y1={-100} x2={0} y2={-112} stroke="white" strokeWidth={6} transform={`rotate(${i * 30})`} />
          ))}
          <line x1={0} y1={0} x2={0} y2={-90} stroke={ACCENT} strokeWidth={8} strokeLinecap="round" transform={`rotate(${hand})`} />
          <line x1={0} y1={0} x2={0} y2={-60} stroke="white" strokeWidth={10} strokeLinecap="round" transform={`rotate(${hand / 12})`} />
        </svg>
        {label("PAST", ACCENT)}
      </div>
      <div
        style={{
          position: "absolute",
          left: 540 - 60,
          top: L.clockCenterY - 60,
          width: 120,
          height: 120,
          borderRadius: 60,
          background: "white",
          color: "black",
          fontFamily,
          fontWeight: 900,
          fontSize: 52,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 10,
          // transform (not the CSS `scale` property): the badge blinked every other frame on CI renders
          transform: `translateZ(0) scale(${interpolate(frame, [0, 8], [0.01, 1], { ...clamp, easing: Easing.out(Easing.back(2.5)) })})`,
        }}
      >
        VS
      </div>
    </AbsoluteFill>
  );
};

/** Last shot: sunrise, then the camera pushes into the Sun and lands on the exact opening shot, so the loop is seamless. */
const LoopOut: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const handoff = 10; // frames
  return (
    <AbsoluteFill>
      <Clip shot="S10" zoom={[1.05, 1.6]} len={len} />
      <Sequence from={len - handoff} layout="none">
        <AbsoluteFill style={{ opacity: interpolate(frame, [len - handoff, len - 2], [0, 1], clamp) }}>
          {/* same clip, trim and zoom as frame 0 of S01 */}
          <Clip shot="S01" trim={1 - handoff / FPS} zoom={[1.035, 1.04]} len={handoff} />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};

const visualFor = (shot: Shot, len: number): React.ReactNode => {
  switch (shot.id) {
    case "S02":
      return (
        <>
          <Clip shot="S02" len={len} />
          <DelayClock />
        </>
      );
    case "S03":
      return (
        <>
          <Clip shot="S03" len={len} />
          <LightStreaks />
        </>
      );
    case "S04":
      return (
        <>
          <Clip shot="S04" len={len} />
          <DistanceLine len={len} />
        </>
      );
    case "S06b":
      return (
        <>
          <Clip shot="S06b" len={len} />
          <Counter to={150} len={len} suffix="YEARS AT 70 MPH" />
        </>
      );
    case "S07":
      return (
        <>
          <Clip shot="S07" len={len} zoom={[1.2, 1.05]} />
          <Glitch len={12} />
        </>
      );
    case "S08a":
      return <SunCutaway len={len} />;
    case "S08b":
      return (
        <>
          <Clip shot="S08b" len={len} />
          <Counter to={40000} len={len} suffix="YEARS" size={170} />
        </>
      );
    case "S09":
      return <SeenVsPast len={len} />;
    case "S10":
      return <LoopOut len={len} />;
    default:
      return <Clip shot={shot.id} len={len} />;
  }
};

/** Plays a sound from the CC0 sfx-kit at a time given in seconds, e.g. "time-clock@2.5". */
const Sfx: React.FC<{ cue: string }> = ({ cue }) => {
  const [name, at] = cue.split("@");
  const { fps } = useVideoConfig();
  return (
    <Sequence from={Math.round(Number(at) * fps)} layout="none">
      <Audio src={staticFile(`sfx/${name}.wav`)} volume={0.45} />
    </Sequence>
  );
};

export const NeverSeenSun: React.FC<{ layout?: "portrait" | "letterbox" }> = ({ layout = "portrait" }) => {
  const { fps } = useVideoConfig();
  const L = layout === "letterbox" ? LETTERBOX : PORTRAIT;
  return (
    <LayoutCtx.Provider value={L}>
    <AbsoluteFill style={{ background: "black" }}>
      {plan.shots.map((shot, i) => {
        const from = Math.round(shot.start * fps);
        const len = Math.round(shot.end * fps) - from;
        return (
          <Sequence key={shot.id} name={shot.id} from={from} durationInFrames={len} layout="none">
            <Band>{visualFor(shot, len)}</Band>
            <Headline text={shot.text} instant={i === 0} />
            {i > 0 && shot.id !== "S08a" ? (
              <Sequence durationInFrames={3} layout="none">
                <div style={{ position: "absolute", left: 0, top: L.bandTop, width: 1080, height: L.bandHeight }}>
                  <CutFlash />
                </div>
              </Sequence>
            ) : null}
          </Sequence>
        );
      })}

      {plan.voiceover.lines.map(([start, end, text], i) => (
        <Sequence key={`sub${i}`} name={`sub${i}`} from={Math.round(Number(start) * fps)} durationInFrames={Math.round((Number(end) - Number(start)) * fps) + 6} layout="none">
          <Subtitle
            text={String(text)}
            speakFrames={(Number(end) - Number(start)) * fps}
            wordStarts={(plan.voiceover as { word_starts?: number[][] }).word_starts?.[i]?.map((t) => (t - Number(start)) * fps)}
          />
        </Sequence>
      ))}

      <Watermark />

      <Audio src={staticFile("vo/never-seen-the-sun.mp3")} volume={1} />
      {plan.shots.flatMap((s) => s.sfx).map((cue) => (
        <Sfx key={cue} cue={cue} />
      ))}
    </AbsoluteFill>
    </LayoutCtx.Provider>
  );
};

/** Thumbnail still: the opening Sun shot with three words that do not repeat the title. */
export const NeverSeenSunThumb: React.FC = () => (
  <LayoutCtx.Provider value={PORTRAIT}>
    <AbsoluteFill style={{ background: "black" }}>
      <Band>
        <Clip shot="S01" trim={1} zoom={[1.08, 1.08]} len={1} />
      </Band>
      <div
        style={{
          position: "absolute",
          left: TEXT_LEFT,
          width: TEXT_WIDTH,
          top: 170,
          textAlign: "center",
          fontFamily,
          fontWeight: 900,
          lineHeight: 0.98,
          color: "white",
          rotate: "-2deg",
          WebkitTextStroke: "5px rgba(0,0,0,0.9)",
          paintOrder: "stroke fill",
          textShadow: "0 10px 36px rgba(0,0,0,1), 0 0 6px rgba(0,0,0,1)",
        }}
      >
        <div style={{ fontSize: 190 }}>NEVER</div>
        <div style={{ fontSize: 150, color: ACCENT }}>SEEN IT</div>
      </div>
    </AbsoluteFill>
  </LayoutCtx.Provider>
);
