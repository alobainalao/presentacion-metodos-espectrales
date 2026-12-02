import { useEffect, useMemo, useRef, useState } from 'react'
import Plot, { PALETTE } from './Plot.jsx'

const SCH = { rk4: 'RK4', sbdf2: 'SBDF2', sbdf3: 'SBDF3', sbdf4: 'SBDF4', ab3: 'AB3', cnrk3: 'CN/RK3', ars443: 'ARS(4,4,3)', ifrk4: 'IFRK4', etdrk4: 'ETDRK4' }
const MET = { collocation: 'LGL-colocación', tau: 'Legendre-tau', galerkin: 'Legendre-Galerkin', chebcol: 'Chebyshev-colocación', fourier: 'Fourier' }
const MET_S = { collocation: 'LGL', tau: 'tau', galerkin: 'Galerkin', chebcol: 'Chebyshev', fourier: 'Fourier' }
const label = (r) => `${MET[r.method]} + ${SCH[r.scheme]}, Δt=${r.dt}`
const short = (r) => `${MET_S[r.method]} + ${SCH[r.scheme]} · Δt=${r.dt}`
const sup = (n) => '10' + String(n).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d])

function nearest(frames, t) {
  let lo = 0, hi = frames.length - 1
  while (lo < hi) { const mid = (lo + hi) >> 1; if (frames[mid].t < t) lo = mid + 1; else hi = mid }
  if (lo > 0 && Math.abs(frames[lo - 1].t - t) < Math.abs(frames[lo].t - t)) lo--
  return frames[lo]
}

