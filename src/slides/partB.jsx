import { useMemo, useState } from 'react'
import Slide from './Slide.jsx'
import Plot, { PALETTE } from '../components/Plot.jsx'
import { M, F } from '../components/Math.jsx'
import StabilityExplorer from '../components/StabilityExplorer.jsx'
import stab from '../data/stability.json'
import { eigs, cauchy, fitSlope } from '../data/index.js'

export function Stiffness() {
  const R = eigs.res
  const keys = [['d2|galerkin', 'ν∂ₓₓ Galerkin'], ['d2|tau', 'ν∂ₓₓ tau'], ['d2|collocation', 'ν∂ₓₓ colocación'], ['d1|galerkin', '−∂ₓ Galerkin'], ['d1|tau', '−∂ₓ tau'], ['d1|collocation', '−∂ₓ colocación'], ['fourier|k1', 'Fourier ∂ₓ'], ['fourier|k2', 'Fourier ∂ₓₓ'], ['fourier|k3', 'Fourier ∂ₓₓₓ']]
  const series = keys.map(([k, n], i) => ({ name: n, x: R[k].N, y: R[k].rho, color: PALETTE[i % PALETTE.length], dash: k.startsWith('d1') ? '6 3' : k.startsWith('fourier') ? '2 3' : '' }))
  return (
    <Slide kicker="3 · Del espacio al tiempo" title="Método de líneas y rigidez">
      <div className="col" style={{ width: 430 }}>
        <div className="card"><h3>Semidiscretización</h3>
          <F t="\dot{\mathbf s}=A\mathbf s+\mathbf g(\mathbf s,t)" />
          <p className="small">El paso explícito estable cumple <M t="\Delta t\,\rho(A)\lesssim c_{\rm esq}" />. Si <M t="\rho(A)\sim N^{q}" />, entonces <M t="\Delta t\sim N^{-q}" />: aumentar N para ganar precisión espacial multiplica el costo temporal.</p></div>
        <div className="card"><h3>Escalamientos medidos</h3>
          <table className="small tt"><thead><tr><th>operador</th><th className="num">pendiente ρ vs N</th></tr></thead>
            <tbody>{keys.map(([k, n]) => <tr key={k}><td>{n}</td><td className="num">{(R[k].slope_last ?? R[k].slope).toFixed(2)}</td></tr>)}</tbody></table></div>
        <p className="tiny">Legendre: ∼N⁴ y ∼N² (tendencia a los valores teóricos). Fourier: N, N², N³ (k<sub>máx</sub>=N/2−1 hace la pendiente medida algo mayor: 1.06, 2.12, 3.18). Fuente: <code>e2_eigs.py</code> (pendiente en los últimos puntos).</p>
      </div>
      <div className="col grow"><Plot series={series} xlog ylog width={740} height={470} xlabel="N" ylabel="ρ(A) (radio espectral)" title="Radio espectral en función de N" /></div>
    </Slide>
  )
}

