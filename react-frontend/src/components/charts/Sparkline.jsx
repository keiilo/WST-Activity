import React from 'react';
import { useElementWidth } from './chartUtils';

/** Tiny trend line for the hero card (decorative; the full chart below carries the detail). */
export default function Sparkline({ values, height = 48 }) {
  const [ref, width] = useElementWidth();
  const max = Math.max(...values, 1);
  const step = values.length > 1 ? width / (values.length - 1) : 0;
  const y = (v) => 4 + (height - 8) * (1 - v / max);
  const line = values.map((v, i) => (i ? 'L' : 'M') + i * step + ',' + y(v)).join(' ');

  return (
    <div ref={ref} className="sparkline" aria-hidden="true">
      {width > 0 && (
        <svg width={width} height={height}>
          <path d={line + ` L${width},${height} L0,${height} Z`} fill="#fff" opacity="0.08" />
          <path d={line} fill="none" stroke="#ffffff" opacity="0.9" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}
