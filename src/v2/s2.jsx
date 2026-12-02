import { useState } from 'react'
import { Frame, Col, Pts, Note, Cap, Chip, Dumbbell, DumbbellKey } from './ui.jsx'
import Plot, { PALETTE } from '../components/Plot.jsx'
import { M } from '../components/Math.jsx'
import StabilityExplorer from '../components/StabilityExplorer.jsx'
import { cauchy, stNonlinear, shock, fitSlope } from '../data/index.js'

export const PRETTY = { rk4: 'RK4', ssprk3: 'SSP-RK3', ab2: 'AB2', ab3: 'AB3', cn: 'CN', sbdf2: 'SBDF2', sbdf3: 'SBDF3', sbdf4: 'SBDF4', cnrk3: 'CN/RK3', ars222: 'ARS(2,2,2)', ars443: 'ARS(4,4,3)', ark46: 'ARK4(3)6L', ifrk4: 'IFRK4', etdrk4: 'ETDRK4', gauss2: 'Gauss-2', radau5: 'Radau-5', sdc: 'SDC' }
export const THEO = { rk4: 4, ssprk3: 3, ab3: 3, cn: 2, sbdf2: 2, sbdf3: 3, sbdf4: 4, cnrk3: 2, ars222: 2, ars443: 3, ark46: 4, ifrk4: 4, etdrk4: 4, gauss2: 4, radau5: 5, sdc: 4 }

const FAMS = [
  { n: 'Explícitos', c: '#7a8699', how: <><b>L y N explícitos.</b> Barato por paso; el paso lo limita ρ(A).</>, s: [['RK4', 4], ['SSP-RK3', 3], ['AB2 / AB3', '2/3']], tag: 'advección, N pequeño' },
  { n: 'IMEX multipaso', c: PALETTE[0], how: <><b>L implícito</b> (BDF o CN), <b>N extrapolado.</b> Una solución lineal por paso.</>, s: [['CN/AB2', 2], ['SBDF2', 2], ['SBDF3', 3], ['SBDF4', 4]], tag: 'difusión, Burgers' },
  { n: 'IMEX-RK', c: PALETTE[2], how: <><b>L implícito por etapas</b> (A- o L-estable), <b>N explícito.</b> 2 a 5 soluciones por paso.</>, s: [['CN/RK3', 2], ['ARS(2,2,2)', 2], ['ARS(4,4,3)', 3], ['ARK4(3)6L', 4]], tag: 'reacción-difusión, KdV' },
  { n: 'Exponenciales', c: PALETTE[1], how: <><b>L exacto</b> con <M t="e^{\Delta t L}" />, N con RK. Pre-cálculo gratis si L es diagonal.</>, s: [['IFRK4', 4], ['ETDRK4', 4]], tag: 'Fourier' },
  { n: 'Implícitos y globales', c: PALETTE[6], how: <><b>Todo implícito</b> o un único sistema global. Muy precisos, caros.</>, s: [['Gauss-2', 4], ['Radau-5', 5], ['SDC', '≈K'], ['Espacio-tiempo', '∞']], tag: 'lineales, tolerancias muy bajas' },
]

export function Families() {
  return (
    <Frame kicker="4 · Integradores" title="Cinco familias de esquemas" lead={<>Escribimos <M t="\dot{\mathbf s}=L\mathbf s+N(\mathbf s)" />: la diferencia práctica entre familias es <b>cómo tratan la parte lineal rígida L</b>.</>}>
      <div style={{ display: 'flex', gap: 14, width: '100%', alignSelf: 'flex-start' }}>
        {FAMS.map((f) => (
          <div key={f.n} className="fam">
            <div className="fam-top" style={{ background: f.c }} />
            <h3>{f.n}</h3>
            <div className="how">{f.how}</div>
            <div className="chips2">{f.s.map(([a, o]) => <Chip key={a}>{a} <small>p={o}</small></Chip>)}</div>
            <div className="tag">Rinde en: {f.tag}</div>
          </div>
        ))}
      </div>
    </Frame>
  )
}

export function StabSlide() {
  return (
    <Frame kicker="4 · Integradores" title="Región de estabilidad × eigenvalores" lead={<>Si algún punto <M t="\Delta t\,\lambda_i" /> sale de la región sombreada, <b>el esquema explota</b>. Mueve Δt y compruébalo.</>} className="stabx">
      <StabilityExplorer />
    </Frame>
  )
}

const PROBS = Object.keys(cauchy.cauchy)
const PNAME = ['Prothero–Robinson λ=1', 'Prothero–Robinson λ=1000 (rígido)', 'Oscilador ω=10', 'No lineal y′=−10y−y²']
const GROUPS = { 'Selección': ['rk4', 'sbdf2', 'sbdf3', 'ars443', 'etdrk4', 'radau5'], 'Explícitos': ['rk4', 'ssprk3', 'ab3'], 'IMEX': ['cn', 'sbdf2', 'sbdf3', 'sbdf4', 'cnrk3', 'ars222', 'ars443', 'ark46'], 'Exponenciales': ['ifrk4', 'etdrk4'], 'Implícitos': ['gauss2', 'radau5', 'sdc'] }

