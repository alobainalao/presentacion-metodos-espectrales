import { useState } from 'react'
import Slide from './Slide.jsx'
import Plot, { PALETTE } from '../components/Plot.jsx'
import { M, F } from '../components/Math.jsx'
import { stationary, fitSlope } from '../data/index.js'

const NAMES = { galerkin: 'Legendre–Galerkin', tau: 'Legendre–tau', collocation: 'Legendre–colocación', chebgalerkin: 'Chebyshev–Galerkin', chebtau: 'Chebyshev–tau', chebcol: 'Chebyshev–colocación', fd2: 'Dif. finitas 2.º orden', fem1: 'Elementos finitos P1' }
const ORDER = ['galerkin', 'tau', 'collocation', 'chebgalerkin', 'chebtau', 'chebcol', 'fd2', 'fem1']
const COL = { galerkin: PALETTE[0], tau: PALETTE[1], collocation: PALETTE[2], chebgalerkin: PALETTE[5], chebtau: PALETTE[6], chebcol: PALETTE[3], fd2: PALETTE[7], fem1: PALETTE[8] }

export function Deco() {
  const xs = Array.from({ length: 241 }, (_, k) => -1 + (2 * k) / 240)
  const leg = (n, x) => { let a = 1, b = x; if (n === 0) return a; for (let k = 2; k <= n; k++) { const c = ((2 * k - 1) * x * b - (k - 1) * a) / k; a = b; b = c } return b }
  const path = (f, cy, amp) => xs.map((x, k) => `${k ? 'L' : 'M'}${(60 + (x + 1) * 280).toFixed(1)} ${(cy - amp * f(x)).toFixed(1)}`).join('')
  const rows = [[2, 150], [3, 235], [5, 320], [8, 405], [12, 490], [17, 575]]
  const nodes = (n) => Array.from({ length: n + 1 }, (_, j) => Math.cos((Math.PI * j) / n))
  return (
    <svg className="deco" viewBox="0 0 640 720" aria-hidden="true">
      <defs><linearGradient id="g1" x1="0" x2="1"><stop offset="0" stopColor="#56b4e9" stopOpacity=".0" /><stop offset=".25" stopColor="#56b4e9" stopOpacity=".85" /><stop offset="1" stopColor="#f3b35c" stopOpacity=".9" /></linearGradient></defs>
      {rows.map(([n, cy], r) => (
        <g key={n} opacity={0.35 + 0.1 * r}>
          <line x1="60" x2="340" y1={cy} y2={cy} stroke="#ffffff" strokeOpacity=".12" />
          <path d={path((x) => Math.cos(n * Math.acos(x)), cy, 30)} fill="none" stroke="url(#g1)" strokeWidth="1.8" />
          <path d={path((x) => leg(n, x), cy, 30)} fill="none" stroke="#ffffff" strokeOpacity=".28" strokeWidth="1.1" strokeDasharray="3 4" />
          {nodes(n).slice(0, n + 1).map((x, j) => <circle key={j} cx={60 + (x + 1) * 280} cy={cy} r="2.2" fill="#f3b35c" fillOpacity=".7" />)}
          <text x="352" y={cy + 4} fill="#9fbbd8" fontSize="12" fontFamily="JetBrains Mono, monospace">T{n} · P{n}</text>
        </g>
      ))}
    </svg>
  )
}

export function Title() {
  const stats = [['17', 'esquemas temporales (+ espacio-tiempo)'], ['7', 'discretizaciones espaciales'], ['5', 'EDP evolutivas + Poisson'], ['22/22', 'validaciones pasan']]
  return (
    <div className="slide title-slide">
      <Deco />
      <div className="kicker">Análisis numérico · Doctorado en Matemáticas Aplicadas · Proyecto final</div>
      <h1>Integración temporal para <span>métodos espectrales</span> 1D</h1>
      <div className="sub">Convergencia, rigidez y elección de la mejor combinación espacial × temporal</div>
      <div className="chips">
        {['Legendre: Galerkin · tau · colocación', 'Chebyshev', 'Fourier', 'RK', 'IMEX multipaso', 'IMEX-RK', 'Exponenciales', 'SDC', 'Espacio-tiempo'].map((c) => <span key={c}>{c}</span>)}
      </div>
      <div className="stats">{stats.map(([a, b]) => <div key={b}><b>{a}</b><small>{b}</small></div>)}</div>
      <div className="hint"><kbd>←</kbd><kbd>→</kbd> navegar · <kbd>O</kbd> índice · <kbd>F</kbd> pantalla completa · todos los resultados salen del código incluido (<code>codigo/</code>)</div>
    </div>
  )
}

