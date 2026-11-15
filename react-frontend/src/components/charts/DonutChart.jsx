import React, { useState } from 'react';
import { formatNumber } from './chartUtils';

const SIZE = 180;
const OUTER = 88;
const INNER = 62;
const GAP = 2; // px of surface between slices

function arcPath(r0, r1, a0, a1) {
  const c = SIZE / 2;
  const pt = (r, a) => [c + r * Math.sin(a), c - r * Math.cos(a)];
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const [x0, y0] = pt(r1, a0);
  const [x1, y1] = pt(r1, a1);
  const [x2, y2] = pt(r0, a1);
  const [x3, y3] = pt(r0, a0);
  return `M${x0},${y0} A${r1},${r1} 0 ${large} 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 ${large} 0 ${x3},${y3} Z`;
}

/**
 * Part-to-whole donut with a legend that prints every value
 * (identity never depends on color alone). items: [{ name, value }]
 */
export default function DonutChart({ items, centerLabel, colors }) {
  const [active, setActive] = useState(null);
  const total = items.reduce((sum, item) => sum + item.value, 0);

  let angle = 0;
  const slices = items.map((item, i) => {
    const sweep = total ? (item.value / total) * Math.PI * 2 : 0;
    const gap = GAP / OUTER;
    const slice = { ...item, color: colors[i % colors.length], a0: angle + gap / 2, a1: angle + sweep - gap / 2 };
    angle += sweep;
    return slice;
  });

  const shown = active !== null ? slices[active] : null;
  const pct = (v) => (total ? Math.round((v / total) * 100) : 0) + '%';

  return (
    <div className="donut">
      <div className="donut-figure">
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`${centerLabel}: ${formatNumber(total)}`}>
          {slices.map((s, i) =>
            s.a1 > s.a0 ? (
              <path
                key={s.name}
                d={arcPath(INNER, active === i ? OUTER + 3 : OUTER, s.a0, s.a1)}
                fill={s.color}
                opacity={active === null || active === i ? 1 : 0.35}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
              />
            ) : null
          )}
        </svg>
        <div className="donut-center">
          <strong>{formatNumber(shown ? shown.value : total)}</strong>
          <span>{shown ? shown.name : centerLabel}</span>
        </div>
      </div>

      <ul className="donut-legend">
        {slices.map((s, i) => (
          <li
            key={s.name}
            className={active === i ? 'is-active' : ''}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
          >
            <span className="legend-swatch" style={{ background: s.color }} />
            <span className="legend-name">{s.name}</span>
            <span className="legend-value">{formatNumber(s.value)}</span>
            <span className="legend-pct">{pct(s.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
