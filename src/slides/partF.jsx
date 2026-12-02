import Slide from './Slide.jsx'
import { M, F } from '../components/Math.jsx'

const Y = ({ children }) => <span className="ok">✔ {children}</span>
const N = ({ children }) => <span className="bad">✘ {children}</span>
const P = ({ children }) => <span className="warn">≈ {children}</span>
const V = { core: ['Núcleo', '#1d7a46'], cond: ['Condicional', '#9a6a00'], out: ['Descartar', '#b3261e'] }
const Tag = ({ k }) => <span className="pill" style={{ background: V[k][1] }}>{V[k][0]}</span>

export function Requirements() {
  const rows = [
    ['Legendre/Chebyshev: ρ(∂ₓₓ) ∼ N⁴ (medido 3.9–3.97); Chebyshev–tau ≈ 11× LGL', 'Un explícito exige Δt ∼ N⁻⁴ (RK4 a N=64, ν=1: ≈6·10⁻⁶). La parte difusiva no puede ir explícita', 'Implícito (A- o L-estable) o exacto en L'],
    ['ρ(∂ₓ) ∼ N² (≈2.0)', 'Δt ∼ N⁻²: explícito razonable en advección', 'RK4 / SSP-RK3 admisibles; AB2 no (no contiene el eje imaginario)'],
    ['Fourier: ∂ₓₓₓ ∼ N³, espectro sobre el eje imaginario', 'La región de estabilidad debe contener el eje imaginario hasta Δt·ρ, o L debe integrarse exactamente', 'IFRK4/ETDRK4 o IMEX-RK con parte implícita A/L-estable; BDF3/4 (inestables en 0<|Im z|<1.9 / 4.7) y AB3 fallan (KdV N=128: explotan a Δt=0.01)'],
    ['Error espacial ≈ 10⁻¹¹ con N ≈ 16 (problemas de prueba de Legendre; KdV pide N≈256)', 'El error temporal decide: a 10⁻⁹ casi desaparecen los de orden 2 (solo CN/RK3, en Burgers y Allen–Cahn); a 10⁻⁷ algún esquema de orden 2 llega en 5 de 7 problemas', 'Orden en PDE 3–4 con Δt razonable'],
    ['Tau, en difusión: ρ ≈4× colocación y 3.5–3.8× Galerkin (N=32–64); sin eigenvalores con Re λ>0', 'Desventaja de constante, no de signo (en advección Legendre–tau es ≈3× menos rígido)', 'Con implícito/exponencial el factor deja de importar; con RK4 en difusión no'],
    ['Estructura: diagonal (Fourier), banda (Shen), densa', 'Costo de pre-cálculo: φₖ(ΔtA) es O(N³) en denso; banda gana ≈170×/paso a N=4096', 'ETDRK4 en Fourier o Legendre con N ≲ 100; IMEX con LU banda a N grande'],
    ['No normalidad: tau, Chebyshev y advección (Legendre–Galerkin y LGL en difusión son autoadjuntos en L²)', 'El espectro es necesario, no siempre suficiente', 'Verificar por simulación (hecho para RK4, calor N=16: 0.95·Δt₀ / 1.05·Δt₀)'],
  ]
  return (
    <Slide kicker="8 · Síntesis" title="Del análisis espectral a los requisitos del integrador">
      <div className="col grow">
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="tt"><thead><tr><th style={{ width: 330 }}>Hallazgo espectral (medido)</th><th>Consecuencia para el tiempo</th><th style={{ width: 330 }}>Exigencia sobre el esquema</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table>
        </div>
        <div className="card" style={{ borderColor: 'var(--accent)', borderWidth: 2 }}>
          <h3>Cinco criterios de selección derivados</h3>
          <p className="mid" style={{ margin: 0 }}><b>C1</b> trata la rigidez lineal sin Δt∼N⁻⁴ · <b>C2</b> orden ≥ 3 medido en PDE · <b>C3</b> estable sobre el eje imaginario (dispersión) · <b>C4</b> no pierde orden en la capa de Burgers (ν=0.01) · <b>C5</b> pre-cálculo y costo por paso acordes a la estructura del operador.</p>
        </div>
      </div>
    </Slide>
  )
}