export function Roadmap() {
  const steps = [
    ['1', 'Métrica, error y convergencia', 'Qué medimos, qué significa “orden” y por qué el error espacial y el temporal se suman.'],
    ['2', 'Problema estacionario', 'Convergencia espectral frente a DF/EF y el precio: condicionamiento ∼N⁴ en tau/colocación; Galerkin de Shen ∼N (Chebyshev–Galerkin ∼N²).'],
    ['3', 'Integradores temporales', 'Regiones de estabilidad, órdenes y un problema de Cauchy resuelto con todos los esquemas.'],
    ['4', 'PDE: combinaciones', 'Rigidez, Δt máximo, costo; Legendre frente a Chebyshev frente a Fourier.'],
    ['5', 'Debate, animaciones y síntesis', 'Del espectro a criterios de selección: qué esquemas valen la pena y con qué base espacial.'],
  ]
  return (
    <Slide kicker="Ruta" title="Pregunta central y recorrido">
      <div className="col grow">
        <div className="card"><h3>Pregunta</h3><p>Al discretizar en espacio con un método espectral y avanzar en tiempo con un esquema de paso finito, <b>¿qué parejas conservan la convergencia exponencial en N y un costo razonable?</b> ¿Cuáles fallan, y por qué?</p>
          <F t="u_t=\mathcal L u+\mathcal N(u,t)\;\xrightarrow{\text{espacio}}\;\dot{\mathbf s}=A\mathbf s+\mathbf g(\mathbf s,t)\;\xrightarrow{\text{tiempo}}\;\mathbf s^{n+1}" /></div>
        {steps.map(([n, a, b]) => (
          <div key={n} className="card" style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '8px 14px' }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--accent)', width: 30 }}>{n}</div>
            <div><b>{a}</b><div className="small muted">{b}</div></div>
          </div>
        ))}
      </div>
    </Slide>
  )
}

export function Norms() {
  return (
    <Slide kicker="1 · Métrica y error" title="Norma: qué es y por qué hace falta para hablar de error">
      <div className="col" style={{ width: 640 }}>
        <div className="card"><h3>Definición</h3>
          <p className="small" style={{ marginBottom: 2 }}>En un espacio vectorial <M t="V" />, <M t="\|\cdot\|:V\to[0,\infty)" /> es una norma si</p>
          <F t="\|v\|=0\Leftrightarrow v=0,\qquad \|\alpha v\|=|\alpha|\,\|v\|,\qquad \|v+w\|\le\|v\|+\|w\|" />
          <p className="small">El error <M t="e=u_h-u" /> es un <i>elemento</i> de <M t="V" /> (funciones, o vectores nodales); medirlo exige una norma. “Converge” significa <M t="\|e_h\|\to0" /> <b>en esa norma</b>. En dimensión infinita las normas <b>no son equivalentes</b>: <M t="\|e\|_{L^2}\to0" /> no implica <M t="\|e\|_{L^\infty}\to0" /> ni control de derivadas. Elegir la norma es elegir la pregunta.</p></div>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="small tt"><thead><tr><th>Norma</th><th>Definición</th><th>Controla / uso aquí</th></tr></thead><tbody>
            <tr><td><M t="L^2" /></td><td><M t="(\int_{-1}^{1}e^2dx)^{1/2}" /></td><td>error medio (energía). Métrica principal</td></tr>
            <tr><td><M t="L^\infty" /></td><td><M t="\sup_x|e(x)|" /></td><td>error puntual (en malla fina: cota inferior del sup)</td></tr>
            <tr><td><M t="H^1" /></td><td><M t="\big(\|e\|^2+\|e'\|^2\big)^{1/2}" /></td><td>derivadas; <M t="|e|_{H^1}=\|e'\|" /> es seminorma (anula constantes), norma si <M t="e(\pm1)=0" /> (Poincaré). Teoría</td></tr>
            <tr><td><M t="L^2_w" /></td><td><M t="(\int e^2 (1-x^2)^{-1/2})^{1/2}" /></td><td>natural en Chebyshev: <M t="T_k" /> ortogonales</td></tr>
            <tr><td>discreta</td><td><M t="(\sum_j w_j\,v(x_j)^2)^{1/2}" /></td><td>en <M t="P_N" /> equivalente a <M t="L^2" /> con constantes 1 y √3 (LGL); RMS en Fourier</td></tr>
          </tbody></table></div>
      </div>
      <div className="col grow">
        <div className="card"><h3>Qué hace la norma en este proyecto</h3>
          <ul className="small">
            <li><b>Desigualdad triangular ⇒ descomposición del error:</b> <M t="\|u-u_h^{\Delta t}\|\le\|u-u_N\|+\|u_N-u_N^{\Delta t}\|" /> (espacial + temporal).</li>
            <li><b>Tasas de convergencia espectral</b> (Legendre/Chebyshev): <M t="\|u-P_Nu\|_{L^2}\le C N^{-s}\|u\|_{H^s}" />; analítica: <M t="\le C\rho^{-N}" />. Medir en normas con derivadas cuesta potencias de <M t="N" /> (<M t="N^{r-s}" /> en <M t="H^r" /> con la proyección adecuada).</li>
            <li><b>Constantes que dependen de N:</b> en <M t="P_N" /> todas las normas son equivalentes, pero la desigualdad inversa <M t="\|v'\|_{L^2}\le CN^2\|v\|_{L^2}" /> da <M t="\|v''\|\le CN^4\|v\|" />: es el origen de la rigidez <M t="\rho(\partial_{xx})\sim N^4" /> en Legendre/Chebyshev (medido 3.9–3.97).</li>
            <li><b>Estabilidad temporal</b> = <M t="\|R(\Delta tA)^n\|" /> acotada en la norma elegida; con consistencia ⇒ convergencia (Dahlquist con N fijo; Lax–Richtmyer en lo lineal, con estabilidad uniforme en N).</li>
          </ul></div>
        <div className="card" style={{ borderColor: 'var(--warn)' }}><h3 style={{ color: 'var(--warn)' }}>Operadores no normales</h3>
          <p className="small">Si <M t="A" /> no es normal, <M t="\|e^{tA}\|" /> puede crecer transitoriamente aunque <M t="\mathrm{Re}\,\lambda_i<0" />: el criterio de eigenvalores es necesario, no siempre suficiente en <M t="\|\cdot\|" />. No normales aquí: tau, Chebyshev y la advección (Legendre–Galerkin y LGL en difusión son autoadjuntos). Por eso el límite de RK4 (calor, N=16) se verificó por simulación.</p></div>
      </div>
    </Slide>
  )
}