export function Spectra() {
  const [op, setOp] = useState('d2')
  const ms = [['galerkin', 'Galerkin'], ['tau', 'tau'], ['collocation', 'colocación LGL'], ['chebcol', 'Chebyshev']]
  const series = ms.map(([m, n], i) => {
    const e = stab.operators[`${op}|${m}`]
    if (op === 'd2') { const a = e.re.map((r) => Math.abs(r)).sort((u, v) => u - v); return { name: `${n} (ρ=${e.rho.toExponential(1)})`, x: a.map((_, k) => k + 1), y: a, color: PALETTE[i] } }
    return { name: `${n} (ρ=${e.rho.toExponential(1)})`, x: e.re, y: e.im, color: PALETTE[i] }
  })
  const maxRe = ms.map(([m]) => Math.max(...stab.operators[`${op}|${m}`].re))
  const maxIm = ms.map(([m]) => Math.max(...stab.operators[`${op}|${m}`].im.map(Math.abs)))
  const isD2 = op === 'd2'
  return (
    <Slide kicker="3 · Del espacio al tiempo" title="Espectros de los operadores y los eigenvalores espurios de tau">
      <div className="col grow">
        <div className="controls"><button className={'btn ' + (isD2 ? 'on' : '')} onClick={() => setOp('d2')}>ν∂ₓₓ (Dirichlet)</button><button className={'btn ' + (!isD2 ? 'on' : '')} onClick={() => setOp('d1')}>−∂ₓ (condición de entrada)</button><span className="tiny">N=32; clic en la leyenda oculta una serie</span></div>
        {isD2 ? <Plot series={series} ylog width={700} height={430} xlabel="índice k (eigenvalores ordenados por |λ|)" ylabel="|λₖ| = −Re λₖ" title="Espectro de ν∂ₓₓ (todos reales negativos), N=32" points markers />
          : <Plot series={series} width={700} height={430} xlabel="Re λ" ylabel="Im λ" points markers title="Espectro de −∂ₓ en el plano complejo, N=32" xlim={[-30, 1]} />}
      </div>
      <div className="col" style={{ width: 460 }}>
        <div className="card"><h3>Lectura</h3>
          <ul className="small">
            {isD2 ? <>
              <li>Todos los eigenvalores son reales y negativos; solo los ≈2N/π más bajos son exactos, el resto <b>no converge</b> y fija la rigidez.</li>
              <li><b>Tau:</b> mismo espacio que Galerkin pero residuo en filas: ρ ≈ <b>{(stab.operators['d2|tau'].rho / stab.operators['d2|galerkin'].rho).toFixed(1)}×</b> el de Galerkin en N=32 ⇒ Δt<sub>máx</sub> de RK4 ≈ {(stab.operators['d2|galerkin'].dtmax.rk4 / stab.operators['d2|tau'].dtmax.rk4).toFixed(1)}× menor.</li>
              <li>Chebyshev: ρ ≈ {(stab.operators['d2|chebcol'].rho / stab.operators['d2|collocation'].rho).toFixed(2)}× el de LGL.</li></> : <>
              <li>Galerkin/colocación quedan casi sobre el eje imaginario (poca disipación): sufren los esquemas cuya región no contiene el eje imaginario (AB2) o excluye su tramo cercano al origen (BDF3/4).</li>
              <li><b>Tau:</b> espectro fuertemente amortiguado (máx Re λ = {Math.max(...stab.operators['d1|tau'].re).toFixed(1)} frente a {Math.max(...stab.operators['d1|galerkin'].re).toFixed(3)} en Galerkin) con un ramal casi vertical.</li></>}
            <li>No aparecen eigenvalores con Re λ&gt;0 ni complejos espurios inestables en tau (condiciones de frontera eliminadas): su desventaja es de <b>constante</b> (rigidez), no de signo.</li>
          </ul></div>
        <div className="card" style={{ borderColor: 'var(--warn)' }}><p className="small">Tau, Chebyshev y la advección dan operadores no normales (Galerkin y LGL en difusión son autoadjuntos en L²): el espectro no basta para predecir transitorios. Aquí se usa el criterio de eigenvalores; el límite de RK4 en calor se <b>verificó por simulación con N=16</b> (no en el N=32 de esta figura): a 0.95·Δt₀ decae y a 1.05·Δt₀ explota (colocación, Galerkin y tau; <code>dtmax.json: check</code>).</p></div>
      </div>
    </Slide>
  )
}

