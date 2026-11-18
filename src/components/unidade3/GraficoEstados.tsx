import Unit2Plot, { type Trace } from '../Unit2Plot';
import { num } from './formatacao';
const colors = ['#2563eb', '#e17524', '#16a34a', '#b14bc4', '#c93745', '#0f9393', '#64748b'];
export function Grafico({
  title,
  series,
  poles = false,
  discrete = false,
  printOnly = false,
  xLabel = poles ? 'Parte real' : 'Tempo (s)',
  yLabel,
}: {
  title: string;
  series: { nome: string; x: number[]; y: number[] }[];
  poles?: boolean;
  discrete?: boolean;
  printOnly?: boolean;
  xLabel?: string;
  yLabel?: string;
}) {
  const points = series
    .flatMap(s => s.x.map((x, i) => ({ x, y: s.y[i] })))
    .filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
  const xs = points.map(p => p.x),
    ys = points.map(p => p.y);
  let xmin = Math.min(0, ...xs),
    xmax = Math.max(1, ...xs),
    ymin = Math.min(0, ...ys),
    ymax = Math.max(1, ...ys);
  if (poles) {
    const span = Math.max(Math.abs(xmin), Math.abs(xmax), Math.abs(ymin), Math.abs(ymax), 1) * 1.15;
    xmin = ymin = -span;
    xmax = ymax = span;
  }
  const left = poles ? 220 : 55,
    width = poles ? 205 : 550;
  const sx = (x: number) => left + ((x - xmin) / (xmax - xmin || 1)) * width,
    sy = (y: number) => 235 - ((y - ymin) / (ymax - ymin || 1)) * 205;
  const traces: Trace[] = series.map((s, i) => ({
    x: s.x,
    y: s.y,
    name: s.nome,
    type: 'scatter',
    mode: poles ? 'markers' : discrete ? 'lines+markers' : 'lines',
    line: { color: colors[i % colors.length] },
    marker: { color: colors[i % colors.length], size: 10, symbol: 'x' },
  }));
  if (poles && discrete) {
    const theta = Array.from({ length: 129 }, (_, i) => (i * 2 * Math.PI) / 128);
    traces.push({
      x: theta.map(Math.cos),
      y: theta.map(Math.sin),
      name: 'Círculo unitário',
      type: 'scatter',
      mode: 'lines',
      line: { color: '#64748b', dash: 'dash' },
    });
  }
  return (
    <div className="u3-chart">
      {!printOnly && (
        <div className="no-print">
          <Unit2Plot title={title} traces={traces} temporal={!poles} xLabel={xLabel} yLabel={yLabel} />
        </div>
      )}
      <figure className="u3-print-chart">
        <figcaption>{title}</figcaption>
        <svg viewBox="0 0 650 290" role="img" aria-label={title}>
          <line x1={left} x2={left + width} y1={sy(0)} y2={sy(0)} stroke="#999" />
          <line x1={sx(0)} x2={sx(0)} y1="30" y2="235" stroke="#999" />
          {poles && discrete && (
            <ellipse
              cx={sx(0)}
              cy={sy(0)}
              rx={width / (xmax - xmin)}
              ry={205 / (ymax - ymin)}
              fill="none"
              stroke="#999"
              strokeDasharray="4 3"
            />
          )}
          {[0, 0.25, 0.5, 0.75, 1].map(v => (
            <g key={v}>
              <text x={left + width * v} y="255" textAnchor="middle" fontSize="10">
                {num(xmin + (xmax - xmin) * v)}
              </text>
              <text x={left - 5} y={235 - 205 * v} textAnchor="end" fontSize="10">
                {num(ymin + (ymax - ymin) * v)}
              </text>
            </g>
          ))}
          {series.map((s, i) => (
            <g key={s.nome}>
              {poles ? (
                s.x.map((x, j) => (
                  <text key={j} x={sx(x)} y={sy(s.y[j])} fill={colors[i % colors.length]} textAnchor="middle">
                    ×
                  </text>
                ))
              ) : (
                <polyline
                  points={s.x.map((x, j) => `${sx(x)},${sy(s.y[j])}`).join(' ')}
                  fill="none"
                  stroke={colors[i % colors.length]}
                  strokeWidth="1.5"
                />
              )}
            </g>
          ))}
          <text x="330" y="280" textAnchor="middle" fontSize="11">
            {xLabel}
          </text>
        </svg>
        <p>
          {series.map((s, i) => (
            <span key={s.nome} style={{ color: colors[i % colors.length], marginRight: 16 }}>
              {s.nome}
            </span>
          ))}
        </p>
      </figure>
    </div>
  );
}
