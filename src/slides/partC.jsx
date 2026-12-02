import { useState } from 'react'
import Slide from './Slide.jsx'
import Plot, { PALETTE } from '../components/Plot.jsx'
import { M, F } from '../components/Math.jsx'
import { dtmax, cost, ranking, chebyshev, imexCheb, nonlinearCheb, fitSlope } from '../data/index.js'

export function DtMax() {
  const E = dtmax.explicit, I = dtmax.imex
  const ms = [['galerkin', 'Galerkin'], ['tau', 'tau'], ['collocation', 'colocación']]
  const s2 = ms.map(([m, n], i) => ({ name: `difusión RK4 · ${n}`, x: E[`d2|${m}|rk4`].N, y: E[`d2|${m}|rk4`].dtmax, color: PALETTE[i] }))
  const s1 = ms.map(([m, n], i) => ({ name: `advección RK4 · ${n}`, x: E[`d1|${m}|rk4`].N, y: E[`d1|${m}|rk4`].dtmax, color: PALETTE[i], dash: '6 3' }))
  const sl2 = fitSlope(E['d2|collocation|rk4'].N, E['d2|collocation|rk4'].dtmax, 2)
  const sl1 = fitSlope(E['d1|collocation|rk4'].N, E['d1|collocation|rk4'].dtmax, 2)
  const i32 = 3
  const rows = ['rk4', 'cn', 'sbdf2', 'cnrk3', 'ars222', 'etdrk4'].map((s) => ({ s, v: I[`burgers|collocation|${s}`].dtmax[i32] }))
  const base = rows[0].v
  return (
    <Slide kicker="5 · PDE: estabilidad" title="Δt máximo frente a N: la factura de la rigidez">
      <div className="col grow">
        <Plot series={[...s2, ...s1]} xlog ylog width={640} height={420} xlabel="N" ylabel="Δt máx (RK4)" title="RK4: Δt máximo por el criterio de eigenvalores"
          slopes={[{ label: 'N⁻⁴', x0: 16, y0: 1e-3, p: -4 }, { label: 'N⁻²', x0: 16, y0: 0.1, p: -2 }]} />
        <div className="tiny">Pendiente medida (colocación, N≥16): difusión <b>{sl2.toFixed(2)}</b>, advección <b>{sl1.toFixed(2)}</b>. Tau, en difusión: Δt máx ≈4× menor que colocación y 3.5–3.8× menor que Galerkin (N=32–64); en advección Legendre–tau es ≈3× menos rígido.</div>
      </div>
      <div className="col" style={{ width: 470 }}>
        <div className="card"><h3>Burgers (colocación, N=32, ν=0.1): Δt máx empírico</h3>
          <table className="small"><thead><tr><th>esquema</th><th className="num">Δt máx</th><th className="num">frente a RK4</th></tr></thead>
            <tbody>{rows.map(({ s, v }) => <tr key={s}><td>{s}</td><td className="num">{v.toExponential(1)}</td><td className="num">{s === 'rk4' ? '1×' : (v / base).toFixed(0) + '×'}</td></tr>)}</tbody></table>
          <p className="tiny">Corridas de 400 pasos sobre una malla logarítmica con tope en 1.0: un valor de 1.0 (ETDRK4) puede ser el tope, de modo que el cociente es una <b>cota inferior</b>.</p></div>
        <div className="card"><h3>Lectura</h3>
          <ul className="small"><li>Explícito + difusión espectral (Legendre/Chebyshev): Δt∝N<sup>−4</sup>. A N=64 (ν=1) ya son ≈6·10⁻⁶ (RK4), imposible para tiempos largos.</li>
            <li>Con advección la restricción es Δt∼N<sup>−2</sup>: RK4 sigue siendo razonable.</li>
            <li>IMEX/exponenciales eliminan la restricción de la parte lineal: el paso lo fija la convección o la precisión.</li></ul></div>
      </div>
    </Slide>
  )
}

