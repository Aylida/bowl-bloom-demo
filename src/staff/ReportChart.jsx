import { useEffect, useId, useRef, useState } from "react";
import "./reports.css";
export default function ReportChart({ data, title, line = false, showData = true, compact = false, formatValue = value => `${value} sipariş`, formatLabel = label => label }) {
  const [active, setActive] = useState(null);
  const tooltipId = useId();
  const wrapRef = useRef(null);
  const [chartWidth, setChartWidth] = useState(660);
  useEffect(() => {
    if (!compact) return;
    const element = wrapRef.current;
    const observer = new ResizeObserver(([entry]) => setChartWidth(Math.max(180, entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, [compact]);
  const rawMax = Math.max(1, ...data.map(item => item.value ?? 0));
  const tickStep = line ? rawMax / 4 : Math.max(1, Math.ceil(rawMax / 4));
  const max = line ? rawMax : Math.ceil(rawMax / tickStep) * tickStep;
  const ticks = Array.from({ length: Math.round(max / tickStep) + 1 }, (_, i) => i * tickStep);
  const width = compact ? chartWidth : 660, left = compact ? 36 : 50, right = width - 20, top = 25, bottom = compact ? 200 : 230;
  const step = (right - left) / Math.max(data.length, 1);
  const x = i => left + step * (i + .5);
  const y = value => bottom - value / max * (bottom - top);
  const labelEvery = Math.max(1, Math.ceil(data.length / 8));
  const current = active === null ? null : data[active];
  const tooltip = current ? `${formatLabel(current.label)} · ${current.value === null ? "Veri yok" : formatValue(current.value)}` : "";
  return <div ref={wrapRef} className={`report-chart-wrap${compact ? " report-chart-compact" : ""}`}>
    <svg className="report-chart" viewBox={`0 0 ${width} ${compact ? 240 : 275}`} role="group" aria-label={title} onMouseLeave={() => setActive(null)}>
      {ticks.map(value => { return <g key={value}><line x1={left} x2={right} y1={y(value)} y2={y(value)} stroke="#e3dfd2"/><text x={left - 10} y={y(value) + 4} textAnchor="end">{Number.isInteger(value) ? value.toLocaleString("tr-TR") : value.toLocaleString("tr-TR", { maximumFractionDigits: 1 })}</text></g>; })}
      {line && <path d={data.map((point, i) => point.value === null ? "" : `${i === 0 || data[i - 1].value === null ? "M" : "L"} ${x(i)},${y(point.value)}`).join(" ")} fill="none" stroke="#436a45" strokeWidth="3" strokeLinejoin="round"/>}
      {data.map((point, i) => <g key={point.label}>
        {point.value !== null && (line ? <circle cx={x(i)} cy={y(point.value)} r={active === i ? 6 : 4} fill="#456e46"/> : <rect x={x(i) - Math.min(58, Math.max(2, step * .62)) / 2} y={y(point.value)} width={Math.min(58, Math.max(2, step * .62))} height={Math.max(point.value ? 2 : 0, bottom - y(point.value))} rx="3" fill={active === i ? "#7b9665" : "#496e47"}/>)}
        <rect className="report-chart-hit" x={left + i * step} y={top - 5} width={step} height={bottom - top + 10} fill="transparent" tabIndex="0" role="button" aria-label={`${formatLabel(point.label)}, ${point.value === null ? "Veri yok" : formatValue(point.value)}`} aria-describedby={active === i ? tooltipId : undefined} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)} onClick={() => setActive(i)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setActive(i); } if (event.key === "Escape") setActive(null); }} />
        {(i % labelEvery === 0 || i === data.length - 1) && <text x={x(i)} y={compact ? 225 : 255} textAnchor="middle">{formatLabel(point.label)}</text>}
      </g>)}
    </svg>
    <div className={`report-chart-tooltip${current ? " is-visible" : ""}`} id={tooltipId} role="tooltip" style={{ left: current ? `${Math.max(20, Math.min(80, x(active) / width * 100))}%` : "50%" }}>{tooltip || "\u00a0"}</div>
    {showData && <details className="report-chart-data"><summary>Grafik verilerini görüntüle</summary><dl>{data.map(item => <div key={item.label}><dt>{formatLabel(item.label)}</dt><dd>{item.value === null ? "Veri yok" : formatValue(item.value)}</dd></div>)}</dl></details>}
  </div>;
}