export function Families() {
  const rows = [
    ['RK4', 'explícito 1 paso', '4', 'Real ≈ −2.78; imag ±2.83i (clásico)', '4 evaluaciones; sin solver', 'Advección (Legendre/Fourier); no para difusión de N grande'],
    ['SSP-RK3', 'explícito 1 paso', '3', 'Real −2.51 (clásico)', '3 evaluaciones', 'Hiperbólicas con limitadores (teoría)'],
    ['AB2 / AB3', 'explícito multipaso', '2 / 3', 'Región pequeña (AB3 real −6/11; AB2 no contiene el eje imaginario)', '1 evaluación por paso', 'Poco recomendado aquí (Δt máx. menor)'],
    ['CN/AB2', 'IMEX multipaso', '2', 'A-estable en lo lineal', '1 solve', 'Difusión + no lineal suave'],
    ['SBDF2/3/4', 'IMEX multipaso (BDF + extrapolación)', '2/3/4', 'BDF2 A-estable; BDF3/4 A(α): 86°, 73° (clásico)', '1 solve (factorización reutilizada)', 'Burgers/difusión con Legendre'],
    ['CN/RK3 (SMR)', 'IMEX-RK 3 subpasos', '2 (hasta 3 en no lineal)', 'Parte implícita CN', '3 solves/paso', 'Canal, reacción-difusión'],
    ['ARS(2,2,2)', 'IMEX-RK', '2', 'Implícito L-estable', '2 solves', 'Reacción-difusión'],
    ['ARS(4,4,3)', 'IMEX-RK', '3 (medido)', 'Implícito, γ=1/2', '4 solves', 'Reacción-difusión, KdV'],
    ['ARK4(3)6L[2]SA (Kennedy–Carpenter)', 'IMEX-RK, ESDIRK implícito', '4 (medido); 2.1 con λ=1000', 'Implícito L-estable, rígidamente preciso', '5 solves', 'KdV, Burgers, reacción-difusión'],
    ['IFRK4', 'factor integrante + RK4', '4', 'Exacto en la parte lineal', 'e^{ΔtA}: diagonal/precálculo', 'Fourier (KdV, advección)'],
    ['ETDRK4', 'exponencial (Cox–Matthews)', '4 (2.8 en rigidez extrema)', 'Exacto en lo lineal', 'φₖ(ΔtA): O(N³) si A es densa', 'Fourier; Legendre con N≲100'],
    ['Gauss-2 / Radau-5', 'IRK de colocación', '4 / 5', 'A-estable / L-estable', 'sistema acoplado (s·n)', 'Lineales (aquí); rigidez fuerte'],
    ['SDC (Lobatto M=4, K=4)', 'corrección diferida', '≈K (≤2M−2)', 'depende del barrido implícito', 'K·(M−1) solves', 'Orden alto configurable'],
    ['Espacio-tiempo (Chebyshev en t)', 'global', 'espectral en t', 'sin restricción de paso', 'un sistema de tamaño (Nₜ+1)·n', 'Lineales con pocos “pasos”'],
  ]
  return (
    <Slide kicker="4 · Integradores" title="Familias de esquemas: orden, estabilidad, costo y pareja ideal">
      <div className="col grow">
        <div className="card" style={{ padding: 0, overflow: 'auto' }}>
          <table className="small tt"><thead><tr><th>Esquema</th><th>Tipo</th><th>Orden</th><th>Estabilidad</th><th>Costo/paso</th><th>Mejor pareja (según los experimentos)</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td><td>{r[4]}</td><td>{r[5]}</td></tr>)}</tbody></table>
        </div>
        <div className="tiny">“(clásico)” = dato de la teoría (Hairer–Wanner, Butcher); el resto está medido en este proyecto. ARK4(3)6L[2]SA: tablas transcritas del informe NASA/TM-2001-211038 y validadas (sumas de filas exactas, orden 4 medido). Los órdenes de la tabla se verifican con el problema de Cauchy de la diapositiva siguiente.</div>
      </div>
    </Slide>
  )
}

export function StabSlide() {
  return (
    <Slide kicker="4 · Integradores" title="Regiones de estabilidad × eigenvalores: ¿qué Δt aguanta cada pareja?">
      <div className="col grow"><StabilityExplorer />
        <div className="small muted">Mueve Δt: cuando algún Δt·λᵢ sale de la región, el esquema explota (rojo). Pruebe tau + RK4 en ν∂ₓₓ, o BDF3/4 + advección periódica (eigenvalores sobre el eje imaginario).</div></div>
    </Slide>
  )
}