export function Cost() {
  const ms = [['galerkin', 'Galerkin (banda)'], ['tau', 'tau (densa)'], ['collocation', 'colocación (densa)']]
  const sch = ['rk4', 'cn', 'sbdf2', 'etdrk4']
  const Ns = [16, 32, 64, 128, 256]
  const series = []
  ms.forEach(([m, n], i) => sch.forEach((s, j) => series.push({ name: `${n.split(' ')[0]} · ${s}`, x: Ns, y: Ns.map((N) => cost[`${m}|${s}|${N}`].per_step), color: PALETTE[j], dash: i === 1 ? '6 3' : i === 2 ? '2 3' : '' })))
  const fN = [16, 64, 256]
  return (
    <Slide kicker="5 · PDE: costo" title="Costo por paso y pre-cálculo según la estructura del operador">
      <div className="col grow">
        <Plot series={series} xlog ylog width={650} height={390} xlabel="N" ylabel="segundos por paso" title="Tiempo por paso (difusión lineal)" legend={false} />
        <div className="legend">{sch.map((s, j) => <span key={s}><i className="swatch" style={{ background: PALETTE[j] }} />{s}</span>)}</div>
        <div className="tiny">Colores por esquema; trazo según estructura (continuo=Galerkin, discontinuo=tau, punteado=colocación). Con esta implementación general (e5) la estructura banda/densa <b>no se distingue del ruido</b> a N≤256 (variación 2–3× entre corridas); con solvers banda (e14) ya es 5× por paso a N=256 y 171× a N=4096.</div>
      </div>
      <div className="col" style={{ width: 480 }}>
        <div className="card"><h3>Pre-cálculo en frío (s)</h3>
          <table className="small"><thead><tr><th>estructura</th><th className="num">N</th><th className="num">LU de I−cA</th><th className="num">φₖ(ΔtA)</th></tr></thead>
            <tbody>{[...ms.map(([m, n]) => ({ m, n })), { m: 'fourier', n: 'Fourier (diag.)' }].flatMap(({ m, n }) => fN.filter((N) => m !== 'fourier' || true).map((N) => { const k = `${m}|setup|${N}`; return cost[k] ? <tr key={k}><td>{n}</td><td className="num">{N}</td><td className="num">{cost[k].factor.toExponential(1)}</td><td className="num">{cost[k].phis.toExponential(1)}</td></tr> : null }))}</tbody></table></div>
        <div className="card"><h3>Mensaje</h3>
          <ul className="small"><li>ETDRK4 con <b>A densa</b>: φₖ cuesta O(N³) (decenas de segundos en N=256) frente a milisegundos de una LU.</li>
            <li>Con <b>A diagonal</b> (Fourier) el pre-cálculo es despreciable: ahí exponenciales ≈ gratis.</li>
            <li>Si Δt es constante y la geometría fija, el costo se amortiza en miles de pasos.</li></ul></div>
      </div>
    </Slide>
  )
}

const PNAME = { heat: 'Calor (Legendre)', advection: 'Advección (Legendre)', burgers: 'Burgers (Legendre)', allen_cahn: 'Allen–Cahn (Legendre)', fourier_advection: 'Advección (Fourier)', fourier_burgers: 'Burgers (Fourier)', kdv: 'KdV (Fourier)' }
export function Ranking() {
  const [p, setP] = useState('burgers')
  const [tol, setTol] = useState('1e-07')
  const rows = ranking[`${p}|${tol}`] || []
  const best = {}
  rows.forEach((r) => { if (Number.isFinite(r.time) && (!best[r.scheme] || r.time < best[r.scheme].time)) best[r.scheme] = r })
  const list = Object.values(best).sort((a, b) => a.time - b.time)
  const tmax = list.length ? list[list.length - 1].time : 1
  const all = [...new Set(rows.map((r) => r.scheme))]
  const miss = all.filter((s) => !best[s])
  return (
    <Slide kicker="5 · PDE: eficiencia" title="Tiempo hasta alcanzar una tolerancia (trabajo–precisión)">
      <div className="col grow">
        <div className="controls"><label>Problema <select value={p} onChange={(e) => setP(e.target.value)}>{Object.entries(PNAME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label>Tolerancia <select value={tol} onChange={(e) => setTol(e.target.value)}>{['0.0001', '1e-07', '1e-09'].map((t) => <option key={t} value={t}>{t}</option>)}</select></label></div>
        <div className="card" style={{ padding: '10px 14px' }}>
          {list.map((r, i) => (
            <div key={r.scheme} style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '3px 0' }}>
              <div style={{ width: 90, fontSize: 14.5, fontWeight: 650 }}>{r.scheme}</div>
              <div style={{ width: 120, fontSize: 14, color: '#666' }}>{r.method}</div>
              <div style={{ flex: 1, background: '#eef2f6', borderRadius: 4, height: 16 }}><div style={{ width: `${Math.max(3, (Math.log10(r.time / list[0].time + 1e-9) / Math.max(Math.log10(tmax / list[0].time), 0.3)) * 100)}%`, height: '100%', borderRadius: 4, background: i === 0 ? 'var(--ok)' : PALETTE[0] }} /></div>
              <div style={{ width: 70, fontSize: 15, textAlign: 'right' }}>{(r.time * 1e3).toFixed(1)} ms</div>
            </div>
          ))}
          {!list.length && <div className="muted">Ningún esquema alcanza esta tolerancia en la malla de pasos probada.</div>}
          {miss.length > 0 && <div className="tiny" style={{ marginTop: 6 }}>No alcanzan {tol}: {miss.join(', ')}</div>}
        </div>
      </div>
      <div className="col" style={{ width: 400 }}>
        <div className="card"><h3>Cómo leerlo</h3>
          <ul className="small"><li>Para cada esquema se toma la corrida <b>más barata</b> que cumple el error ≤ tol (error temporal contra la referencia del mismo semidiscreto).</li>
            <li>La barra es logarítmica relativa al mejor.</li>
            <li>A tol=10⁻⁹ casi no llegan los de orden 2: solo CN/RK3, en Burgers y Allen–Cahn.</li>
            <li>IFRK4 es primero en 5 de 7 problemas a 10⁻⁹; ETDRK4, segundo en 4 de ellos.</li></ul></div>
        <div className="card" style={{ borderColor: 'var(--warn)' }}><p className="small"><b>Sesgo conocido:</b> N pequeño y Python; entre los dos primeros la diferencia suele ser &lt;30 % (17 de 21 casos), dentro del ruido. Con N grande RK4 pierde en difusión (Δt∼N⁻⁴).</p></div>
      </div>
    </Slide>
  )
}

