import React from "react";
import { C, FONT, SAFE } from "./tokens";

/** @OutlierGrid, small, 40 % opacity, top left. */
export const Watermark: React.FC = () => (
  <div style={{ position: "absolute", left: SAFE.textLeft, top: 120, fontFamily: FONT.mono, fontWeight: 700, fontSize: 30, color: C.white, opacity: 0.4, letterSpacing: 1 }}>
    @OutlierGrid
  </div>
);
