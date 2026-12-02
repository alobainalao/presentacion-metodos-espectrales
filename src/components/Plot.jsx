import { useMemo, useState } from 'react'

export const PALETTE = ['#0072b2', '#d55e00', '#009e73', '#cc79a7', '#e69f00', '#56b4e9', '#7a5195', '#444444', '#8c564b', '#bcbd22', '#17becf', '#e377c2', '#a6761d', '#1b9e77', '#999999', '#b2182b']

function niceTicks(lo, hi, n = 5) {
  const span = hi - lo
  const raw = span / n
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) || mag * 10
  const out = []
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(+v.toPrecision(12))
  return out
}

function logTicks(lo, hi) {
  const a = Math.floor(lo), b = Math.ceil(hi)
  const out = []
  const stride = b - a > 14 ? 3 : b - a > 8 ? 2 : 1
  for (let e = a; e <= b; e += stride) out.push(e)
  return out
}

const sup = (e) => `10${String(e).replace(/-/g, '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d])}`

/**
 * series: [{name, x[], y[], color, dash, marker, hidden}]
 * xlog/ylog: log10 axes (non-positive / non-finite values are dropped)
 * slopes: [{label, x0, y0, p}] reference lines y = y0*(x/x0)^p (log-log only)
 */
export default function Plot({
  series, xlog = false, ylog = false, width = 560, height = 340, xlabel = '', ylabel = '', title = '',
  xlim, ylim, slopes = [], legend = true, markers = true, note, toggle = true, points = false,
  plain = false, endLabels = false, labelW = 0,
}) {
  const [off, setOff] = useState({})
  const m = { l: 74, r: 14 + labelW, t: title ? 32 : 12, b: 50 }
  const W = width - m.l - m.r, H = height - m.t - m.b
  const tx = (v) => (xlog ? Math.log10(v) : v)
  const ty = (v) => (ylog ? Math.log10(v) : v)
  const ok = (x, y) => Number.isFinite(x) && Number.isFinite(y) && (!xlog || x > 0) && (!ylog || y > 0)

  const prepared = useMemo(
    () => series.map((s, i) => ({
      ...s,
      color: s.muted ? '#c3c9d2' : s.color || PALETTE[i % PALETTE.length],
      pts: s.x.map((x, k) => [x, s.y[k]]).filter(([x, y]) => ok(x, y)).map(([x, y]) => [tx(x), ty(y)]),
    })),
    [series, xlog, ylog],
  )
  const vis = prepared.filter((s) => !off[s.name] && !s.hidden).sort((a, b) => (b.muted ? 1 : 0) - (a.muted ? 1 : 0))
  const all = vis.flatMap((s) => s.pts)
  let x0 = xlim ? tx(xlim[0]) : Math.min(...all.map((p) => p[0]))
  let x1 = xlim ? tx(xlim[1]) : Math.max(...all.map((p) => p[0]))
  let y0 = ylim ? ty(ylim[0]) : Math.min(...all.map((p) => p[1]))
  let y1 = ylim ? ty(ylim[1]) : Math.max(...all.map((p) => p[1]))
  if (!all.length) { x0 = 0; x1 = 1; y0 = 0; y1 = 1 }
  if (x0 === x1) { x0 -= 1; x1 += 1 }
  if (y0 === y1) { y0 -= 1; y1 += 1 }
  if (!ylim) { const pad = (y1 - y0) * 0.05; y0 -= pad; y1 += pad }
  const X = (v) => m.l + ((v - x0) / (x1 - x0)) * W
  const Y = (v) => m.t + H - ((v - y0) / (y1 - y0)) * H
  const xt = xlog ? logTicks(x0, x1).filter((e) => e >= x0 - 1e-9 && e <= x1 + 1e-9) : niceTicks(x0, x1)
  const yt = ylog ? logTicks(y0, y1).filter((e) => e >= y0 - 1e-9 && e <= y1 + 1e-9) : niceTicks(y0, y1)
  const fmt = (v, lg) => (lg ? sup(v) : Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-2 && v !== 0) ? v.toExponential(0) : String(+v.toPrecision(4)))
  const [hover, setHover] = useState(null)

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const sc = width / r.width
    const px = (e.clientX - r.left) * sc, py = (e.clientY - r.top) * sc
    let best = null
    for (const s of vis) for (const [a, b] of s.pts) {
      const d = (X(a) - px) ** 2 + (Y(b) - py) ** 2
      if (!best || d < best.d) best = { d, s, a, b }
    }
    setHover(best && best.d < 900 ? best : null)
  }
  const real = (v, lg) => (lg ? 10 ** v : v)

  return (
    <div>
      <svg className="chart" width={width} height={height} viewBox={`0 0 ${width} ${height}`} onMouseMove={onMove} onMouseLeave={() => setHover(null)} style={plain ? { overflow: 'visible' } : { background: '#fff', border: '1px solid var(--line)', borderRadius: 10, boxShadow: 'var(--shadow)' }}>
        {title && <text x={width / 2} y={19} textAnchor="middle" fontSize="18" fontWeight="650" fill="#000">{title}</text>}
        <clipPath id={`c${width}${height}${title.length}`}><rect x={m.l} y={m.t} width={W} height={H} /></clipPath>
        {xt.map((v) => <g key={'x' + v}><line x1={X(v)} x2={X(v)} y1={m.t} y2={m.t + H} stroke="#eeebe2" strokeDasharray="2 4" /><text x={X(v)} y={m.t + H + 16} textAnchor="middle" fontSize="15.5" fill="#111">{fmt(v, xlog)}</text></g>)}
        {yt.map((v) => <g key={'y' + v}><line x1={m.l} x2={m.l + W} y1={Y(v)} y2={Y(v)} stroke="#eeebe2" strokeDasharray="2 4" /><text x={m.l - 6} y={Y(v) + 4} textAnchor="end" fontSize="15.5" fill="#111">{fmt(v, ylog)}</text></g>)}
        <line x1={m.l} x2={m.l} y1={m.t} y2={m.t + H} stroke="#8a93a3" /><line x1={m.l} x2={m.l + W} y1={m.t + H} y2={m.t + H} stroke="#8a93a3" />
        <g clipPath={`url(#c${width}${height}${title.length})`}>
          {slopes.map((s, i) => {
            const xa = x0, xb = x1
            const f = (xv) => ty(s.y0 * Math.pow(real(xv, xlog) / s.x0, s.p))
            return <g key={'s' + i}><line x1={X(xa)} y1={Y(f(xa))} x2={X(xb)} y2={Y(f(xb))} stroke="#999" strokeDasharray="5 4" /><text x={X(xb) - 4} y={Y(f(xb)) - 5} textAnchor="end" fontSize="15" fill="#333">{s.label}</text></g>
          })}
          {vis.map((s) => (
            <g key={s.name}>
              {!points && <polyline fill="none" stroke={s.color} strokeWidth={s.width || (s.muted ? 1.6 : 2.5)} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={s.dash || ''} points={s.pts.map(([a, b]) => `${X(a)},${Y(b)}`).join(' ')} />}
              {(markers || points) && !s.muted && s.pts.length < 400 && s.pts.map(([a, b], k) => <circle key={k} cx={X(a)} cy={Y(b)} r={points ? 3.8 : 3.2} fill={s.color} fillOpacity={points ? 0.8 : 1} stroke="#fff" strokeWidth="1" />)}
            </g>
          ))}
        </g>
        {endLabels && (() => {
          const lab = vis.filter((s) => s.pts.length && !s.muted && !s.nolabel).map((s) => { const [a, b] = s.pts[s.pts.length - 1]; return { s, x: X(a), y: Y(Math.min(Math.max(b, y0), y1)) } }).sort((p, q) => p.y - q.y)
          for (let k = 1; k < lab.length; k++) if (lab[k].y - lab[k - 1].y < 16) lab[k].y = lab[k - 1].y + 16
          return lab.map(({ s, x, y }) => <text key={'l' + s.name} x={x + 8} y={y + 4.5} fontSize="16" fontWeight="700" fill={s.color}>{s.label ?? s.name}</text>)
        })()}
        {hover && (() => { const px = X(hover.a), py = Y(hover.b); const txt = `${hover.s.name}: (${(+real(hover.a, xlog).toPrecision(4))}, ${(+real(hover.b, ylog).toPrecision(3))})`; const w = txt.length * 6.2 + 10; const x = Math.min(px + 8, width - w - 4); return <g><circle cx={px} cy={py} r={5} fill="none" stroke="#000" /><rect x={x} y={py - 26} width={w} height={18} rx={4} fill="#111d" /><text x={x + 5} y={py - 13} fontSize="13" fill="#fff">{txt}</text></g> })()}
        <text x={m.l + W / 2} y={height - 6} textAnchor="middle" fontSize="17" fill="#000">{xlabel}</text>
        <text transform={`translate(14 ${m.t + H / 2}) rotate(-90)`} textAnchor="middle" fontSize="17" fill="#000">{ylabel}</text>
      </svg>
      {legend && !endLabels && (
        <div className="legend" style={{ maxWidth: width, marginTop: 4 }}>
          {prepared.filter((s) => !s.muted).map((s) => (
            <span key={s.name} className={off[s.name] ? 'off' : ''} onClick={() => toggle && setOff({ ...off, [s.name]: !off[s.name] })}>
              <i className="swatch" style={{ background: s.color, height: s.dash ? 0 : 3, borderTop: s.dash ? `3px dashed ${s.color}` : 'none' }} />{s.name}
            </span>
          ))}
        </div>
      )}
      {note && <div className="tiny" style={{ maxWidth: width }}>{note}</div>}
    </div>
  )
}
