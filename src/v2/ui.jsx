// Piezas visuales del rediseño: marco de diapositiva, puntos clave, cifras grandes, barras y chips.
import { useContext, useLayoutEffect, useRef } from 'react'
import { secInfo } from '../slides/sections.js'
import { SlideCtx } from './ctx.js'

export function Frame({ kicker, title, lead, children, className = '', fit = !className.includes('stabx') }) {
  const ctx = useContext(SlideCtx)
  const body = useRef(null)
  // Si el contenido no cabe, se reduce con zoom lo justo (búsqueda del mayor zoom que cabe, mínimo 70 %).
  // El desborde cae en el padding inferior, así que se mide en los hijos. El explorador interactivo queda fuera.
  useLayoutEffect(() => {
    const el = body.current
    if (!fit || !el) return
    el.style.zoom = 1
    el.style.padding = ''
    const cs = getComputedStyle(el)
    const [t, r, b, l] = ['Top', 'Right', 'Bottom', 'Left'].map((k) => parseFloat(cs[`padding${k}`]))
    // el padding se divide entre z para que en pantalla siga igual (márgenes alineados y sin pisar las citas)
    const fits = (z) => {
      el.style.zoom = z
      el.style.padding = `${t / z}px ${r / z}px ${b / z}px ${l / z}px`
      return Math.max(0, ...[...el.children].map((c) => c.scrollHeight)) + (t + b) / z <= el.clientHeight + 1
    }
    if (fits(1)) return
    let lo = 0.7, hi = 1
    for (let k = 0; k < 7; k++) { const z = (lo + hi) / 2; if (fits(z)) lo = z; else hi = z }
    el.style.zoom = lo
  })
  const s = secInfo(ctx.kicker || kicker)
  return (
    <div className={`f ${className}`}>
      <header className="f-head">
        <div className="f-kicker"><i />{s.badge && s.badge !== '✓' ? `${s.badge} · ` : ''}{s.label}</div>
        <h1>{title}</h1>
        {lead && <p className="f-lead">{lead}</p>}
      </header>
      <div className="f-body" ref={body}>{children}</div>
      {ctx.refs && <div className="f-refs">{ctx.refs}</div>}
    </div>
  )
}

export const Col = ({ w, grow, gap, children, style }) => (
  <div className="f-col" style={{ width: w, flex: grow ? 1 : undefined, gap, ...style }}>{children}</div>
)

export function Pts({ items, size }) {
  return <ul className="pts" style={size ? { fontSize: size } : undefined}>{items.filter(Boolean).map((t, i) => <li key={i}>{t}</li>)}</ul>
}

export const Note = ({ tone = 'accent', title, children }) => (
  <div className={`note ${tone}`}>{title && <b className="note-t">{title}</b>}<div>{children}</div></div>
)

export const Tile = ({ big, label, tone, small }) => (
  <div className={`tile ${tone || ''}`}><b style={small ? { fontSize: 30 } : undefined}>{big}</b><span>{label}</span></div>
)

export const Chip = ({ tone, children, title }) => <span className={`chip2 ${tone || ''}`} title={title}>{children}</span>

export const Cap = ({ children }) => <div className="cap">{children}</div>

const VERD = { core: ['Núcleo', 'ok'], rec: ['Recomendada', 'ok'], cond: ['Condicional', 'warn'], out: ['Descartar', 'bad'], bad: ['Evitar', 'bad'] }
export const Verdict = ({ k }) => <span className={`verd ${VERD[k][1]}`}>{VERD[k][0]}</span>

/** Barras horizontales. rows: [{label, value, text, tone, sub}] ; log: escala logarítmica. */
export function Bars({ rows, log = false, width = 520, labelW = 150, valueW = 90, h = 26, gap = 8, max, min }) {
  const vals = rows.map((r) => r.value).filter((v) => Number.isFinite(v) && v > 0)
  const hi = max ?? Math.max(...vals)
  const lo = min ?? (log ? Math.min(...vals) / 3 : 0)
  const frac = (v) => (log ? (Math.log10(v) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)) : (v - lo) / (hi - lo))
  const bw = width - labelW - valueW
  return (
    <div className="bars" style={{ width }}>
      {rows.map((r, i) => (
        <div key={i} className="bar-row" style={{ height: h, marginBottom: gap }}>
          <div className="bar-l" style={{ width: labelW }}>{r.label}{r.sub && <small>{r.sub}</small>}</div>
          <div className="bar-track" style={{ width: bw }}>
            {Number.isFinite(r.value) && <div className={`bar-fill ${r.tone || ''}`} style={{ width: `${Math.max(1.5, Math.min(1, frac(r.value)) * 100)}%` }} />}
          </div>
          <div className="bar-v" style={{ width: valueW }}>{r.text}</div>
        </div>
      ))}
    </div>
  )
}

/** Orden teórico (hueco) frente a orden medido (relleno); rojo si se aparta ≥ tol. */
export function Dumbbell({ rows, lo = 0, hi = 5.5, width = 640, rowH = 25, labelW = 120, tol = 0.45, xlabel = 'orden p (adim.)' }) {
  const W = width - labelW - 56
  const X = (v) => labelW + ((v - lo) / (hi - lo)) * W
  const H = rows.length * rowH + 56
  const ticks = []
  for (let v = Math.ceil(lo); v <= hi; v++) ticks.push(v)
  return (
    <svg className="chart" width={width} height={H}>
      {ticks.map((v) => <g key={v}><line x1={X(v)} x2={X(v)} y1={4} y2={H - 48} stroke="var(--grid)" /><text x={X(v)} y={H - 30} textAnchor="middle" fontSize="15" fill="#111">{v}</text></g>)}
      <text x={labelW + W / 2} y={H - 6} textAnchor="middle" fontSize="16" fill="#000">{xlabel}</text>
      {rows.map((r, i) => {
        const y = 14 + i * rowH
        const m = r.measured
        const has = Number.isFinite(m)
        const bad = has && Math.abs(m - r.theo) >= tol
        const col = !has ? 'var(--muted)' : bad ? 'var(--bad)' : 'var(--ok)'
        return (
          <g key={r.label}>
            <text x={labelW - 10} y={y + 4.5} textAnchor="end" fontSize="16" fontWeight="650" fill="var(--ink)">{r.label}</text>
            {has && <line x1={X(r.theo)} x2={X(m)} y1={y} y2={y} stroke={col} strokeWidth="3" strokeOpacity=".35" />}
            <circle cx={X(r.theo)} cy={y} r="6" fill="var(--paper)" stroke="var(--ink2)" strokeWidth="1.6" />
            {has ? <circle cx={X(m)} cy={y} r="6.5" fill={col} /> : <text x={X(r.theo) + 14} y={y + 4.5} fontSize="14.5" fill="var(--ink2)">{r.note || 'sin curva (explota)'}</text>}
            {has && bad && <text x={Math.min(X(m), X(r.theo)) - 10} y={y + 4.5} textAnchor="end" fontSize="15" fontWeight="700" fill="var(--bad)">{m.toFixed(1)}</text>}
          </g>
        )
      })}
    </svg>
  )
}

export const DumbbellKey = ({ measured = 'medido', theo = 'teórico', tol = 0.45 }) => (
  <div className="dkey"><span><i className="o" />{theo}</span><span><i className="g" />{measured} (coincide)</span><span><i className="r" />{measured} (se aparta ≥ {tol})</span></div>
)

export const Arrow = () => <span className="arrow">→</span>
