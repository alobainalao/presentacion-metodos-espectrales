import Slide from './Slide.jsx'
import Anim from '../components/Anim.jsx'
import { M, F } from '../components/Math.jsx'
import stab from '../data/stability.json'
import { anim, timeOrder } from '../data/index.js'

const V = { rec: ['Recomendada', 'var(--ok)'], cond: ['Condicional', 'var(--warn)'], bad: ['Evitar', 'var(--bad)'] }
const Verdict = ({ k }) => <span className="pill" style={{ background: V[k][1] }}>{V[k][0]}</span>

export function DebateMatrix() {
  const rows = [
    ['Fourier + ETDRK4 / IFRK4', 'Lineal exacto: sin límite de Δt por la parte lineal', 'Un exponencial 1.º o 2.º en error/costo en KdV y advección Fourier (medido)', 'Φₖ diagonales: ≈gratis', 'rec', 'Solo problemas periódicos'],
    ['Legendre/Cheb colocación + SBDF3–4, CN/RK3, ARS(4,4,3)', 'Δt 20–160× el de RK4 en Burgers (SBDF4 ≈20×, SBDF3 ≈70×, CN/RK3 ≈160×; ν=0.1, N=32); SBDF3, ARS(4,4,3), ARK4(3)6L estables con Δt=10⁻² donde RK4 explota (ν=0.01, N=64)', 'Orden 2 (CN/RK3) a 4 (SBDF4)', '1 LU (reutilizable); densa en N≲256', 'rec', 'BDF3/4 pierden estabilidad cerca del eje imaginario'],
    ['Galerkin (Shen) + IMEX', 'Igual que colocación (mismo ρ)', 'Mismo que colocación', 'Matrices banda: con la implementación general (e5) no se veía; con solvers banda 5× por paso a N=256', 'cond', 'Ventaja verificada en el núcleo lineal (171× por paso, N=4096)'],
    ['Legendre + ETDRK4', 'Sin límite lineal', 'Entre los 3 primeros a 10⁻⁹ en los 4 problemas de Legendre (N=16)', 'φₖ: O(N³) → 23–61 s en N=256', 'cond', 'Conveniente si N≲100 y Δt constante'],
    ['Legendre/Cheb colocación + RK4 (advección)', 'Δt∼N⁻²: razonable', 'Orden 4', '4 matvecs, sin solver', 'cond', 'Hasta N moderado'],
    ['Legendre/Cheb colocación + RK4 (difusión, Burgers viscosa)', 'Δt∼N⁻⁴: 6·10⁻⁶ en N=64 (ν=1)', 'Orden 4 pero con ≥10⁵ pasos', 'Barato por paso, caro en total', 'bad', 'Animación 2'],
    ['Tau + RK4 (difusión)', 'En difusión ρ ≈4× colocación y 3.5–3.8× Galerkin (N=32–64) ⇒ Δt máx menor en ese factor', '—', '—', 'bad', 'Explota con Δt=5·10⁻⁵ donde colocación no (animación 1)'],
    ['Cualquiera + AB2 / AB3', 'Δt máx menor que RK4: AB3 3–5×; AB2 2.8× en difusión y 36–92× en advección (no contiene el eje imaginario)', 'Orden 2–3', '1 evaluación/paso', 'bad', 'Por evaluación de f rinden como RK4 en difusión; AB2 falla en advección/dispersión'],
    ['Fourier + SBDF4 / AB3 (KdV)', 'BDF4 excluye el tramo del eje imaginario cercano al origen (0<|Im z|<4.7), donde caen muchos Δt·λ de KdV (los de |λ|<470 con Δt=10⁻²); AB3 solo cubre hasta 0.72', '—', '—', 'bad', 'Explota con Δt=0.01 (animación 3)'],
  ]
  return (
    <Slide kicker="6 · Debate" title="Matriz de decisión: parejas espacial × temporal">
      <div className="col grow">
        <div className="card" style={{ padding: 0, overflow: 'auto' }}>
          <table className="small tt"><thead><tr><th style={{ width: 230 }}>Pareja</th><th>Estabilidad</th><th>Precisión / costo</th><th>Estructura</th><th>Veredicto</th><th>Nota</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td><td><Verdict k={r[4]} /></td><td>{r[5]}</td></tr>)}</tbody></table>
        </div>
        <div className="tiny">Todo lo “medido” proviene de <code>resultados/*.json</code>; los veredictos son juicios sobre esos datos para los problemas de este proyecto (suaves, 1D, N≤256), no teoremas.</div>
      </div>
    </Slide>
  )
}

function dtRatio(m, dt) {
  const e = stab.operators[`d2|${m}`]
  return dt / e.dtmax.rk4
}

export function AnimHeat() {
  return (
    <Slide kicker="7 · Animaciones" title="Mala combinación 1: tau + RK4 en difusión">
      <div className="col grow">
        <div className="small"><b>Problema:</b> <M t="u_t=u_{xx}" />, Dirichlet, pulso gaussiano, N=32, T=0.05. Δt<sub>máx</sub> (RK4, eigenvalores): colocación <b>{stab.operators['d2|collocation'].dtmax.rk4.toExponential(1)}</b> · tau <b>{stab.operators['d2|tau'].dtmax.rk4.toExponential(1)}</b>. Con Δt=5·10⁻⁵: colocación a {dtRatio('collocation', 5e-5).toFixed(2)}·Δt<sub>máx</sub> (estable); tau a {dtRatio('tau', 5e-5).toFixed(2)}·Δt<sub>máx</sub> (<span className="bad">inestable</span>). Δt=2·10⁻⁴ está fuera para todos. (Eigenvalores de N=32 con ν=1; ver diapositiva de estabilidad.)</div>
        <Anim id="heat" cols={3} panel={[392, 186]} showCharts={false} />
      </div>
    </Slide>
  )
}

export function AnimBurgers() {
  return (
    <Slide kicker="7 · Animaciones" title="Mala combinación 2: Burgers viscosa (Legendre, N=64)">
      <div className="col grow">
        <div className="small"><b>u<sub>t</sub>+u u<sub>x</sub>=0.01 u<sub>xx</sub></b>, u₀=−sin(πx). Estimación de RK4: ρ(ν∂ₓₓ)≈0.01·4.4·10⁵≈4.4·10³ ⇒ Δt≲2.8/ρ≈6·10⁻⁴. Con Δt=10⁻² (≈16× ese límite; 25× el Δt=4·10⁻⁴ de la corrida estable) RK4 explota; los esquemas IMEX y ETDRK4 llegan a T=1 con el mismo Δt (tabla de diagnóstico). Tau+RK4 explota incluso con Δt=4·10⁻⁴.</div>
        <Anim id="burgers" pick={[0, 1, 2, 3, 4, 7]} cols={3} panel={[392, 186]} showCharts={false} />
      </div>
    </Slide>
  )
}

export function AnimKdv() {
  return (
    <Slide kicker="7 · Animaciones" title="KdV con Fourier: dos solitones que se cruzan">
      <div className="col grow">
        <div className="small"><b>u<sub>t</sub>+6u u<sub>x</sub>+u<sub>xxx</sub>=0</b> (en el código: u<sub>t</sub>=−u<sub>xxx</sub>−3(u²)<sub>x</sub>), N=128, x∈[−20,20], T=4. ρ≈k³máx≈10³ sobre el <b>eje imaginario</b> ⇒ RK4: Δt≲2.83/ρ (≈2.9·10⁻³). Con Δt=10⁻² explotan RK4, SBDF4 y AB3; IFRK4/ETDRK4 (parte lineal exacta) siguen el cruce con error 10⁻⁴–10⁻³.</div>
        <Anim id="kdv" pick={[0, 1, 2, 3, 6, 7]} cols={3} panel={[392, 186]} showCharts={false} />
      </div>
    </Slide>
  )
}

export function AnimAC() {
  return (
    <Slide kicker="7 · Animaciones" title="Allen–Cahn periódica: ¿cuándo basta con IMEX/ETD?">
      <div className="col grow">
        <div className="small"><b>u<sub>t</sub>=ε u<sub>xx</sub>+u−u³</b>, ε=0.01, Fourier N=128, T=20. ρ=εk²máx≈41 ⇒ RK4 exige Δt≲0.07. Con Δt=0.2 RK4 explota (a t≈2); SBDF2, ARS(4,4,3), IFRK4 y ETDRK4 reproducen la dinámica (satura a ±1 con dos interfaces estacionarias, sin engrosamiento) con Δt=0.2 (≈3× el límite de RK4, 0.07; 4× el Δt=0.05 de la corrida estable).</div>
        <Anim id="ac" cols={3} panel={[392, 186]} showCharts={false} />
      </div>
    </Slide>
  )
}

export function Diagnostics() {
  const all = ['heat', 'burgers', 'kdv', 'ac'].map((k) => anim[k])
  const L = ['Calor', 'Burgers', 'KdV', 'Allen–Cahn']
  const MN = { collocation: 'LGL', tau: 'tau', chebcol: 'Cheb', fourier: 'Fourier' }
  const Tab = ({ ids }) => (
    <table style={{ fontSize: 13.2 }}><thead><tr><th>caso</th><th>pareja</th><th className="num">Δt</th><th className="num">pasos</th><th>estado</th><th className="num">t final</th><th className="num">error vs ref.</th><th className="num">ms</th></tr></thead>
      <tbody>{ids.flatMap((i) => all[i].runs.map((r, j) => (
        <tr key={i + '-' + j}><td>{j === 0 ? <b>{L[i]}</b> : ''}</td><td>{MN[r.method]}+{r.scheme}</td><td className="num">{r.dt}</td><td className="num">{r.steps}</td>
          <td className={r.status === 'ok' ? 'ok' : 'bad'}>{r.status === 'ok' ? 'estable' : r.steps_done < r.steps ? 'explota' : 'contaminada'}</td>
          <td className="num">{r.t_end.toPrecision(3)}</td><td className="num">{r.err_final !== null && r.err_final < 1e5 ? r.err_final.toExponential(1) : '∞'}</td><td className="num">{(r.cpu_s * 1e3).toFixed(0)}</td></tr>)))}</tbody></table>
  )
  return (
    <Slide kicker="7 · Animaciones" title="Diagnóstico numérico de todas las corridas animadas">
      <div className="col grow">
        <div style={{ display: 'flex', gap: 14 }}>
          <div className="card" style={{ padding: 0, flex: 1, overflow: 'hidden' }}><Tab ids={[0, 1]} /></div>
          <div className="card" style={{ padding: 0, flex: 1, overflow: 'hidden' }}><Tab ids={[2, 3]} /></div>
        </div>
        <div className="tiny">Referencia: ETDRK4 con Δt = 5·10⁻⁶ (calor), 2·10⁻⁴ (Burgers), 5·10⁻⁴ (KdV), 0.01 (Allen–Cahn) sobre el mismo semidiscreto. “Explota” = |u|&gt;10¹⁰; “contaminada” = termina pero con error ≥10 % del máximo de la solución. Cada fila es una ejecución real de <code>integrators.run</code> (script <code>e12_animation_data.py</code>). Los ms de ETDRK4 incluyen el pre-cálculo de φₖ.</div>
      </div>
    </Slide>
  )
}

export function Recommendations() {
  const R = [
    ['Difusión / reacción-difusión (Dirichlet, Legendre o Chebyshev)', 'SBDF2–4, CN/RK3, ARS(4,4,3); ETDRK4 si N≲100; Radau-5 (lineal)', 'RK4/SSP-RK3/AB2/AB3 cuando ν·N⁴ es grande (Δt∼N⁻⁴); tau+RK4'],
    ['Advección con entrada (Legendre/Chebyshev)', 'RK4, SSP-RK3; Radau-5 lineal; ETDRK4', 'AB2; BDF3/4 en la parte lineal'],
    ['Burgers viscosa (Legendre/Chebyshev)', 'SBDF3, CN/RK3, ARS(4,4,3), ETDRK4', 'RK4 con Δt>6·10⁻⁴ (N=64, ν=0.01)'],
    ['Allen–Cahn (periódico, Fourier)', 'ETDRK4, IFRK4, ARS(4,4,3), SBDF2', 'RK4 con Δt>0.07 (ε=0.01, N=128)'],
    ['KdV / dispersivas (Fourier)', 'IFRK4, ETDRK4; ARS(4,4,3) y ARK4(3)6L (competitivos a 10⁻³–10⁻⁵); CN/RK3 si basta 10⁻³', 'RK4 con Δt>3·10⁻³, SBDF3/4 (N=128), AB3'],
    ['Advección periódica (Fourier)', 'IFRK4, ETDRK4 (exactos), RK4', 'SBDF3/4 (inestables en el tramo del eje imaginario cercano al origen)'],
    ['Lineales con N pequeño y tolerancia muy baja', 'Espacio-tiempo Chebyshev en t; Radau-5', '—'],
  ]
  return (
    <Slide kicker="8 · Conclusión" title="Delimitación: qué esquemas temporales combinan con espectrales">
      <div className="col grow">
        <div className="card" style={{ padding: 0, overflow: 'auto' }}>
          <table className="small roomy"><thead><tr><th style={{ width: 300 }}>Problema</th><th>Combinar con (apropiados)</th><th>Evitar</th></tr></thead>
            <tbody>{R.map((r) => <tr key={r[0]}><td><b>{r[0]}</b></td><td className="ok" style={{ fontWeight: 500 }}>{r[1]}</td><td className="bad" style={{ fontWeight: 500 }}>{r[2]}</td></tr>)}</tbody></table>
        </div>
        <div className="card"><h3>Criterio general</h3>
          <p className="small">Un esquema <b>combina</b> con una discretización espectral si (i) su región de estabilidad contiene <M t="\Delta t\,\sigma(A)" /> para un Δt que no se encoja como N⁻⁴; (ii) su orden permite que el error temporal quede bajo el espacial (≈10⁻¹¹ a N≈16 en los problemas de prueba de Legendre) con pocos pasos; (iii) su pre-cálculo (LU, φₖ) no domina el costo. La parte rígida debe ser implícita o exponencial; la no lineal, explícita y de orden coherente con el esquema.</p></div>
      </div>
    </Slide>
  )
}

export function Validation() {
  const ref = Math.max(...Object.values(timeOrder.refinfo))
  const items = [
    ['Órdenes teóricos recuperados', 'RK4 4, SSP-RK3 3, AB3 3, CN 2, SBDF2/3/4 2/3/4, ARS(2,2,2) 2, ARS(4,4,3) 3, Gauss-2 4, Radau-5 5 (tolerancia 0.25) — test automático'],
    ['Convergencia espectral', 'Los 4 métodos espaciales alcanzan <10⁻¹⁰ con N=24; DF 2.º orden con pendiente −2.00 ± 0.1'],
    ['Autovalores exactos', 'λ₁ de ∂ₓₓ en (−1,1) = −(π/2)² con error <10⁻⁸ en los 4 métodos'],
    ['Escalamiento de rigidez', 'N^4 y N^2 (Legendre/Chebyshev; pendiente en (3.8, 4.1) y (1.8, 2.1)) — test automático'],
    ['Criterio de estabilidad ≈ simulación', 'RK4: a 0.95Δt₀ decae y a 1.05Δt₀ explota (calor, N=16)'],
    ['Referencia temporal', `Autochequeo con la mitad de pasos: ≤ ${ref.toExponential(1)}`],
    ['Animaciones reproducibles', 'Una corrida buena y una mala se recomputan y coinciden con el JSON (estado; error dentro de 1.5 décadas)'],
    ['ARK4(3)6L y Chebyshev G/T', 'Sumas de filas exactas y orden 4 del tableau transcrito; eigenvalor −(π/2)² y calor exacto en Chebyshev–Galerkin y –tau'],
    ['Hechos clásicos', 'Límites de RK4/SSP-RK3/AB2/AB3 y ángulos de BDF3/4 recalculados (≤0.5°)'],
    ['Resultados de gran N, KdV, espacio-tiempo no lineal, choque', 'Chequeos sobre los JSON: cociente banda/densa >10³ en N=4096, ETDRK4 o ARS(4,4,3) 1.º en KdV a igual error (10⁻⁴, 10⁻⁵), Newton con error <10⁻¹⁰, órdenes de CN/SBDF3 en el choque'],
    ['Integridad de la instrumentación', 'El callback por paso no altera ningún resultado (comparación bit a bit en 6 esquemas)'],
  ]
  return (
    <Slide kicker="9 · Validación" title="Cómo se validó: 22 comprobaciones automáticas">
      <div className="col grow">
        <div className="card" style={{ padding: 0 }}>
          <table className="small roomy tight"><thead><tr><th style={{ width: 290 }}>Propiedad</th><th>Evidencia</th></tr></thead>
            <tbody>{items.map(([a, b]) => <tr key={a}><td><b>{a}</b></td><td>{b}</td></tr>)}</tbody></table>
        </div>
        <div className="card"><p className="small"><b>Reproducir:</b> <code>python3 codigo/tests_validacion.py</code> → “22/22 checks passed”. Los scripts e1…e17 regeneran cada figura y cada JSON de esta presentación; <code>build_site_data.py</code> los copia al proyecto React, así que gráficas y tablas salen directamente de los resultados. Las cifras citadas en el texto se copiaron de esos resultados (y un test las contrasta con los JSON); lo que no proviene de una medición se marca “(clásico)”, “(teoría)” o “estimación”.</p></div>
      </div>
    </Slide>
  )
}

export function Limits() {
  const rows = [
    ['ARK de Kennedy–Carpenter no implementados', 'ARK4(3)6L[2]SA implementado (tablas del informe NASA, validadas)', 'orden 4 medido; 2.1 con λ=1000; 3.9 en el choque', 'Solo ese esquema de la familia'],
    ['Chebyshev solo colocación', 'Chebyshev–Galerkin y –tau implementados; 6 discretizaciones comparadas', 'Chebyshev–tau es la más rígida (ρ 11× LGL); órdenes temporales idénticos', 'Solo 1D, bc Dirichlet/entrada'],
    ['Espacio-tiempo solo lineal', 'Newton global para Burgers y Allen–Cahn', 'error 10⁻¹¹ con Nₜ≈8–12, 4–6 iteraciones', 'N=16; costo O((Nₜn)³)'],
    ['N≤256 y Python; banda no verificable', 'N hasta 4096, mediana de 7, IQR; SuperLU/LAPACK', 'banda/densa: ≈8 000× en factorización, ≈170× por paso (N=4096)', 'PDE completa a N>256 solo para el kernel lineal'],
    ['Tiempos con ruido 2–3×', 'Mediana de 7 corridas con rango intercuartílico (IQR típico ≤10 %, máx. 30 %)', 'conclusiones sobre estructura sí son estables', 'Sigue siendo una sola máquina'],
    ['IFRK4/ETDRK4: ¿ganan en precisión por costo?', 'KdV a error igual (8 esquemas)', 'ETDRK4 1.º o 2.º en las 4 tolerancias (1.º en 3; ARS(4,4,3) 1.º a 10⁻⁴); a 10⁻⁶ RK4 queda a 7 %', 'Un solo problema dispersivo'],
    ['Sin choques ni capas', 'Burgers con capa interna (choque viscoso, ν=0.01)', 'conservan el orden 9 de 10 (SBDF4 4.0 entre pasos; CN/RK3 2.1, nominal 2); solo IFRK4 baja a ≈3', 'Capas de contorno y choques en Fourier sin estudiar'],
    ['Hechos clásicos «de teoría»', 'Recalculados numéricamente (e13)', 'coinciden (≤0.5°, ≤10⁻³)', '—'],
    ['Fuentes de memoria', 'Registros contrastados en línea: Shen, Minion, Gottlieb–Shu–Tadmor, Kennedy–Carpenter y los libros', 'Shu–Osher: solo año y DOI', 'Resto citado de memoria; textos completos no leídos'],
  ]
  return (
    <Slide kicker="9 · Validación" title="Límites anteriores: qué se cubrió y qué queda">
      <div className="col grow">
        <div className="card" style={{ padding: 0, overflow: 'auto' }}>
          <table className="small roomy tight"><thead><tr><th style={{ width: 210 }}>Límite declarado</th><th>Qué se hizo</th><th>Resultado</th><th style={{ width: 190 }}>Pendiente</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td>{r[2]}</td><td className="muted">{r[3]}</td></tr>)}</tbody></table>
        </div>
        <div className="tiny">Quedan fuera de alcance: 2D/3D (Navier–Stokes), pasos adaptativos, ν→0 con N≫256 en una PDE completa, y problemas no suaves en Fourier.</div>
      </div>
    </Slide>
  )
}

export function Conclusions() {
  return (
    <Slide kicker="10 · Conclusiones" title="Conclusiones">
      <div className="col grow">
        <div className="card"><ol className="big" style={{ margin: 0, paddingLeft: 24 }}>
          <li style={{ marginBottom: 8 }}><b>El error temporal decide.</b> En los problemas de prueba de Legendre (solución analítica), N≈16 ya da ≈10⁻¹¹ (KdV necesita N≈256); para conservarlo conviene orden 3–4 (a 10⁻⁹ los tres primeros son de orden ≥4).</li>
          <li style={{ marginBottom: 8 }}><b>La rigidez es el precio espectral:</b> en Legendre/Chebyshev ρ∼N⁴ (difusión) y ∼N² (advección) medidos; Fourier N, N², N³. Se paga con Δt∼N⁻⁴ explícito; en estacionario, condicionamiento ∼N⁴ en tau/colocación (Galerkin de Shen ∼N; Chebyshev–Galerkin ∼N²).</li>
          <li style={{ marginBottom: 8 }}><b>Dos buenas parejas generales:</b> (i) Fourier + ETDRK4/IFRK4 (periódico); (ii) Legendre/Chebyshev colocación o Galerkin + IMEX (SBDF3, ARS(4,4,3), ARK4(3)6L) para difusión y reacción.</li>
          <li style={{ marginBottom: 8 }}><b>Malas parejas medidas:</b> tau + RK4 en difusión (Δt ≈4× menor que colocación, 3.5–3.8× que Galerkin), RK4 con difusión de N grande, AB3 y SBDF3/4 en KdV con N=128 (SBDF4 inestable en todo Δt probado, 2·10⁻³–4·10⁻²; SBDF3 solo con Δt≥0.02 y error O(1)).</li>
          <li style={{ marginBottom: 8 }}><b>Legendre frente a Chebyshev:</b> misma precisión y mismas pendientes; Chebyshev desplaza la constante (ρ ≈1.8× en ∂ₓₓ).</li>
          <li><b>Estructura:</b> con N hasta 4096 la banda de Galerkin de Shen gana ≈170× por paso implícito y ≈8 000× en la factorización; ya 5× por paso a N=256 (con la implementación general, e5, no se veía).</li>
        </ol></div>
        <div className="card" style={{ borderColor: 'var(--accent)', borderWidth: 2 }}><h3>Respuesta corta a “¿cuál es la mejor combinación?”</h3>
          <p className="mid" style={{ margin: 0 }}><b>No hay una única:</b> depende de la frontera y del operador rígido. Por defecto: <b>periódico → Fourier + ETDRK4</b> (IFRK4 si se quiere más simple); <b>no periódico → colocación (Legendre o Chebyshev) o Galerkin + IMEX de orden 3–4 (SBDF3, ARS(4,4,3), ARK4(3)6L)</b>, con ETDRK4 cuando N≲100 y Δt constante. RK4 para advección; ni tau+RK4 ni explícitos en difusión con ν·N⁴ grande.</p></div>
      </div>
    </Slide>
  )
}

export function Refs() {
  return (
    <Slide kicker="Referencias" title="Fuentes">
      <div className="col grow"><div className="card"><ul className="refs">
        <li>Canuto, Hussaini, Quarteroni, Zang. <i>Spectral Methods: Fundamentals in Single Domains</i>. Springer, 2006.</li>
        <li>Boyd. <i>Chebyshev and Fourier Spectral Methods</i>, 2.ª ed. Dover, 2001. · Trefethen. <i>Spectral Methods in MATLAB</i>. SIAM, 2000.</li>
        <li>Shen. Efficient spectral-Galerkin method I. <i>SISC</i> 15 (1994) 1489–1505.</li>
        <li>Weideman, Trefethen. The eigenvalues of second-order spectral differentiation matrices. <i>SINUM</i> 25 (1988) 1279–1298.</li>
        <li>Ascher, Ruuth, Wetton. IMEX methods for time-dependent PDEs. <i>SINUM</i> 32 (1995) 797–823. · Ascher, Ruuth, Spiteri. IMEX Runge–Kutta. <i>APNUM</i> 25 (1997) 151–167.</li>
        <li>Spalart, Moser, Rogers. Spectral methods for the Navier–Stokes equations with one infinite and two periodic directions. <i>JCP</i> 96 (1991) 297–324.</li>
        <li>Kennedy, Carpenter. Additive RK schemes for convection–diffusion–reaction. <i>APNUM</i> 44 (2003) 139–181.</li>
        <li>Cox, Matthews. Exponential time differencing for stiff systems. <i>JCP</i> 176 (2002) 430–455. · Kassam, Trefethen. Fourth-order time stepping for stiff PDEs. <i>SISC</i> 26 (2005) 1214–1233.</li>
        <li>Dutt, Greengard, Rokhlin. Spectral deferred correction methods for ODEs. <i>BIT</i> 40 (2000) 241–266. · Minion. Semi-implicit SDC. <i>Commun. Math. Sci.</i> 1 (2003) 471–500.</li>
        <li>Tal-Ezer. Spectral methods in time for hyperbolic equations. <i>SINUM</i> 23 (1986) 11–26.</li>
        <li>Hairer, Wanner. <i>Solving ODEs II</i>. Springer. · Gottlieb, Orszag. <i>Numerical Analysis of Spectral Methods</i>. SIAM, 1977.</li>
      </ul>
        <p className="tiny">Registros contrastados en línea: Shen (1994), Minion (2003), Gottlieb–Shu–Tadmor (2001), Kennedy–Carpenter (2003) y los libros; de Shu–Osher (1988), año y DOI. El resto, citado de memoria — contrastar con la fuente original antes de uso formal. Ver nota en el reporte.</p></div></div>
    </Slide>
  )
}
