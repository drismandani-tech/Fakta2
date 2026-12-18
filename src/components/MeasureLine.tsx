import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, FONT, clamp, EASE } from "../brand/tokens";

/**
 * Dashed blueprint measuring line from (x1,y1) to (x2,y2) with end caps, scale ticks and a label along it.
 * Draws on between frames `at` and `at + drawFrames`. Use inside an absolutely positioned full-frame SVG parent.
 */
export const MeasureLine: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  at?: number;
  drawFrames?: number;
  ticks?: number;
  color?: string;
  label?: string;
  sublabel?: string;
  labelOffset?: number;
  /** Keep the label horizontal (style guide: diagram numbers never tilted) at this point/anchor instead of along the line. */
  labelAt?: { x: number; y: number; anchor?: "start" | "middle" | "end" };
  labelSize?: number;
}> = ({ x1, y1, x2, y2, at = 0, drawFrames = 18, ticks = 10, color = C.white, label, sublabel, labelOffset = -34, labelAt, labelSize = 44 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + drawFrames], [0, 1], { ...clamp, easing: EASE });
  const lp = interpolate(frame, [at + drawFrames * 0.6, at + drawFrames + 8], [0, 1], { ...clamp, easing: EASE });
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const nx = -dy / len;
  const ny = dx / len;
  const ex = x1 + dx * p;
  const ey = y1 + dy * p;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <g>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeOpacity={0.75} strokeWidth={3} strokeDasharray="14 10" />
      {Array.from({ length: ticks + 1 }).map((_, i) => {
        const t = i / ticks;
        if (t > p + 1e-6) return null;
        const big = i === 0 || i === ticks || i === ticks / 2;
        const l = big ? 22 : 11;
        const px = x1 + dx * t;
        const py = y1 + dy * t;
        return <line key={i} x1={px - nx * l} y1={py - ny * l} x2={px + nx * l} y2={py + ny * l} stroke={color} strokeOpacity={big ? 0.9 : 0.5} strokeWidth={big ? 3 : 2} />;
      })}
      {label ? (
        <g
          transform={labelAt ? `translate(${labelAt.x} ${labelAt.y})` : `translate(${mx + nx * labelOffset} ${my + ny * labelOffset}) rotate(${ang > 90 || ang < -90 ? ang + 180 : ang})`}
          opacity={lp}
        >
          <text textAnchor={labelAt?.anchor ?? "middle"} fontFamily={FONT.mono} fontWeight={800} fontSize={labelSize} fill={color} letterSpacing={2} paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
            {label}
          </text>
          {sublabel ? (
            <text y={labelSize + 4} textAnchor={labelAt?.anchor ?? "middle"} fontFamily={FONT.mono} fontWeight={500} fontSize={36} fill={C.gray} letterSpacing={1} paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
              {sublabel}
            </text>
          ) : null}
        </g>
      ) : null}
    </g>
  );
};