export function Funnel() {
  const R = [
    ['RK4', <N>Δt∼N⁻⁴</N>, '4.0', <Y>Δt≤2.5·10⁻³</Y>, <N>inestable</N>, 'ninguno', 'cond', 'solo advección, N chico'],
    ['SSP-RK3', <N>Δt∼N⁻⁴</N>, '3.0', '—', '—', 'ninguno', 'out', 'casi siempre detrás de RK4'],
    ['AB2 / AB3', <N>región pequeña</N>, '2–3', <N>explota</N>, '—', 'ninguno', 'out', 'AB3 3–5× menor Δt que RK4; AB2 36× (N=32) a 92× (N=64) en advección (no contiene el eje imaginario); por evaluación de f, en difusión rinden como RK4'],
    ['CN/AB2', <Y>implícito</Y>, '2.0', '—', <Y>2.00</Y>, 'LU', 'cond', 'robusto, orden 2'],
    ['SBDF2', <Y>implícito</Y>, '2.0', '—', <Y>2.01</Y>, 'LU', 'cond', 'barato; falta orden'],
    ['SBDF3', <Y>implícito</Y>, '3.0', <N>Δt≥0.02, err 0.3–0.5</N>, <Y>3.02</Y>, 'LU', 'core', 'Burgers/difusión'],
    ['SBDF4', <Y>implícito</Y>, '4.0', <N>explota</N>, <Y>4.0*</Y>, 'LU + arranque', 'cond', 'no dispersivo'],
    ['CN/RK3', <Y>implícito</Y>, '2.0', <Y>2.4·10⁻³</Y>, <Y>2.13</Y>, 'LU', 'cond', 'orden 2 en PDE'],
    ['ARS(2,2,2)', <Y>implícito</Y>, '2.0', '—', <Y>1.99</Y>, 'LU', 'out', 'orden 2; ARS(4,4,3) da orden 3 con el mismo tipo de resoluciones (no medido en el ranking)'],
    ['ARS(4,4,3)', <Y>L-estable</Y>, '3.0', <Y>2.0·10⁻⁵</Y>, <Y>2.97</Y>, 'LU', 'core', 'reacción, KdV, Burgers'],
    ['ARK4(3)6L', <Y>L-estable</Y>, '4.0', <Y>5.3·10⁻⁵</Y>, <Y>3.92</Y>, 'LU ×5', 'core', 'orden 4 en choque'],
    ['IFRK4', <Y>exacto</Y>, '4.0', <Y>7.1·10⁻⁴</Y>, <P>2.97</P>, 'e^{ΔtA}', 'core', 'Fourier'],
    ['ETDRK4', <Y>exacto</Y>, '4.0', <Y>1.4·10⁻⁴</Y>, <Y>4.00</Y>, 'φₖ: diag gratis; denso O(N³)', 'core', 'Fourier, Legendre N≲100'],
    ['Gauss-2 / Radau-5', <Y>implícito</Y>, 'lineal', '—', '—', 'sistema acoplado', 'cond', 'solo lineal aquí'],
    ['SDC / espacio-tiempo', <Y>implícito</Y>, '4 / espectral', '—', <P>SDC 1.6 (rígido)</P>, 'SDC ≈8× Radau-5 (calor N=16); ST O((Nₜn)³)', 'cond', 'alta precisión, tol. muy baja'],
  ]
  return (
    <Slide kicker="8 · Síntesis" title="Embudo de selección: 17 esquemas (+ espacio-tiempo) frente a los criterios">
      <div className="col grow">
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="tt" style={{ fontSize: 13 }}><thead><tr><th>Esquema</th><th>C1 rigidez lineal</th><th className="num">C2 orden PDE</th><th>C3 KdV (error a Δt=0.01)</th><th className="num">C4 choque</th><th>C5 pre-cálculo</th><th>Veredicto</th><th>Dónde</th></tr></thead>
            <tbody>{R.map((r) => <tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td className="num">{r[2]}</td><td>{r[3]}</td><td className="num">{r[4]}</td><td>{r[5]}</td><td><Tag k={r[6]} /></td><td className="muted">{r[7]}</td></tr>)}</tbody></table>
        </div>
        <div className="tiny">Valores medidos en este proyecto (órdenes: choque ν=0.01, N=64; KdV N=128 con T=4: error L²). *SBDF4: 4.0 entre pasos; el ajuste global da 3.66 por un último punto en el piso ≈10⁻¹¹. “—” = no medido en ese problema. El veredicto es un juicio sobre esos datos, no un teorema.</div>
      </div>
    </Slide>
  )
}

