import { useState } from 'react';
import { formatDay, nf } from '../lib/stats';

interface Point {
  day: string;
  value: number;
}

const HEIGHT = 220;
const PAD = { top: 12, right: 8, bottom: 28, left: 40 };

function niceMax(value: number): number {
  if (value <= 4) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * magnitude * 4 >= value) ?? 10;
  return step * magnitude * 4;
}

/** Histogramme jour par jour (une seule série) avec info-bulle au survol et au focus clavier. */
export function DailyChart({ points, unit }: { points: Point[]; unit: string }) {
  const [active, setActive] = useState<number | null>(null);
  const width = Math.max(320, points.length * 14 + PAD.left + PAD.right);
  const max = niceMax(Math.max(0, ...points.map((p) => p.value)));
  const plotW = width - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const slot = plotW / Math.max(points.length, 1);
  const barW = Math.max(2, Math.min(28, slot - 2));
  const y = (v: number) => PAD.top + plotH - (v / max) * plotH;
  const ticks = [0, max / 4, max / 2, (3 * max) / 4, max];
  const labelEvery = Math.ceil(points.length / 8);

  const bar = (x: number, top: number, w: number, bottom: number) => {
    const h = bottom - top;
    if (h <= 0) return '';
    const r = Math.min(4, w / 2, h);
    return `M${x},${bottom}V${top + r}Q${x},${top} ${x + r},${top}H${x + w - r}Q${x + w},${top} ${x + w},${top + r}V${bottom}Z`;
  };

  const current = active !== null ? points[active] : null;

  return (
    <div className="chart">
      <div className="chart__scroll">
        <svg viewBox={`0 0 ${width} ${HEIGHT}`} width="100%" height={HEIGHT} role="img" aria-label={`${unit} par jour`} preserveAspectRatio="none" className="chart__svg">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} className={t === 0 ? 'chart__base' : 'chart__grid'} />
              <text x={PAD.left - 6} y={y(t) + 4} textAnchor="end" className="chart__tick">
                {nf.format(t)}
              </text>
            </g>
          ))}
          {points.map((p, i) => {
            const x = PAD.left + i * slot + (slot - barW) / 2;
            return (
              <g key={p.day}>
                <path d={bar(x, y(p.value), barW, y(0))} className={`chart__bar ${active === i ? 'chart__bar--active' : ''}`} />
                <rect
                  x={PAD.left + i * slot}
                  y={PAD.top}
                  width={slot}
                  height={plotH}
                  fill="transparent"
                  tabIndex={0}
                  aria-label={`${formatDay(p.day)} : ${nf.format(p.value)} ${unit}`}
                  onMouseEnter={() => setActive(i)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                />
                {i % labelEvery === 0 && (
                  <text x={PAD.left + i * slot + slot / 2} y={HEIGHT - 8} textAnchor="middle" className="chart__tick">
                    {formatDay(p.day).slice(0, 5)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <p className="chart__tooltip" aria-live="polite">
        {current ? (
          <>
            <strong>{formatDay(current.day)}</strong> · {nf.format(current.value)} {unit}
          </>
        ) : (
          <span className="muted">Survolez une barre pour voir le détail du jour.</span>
        )}
      </p>
    </div>
  );
}
