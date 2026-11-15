import React, { useState } from 'react';
import { niceScale, useElementWidth } from './chartUtils';

const PAD = { top: 16, right: 16, bottom: 30, left: 56 };

/**
 * Single-series area chart with a hover crosshair + tooltip.
 * data: [{ label, ...values }]; valueKey picks the plotted number.
 */
export default function AreaChart({ data, valueKey, color = '#2a78d6', height: preferredHeight = 260, formatAxis, renderTooltip, ariaLabel }) {
  const [ref, width] = useElementWidth();
  const [active, setActive] = useState(null);
  const height = width && width < 520 ? 240 : preferredHeight;

  const values = data.map((d) => d[valueKey]);
  const { max, ticks } = niceScale(Math.max(...values, 0));

  const plotW = Math.max(width - PAD.left - PAD.right, 0);
  const plotH = height - PAD.top - PAD.bottom;
  const stepX = data.length > 1 ? plotW / (data.length - 1) : 0;
  const labelEvery = stepX < 36 ? 2 : 1; // thin out month labels on narrow screens

  const x = (i) => PAD.left + i * stepX;
  const y = (v) => PAD.top + plotH - (v / max) * plotH;

  const linePath = values.map((v, i) => (i === 0 ? 'M' : 'L') + x(i) + ',' + y(v)).join(' ');
  const areaPath = linePath + ' L' + x(values.length - 1) + ',' + y(0) + ' L' + x(0) + ',' + y(0) + ' Z';

  const pickIndex = (clientX) => {
    const rect = ref.current.getBoundingClientRect();
    const i = Math.round((clientX - rect.left - PAD.left) / (stepX || 1));
    setActive(Math.min(Math.max(i, 0), data.length - 1));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') setActive((i) => Math.min((i === null ? -1 : i) + 1, data.length - 1));
    if (e.key === 'ArrowLeft') setActive((i) => Math.max((i === null ? data.length : i) - 1, 0));
    if (e.key === 'Escape') setActive(null);
  };

  const tooltipLeft = active !== null ? x(active) : 0;
  const flip = tooltipLeft > width * 0.6;

  return (
    <div
      ref={ref}
      className="chart-area"
      style={{ height }}
      tabIndex={0}
      role="img"
      aria-label={ariaLabel}
      onPointerMove={(e) => pickIndex(e.clientX)}
      onPointerLeave={() => setActive(null)}
      onKeyDown={handleKeyDown}
      onBlur={() => setActive(null)}
    >
      {width > 0 && (
        <svg width={width} height={height}>
          {/* Gridlines + y-axis ticks */}
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} className="chart-grid" />
              <text x={PAD.left - 10} y={y(t)} dy="0.32em" textAnchor="end" className="chart-tick">
                {formatAxis ? formatAxis(t) : t}
              </text>
            </g>
          ))}

          {/* X-axis labels */}
          {data.map((d, i) => (i % labelEvery !== 0 ? null :
            <text key={d.label + i} x={x(i)} y={height - 8} textAnchor="middle" className="chart-tick">
              {d.label}
            </text>
          ))}

          <path d={areaPath} fill={color} opacity="0.14" />
          <path d={linePath} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

          {active !== null && (
            <g>
              <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={y(0)} className="chart-crosshair" />
              <circle cx={x(active)} cy={y(values[active])} r="5" fill={color} strokeWidth="2" style={{ stroke: 'var(--color-bg-card)' }} />
            </g>
          )}
        </svg>
      )}

      {active !== null && (
        <div
          className="chart-tooltip"
          style={{ left: tooltipLeft, top: PAD.top, transform: flip ? 'translateX(calc(-100% - 12px))' : 'translateX(12px)' }}
        >
          {renderTooltip(data[active])}
        </div>
      )}
    </div>
  );
}
