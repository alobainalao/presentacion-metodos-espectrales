import { useMemo, useState } from 'react'
import stab from '../data/stability.json'
import { M } from './Math.jsx'

const OPS = {
  'd2': { label: 'Difusión  ν∂ₓₓ (Dirichlet, N=32)', methods: ['galerkin', 'tau', 'collocation', 'chebcol'] },
  'd1': { label: 'Advección  −∂ₓ (entrada, N=32)', methods: ['galerkin', 'tau', 'collocation', 'chebcol'] },
  'kdv': { label: 'Dispersión  −∂ₓₓₓ (Fourier, N=64, L=20)', methods: ['fourier'] },
  'adv': { label: 'Advección periódica (Fourier, N=64)', methods: ['fourier'] },
}
const MNAME = { galerkin: 'Legendre–Galerkin', tau: 'Legendre–tau', collocation: 'Legendre–colocación', chebcol: 'Chebyshev–colocación', fourier: 'Fourier' }
const SCHEMES = {
  rk4: 'RK4 (explícito)', ssprk3: 'SSP-RK3 (explícito)', ab2: 'AB2 (explícito)', ab3: 'AB3 (explícito)',
  bdf2: 'BDF2 (implícito: parte lineal de SBDF2)', bdf3: 'BDF3 (implícito: SBDF3)', bdf4: 'BDF4 (implícito: SBDF4)',
}

