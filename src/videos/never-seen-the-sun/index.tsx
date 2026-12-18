import React from "react";
import { Composition, registerRoot } from "remotion";
import { NeverSeenSunV2 } from "./Video";
import { StockProbe } from "./Probe";
import { FPS, TOTAL_FRAMES } from "./timing";

registerRoot(() => (
  <>
    <Composition id="NeverSeenSunV2" component={NeverSeenSunV2} defaultProps={{ safeZone: false }} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
    {/* same video with the Shorts safe-zone overlay, for checking stills */}
    <Composition id="NeverSeenSunV2Safe" component={NeverSeenSunV2} defaultProps={{ safeZone: true }} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="StockProbe" component={StockProbe} defaultProps={{ src: "stock/never-seen-the-sun-v2/walker.mp4", times: [2, 9, 16, 23, 30, 37] }} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
));