export function Metrics() {
  return (
    <Slide kicker="1 · Métrica y error" title="Descomposición del error y métricas operativas">
      <div className="col" style={{ width: 600 }}>
        <div className="card"><h3>Descomposición del error evolutivo</h3>
          <F t="\underbrace{u(T)-u_h^{\Delta t}}_{\text{error total}}=\underbrace{u(T)-u_N(T)}_{\text{espacial: }\sim e^{-cN}}+\underbrace{u_N(T)-u_N^{\Delta t}}_{\text{temporal: }\sim C\,\Delta t^{p}}+\text{redondeo}" />
          <p className="small">Se aísla el error temporal comparando contra una solución de referencia <b>del mismo semidiscreto</b> (ETDRK4 con 10⁴–2.5·10⁴ pasos), así el error espacial no contamina la pendiente; el autochequeo con la mitad de pasos difiere ≤ 8.7·10⁻¹³.</p></div>
        <div className="card"><h3>Cómo se evalúa la norma en el código</h3>
          <ul className="small">
            <li><M t="L^2" />: cuadratura de Gauss de 400 puntos (evolutivos); 4001 puntos uniformes (estacionarios).</li>
            <li><M t="L^\infty" />: máximo sobre esa malla fina (cota inferior del supremo).</li>
            <li>Legendre/Chebyshev: se evalúa <b>fuera de los nodos</b> (Gauss de 400 puntos): no se premia a un método por interpolar bien en los suyos. Fourier: RMS en los nodos de la malla periódica.</li>
          </ul></div>
      </div>
      <div className="col grow">
        <div className="card"><h3>Métricas operativas del proyecto</h3>
          <ul className="small">
            <li><b>Orden observado</b> <M t="p=\dfrac{\log(e_1/e_2)}{\log(\Delta t_1/\Delta t_2)}" />: ajuste por mínimos cuadrados con piso 2·10⁻¹¹ (descarta puntos dominados por la referencia o inestables).</li>
            <li><b>Δt<sub>máx</sub></b>: mayor paso estable. Explícitos: bisección sobre <M t="\{\Delta t\lambda_i\}" /> (verificada por simulación, ±5 %, para RK4 en calor con N=16). IMEX: corrida acotada de 400 pasos en malla logarítmica.</li>
            <li><b>Tiempo hasta tolerancia</b>: costo de la corrida más barata con error ≤ tol.</li>
            <li><b>Condicionamiento</b> <M t="\kappa_2=\sigma_{\max}/\sigma_{\min}" /> de la matriz del sistema y del operador <M t="A" />.</li>
          </ul></div>
        <div className="card" style={{ borderColor: 'var(--warn)' }}><h3 style={{ color: 'var(--warn)' }}>Cuidado</h3>
          <p className="small">En los problemas de prueba de Legendre (solución analítica), <M t="N\approx16" /> ya da un error espacial ≈10⁻¹¹ (KdV necesita N≈256): <b>por debajo de ese nivel el error temporal es el que decide</b>, y conviene orden 3–4 (a 10⁻⁹ los tres primeros son de orden ≥4).</p></div>
      </div>
    </Slide>
  )
}

