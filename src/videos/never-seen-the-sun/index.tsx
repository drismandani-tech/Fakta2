import React from "react";
import { Composition, registerRoot } from "remotion";
import { NeverSeenSunV2 } from "./Video";
import { FPS, TOTAL_FRAMES } from "./timing";

registerRoot(() => (
  <>
    <Composition id="NeverSeenSunV2" component={NeverSeenSunV2} defaultProps={{ safeZone: false }} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
    {/* same video with the Shorts safe-zone overlay, for checking stills */}
    <Composition id="NeverSeenSunV2Safe" component={NeverSeenSunV2} defaultProps={{ safeZone: true }} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
  </>
));
