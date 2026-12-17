import React from "react";
import { AbsoluteFill } from "remotion";
import { H, SAFE, W } from "./tokens";

/** Preview helper: red = no text, yellow = subjects should stay above. Off in renders. */
export const SafeZoneOverlay: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: SAFE.textLeft, height: H, background: "rgba(255,0,0,0.18)" }} />
    <div style={{ position: "absolute", left: SAFE.textRight, top: 0, width: W - SAFE.textRight, height: H, background: "rgba(255,0,0,0.18)" }} />
    <div style={{ position: "absolute", left: 0, top: SAFE.textBottom, width: W, height: H - SAFE.textBottom, background: "rgba(255,0,0,0.25)" }} />
    <div style={{ position: "absolute", left: 0, top: SAFE.subjectBottom, width: W, height: 3, background: "yellow" }} />
    <div style={{ position: "absolute", left: 0, top: H * 0.18, width: W, height: H * 0.1, border: "2px dashed rgba(0,255,0,0.6)" }} />
    <div style={{ position: "absolute", left: 0, top: H * 0.62, width: W, height: H * 0.08, border: "2px dashed rgba(0,200,255,0.6)" }} />
  </AbsoluteFill>
);