export default function StabilityExplorer() {
  const [op, setOp] = useState('d2')
  const [method, setMethod] = useState('collocation')
  const [scheme, setScheme] = useState('rk4')
  const [ldt, setLdt] = useState(-5)
  const [auto, setAuto] = useState(true)
  const methods = OPS[op].methods
  const mm = methods.includes(method) ? method : methods[0]
  const key = op === 'kdv' || op === 'adv' ? `${op}|fourier` : `${op}|${mm}`
  const E = stab.operators[key]
  const R = stab.regions
  const dt = 10 ** ldt
  const dtmax = E.dtmax[scheme]
  const stable = dtmax === null || dt <= dtmax * 1.0000001

  const W = 560, H = 400, m = { l: 48, r: 12, t: 12, b: 38 }
  const pw = W - m.l - m.r, ph = H - m.t - m.b
  const X = (x) => m.l + ((x - R.xr[0]) / (R.xr[1] - R.xr[0])) * pw
  const Y = (y) => m.t + ph - ((y - R.yr[0]) / (R.yr[1] - R.yr[0])) * ph

  const img = useMemo(() => {
    const n = R.n, s = R.masks[scheme]
    const c = document.createElement('canvas'); c.width = n; c.height = n
    const g = c.getContext('2d'); const id = g.createImageData(n, n)
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const v = s[j * n + i] === '1'
      const o = ((n - 1 - j) * n + i) * 4
      id.data[o] = v ? 86 : 255; id.data[o + 1] = v ? 180 : 255; id.data[o + 2] = v ? 233 : 255; id.data[o + 3] = v ? 140 : 0
    }
    g.putImageData(id, 0, 0)
    return c.toDataURL()
  }, [scheme, R])

  const pts = E.re.map((r, i) => [r * dt, E.im[i] * dt])
  const out = pts.filter(([a, b]) => a < R.xr[0] || a > R.xr[1] || b < R.yr[0] || b > R.yr[1]).length
  const xt = [-6, -4, -2, 0, 2], yt = [-4, -2, 0, 2, 4]
  const clampX = (a) => Math.max(R.xr[0], Math.min(R.xr[1], a))
  const clampY = (b) => Math.max(R.yr[0], Math.min(R.yr[1], b))

  const onOp = (v) => { setOp(v); if (!OPS[v].methods.includes(method)) setMethod(OPS[v].methods[0]) }
  const setDtAuto = (v) => { if (auto) setLdt(v) }

  return (
    <div style={{ display: 'flex', gap: 18 }}>
      <div>
        <svg width={W} height={H} style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 8 }} className="chart">
          <image href={img} x={m.l} y={m.t} width={pw} height={ph} preserveAspectRatio="none" style={{ imageRendering: 'pixelated' }} />
          {xt.map((v) => <g key={v}><line x1={X(v)} x2={X(v)} y1={m.t} y2={m.t + ph} stroke="#e4dfd2" /><text x={X(v)} y={H - 20} textAnchor="middle" fontSize="15">{v}</text></g>)}
          {yt.map((v) => <g key={v}><line x1={m.l} x2={m.l + pw} y1={Y(v)} y2={Y(v)} stroke="#e4dfd2" /><text x={m.l - 6} y={Y(v) + 4} textAnchor="end" fontSize="15">{v}</text></g>)}
          <line x1={X(0)} x2={X(0)} y1={m.t} y2={m.t + ph} stroke="#777" /><line x1={m.l} x2={m.l + pw} y1={Y(0)} y2={Y(0)} stroke="#777" />
          <rect x={m.l} y={m.t} width={pw} height={ph} fill="none" stroke="#99a" />
          {pts.map(([a, b], i) => {
            const inside = a >= R.xr[0] && a <= R.xr[1] && b >= R.yr[0] && b <= R.yr[1]
            return <circle key={i} cx={X(clampX(a))} cy={Y(clampY(b))} r={inside ? 4 : 3.2} fill={inside ? (stable ? '#1d7a46' : '#b3261e') : 'none'} stroke={stable ? '#1d7a46' : '#b3261e'} strokeWidth={inside ? 0 : 1.4} fillOpacity={0.85} />
          })}
          <text x={m.l + pw / 2} y={H - 4} textAnchor="middle" fontSize="16">Re(Δt·λ) (adimensional)</text>
          <text transform={`translate(12 ${m.t + ph / 2}) rotate(-90)`} textAnchor="middle" fontSize="16">Im(Δt·λ) (adimensional)</text>
        </svg>
        <div className="tiny" style={{ width: W }}>Zona azul: región de estabilidad del esquema (|R(z)|≤1; para BDF, raíces del polinomio característico). Círculos: Δt·λᵢ de los eigenvalores del operador. Huecos en el borde: eigenvalores fuera de la ventana ({out} de {pts.length}).</div>
      </div>
      <div className="col" style={{ width: 360 }}>
        <label className="small">Operador<br />
          <select value={op} onChange={(e) => onOp(e.target.value)} style={{ width: '100%' }}>{Object.entries(OPS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
        <label className="small">Discretización espacial<br />
          <select value={mm} onChange={(e) => setMethod(e.target.value)} style={{ width: '100%' }}>{methods.map((k) => <option key={k} value={k}>{MNAME[k]}</option>)}</select></label>
        <label className="small">Esquema temporal<br />
          <select value={scheme} onChange={(e) => setScheme(e.target.value)} style={{ width: '100%' }}>{Object.entries(SCHEMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="small">Δt = {dt.toExponential(2)}
          <input type="range" min={-7} max={0.5} step={0.02} value={ldt} onChange={(e) => setLdt(+e.target.value)} style={{ width: '100%' }} /></label>
        <div className="card" style={{ borderColor: stable ? 'var(--ok)' : 'var(--bad)', borderWidth: 2 }}>
          <div style={{ fontSize: 20, fontWeight: 700 }} className={stable ? 'ok' : 'bad'}>{stable ? 'ESTABLE' : 'INESTABLE'}</div>
          <div className="small">ρ(A) = {E.rho.toExponential(2)}<br />
            Δt<sub>máx</sub> = {dtmax === null ? <span>sin límite (en el rango probado)</span> : <b>{dtmax.toExponential(2)}</b>}<br />
            ρ·Δt = {(E.rho * dt).toPrecision(3)}</div>
        </div>
        <div className="tiny"><M t="\Delta t_{\max}" /> se calcula por bisección sobre la malla de eigenvalores (criterio de espectro: necesario; para operadores no normales —tau, Chebyshev, advección— no basta. Se verificó por simulación solo para RK4 en el calor con N=16).</div>
      </div>
    </div>
  )
}
