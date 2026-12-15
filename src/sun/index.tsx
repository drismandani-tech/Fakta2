import React from "react";
import { Composition, registerRoot } from "remotion";
import { NeverSeenSun, TOTAL_FRAMES, FPS } from "./NeverSeenSun";

registerRoot(() => (
  <Composition
    id="NeverSeenSun"
    component={NeverSeenSun}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={1080}
    height={1920}
  />
));
