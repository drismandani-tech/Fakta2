/**
 * Every scene boundary and in-scene beat comes from the voiceover's word timestamps (captions.json).
 * No hand-written frame numbers: change the anchors here if the script changes.
 */
import data from "./captions.json";
import { Word, normWord } from "../../components/captions";

export const FPS = 30;
export const WORDS: Word[] = data.words;
export const IS_PLACEHOLDER = data.source !== "whisper" && data.source !== "elevenlabs";

const f = (ms: number) => Math.round((ms / 1000) * FPS);

/** Index of the first word of `phrase` at or after word index `from`. Throws if missing so a script change can't silently break timing. */
export const findPhrase = (phrase: string, from = 0): number => {
  const seq = phrase.split(/\s+/).map(normWord);
  for (let i = from; i + seq.length <= WORDS.length; i++) {
    if (seq.every((s, j) => normWord(WORDS[i + j].text) === s)) return i;
  }
  throw new Error(`timing: phrase "${phrase}" not found in captions.json after word ${from}`);
};

/** Scene id → first words of the line that opens it (storyboard 1–14). */
const ANCHORS: [string, string][] = [
  ["hook", "you have never"],
  ["notOnce", "not once"],
  ["fast", "sunlight is fast"],
  ["distance", "but the sun"],
  ["drive", "driving there"],
  ["sunrise", "so every sunrise"],
  ["weirder", "and it gets"],
  ["sunset", "when a sunset"],
  ["vanish", "and if the"],
  ["ages", "the moon you"],
  ["cutaway", "and that sunlight's"],
  ["walk", "it spent tens"],
  ["honest", "so be honest"],
  ["outro", "because no matter"],
];

const TAIL_MS = 450; // video = voiceover + < 0.5 s (style guide section 9)
const lastWord = WORDS[WORDS.length - 1];
export const TOTAL_FRAMES = f(lastWord.endMs + TAIL_MS);

let cursor = 0;
const idx = ANCHORS.map(([id, phrase]) => {
  const i = findPhrase(phrase, cursor);
  cursor = i + 1;
  return { id, i };
});

export type Scene = { id: string; from: number; dur: number; firstWord: number; lastWord: number };
export const SCENES: Scene[] = idx.map(({ id, i }, k) => {
  // a scene starts a few frames before its first word so the visual lands with the voice
  const from = k === 0 ? 0 : f(WORDS[i].startMs) - 4;
  const nextI = idx[k + 1]?.i;
  const to = k + 1 < idx.length ? f(WORDS[nextI].startMs) - 4 : TOTAL_FRAMES;
  return { id, from, dur: to - from, firstWord: i, lastWord: (nextI ?? WORDS.length) - 1 };
});
export const scene = (id: string) => {
  const s = SCENES.find((x) => x.id === id);
  if (!s) throw new Error(`no scene ${id}`);
  return s;
};

/** Frame (relative to the scene start) when `phrase` starts / ends, searched inside the scene. */
export const at = (sceneId: string, phrase: string) => {
  const s = scene(sceneId);
  return f(WORDS[findPhrase(phrase, s.firstWord)].startMs) - s.from;
};
export const endOf = (sceneId: string, phrase: string) => {
  const s = scene(sceneId);
  const n = phrase.split(/\s+/).length;
  return f(WORDS[findPhrase(phrase, s.firstWord) + n - 1].endMs) - s.from;
};
/** Absolute frame of the scene's last spoken word end. */
export const sceneSpeechEnd = (sceneId: string) => {
  const s = scene(sceneId);
  return f(WORDS[s.lastWord].endMs) - s.from;
};

/** Like `at`, but falls back to a fraction of the scene if the phrase is not in the final script. */
export const atOr = (sceneId: string, phrase: string, fallbackFrac: number) => {
  try {
    return at(sceneId, phrase);
  } catch {
    return Math.round(scene(sceneId).dur * fallbackFrac);
  }
};
export const endOr = (sceneId: string, phrase: string, fallbackFrac: number) => {
  try {
    return endOf(sceneId, phrase);
  } catch {
    return Math.round(scene(sceneId).dur * fallbackFrac);
  }
};
/** Words of a scene with their start frame relative to the scene. */
export const sceneWords = (sceneId: string) => {
  const s = scene(sceneId);
  return WORDS.slice(s.firstWord, s.lastWord + 1).map((w) => ({ ...w, at: f(w.startMs) - s.from }));
};