export function Choice() {
  const card = (k, title, items) => (
    <div className="card" style={{ borderColor: V[k][1] }}><h3 style={{ color: V[k][1] }}>{title}</h3><ul className="small">{items.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
  )
  return (
    <Slide kicker="8 · Síntesis" title="Elección: qué esquemas valen la pena y con qué base espacial">
      <div className="col" style={{ width: 390 }}>
        {card('core', 'Núcleo (usar)', [
          <span><b>ETDRK4</b>: Fourier (L diagonal) y Legendre con N≲100; 1.º o 2.º en KdV a igual error (1.º en 3 de 4 tolerancias; ARS(4,4,3) 1.º a 10⁻⁴).</span>,
          <span><b>IFRK4</b>: Fourier, más simple; el único que pierde orden en la capa de Burgers (4→≈3).</span>,
          <span><b>ARS(4,4,3)</b> y <b>ARK4(3)6L</b>: colocación/Galerkin con difusión o reacción; orden 3–4 en choque.</span>,
          <span><b>SBDF3</b>: Burgers y difusión sin dispersión.</span>,
        ])}
      </div>
      <div className="col" style={{ width: 390 }}>
        {card('cond', 'Condicional (solo si…)', [
          <span><b>RK4</b>: advección con N pequeño; con difusión Δt∼N⁻⁴.</span>,
          <span><b>SBDF2, CN/AB2, CN/RK3</b>: robustos pero de orden 2; sirven si tol ≳ 10⁻⁵.</span>,
          <span><b>SBDF4</b>: no dispersivo; conserva el orden 4 en la capa de Burgers (inestable en KdV N=128).</span>,
          <span><b>Radau-5 / Gauss-2</b>: lineales. <b>SDC, espacio-tiempo</b>: tolerancias muy bajas, costo alto.</span>,
        ])}
        {card('out', 'Descartar', [
          <span><b>AB2/AB3</b> (región mínima), <b>SSP-RK3</b> (casi siempre detrás de RK4 fuera de limitadores), <b>ARS(2,2,2)</b> (orden 2; ARS(4,4,3) da orden 3 con el mismo tipo de resoluciones; no medido en el ranking); <b>tau + RK4</b> en difusión.</span>,
        ])}
      </div>
      <div className="col grow">
        <div className="card" style={{ borderColor: 'var(--accent)', borderWidth: 2 }}><h3>Parejas recomendadas</h3>
          <table className="tt"><thead><tr><th>Caso</th><th>Espacial</th><th>Temporal</th></tr></thead><tbody>
            <tr><td>Periódico (KdV, AC, advección)</td><td>Fourier</td><td>ETDRK4 · IFRK4</td></tr>
            <tr><td>Difusión/reacción, Dirichlet</td><td>Colocación o Galerkin (Legendre/Chebyshev)</td><td>ARS(4,4,3) · ARK4(3)6L · SBDF3</td></tr>
            <tr><td>Burgers viscosa / choque</td><td>Colocación N≈100–190</td><td>ARK4(3)6L · ARS(4,4,3) (ETDRK4 solo si N≲100: φₖ densa)</td></tr>
            <tr><td>Advección con entrada</td><td>Colocación</td><td>RK4 · Radau-5 (lineal)</td></tr>
            <tr><td>N grande, estructura</td><td>Galerkin–Shen (banda)</td><td>IMEX con LU banda</td></tr>
          </tbody></table></div>
        <div className="card" style={{ borderColor: 'var(--warn)' }}><p className="small" style={{ margin: 0 }}><b>Evitar:</b> tau + RK4 en difusión, Chebyshev–tau con explícitos (ρ 11× en difusión). La base espacial cambia la constante del Δt, no la clasificación temporal.</p></div>
      </div>
    </Slide>
  )
}