function Panel({ run, x, ref0, ylim, t, Tfin, size, color }) {
  const [w, h] = size
  const m = { l: 34, r: 8, t: 6, b: 18 }
  const W = w - m.l - m.r, H = h - m.t - m.b
  const dead = run.status !== 'ok'
  const f = nearest(run.frames, Math.min(t, run.t_end))
  const stopped = dead && t > run.t_end + 1e-12 && run.steps_done < run.steps
  const X = (v) => m.l + ((v - x[0]) / (x[x.length - 1] - x[0])) * W
  const Y = (v) => m.t + H - ((Math.max(ylim[0] - 0.3 * (ylim[1] - ylim[0]), Math.min(ylim[1] + 0.3 * (ylim[1] - ylim[0]), v)) - ylim[0]) / (ylim[1] - ylim[0])) * H
  const path = (u) => u.map((v, i) => `${i ? 'L' : 'M'}${X(x[i]).toFixed(1)},${Y(v).toFixed(1)}`).join('')
  const rf = nearest(ref0, Math.min(t, Tfin))
  const over = f.u.some((v) => v > ylim[1] + (ylim[1] - ylim[0]) * 0.3 || v < ylim[0] - (ylim[1] - ylim[0]) * 0.3)
  const j = Math.max(0, run.series.t.findIndex((tt) => tt >= Math.min(t, run.t_end)))
  const lu = run.series.umax[Math.min(j, run.series.umax.length - 1)]
  return (
    <div style={{ border: `1.5px solid ${dead ? '#e3a59d' : '#a9d3b9'}`, borderRadius: 10, background: '#fff', overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 10px', background: dead ? '#fbefed' : '#eef7f1', fontSize: 14 }}>
        <b style={{ color: 'var(--ink)', whiteSpace: 'nowrap' }}>{short(run)}</b>
        <span className={dead ? 'bad' : 'ok'} style={{ fontSize: 13 }}>{dead ? (run.steps_done < run.steps ? `✖ explota t=${run.t_end.toPrecision(2)}` : '✖ contaminada') : '✔ estable'}</span>
      </div>
      <svg width={w} height={h}>
        <rect x={m.l} y={m.t} width={W} height={H} fill="#fafafa" stroke="#bbb" />
        <line x1={m.l} x2={m.l + W} y1={Y(0)} y2={Y(0)} stroke="#ddd" />
        <path d={path(rf.u)} fill="none" stroke="#9aa5b5" strokeWidth="3" strokeOpacity=".7" />
        {!over && !stopped && <path d={path(f.u)} fill="none" stroke={dead ? 'var(--bad)' : color} strokeWidth="2" />}
        {(over || stopped) && <rect x={m.l} y={m.t} width={W} height={H} fill="#c0392b" fillOpacity=".06" />}
        {[ylim[0], 0, ylim[1]].map((v, i) => <text key={i} x={m.l - 4} y={Y(v) + 4} textAnchor="end" fontSize="12" fill="#555">{+v.toPrecision(2)}</text>)}
        {[x[0], x[x.length - 1]].map((v, i) => <text key={i} x={X(v)} y={h - 4} textAnchor={i ? 'end' : 'start'} fontSize="12" fill="#555">{+v.toPrecision(3)}</text>)}
        {(over || stopped) && <text x={m.l + W / 2} y={m.t + H / 2 - 2} textAnchor="middle" fontSize="16" fill="var(--bad)" fontWeight="700">{stopped ? 'explotó: cálculo abortado' : 'fuera de escala'}</text>}
        {(over || stopped) && <text x={m.l + W / 2} y={m.t + H / 2 + 17} textAnchor="middle" fontSize="13" fill="var(--bad)">|u| ≈ {sup(Math.round(lu))}</text>}
      </svg>
      <div style={{ padding: '2px 8px 4px', fontSize: 13.5, color: '#444', display: 'flex', justifyContent: 'space-between' }}>
        <span>{run.steps} pasos · {(run.cpu_s * 1e3).toFixed(0)} ms</span>
        <span>{run.err_final !== null && run.err_final < 1e5 ? `error final ${run.err_final.toExponential(1)}` : 'error → ∞'}</span>
      </div>
    </div>
  )
}

export default function WaveRuns({ data, pick, cols = 3, panel = [360, 190], showCharts = true, extra, sliderW = 320 }) {
  const runs = useMemo(() => (pick ? pick.map((i) => data.runs[i]) : data.runs), [data, pick])
  const T = data.T
  // ?t=0.5 in the URL opens the animation paused at half of the final time (used for screenshots)
  const t0 = new URLSearchParams(location.search).get('t')
  const [t, setT] = useState(t0 !== null ? Math.min(1, Math.max(0, +t0)) * T : 0)
  const [playing, setPlaying] = useState(t0 === null)
  const [speed, setSpeed] = useState(1)
  const raf = useRef()
  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    const tick = (now) => {
      const dtp = (now - last) / 1000; last = now
      setT((v) => { const nv = v + (dtp * speed * T) / 12; return nv >= T ? 0 : nv })
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [playing, speed, T])
  const ref0 = data.reference
  const all = ref0.flatMap((f) => f.u)
  const lo = Math.min(...all), hi = Math.max(...all)
  const pad = (hi - lo) * 0.12 || 0.1
  const ylim = [lo - pad, hi + pad]
  const charts = useMemo(() => ({
    umax: runs.map((r, i) => ({ name: label(r), x: r.series.t, y: r.series.umax.map((v) => 10 ** v), color: PALETTE[i % PALETTE.length] })),
    err: runs.map((r, i) => ({ name: label(r), x: r.series.t, y: r.series.err.map((v) => 10 ** v), color: PALETTE[i % PALETTE.length] })),
  }), [runs])
  return (
    <div>
      <div className="controls" style={{ marginBottom: 6 }}>
        <button className="btn" onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pausa' : '▶ Reproducir'}</button>
        <button className="btn" onClick={() => { setT(0); setPlaying(false) }}>⏮</button>
        <input type="range" min={0} max={T} step={T / 600} value={t} onChange={(e) => { setT(+e.target.value); setPlaying(false) }} style={{ width: sliderW }} />
        <b>t = {t.toPrecision(3)}</b> <span className="muted">/ {T}</span>
        <label>velocidad <select value={speed} onChange={(e) => setSpeed(+e.target.value)}>{[0.25, 0.5, 1, 2, 4].map((s) => <option key={s} value={s}>{s}×</option>)}</select></label>
        {extra ?? <span className="tiny">gris ancho = referencia (ETDRK4, Δt mucho menor)</span>}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, ${panel[0]}px)`, gap: 8 }}>
        {runs.map((r, i) => <Panel key={i} run={r} x={data.x} ref0={ref0} ylim={ylim} t={t} Tfin={T} size={panel} color={PALETTE[i % PALETTE.length]} />)}
      </div>
      {showCharts && (
        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <Plot series={charts.umax} ylog ylim={[0.01, 1e12]} xlabel="t (adim.)" ylabel="max |u| (adim.)" width={420} height={220} legend={false} markers={false} title="Amplitud máxima" />
          <Plot series={charts.err} ylog ylim={[1e-14, 1e12]} xlabel="t (adim.)" ylabel="error L² vs referencia (adim.)" width={420} height={220} legend={false} markers={false} title="Error en el tiempo" />
        </div>
      )}
    </div>
  )
}