const PROBS = Object.keys(cauchy.cauchy)
const ODE_TXT = {
  [PROBS[0]]: "y′=−λ(y−cos t)−sin t, y(0)=1 (exacta cos t), λ=1",
  [PROBS[1]]: "mismo problema con λ=1000: rígido; la solución cos t es suave pero la rigidez hace explotar a los explícitos",
  [PROBS[2]]: "y′=[[0,−ω],[ω,0]]y, ω=10: oscilador puro, eigenvalores ±iω (ejercicio para el eje imaginario)",
  [PROBS[3]]: "y′=−10y−y², y(0)=1 (exacta por Bernoulli): no lineal con parte lineal rígida",
}
export function Cauchy() {
  const [p, setP] = useState(PROBS[0])
  const r = cauchy.cauchy[p]
  const T = p.startsWith('y') ? 1 : 2
  const steps = [10, 20, 40, 80, 160, 320, 640]
  const names = Object.keys(r)
  const series = names.map((n, i) => ({ name: `${n}  (p≈${Number.isFinite(r[n].order) ? r[n].order.toFixed(1) : '—'})`, x: steps.map((s) => T / s), y: r[n].err.map((e) => (e === null || e > 1e3 ? NaN : Math.max(e, 1e-16))), color: PALETTE[i % PALETTE.length], dash: i >= 10 ? '5 3' : '' }))
  return (
    <Slide kicker="4 · Integradores" title="Problema de Cauchy resuelto con todos los esquemas">
      <div className="col" style={{ width: 340 }}>
        <div className="card"><h3>Problema</h3>
          <select value={p} onChange={(e) => setP(e.target.value)} style={{ width: '100%' }}>{PROBS.map((k) => <option key={k} value={k}>{k}</option>)}</select>
          <p className="small" style={{ marginTop: 8 }}>{ODE_TXT[p]}</p></div>
        <div className="card"><h3>Qué mirar</h3>
          <ul className="small">
            <li>Pendientes = órdenes observados (en la leyenda). Coinciden con la teoría en los no rígidos: RK4 4, SSP-RK3 3, AB3 3, CN/SBDF2 2, SBDF3 3, SBDF4 4, ARS(4,4,3) 3, ARK4(3)6L 4, Gauss-2 4, Radau-5 5, SDC ≈4.</li>
            <li><b>λ=1000</b>: RK4, SSP-RK3 y AB3 explotan (sin curva); IFRK4 no explota pero su error solo baja a ≈10⁻² con 640 pasos; <b>reducción de orden</b> en ARS (1.5–1.7), ARK4(3)6L (2.1), ETDRK4 (2.8), Radau-5 (3.2) y SDC (1.6); CN, SBDF2–4 y Gauss-2 conservan su orden.</li>
            <li><b>Oscilador</b>: IFRK4 y ETDRK4 son exactos (error de redondeo, sin pendiente); los esquemas de orden 2 (CN, SBDF2, ARS(2,2,2), CN/RK3) son los más imprecisos.</li>
          </ul></div>
        <p className="tiny">Fuente: <code>e11_cauchy.py</code>; ajuste en los últimos ≤4 puntos con error en (10⁻¹², 0.1).</p>
      </div>
      <div className="col grow"><Plot series={series} xlog ylog ylim={[1e-15, 10]} width={820} height={470} xlabel="Δt" ylabel="error en t=T" title={p} /></div>
    </Slide>
  )
}