export function Cauchy() {
  const [p, setP] = useState(0)
  const [g, setG] = useState('Selección')
  const r = cauchy.cauchy[PROBS[p]]
  const T = PROBS[p].startsWith('y') ? 1 : 2
  const steps = [10, 20, 40, 80, 160, 320, 640]
  const on = GROUPS[g]
  const series = Object.keys(r).map((n) => ({ name: `${PRETTY[n]}  p≈${Number.isFinite(r[n].order) ? r[n].order.toFixed(1) : '—'}`, x: steps.map((s) => T / s), y: r[n].err.map((e) => (e === null || e > 1e3 ? NaN : Math.max(e, 1e-16))), color: PALETTE[on.indexOf(n) % PALETTE.length], muted: !on.includes(n) }))
  return (
    <Frame kicker="4 · Integradores" title="Un problema de Cauchy, todos los esquemas" lead={<>La pendiente de cada recta es el <b>orden observado</b>. En el problema rígido aparece la <b>reducción de orden</b>.</>}>
      <Col w={760} gap={8}>
        <Plot plain series={series} xlog ylog ylim={[1e-15, 10]} width={760} height={410} xlabel="paso Δt (adim.)" ylabel="error |y − y(T)| (adim.)" />
      </Col>
      <Col grow gap={18}>
        <select value={p} onChange={(e) => setP(+e.target.value)}>{PROBS.map((k, j) => <option key={k} value={j}>{PNAME[j]}</option>)}</select>
        <div className="chips2">{Object.keys(GROUPS).map((k) => <button key={k} className={`chip2 ${k === g ? 'acc' : ''}`} style={{ border: 'none', cursor: 'pointer', fontSize: 15.5 }} onClick={() => setG(k)}>{k}</button>)}</div>
        {p === 1
          ? <Pts items={[<>RK4, SSP-RK3 y AB3 <b>explotan</b> (no hay curva).</>, <><b>Pierden orden</b>: ARS(2,2,2) 1.55, ARS(4,4,3) 1.65, SDC 1.59, ARK4(3)6L 2.15, ETDRK4 2.85, Radau-5 3.22; IFRK4 sin pendiente limpia.</>, <>Conservan: CN, SBDF2–4, Gauss-2.</>]} />
          : p === 2 ? <Pts items={[<>IFRK4 y ETDRK4 son <b>exactos</b> en el oscilador (solo redondeo).</>, <>Los de orden 2 son los menos precisos.</>]} />
            : p === 3 ? <Pts items={[<>Las pendientes <b>coinciden con la teoría</b>: RK4 4.1, SBDF3 3.05, SBDF4 4.15; SDC 3.33.</>, <>Gauss-2 y Radau-5 no se corrieron en este problema.</>]} />
              : <Pts items={[<>Las pendientes <b>coinciden con la teoría</b>: RK4 4, SBDF3 3, Radau-5 5…</>]} />}
        <Cap>En gris: los esquemas fuera del grupo elegido.</Cap>
      </Col>
    </Frame>
  )
}

export function Orders() {
  const r = cauchy.cauchy[PROBS[1]]
  const rows = Object.keys(THEO).map((s) => ({ label: s === 'cnrk3' ? 'CN/RK3 *' : PRETTY[s], theo: THEO[s], measured: Number.isFinite(r[s]?.order) ? r[s].order : NaN, note: s === 'ifrk4' ? 'sin pendiente (1.1·10⁻² con 640 pasos)' : 'explota' }))
  return (
    <Frame kicker="4 · Integradores" title="Debate del orden: clásico frente a rígido" lead={<>Con λ=1000 el <i>stage order</i> manda: varios esquemas de alto orden <b>caen a orden 1.55–3.2</b>; CN, SBDF2–4 y Gauss-2 lo conservan.</>}>
      <Col w={660} gap={6}>
        <Dumbbell rows={rows} width={660} rowH={24.5} labelW={118} />
        <DumbbellKey measured="medido con λ=1000" />
        <Cap>* CN/RK3 2.56 sale de errores no monótonos: no es fiable.</Cap>
      </Col>
      <Col grow gap={22}>
        <Pts items={[
          <><b>Orden clásico</b> (λΔt → 0): se recupera en todos.</>,
          <><b>Orden rígido</b> (ajuste con λΔt≈3–25): ARS(2,2,2) 1.55, ARS(4,4,3) 1.65, SDC 1.59, ARK4(3)6L 2.15, ETDRK4 2.85, Radau-5 3.22.</>,
        ]} />
        <Note title="Para EDP espectrales">No hace falta orden rígido alto: basta que el error temporal quede <b>por debajo del espacial</b> (≈10⁻¹¹ en los problemas de prueba de Legendre) con pocos pasos. Un orden alto solo vale si la estabilidad permite un Δt razonable.</Note>
      </Col>
    </Frame>
  )
}

