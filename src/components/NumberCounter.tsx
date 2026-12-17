import React from "react";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import { C, FONT, clamp, EASE } from "../brand/tokens";

const fmt = (v: number, decimals: number) =>
  v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/**
 * Big number counter (JetBrains Mono, tabular). Counts `from`→`to` between frames `start` and `end`
 * (counter easing is allowed to be near-linear), the unit pops in only after the count lands.
 */
export const NumberCounter: React.FC<{
  from?: number;
  to: number;
  start: number;
  end: number;
  decimals?: number;
  unit?: string;
  unitBelow?: boolean;
  size?: number;
  color?: string;
  unitColor?: string;
  prefix?: string;
  style?: React.CSSProperties;
}> = ({ from = 0, to, start, end, decimals = 0, unit, unitBelow, size = 110, color = C.white, unitColor = C.gray, prefix = "", style }) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [start, end], [from, to], { ...clamp, easing: Easing.out(Easing.quad) });
  const u = interpolate(frame, [end, end + 8], [0, 1], { ...clamp, easing: EASE });
  const unitEl = unit ? (
    <span style={{ display: "inline-block", fontSize: size * 0.48, color: unitColor, opacity: u, translate: `0 ${(1 - u) * 20}px`, marginLeft: unitBelow ? 0 : size * 0.18 }}>
      {unit}
    </span>
  ) : null;
  return (
    <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: size, color, fontVariantNumeric: "tabular-nums", lineHeight: 1, whiteSpace: "nowrap", ...style }}>
      {prefix}
      {fmt(v, decimals)}
      {unitBelow ? <div style={{ marginTop: size * 0.15 }}>{unitEl}</div> : unitEl}
    </div>
  );
};

/** m:ss timer, e.g. 0:00 → 8:20, accelerated between start and end frames. */
export const Timer: React.FC<{ toSeconds: number; start: number; end: number; size?: number; color?: string; prefix?: string; style?: React.CSSProperties }> = ({
  toSeconds,
  start,
  end,
  size = 90,
  color = C.cyan,
  prefix = "",
  style,
}) => {
  const frame = useCurrentFrame();
  const s = Math.floor(interpolate(frame, [start, end], [0, toSeconds], clamp));
  const text = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  return (
    <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: size, color, fontVariantNumeric: "tabular-nums", lineHeight: 1, whiteSpace: "nowrap", ...style }}>
      {prefix}
      {text}
    </div>
  );
};