export function Convergence() {
  const [cs, setCs] = useState('analitica')
  const N = stationary.N
  const c = stationary.cases[cs]
  const series = ORDER.map((m) => ({ name: NAMES[m], x: N, y: c[m].L2, color: COL[m] }))
  const sl = ORDER.map((m) => [m, fitSlope(N.slice(5, 11), c[m].L2.slice(5, 11))])
  return (
    <Slide kicker="2 · Estacionario" title="Noción de convergencia: espectral frente a algebraica">
      <div className="col" style={{ width: 380 }}>
        <div className="card"><h3>Dos regímenes</h3>
          <F t="e_N\le C\,\rho^{-N}\ \ (\text{analítica})" /><F t="e_N\le C\,N^{-s}\ \ (u\in H^s)" />
          <p className="small">DF/EF: <M t="e\sim h^{p}" /> con p fijo (2 aquí). Espectral: el “orden” crece con la regularidad; para <M t="u" /> analítica es geométrico hasta el piso de redondeo.</p></div>
        <div className="card"><h3>Caso</h3>
          <div className="controls"><button className={'btn ' + (cs === 'analitica' ? 'on' : '')} onClick={() => setCs('analitica')}>analítica</button><button className={'btn ' + (cs === 'regularidad finita' ? 'on' : '')} onClick={() => setCs('regularidad finita')}>regularidad finita</button></div>
          <p className="small" style={{ marginTop: 8 }}>{cs === 'analitica' ? <span><M t="u=(1-x^2)e^{2x}" />: error 10⁻¹³ con N≈24; DF/EF necesitan N→∞ con pendiente −2.</span> : <span><M t="u=(1-x^2)|x-0.3|^{5/2}" /> (singularidad interior, fuera de los nodos de DF/EF): <b>los espectrales pierden la convergencia exponencial</b> y quedan algebraicos; la tasa medida la limita la cuadratura de f (∼√|x−0.3|).</span>}</p>
          {cs === 'regularidad finita' && <table className="small"><thead><tr><th>método</th><th className="num">pendiente N=24–128</th></tr></thead><tbody>{sl.map(([m, s]) => <tr key={m}><td>{NAMES[m]}</td><td className="num">{s.toFixed(2)}</td></tr>)}</tbody></table>}
        </div>
      </div>
      <div className="col grow">
        <Plot series={series} xlog ylog ylim={[1e-16, 1]} width={780} height={450} xlabel="N (grado o nº de celdas)" ylabel="error L² (malla fina)" title={cs === 'analitica' ? 'Poisson −u″=f, solución analítica' : 'Poisson −u″=f, regularidad finita'} />
        <div className="tiny">Fuente: <code>e10_stationary.py</code>. Con la carga integrada exactamente (<code>e10b_carga_exacta.py</code>), Legendre–Galerkin da N⁻³ (u∈H<sup>3−ε</sup>), mejor que DF/EF; con la cuadratura de f, a N=128–192 EF P1 iguala o supera a cuatro espectrales.</div>
      </div>
    </Slide>
  )
}