export function Orders() {
  const sch = ['rk4', 'ssprk3', 'ab3', 'cn', 'sbdf2', 'sbdf3', 'sbdf4', 'cnrk3', 'ars222', 'ars443', 'ark46', 'ifrk4', 'etdrk4', 'gauss2', 'radau5', 'sdc']
  const theo = { rk4: 4, ssprk3: 3, ab3: 3, cn: 2, sbdf2: 2, sbdf3: 3, sbdf4: 4, cnrk3: 2, ars222: 2, ars443: 3, ark46: 4, ifrk4: 4, etdrk4: 4, gauss2: 4, radau5: 5, sdc: 4 }
  const cols = PROBS
  const cell = (r, s) => (r[s] === undefined ? '' : Number.isFinite(r[s].order) ? r[s].order.toFixed(1) : '—')
  return (
    <Slide kicker="4 · Integradores" title="Debate del orden: clásico frente a rígido">
      <div className="col" style={{ width: 760 }}>
        <div className="card" style={{ padding: 0, overflow: 'auto' }}>
          <table className="small"><thead><tr><th>esquema</th><th className="num">teórico</th>{cols.map((c, i) => <th key={c} className="num" style={{ fontSize: 14 }}>{['PR λ=1', 'PR λ=1000', 'oscilador', 'no lineal'][i]}</th>)}</tr></thead>
            <tbody>{sch.map((s) => <tr key={s}><td><b>{s}</b></td><td className="num">{theo[s]}</td>{cols.map((c) => { const v = cell(cauchy.cauchy[c], s); const n = parseFloat(v); const bad = Number.isFinite(n) && Math.abs(n - theo[s]) > 0.45; return <td key={c} className="num" style={{ color: bad ? 'var(--bad)' : undefined, fontWeight: bad ? 650 : 400 }}>{v}</td> })}</tr>)}</tbody></table>
        </div>
        <div className="tiny">“—”: sin pendiente (explosión o error en el piso de redondeo). Rojo: se aparta ≥0.45 del orden teórico. CN/RK3 (SMR) es de orden 2 global; en los PDE no lineales se midió 2–3 según el problema.</div>
      </div>
      <div className="col grow">
        <div className="card"><h3>Tres notas para el debate</h3>
          <ul className="small">
            <li><b>Orden clásico</b> (Δt→0 con λΔt→0) se recupera en todos los esquemas no rígidos.</li>
            <li><b>Orden rígido</b> (λΔt grande; el ajuste usa los 4 últimos puntos, con λΔt≈3–25): el <i>stage order</i> manda. Con λ=1000 ARS(4,4,3) cae a ≈1.7, SDC a ≈1.6 y ETDRK4 a ≈2.8; los multipaso (SBDF3/4) y Gauss-2 mantienen su orden en este problema.</li>
            <li>Para PDEs espectrales no hace falta orden rígido alto: lo importante es que el error temporal quede <b>por debajo del espacial</b> (≈10⁻¹¹ con N≈16 en los problemas de prueba de Legendre; KdV necesita N≈256) con pocos pasos.</li>
            <li>Conclusión práctica: orden ≥ 4 solo vale si la estabilidad lo permite con Δt razonable.</li>
          </ul></div>
      </div>
    </Slide>
  )
}

export function SpaceTime() {
  const st = cauchy.spacetime.heat_spacetime
  const ts = cauchy.spacetime.heat_stepping
  const names = Object.keys(ts)
  const cl = (e) => (e === null || !Number.isFinite(e) ? NaN : Math.max(e, 1e-17))
  const s1 = [{ name: 'espacio-tiempo (Chebyshev en t)', x: st.Nt, y: st.err.map(cl), color: '#111' }]
  const s2 = [...names.map((n, i) => ({ name: n, x: ts[n].time, y: ts[n].err.map(cl), color: PALETTE[i % PALETTE.length] })), { name: 'espacio-tiempo', x: st.time, y: st.err.map(cl), color: '#111', width: 3 }]
  return (
    <Slide kicker="4 · Integradores" title="Otras ideas: SDC y colocación espectral en el tiempo">
      <div className="col" style={{ width: 360 }}>
        <div className="card"><h3>Espacio-tiempo</h3>
          <p className="small">Colocación de Chebyshev también en <M t="t\in[0,T]" />: un único sistema <M t="(D_t\otimes I-I\otimes A)Y=F" /> con la condición inicial como fila. Convergencia <b>exponencial en Nₜ</b>: llega al piso espacial (≈10⁻¹¹) con Nₜ≈12.</p></div>
        <div className="card"><h3>SDC (IMEX, Lobatto M=4)</h3>
          <p className="small">Cada barrido sube un orden hasta 2M−2; medido: K=4 → ≈4 sin rigidez (3.95/4.02), 1.6 con λ=1000 (reducción de orden).</p></div>
        <div className="card" style={{ borderColor: 'var(--warn)' }}><p className="small"><b>Límites:</b> aquí, calor lineal (Galerkin N=16); la versión no lineal con Newton global (Burgers, Allen–Cahn) está en otra diapositiva. Tiempos de Python a tamaño minúsculo: léanse como órdenes de magnitud.</p></div>
      </div>
      <div className="col grow" style={{ flexDirection: 'row' }}>
        <Plot series={s1} ylog width={380} height={330} xlabel="Nₜ" ylabel="error L² en T" title="Convergencia espectral en t" ylim={[1e-13, 1]} />
        <Plot series={s2} xlog ylog width={440} height={330} xlabel="tiempo (s)" ylabel="error L² en T" title="Trabajo–precisión (calor)" legend />
      </div>
    </Slide>
  )
}
