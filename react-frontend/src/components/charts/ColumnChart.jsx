import React, { useState } from 'react';
import { niceScale, useElementWidth } from './chartUtils';

const PAD = { top: 14, right: 8, bottom: 34, left: 44 };

/**
 * Vertical column chart (used for price-range histograms).
 * items: [{ label, value, detail }]
 */
export default function ColumnChart({ items, color, height = 220, ariaLabel }) {
  const [ref, width] = useElementWidth();
  const [active, setActive] = useState(null);

  const { max, ticks } = niceScale(Math.max(...items.map((i) => i.value), 0));
  const plotW = Math.max(width - PAD.left - PAD.right, 0);
  const plotH = height - PAD.top - PAD.bottom;
  const band = items.length ? plotW / items.length : 0;
  const barW = Math.min(24, Math.max(band - 6, 2)); // thin bars, never fill the slot
  const y = (v) => PAD.top + plotH - (v / max) * plotH;
  const labelEvery = band < 34 ? 2 : 1;

  return (
    <div ref={ref} className="chart-area" style={{ height }} role="img" aria-label={ariaLabel}>
      {width > 0 && (
        <svg width={width} height={height}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} className="chart-grid" />
              <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="chart-tick">{t}</text>
            </g>
          ))}
          {items.map((item, i) => {
            const cx = PAD.left + band * i + band / 2;
            const top = y(item.value);
            const h = y(0) - top;
            const r = Math.min(4, h); // rounded data-end, square at the baseline
            return (
              <g key={item.label} onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)}>
                {/* wide invisible hit target */}
                <rect x={cx - band / 2} y={PAD.top} width={band} height={plotH} fill="transparent" />
                {h > 0 && (
                  <path
                    d={`M${cx - barW / 2},${y(0)} V${top + r} Q${cx - barW / 2},${top} ${cx - barW / 2 + r},${top} H${cx + barW / 2 - r} Q${cx + barW / 2},${top} ${cx + barW / 2},${top + r} V${y(0)} Z`}
                    fill={color}
                    opacity={active === null || active === i ? 1 : 0.45}
                  />
                )}
                {i % labelEvery === 0 && (
                  <text x={cx} y={height - 14} textAnchor="middle" className="chart-tick">{item.label}</text>
                )}
              </g>
            );
          })}
        </svg>
      )}
      {active !== null && (
        <div
          className="chart-tooltip"
          style={{
            left: PAD.left + band * active + band / 2,
            top: PAD.top,
            transform: PAD.left + band * active > width * 0.6 ? 'translateX(calc(-100% - 10px))' : 'translateX(10px)',
          }}
        >
          {items[active].detail}
        </div>
      )}
    </div>
  );
}