export function SpaceTime() {
  const st = cauchy.spacetime.heat_spacetime, ts = cauchy.spacetime.heat_stepping
  const cl = (e) => (e === null || !Number.isFinite(e) ? NaN : Math.max(e, 1e-17))
  const s1 = [{ name: 'espacio-tiempo', x: st.Nt, y: st.err.map(cl), color: '#18212f' }]
  const s2 = [...Object.keys(ts).map((n) => ({ name: PRETTY[n], x: ts[n].time, y: ts[n].err.map(cl), color: n === 'sdc' ? PALETTE[6] : undefined, muted: n !== 'sdc' })), { name: 'espacio-tiempo', x: st.time, y: st.err.map(cl), color: '#18212f', width: 3 }]
  return (
    <Frame kicker="4 · Integradores" title="Otras ideas: SDC y colocación en el tiempo" lead={<>Alternativas de <b>muy alta precisión</b>: el error cae exponencialmente en Nₜ. Espacio-tiempo probado en calor lineal y, con Newton, en Burgers y Allen–Cahn (N=16); en el calor lineal ETDRK4 ya es exacto en tiempo, así que esa comparación de tiempos no discrimina.</>}>
      <Col w={380} gap={6}>
        <Plot plain series={s1} ylog width={380} height={330} xlabel="Nₜ (nodos en el tiempo)" ylabel="error L² en T (adim.)" title="Espacio-tiempo: espectral en t" ylim={[1e-13, 1]} legend={false} />
        <Cap>Un único sistema <M t="(D_t\otimes I-I\otimes A)Y=F" />: llega al piso espacial (≈10⁻¹¹) con Nₜ≈12.</Cap>
      </Col>
      <Col w={420} gap={6}>
        <Plot plain series={s2} xlog ylog width={420} height={330} xlabel="tiempo de cómputo [s]" ylabel="error L² en T (adim.)" title="Trabajo–precisión (calor)" />
        <Cap>En gris: los esquemas de paso (RK4, CN, SBDF, ETDRK4, Radau-5).</Cap>
      </Col>
      <Col grow gap={18}>
        <Pts items={[<><b>SDC</b> sube un orden por barrido (K=4 → ≈4); en el problema rígido cae a ≈1.6.</>, <>Tiempos de Python a tamaño minúsculo: léanse como <b>órdenes de magnitud</b>.</>]} />
      </Col>
    </Frame>
  )
}

export function NonlinearST() {
  const names = Object.keys(stNonlinear)
  const s1 = names.map((n, i) => ({ name: i ? 'Allen–Cahn' : 'Burgers', x: stNonlinear[n].map((r) => r.Nt), y: stNonlinear[n].map((r) => r.err_exact), color: PALETTE[i] }))
  // SBDF4: orden entre pasos sin el último punto (piso ≈10⁻¹¹); el ajuste global da 3.66.
  const ordOf = (s) => { const t = shock.temporal[s]; return s === 'sbdf4' ? -fitSlope(t.steps.slice(0, 5), t.err.slice(0, 5)) : t.order ?? NaN }
  const rows = Object.keys(shock.temporal).map((s) => ({ label: PRETTY[s], theo: THEO[s], measured: ordOf(s), note: 'inestable con ≤ 800 pasos' }))
  return (
    <Frame kicker="Límites cubiertos · 4" title="Espacio-tiempo no lineal y una capa interna" lead={<>Newton global lleva el espacio-tiempo a problemas no lineales; en la capa interna de Burgers <b>todos conservan su orden</b> salvo IFRK4 (≈3.0).</>}>
      <Col w={420} gap={8}>
        <Plot plain series={s1} ylog ylim={[1e-13, 1]} width={420} height={300} xlabel="Nₜ (nodos en el tiempo)" ylabel="error L² en T (adim.)" title="Newton global (N=16)" />
        <Pts size={18.5} items={[<>4–6 iteraciones; error <b>10⁻¹¹</b> con Nₜ≈8–12.</>, <>Capa interna viscosa (ν=0.01; órdenes con N=64, capa sin resolver); error espacial 8.5·10⁻⁴ con N=128 y 5.5·10⁻⁵ con N=192.</>]} />
      </Col>
      <Col grow gap={6}>
        <div style={{ fontSize: 16.5, fontWeight: 650, color: 'var(--ink2)' }}>Orden temporal en Burgers con capa interna (ν=0.01, N=64; SBDF4 entre pasos)</div>
        <Dumbbell rows={rows} width={640} rowH={30} labelW={118} tol={0.3} />
        <DumbbellKey measured="medido (capa interna)" tol={0.3} />
      </Col>
    </Frame>
  )
}
