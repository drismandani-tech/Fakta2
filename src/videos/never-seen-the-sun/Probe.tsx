import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from "remotion";

/** QA helper: one still showing a stock clip at several times (to choose the trim). Not part of the video. */
export const StockProbe: React.FC<{ src: string; times: number[] }> = ({ src, times }) => (
  <AbsoluteFill style={{ flexDirection: "row", flexWrap: "wrap", backgroundColor: "#000" }}>
    {times.map((t) => (
      <div key={t} style={{ width: 1080 / 3, height: 1920 / 2, position: "relative", overflow: "hidden" }}>
        <Sequence from={-Math.round(t * 30)} layout="none">
          <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Sequence>
        <div style={{ position: "absolute", left: 10, top: 10, color: "yellow", fontSize: 40, fontFamily: "monospace" }}>{t}s</div>
      </div>
    ))}
  </AbsoluteFill>
);
