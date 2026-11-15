import React, { useState } from 'react';

/**
 * Horizontal bar chart, one hue, sorted largest first, value printed at each bar tip.
 * items: [{ name, value, detail }]
 */
export default function BarList({ items, color = '#2a78d6', formatValue }) {
  const [active, setActive] = useState(null);
  const sorted = [...items].sort((a, b) => b.value - a.value);
  const max = Math.max(...sorted.map((item) => item.value), 1);

  return (
    <ul className="barlist">
      {sorted.map((item) => (
        <li
          key={item.name}
          className="barlist-row"
          onPointerEnter={() => setActive(item.name)}
          onPointerLeave={() => setActive(null)}
        >
          <span className="barlist-name">{item.name}</span>
          <div className="barlist-track">
            <div
              className="barlist-bar"
              style={{ width: `calc((100% - 104px) * ${item.value / max})`, background: color, opacity: active && active !== item.name ? 0.45 : 1 }}
            />
            <span className="barlist-value">{formatValue(item.value)}</span>
          </div>
          {active === item.name && item.detail && <div className="chart-tooltip barlist-tooltip">{item.detail}</div>}
        </li>
      ))}
    </ul>
  );
}
