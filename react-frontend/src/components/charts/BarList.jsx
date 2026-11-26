import React, { useState } from 'react';

/**
 * Horizontal bar chart, one hue, value printed at each bar tip.
 * items: [{ name, value, detail }]
 * sort: true = largest first; false = keep the order given (e.g. a query's ORDER BY)
 * labelWidth: px reserved for the names (wider for product names)
 */
export default function BarList({ items, color = '#2a78d6', formatValue, sort = true, labelWidth = 90, dense = false }) {
  const [active, setActive] = useState(null);
  const rows = sort ? [...items].sort((a, b) => b.value - a.value) : items;
  const max = Math.max(...rows.map((item) => item.value), 1);

  return (
    <ul className={'barlist' + (dense ? ' barlist-dense' : '')}>
      {rows.map((item, i) => (
        <li
          key={i + item.name}
          className="barlist-row"
          style={{ gridTemplateColumns: `${labelWidth}px minmax(0, 1fr)` }}
          onPointerEnter={() => setActive(i)}
          onPointerLeave={() => setActive(null)}
        >
          <span className="barlist-name" title={item.name}>{item.name}</span>
          <div className="barlist-track">
            <div
              className="barlist-bar"
              style={{ width: `calc((100% - 104px) * ${item.value / max})`, background: color, opacity: active !== null && active !== i ? 0.45 : 1 }}
            />
            <span className="barlist-value">{formatValue(item.value)}</span>
          </div>
          {active === i && item.detail && <div className="chart-tooltip barlist-tooltip">{item.detail}</div>}
        </li>
      ))}
    </ul>
  );
}
