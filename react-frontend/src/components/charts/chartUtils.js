import { useEffect, useRef, useState } from 'react';

// Categorical colors in fixed order, one set per theme (each validated as
// colorblind-safe for adjacent pairs against its own background).
const SERIES_LIGHT = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#6250d6', '#e34948'];
const SERIES_DARK = ['#3987e5', '#d95926', '#199e70', '#c98500', '#d55181', '#0ca30c', '#9085e9', '#e66767'];

export const seriesColors = (theme) => (theme === 'light' ? SERIES_LIGHT : SERIES_DARK);

// Single-series charts (line, bars) use the violet slot of the same palette
export const singleColor = (theme) => (theme === 'light' ? '#6250d6' : '#9085e9');

export const formatPeso = (value, decimals = 2) =>
  new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);

export const formatCompactPeso = (value) => {
  if (value >= 1000000) return '₱' + trim(value / 1000000) + 'M';
  if (value >= 1000) return '₱' + trim(value / 1000) + 'K';
  return '₱' + value;
};

const trim = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, ''));

export const formatNumber = (value) => Number(value).toLocaleString('en-US');

// Round an axis maximum up to a clean value split into `steps` ticks (1, 2, 2.5, 5 x 10^n)
export function niceScale(maxValue, steps = 4) {
  if (!maxValue || maxValue <= 0) return { max: steps, ticks: range(steps + 1) };
  const raw = maxValue / steps;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw);
  return { max: step * steps, ticks: range(steps + 1).map((i) => i * step) };
}

const range = (n) => Array.from({ length: n }, (_, i) => i);

// Tracks an element's rendered width so SVG text stays at its real size
export function useElementWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (!ref.current) return undefined;
    const observer = new ResizeObserver((entries) => {
      setWidth(entries[0].contentRect.width);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return [ref, width];
}