export function Conditioning() {
  const N = stationary.N
  const c = stationary.cases['analitica']
  const sys = ORDER
  const series = sys.map((m) => ({ name: NAMES[m], x: N, y: c[m].cond_sys, color: COL[m] }))
  const slopes = sys.map((m) => [m, fitSlope(N.slice(4, 11), c[m].cond_sys.slice(4, 11)), c[m].cond_A ? fitSlope(N.slice(4, 11), c[m].cond_A.slice(4, 11)) : null])
  const col = c.collocation
  const lo = N.map((n, i) => ({ n, e: col.Linf[i], k: col.cond_sys[i] }))
  return (
    <Slide kicker="2 · Estacionario" title="Condicionamiento: el precio de la precisión espectral">
      <div className="col grow">
        <Plot series={series} xlog ylog width={600} height={400} xlabel="N" ylabel="κ₂ (matriz del sistema)" title="Condición de la matriz que se resuelve" />
        <div className="tiny">Galerkin de Shen: la matriz de rigidez es diagonal ⇒ κ∼N (depende de la escala de la base); el operador <M t="A=M^{-1}K" /> tiene κ∼N⁴ igual que tau y colocación.</div>
      </div>
      <div className="col" style={{ width: 520 }}>
        <div className="card"><h3>Pendientes medidas (N=16…128)</h3>
          <table className="small"><thead><tr><th>método</th><th className="num">κ(sistema)</th><th className="num">κ(A)</th></tr></thead>
            <tbody>{slopes.map(([m, s, a]) => <tr key={m}><td>{NAMES[m]}</td><td className="num">N^{s.toFixed(2)}</td><td className="num">{a === null ? '—' : 'N^' + a.toFixed(2)}</td></tr>)}</tbody></table></div>
        <div className="card"><h3>¿Importa en la práctica?</h3>
          <ul className="small">
            <li>La cota <M t="\kappa\,\varepsilon_{\rm mach}" /> sería ≈10⁻⁸ en N=256; el error medido (colocación LGL) crece mucho menos: <b>{col.Linf[N.indexOf(256)].toExponential(1)}</b> en N=256 frente a <b>{col.Linf[N.indexOf(24)].toExponential(1)}</b> en N=24. La cota es pesimista.</li>
            <li>En evolutivos el mismo ρ(A)∼N⁴ (Legendre/Chebyshev) se convierte en <b>rigidez</b>: restricción Δt∼N⁻⁴ para esquemas explícitos.</li>
            <li>Remedios: bases bien condicionadas (Shen), precondicionamiento con DF/EF, factorización banda.</li>
          </ul></div>
      </div>
    </Slide>
  )
}

export function Tradeoffs() {
  const rows = [
    ['Precisión por grado de libertad', 'Exponencial si u es suave (medido: 10⁻¹³ con N≈24)', 'Algebraica, p=2 (medido: 3·10⁻⁴ con N=256)'],
    ['Regularidad finita / singularidades', 'Pierde la convergencia exponencial; medido N^−1.3…−1.7, limitado por la cuadratura de f (∼√|x−0.3|); con la carga integrada exactamente, Galerkin da N^−3. Gibbs si hay saltos (teoría)', 'Degrada con la singularidad igualmente (≈N^−1.8…−2, orden fijo del método)'],
    ['Matriz del sistema', 'Densa (tau, colocación) o banda (Galerkin de Shen)', 'Tridiagonal / banda, dispersa'],
    ['Condicionamiento', 'κ∼N⁴ en tau/colocación; Galerkin de Shen ∼N (Chebyshev–Galerkin ∼N²); mitigable con bases/precond.', 'κ∼N² (medido)'],
    ['Rigidez temporal', 'Legendre/Chebyshev: ρ∼N⁴ (difusión), N² (advección): Δt∼N⁻⁴, N⁻²; Fourier: N², N', 'ρ∼N², N (mucho más suave)'],
    ['Geometría y condiciones de frontera', 'Intervalos/cajas simples, periódico (Fourier)', 'Geometrías complejas, mallas adaptativas'],
    ['No linealidad', 'Aliasing: regla 3/2 (Burgers, KdV) o filtro 2/3 (Allen–Cahn) en Fourier; evaluación pseudoespectral', 'Local, sin aliasing global'],
  ]
  return (
    <Slide kicker="2 · Estacionario" title="Ventajas y desventajas frente a DF y EF">
      <div className="col grow">
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table><thead><tr><th style={{ width: 230 }}>Aspecto</th><th>Espectral (Legendre / Chebyshev / Fourier)</th><th>DF 2.º orden / EF P1</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table>
        </div>
        <p className="small muted">Conclusión del bloque: el espectral compra precisión con regularidad; la factura llega como condicionamiento (estacionario) y como rigidez (evolutivo). Esa factura es exactamente lo que el integrador temporal debe saber pagar.</p>
      </div>
    </Slide>
  )
}