export function ChebVsLegendre() {
  const NS = [8, 12, 16, 24, 32, 48, 64, 96, 128]
  const c = chebyshev
  const rho = [
    { name: 'ν∂ₓₓ · LGL', x: NS, y: c.rho['d2|collocation'], color: PALETTE[0] },
    { name: 'ν∂ₓₓ · CGL (Chebyshev)', x: NS, y: c.rho['d2|chebcol'], color: PALETTE[1] },
    { name: '−∂ₓ · LGL', x: NS, y: c.rho['d1|collocation'], color: PALETTE[0], dash: '6 3' },
    { name: '−∂ₓ · CGL', x: NS, y: c.rho['d1|chebcol'], color: PALETTE[1], dash: '6 3' },
  ]
  const sl = (k) => fitSlope(NS.slice(3), c.rho[k].slice(3))
  const rows = ['rk4', 'cn', 'sbdf2', 'sbdf3', 'sbdf4', 'cnrk3', 'ars222', 'ifrk4', 'etdrk4']
  return (
    <Slide kicker="5 · PDE: base espacial" title="Chebyshev frente a Legendre (colocación)">
      <div className="col grow">
        <Plot series={rho} xlog ylog width={540} height={340} xlabel="N" ylabel="ρ(A)" title="Radio espectral" />
        <div className="small">Pendientes: ν∂ₓₓ LGL {sl('d2|collocation').toFixed(2)}, CGL {sl('d2|chebcol').toFixed(2)}; −∂ₓ LGL {sl('d1|collocation').toFixed(2)}, CGL {sl('d1|chebcol').toFixed(2)}. En N=64: ρ(∂ₓₓ) {(c.rho['d2|chebcol'][6] / c.rho['d2|collocation'][6]).toFixed(2)}× mayor en Chebyshev.</div>
        <div className="small muted">Burgers y Allen–Cahn (N=24, 4 niveles de rigidez): <b>órdenes y errores idénticos</b> en ambas bases; solo cambia el Δt máx de RK4 (1.4–1.9× menor con Chebyshev) — <code>nonlinear_cheb.json</code>.</div>
      </div>
      <div className="col" style={{ width: 500 }}>
        <div className="card"><h3>Δt máx real (Burgers estacionaria, ν=0.1)</h3>
          <table className="small"><thead><tr><th>esquema</th><th className="num">LGL N=32</th><th className="num">CGL N=32</th></tr></thead>
            <tbody>{rows.map((s) => <tr key={s}><td>{s}</td><td className="num">{imexCheb[`collocation|32|${s}`].toExponential(1)}</td><td className="num">{imexCheb[`chebcol|32|${s}`].toExponential(1)}</td></tr>)}</tbody></table>
          <p className="tiny">Malla logarítmica de razón 1.47: diferencias de una celda no son significativas. Solo RK4 depende de la base.</p></div>
        <div className="card"><h3>Conclusión</h3><p className="small">La elección entre Chebyshev y Legendre desplaza una <b>constante</b> del Δt máx explícito; no cambia el escalamiento ni la clasificación de esquemas. Aquí, colocación; Chebyshev–Galerkin y –tau también se probaron (e15, respaldo).</p></div>
      </div>
    </Slide>
  )
}
