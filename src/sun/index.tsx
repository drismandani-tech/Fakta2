import React from "react";
import { Composition, registerRoot } from "remotion";
import { NeverSeenSun, NeverSeenSunThumb, TOTAL_FRAMES, FPS } from "./NeverSeenSun";

registerRoot(() => (
  <>
    {/* full-screen native vertical clips */}
    <Composition id="NeverSeenSun" component={NeverSeenSun} defaultProps={{ layout: "portrait" as const }}
      durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
    {/* landscape clips in a letterbox band (old channel style), for comparison */}
    <Composition id="NeverSeenSunLetterbox" component={NeverSeenSun} defaultProps={{ layout: "letterbox" as const }}
      durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
    {/* thumbnail still (render frame 0) */}
    <Composition id="NeverSeenSunThumb" component={NeverSeenSunThumb}
      durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
));
