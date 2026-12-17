import { Easing } from "remotion";
import { loadFont as loadArchivo } from "@remotion/google-fonts/ArchivoBlack";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

/** OutlierGrid brand tokens (OUTLIERGRID_STYLE.md section 1). */
export const C = {
  bg: "#0A0A0E",
  orange: "#FF7A1A",
  cyan: "#5CE1E6",
  white: "#F5F5F0",
  gray: "#8A8A95",
  rec: "#FF3B30",
} as const;

export const FONT = {
  title: loadArchivo("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily,
  caption: loadInter("normal", { weights: ["700", "800"], subsets: ["latin"] }).fontFamily,
  mono: loadMono("normal", { weights: ["500", "700", "800"], subsets: ["latin"] }).fontFamily,
};

/** Default easing for every non-counter move. */
export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Shorts canvas and safe zone (CLAUDE.md + style guide section 2). */
export const W = 1080;
export const H = 1920;
export const SAFE = {
  textLeft: Math.round(W * 0.08), // 86
  textRight: Math.round(W * 0.82), // 886
  textBottom: Math.round(H * 0.76), // 1459
  subjectBottom: Math.round(H * 0.65), // 1248
};
export const TEXT_COL = { left: SAFE.textLeft, width: SAFE.textRight - SAFE.textLeft, center: (SAFE.textLeft + SAFE.textRight) / 2 };

/** Readable over any footage: thin dark stroke + soft shadow. */
export const TEXT_OUTLINE = {
  WebkitTextStroke: "2px rgba(0,0,0,0.85)",
  paintOrder: "stroke fill",
  textShadow: "0 3px 14px rgba(0,0,0,0.9)",
} as const;
