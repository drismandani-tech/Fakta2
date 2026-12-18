import React from "react";
import { AbsoluteFill, Audio, Sequence, getStaticFiles, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, FONT, GridBackground, SafeZoneOverlay, Watermark, clamp } from "../../brand";
import { CaptionTrack } from "../../components/CaptionTrack";
import { mergeSpoken, pageWords } from "../../components/captions";
import { IS_PLACEHOLDER, SCENES, TOTAL_FRAMES, WORDS, scene } from "./timing";
import { BLACK_FRAMES, S01Hook, S02NotOnce, S03Fast, S04Distance } from "./scenes/s01-04";
import { S05Drive, S06Sunrise, S07Weirder, S08Sunset } from "./scenes/s05-08";
import { S09Vanish, S11Cutaway, S12Walk, S13Honest, S14Outro } from "./scenes/s09-14";

export const VO_FILE = "vo/never-seen-the-sun-v2.mp3";

const SCENE_COMPONENTS: Record<string, React.FC<{ len: number }>> = {
  hook: S01Hook,
  notOnce: S02NotOnce,
  fast: S03Fast,
  distance: S04Distance,
  drive: S05Drive,
  sunrise: S06Sunrise,
  weirder: S07Weirder,
  sunset: S08Sunset,
  vanish: S09Vanish,
  cutaway: S11Cutaway,
  walk: S12Walk,
  honest: S13Honest,
  outro: S14Outro,
};

/** Spoken numbers shown as digits in the captions. */
const SPOKEN = [
  { say: "six hundred seventy million", show: "670 million" },
  { say: "six hundred and seventy million", show: "670 million" },
  { say: "ninety-three million", show: "93 million" },
  { say: "a hundred fifty", show: "150" },
  { say: "a hundred and fifty", show: "150" },
  { say: "one hundred fifty", show: "150" },
  { say: "seventy", show: "70" },
];
const KEYWORDS = [
  { phrase: "never", color: C.orange },
  { phrase: "eight minutes", color: C.cyan },
  { phrase: "8 minutes", color: C.cyan },
  { phrase: "670 million", color: C.orange },
  { phrase: "ghost", color: C.cyan },
  { phrase: "nothing", color: C.orange },
  { phrase: "speed limit", color: C.cyan },
  { phrase: "past", color: C.orange },
];
const PAGES = pageWords(mergeSpoken(WORDS, SPOKEN), KEYWORDS);

const hook = scene("hook");
/** Caption always sits at 66 % of the height (style guide section 3: y 62–70 % in every scene). */
const captionY = () => 1267;
/** The hook's kinetic title already spells the first line. */
const captionHidden = (frame: number) => frame < hook.from + hook.dur;

const GlobalGrid: React.FC = () => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [BLACK_FRAMES, BLACK_FRAMES + 18], [0, 1], clamp);
  return <GridBackground reveal={reveal} />;
};

export const NeverSeenSunV2: React.FC<{ safeZone?: boolean }> = ({ safeZone = false }) => {
  const hasVO = getStaticFiles().some((f) => f.name === VO_FILE);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <GlobalGrid />
      {SCENES.map((s) => {
        const Comp = SCENE_COMPONENTS[s.id];
        return (
          <Sequence key={s.id} name={s.id} from={s.from} durationInFrames={s.dur}>
            <Comp len={s.dur} />
          </Sequence>
        );
      })}
      {/* last caption fades over the final 0.3 s so the last frame equals frame 0 (empty grid) for the loop */}
      <CaptionTrack pages={PAGES} yAt={captionY} hidden={captionHidden} fadeOut={{ from: TOTAL_FRAMES - 10, to: TOTAL_FRAMES - 1 }} />
      <Watermark />
      {hasVO ? <Audio src={staticFile(VO_FILE)} /> : null}
      {IS_PLACEHOLDER ? (
        <div style={{ position: "absolute", right: 30, top: 60, fontFamily: FONT.mono, fontSize: 22, color: "#ff5555", opacity: 0.8 }}>PLACEHOLDER TIMING</div>
      ) : null}
      {safeZone ? <SafeZoneOverlay /> : null}
    </AbsoluteFill>
  );
};
