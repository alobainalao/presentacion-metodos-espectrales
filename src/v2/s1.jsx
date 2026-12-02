import { useContext, useState } from 'react'
import { Frame, Col, Pts, Note, Tile, Cap } from './ui.jsx'
import { PlayerCtx } from './ctx.js'
import Plot, { PALETTE } from '../components/Plot.jsx'
import { M } from '../components/Math.jsx'
import { Deco } from '../slides/partA.jsx'
import stab from '../data/stability.json'
import { stationary, eigs, fitSlope } from '../data/index.js'

export function Title() {
  const p = useContext(PlayerCtx)
  return (
    <div className="title2">
      <Deco />
      <div className="kick">Análisis numérico · Doctorado en Matemáticas Aplicadas · Proyecto final</div>
      <h1>Integración temporal para <span>métodos espectrales</span> 1D</h1>
      <div className="sub">Convergencia, rigidez y cómo elegir la mejor combinación espacial × temporal</div>
      <div className="stats">{[['17', 'esquemas temporales'], ['7', 'discretizaciones espaciales'], ['5', 'EDP evolutivas'], ['22/22', 'validaciones pasan']].map(([a, b]) => <div key={b}><b>{a}</b><small>{b}</small></div>)}</div>
      {p.hasAudio && <div className="listen"><button onClick={p.toggle} title="Narración (A)">{p.playing ? '❚❚' : '▶'}</button>Escuchar la explicación narrada · <kbd>A</kbd> reproducir · <kbd>N</kbd> transcripción</div>}
      <div className="keys"><kbd>←</kbd> <kbd>→</kbd> navegar · <kbd>O</kbd> índice · <kbd>D</kbd> detalle completo · <kbd>F</kbd> pantalla completa</div>
    </div>
  )
}

export function Roadmap() {
  const steps = [['1', 'Teoría', 'norma y orden · ecuaciones · métodos espaciales y temporales · rigidez y estabilidad'], ['2', 'Experimentos', 'qué se midió y qué se observó'], ['3', 'Conclusiones', 'combinaciones que funcionan, las que fallan y por qué']]
  return (
    <Frame kicker="Ruta" title="Pregunta central">
      <Col grow gap={38} style={{ justifyContent: 'center', paddingBottom: 30 }}>
        <p style={{ fontSize: 30, lineHeight: 1.32, margin: '6px 0 0', color: 'var(--ink)', fontWeight: 520, maxWidth: 1060 }}>
          Si discretizamos en espacio con un método espectral y avanzamos en tiempo con un esquema de paso finito, <b style={{ color: 'var(--sec-dk)' }}>¿qué parejas conservan la convergencia exponencial a un costo razonable?</b>
        </p>
        <div className="big-formula" style={{ padding: '18px 0', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
          <M block t="u_t=\mathcal L u+\mathcal N(u,t)\;\xrightarrow{\ \text{espacio}\ }\;\dot{\mathbf s}=A\mathbf s+\mathbf g(\mathbf s,t)\;\xrightarrow{\ \text{tiempo}\ }\;\mathbf s^{n+1}" />
        </div>
        <div style={{ display: 'flex', gap: 28 }}>
          {steps.map(([n, t, d], k) => (
            <div key={n} style={{ flex: k === 0 ? 1.6 : 1, borderTop: '3px solid var(--sec)', paddingTop: 10 }}>
              <div style={{ fontSize: 24, fontWeight: 720, color: 'var(--sec-dk)' }}>{n} · {t}</div>
              <div style={{ fontSize: 18, color: 'var(--ink2)', lineHeight: 1.35, marginTop: 4 }}>{d}</div>
            </div>
          ))}
        </div>
      </Col>
    </Frame>
  )
}

export function Norms() {
  const go = useContext(PlayerCtx).goTo
  const rows = [['L^2', '\\left(\\int e^2\\,dx\\right)^{1/2}', 'error medio (métrica principal)', 'l2'], ['L^\\infty', '\\sup_x |e(x)|', 'peor error puntual', 'linf'], ['H^1', '\\bigl(\\|e\\|^2+\\|e\'\\|^2\\bigr)^{1/2}', 'también las derivadas', 'h1']]
  return (
    <Frame kicker="1 · Métrica y error" title="¿Por qué necesitamos una norma?" lead={<>“El error es pequeño” solo tiene sentido <b>en una norma</b>, y en dimensión infinita las normas no son equivalentes.</>}>
      <Col w={560} gap={22}>
        <div className="big-formula" style={{ fontSize: 18.5 }}><M block t="\|v\|=0\Leftrightarrow v=0,\quad \|\alpha v\|=|\alpha|\,\|v\|,\quad \|v+w\|\le\|v\|+\|w\|" /></div>
        <table className="t2"><thead><tr><th>Norma</th><th>Definición</th><th>Mide</th><th /></tr></thead>
          <tbody>{rows.map(([a, b, c, k]) => <tr key={a} className="clk" onClick={() => go(`f-${k}`, true)} title="Abrir la ficha"><td><M t={a} /></td><td><M t={b} /></td><td>{c}</td><td className="go">›</td></tr>)}</tbody></table>
        <Cap><M t="\|e\|_{L^2}\to 0" /> no implica <M t="\|e\|_{L^\infty}\to0" /> ni control de derivadas: elegir la norma es elegir la pregunta.</Cap>
        <button className="linkish" onClick={() => go('f-discreta', true)}>Norma discreta y L² ponderada (Chebyshev) ›</button>
      </Col>
      <Col grow gap={20}>
        <Pts items={[
          <><b>Desigualdad triangular</b> ⇒ el error total se separa en espacial + temporal.</>,
          <><b>Desigualdad inversa</b> en <M t="P_N" />: <M t="\|v'\|\le CN^2\|v\|" />, así que <M t="\|v''\|\le CN^4\|v\|" />. De ahí sale la rigidez <M t="N^4" />.</>,
          <><b>Estabilidad</b> = <M t="\|R(\Delta tA)^n\|" /> acotada en esa norma.</>,
        ]} />
        <Note tone="warn" title="Operadores no normales">Tau, Chebyshev y advección son no normales (Legendre–Galerkin y LGL en difusión son autoadjuntos en L²): ahí el espectro no basta, <M t="\|e^{tA}\|" /> puede crecer transitoriamente. La estabilidad también se verificó <b>por simulación</b> para RK4 (calor, N=16).</Note>
      </Col>
    </Frame>
  )
}

export function Metrics() {
  const tiles = [['p', 'Orden observado', 'pendiente log–log del error frente a Δt'], ['Δt máx', 'Paso máximo estable', 'eigenvalores o 400 pasos acotados (IMEX); simulado ±5 % solo en RK4, calor N=16'], ['t(tol)', 'Tiempo hasta tolerancia', 'la corrida más barata que cumple'], ['κ₂', 'Condicionamiento', 'de la matriz que se resuelve']]
  return (
    <Frame kicker="1 · Métrica y error" title="Descomposición del error" lead={<>Medimos cada parte por separado: el error temporal se compara contra una referencia <b>del mismo semidiscreto</b>.</>}>
      <Col grow gap={30}>
        <div className="big-formula" style={{ fontSize: 26 }}>
          <M block t="\underbrace{u(T)-u_h^{\Delta t}}_{\text{total}}=\underbrace{u(T)-u_N(T)}_{\text{espacial}\ \sim\ e^{-cN}}+\underbrace{u_N(T)-u_N^{\Delta t}}_{\text{temporal}\ \sim\ C\,\Delta t^{p}}+\ \text{redondeo}" />
        </div>
        <div style={{ display: 'flex', gap: 28 }}>
          {tiles.map(([a, b, c]) => (
            <div key={a} style={{ flex: 1, borderTop: '3px solid var(--sec)', paddingTop: 10 }}>
              <div style={{ fontSize: 26, fontWeight: 720, color: 'var(--ink)' }}>{a}</div>
              <div style={{ fontSize: 18.5, fontWeight: 650, color: 'var(--ink2)', marginTop: 2 }}>{b}</div>
              <div style={{ fontSize: 16.5, color: 'var(--muted)', marginTop: 4, lineHeight: 1.35 }}>{c}</div>
            </div>
          ))}
        </div>
        <Note tone="warn" title="La consecuencia clave">En los problemas de prueba de Legendre (solución analítica), <M t="N\approx16" /> ya da un error espacial ≈10⁻¹¹ (KdV necesita N≈256). Por debajo de ese nivel <b>el error temporal es el que decide</b>, y eso exige esquemas de orden 3–4 o pasos muy pequeños.</Note>
      </Col>
    </Frame>
  )
}

const NAMES = { galerkin: 'Legendre–Galerkin', tau: 'Legendre–tau', collocation: 'Legendre–colocación', chebgalerkin: 'Chebyshev–Galerkin', chebtau: 'Chebyshev–tau', chebcol: 'Chebyshev–colocación', fd2: 'Dif. finitas', fem1: 'Elem. finitos' }

export function Convergence() {
  const [cs, setCs] = useState('analitica')
  const N = stationary.N, c = stationary.cases[cs]
  const show = { galerkin: PALETTE[0], chebcol: PALETTE[3], fd2: '#444', fem1: PALETTE[8] }
  const series = Object.keys(NAMES).map((m) => ({ name: NAMES[m], x: N, y: c[m].L2, color: show[m], muted: !show[m], label: m === 'galerkin' ? 'espectrales' : m === 'chebcol' ? '' : NAMES[m], nolabel: m === 'chebcol' }))
  return (
    <Frame kicker="2 · Estacionario" title="Convergencia espectral frente a algebraica" lead={<>Con solución suave el error cae <b>exponencialmente</b> hasta el redondeo; con regularidad finita esa ventaja se pierde.</>}>
      <Col w={720}>
        <Plot plain endLabels labelW={110} series={series} xlog ylog ylim={[1e-16, 1]} width={720} height={440} xlabel="N (grado del polinomio o número de celdas)" ylabel="error ‖e‖ en L² (adim.)" title={cs === 'analitica' ? '−u″ = f, solución analítica' : '−u″ = f, regularidad finita'} />
      </Col>
      <Col grow gap={22}>
        <div className="seg"><button className={cs === 'analitica' ? 'on' : ''} onClick={() => setCs('analitica')}>analítica</button><button className={cs !== 'analitica' ? 'on' : ''} onClick={() => setCs('regularidad finita')}>regularidad finita</button></div>
        <div className="big-formula" style={{ fontSize: 21 }}><M block t="e_N\le C\rho^{-N}\ \ \text{(analítica)}" /><M block t="e_N\le C N^{-s}\ \ (u\in H^s)" /></div>
        {cs === 'analitica'
          ? <Pts items={[<>Espectrales: <b>10⁻¹³ con N≈24</b>.</>, <>DF de 2.º orden y EF P1: pendiente −2; necesitan N enorme.</>]} />
          : <Pts items={[<>Con <M t="u=(1-x^2)|x-0.3|^{5/2}" /> quedan <b>algebraicos</b>: medido <M t="N^{-1.3\ldots-1.7}" />, limitado por la cuadratura de <M t="f\sim|x-0.3|^{1/2}" />.</>, <>Con la carga exacta, Galerkin da <M t="N^{-3}" />, como predice <M t="u\in H^{3-\varepsilon}" />.</>]} />}
        <Cap>En gris: las otras cuatro discretizaciones espectrales (cualitativamente iguales).</Cap>
      </Col>
    </Frame>
  )
}

export function Conditioning() {
  const N = stationary.N, c = stationary.cases.analitica
  const sel = { collocation: [PALETTE[2], 'colocación · tau  ∼N⁴'], fd2: ['#444', 'DF / EF  ∼N²'], galerkin: [PALETTE[0], 'Galerkin (Shen)  ∼N'] }
  const series = Object.keys(NAMES).map((m) => ({ name: NAMES[m], x: N, y: c[m].cond_sys, color: sel[m]?.[0], muted: !sel[m], label: sel[m]?.[1] }))
  const sl = (m) => fitSlope(N.slice(4, 11), c[m].cond_sys.slice(4, 11))
  const col = c.collocation
  return (
    <Frame kicker="2 · Estacionario" title="Condicionamiento: el precio de la precisión" lead={<>Colocación y tau <b>∼N⁴</b>; Galerkin de Shen ∼N (Chebyshev–Galerkin ∼N²); DF/EF ∼N².</>}>
      <Col w={700}>
        <Plot plain endLabels labelW={190} series={series} xlog ylog width={700} height={440} xlabel="N (grado del polinomio)" ylabel="κ₂ del sistema (adim.)" />
      </Col>
      <Col grow gap={24}>
        <div className="tiles"><Tile big={<M t={`N^{${sl('collocation').toFixed(1)}}`} />} label="colocación (medido)" /><Tile big={<M t={`N^{${sl('fd2').toFixed(1)}}`} />} label="DF 2.º orden" tone="ok" /></div>
        <Pts items={[
          <>La cota <M t="\kappa\,\varepsilon_{\rm mach}\approx10^{-8}" /> es pesimista: el error medido en N=256 es solo <b>{col.Linf[N.indexOf(256)].toExponential(1)}</b>.</>,
          <>La rigidez <M t="N^4" /> es del operador, no de la base: Shen arregla <M t="\kappa" /> (∼N) pero no <M t="\rho(A)" />.</>,
        ]} />
      </Col>
    </Frame>
  )
}

export function Tradeoffs() {
  const rows = [
    ['Precisión', 'exponencial si u es suave (10⁻¹³ con N≈24)', 'algebraica, orden 2 (3·10⁻⁴ con N=256)'],
    ['Matriz', 'densa (o banda con Shen)', 'dispersa, tridiagonal'],
    ['Condicionamiento', 'κ ∼ N⁴ (colocación, tau); ∼N con Shen (Chebyshev–Galerkin ∼N²)', 'κ ∼ N²'],
    ['Rigidez temporal', 'ρ ∼ N⁴ difusión, N² advección (Legendre/Chebyshev)', 'ρ ∼ N², N'],
    ['Geometría', 'intervalos, cajas, periódico', 'geometrías complejas'],
  ]
  return (
    <Frame kicker="2 · Estacionario" title="Ventajas y desventajas frente a DF y EF" lead={<>El método espectral <b>compra precisión</b>; la factura llega como condicionamiento y como rigidez.</>}>
      <Col grow gap={22}>
        <table className="t2" style={{ fontSize: 20.5 }}>
          <thead><tr><th style={{ width: 240 }}></th><th style={{ color: 'var(--sec-dk)' }}>Espectral</th><th>DF 2.º orden / EF P1</th></tr></thead>
          <tbody>{rows.map(([a, b, d], i) => <tr key={a}><td><b>{a}</b></td><td style={{ color: i === 0 ? 'var(--ok)' : i < 4 ? 'var(--bad)' : undefined, fontWeight: 550 }}>{b}</td><td>{d}</td></tr>)}</tbody>
        </table>
        <Note tone="warn" title="Ojo">DF y EF de orden mayor (esténcil de orden p; EF de grado k: <M t="h^{k+1}" />) y hp-EF (exponencial con u analítica a trozos y mallas geométricas) acortan la ventaja espectral.</Note>
        <Note title="Mensaje del bloque">Esa factura (condicionamiento y rigidez) es exactamente lo que el <b>integrador temporal</b> debe saber pagar.</Note>
      </Col>
    </Frame>
  )
}

export function Stiffness() {
  const R = eigs.res
  const sel = { 'd2|collocation': [PALETTE[1], 'difusión ν∂ₓₓ'], 'd1|collocation': [PALETTE[0], 'advección −∂ₓ'], 'fourier|k3': [PALETTE[6], 'Fourier ∂ₓₓₓ'], 'fourier|k1': [PALETTE[5], 'Fourier ∂ₓ'] }
  const series = Object.keys(R).map((k) => ({ name: k, x: R[k].N, y: R[k].rho, color: sel[k]?.[0], muted: !sel[k], label: sel[k]?.[1] }))
  const s = (k) => (R[k].slope_last ?? R[k].slope).toFixed(2)
  return (
    <Frame kicker="3 · Del espacio al tiempo" title="Método de líneas y rigidez" lead={<>Al discretizar en espacio queda <M t="\dot{\mathbf s}=A\mathbf s+\mathbf g" />. Su radio espectral crece como <b>N⁴</b> en difusión (Legendre/Chebyshev): el paso explícito se encoge como N⁻⁴.</>}>
      <Col w={680}>
        <Plot plain endLabels labelW={140} series={series} xlog ylog width={680} height={420} xlabel="N (grado del polinomio)" ylabel="radio espectral ρ(A) (adim.)" />
      </Col>
      <Col grow gap={22}>
        <div className="big-formula" style={{ fontSize: 22 }}><M block t="\Delta t\,\rho(A)\lesssim c\ \Rightarrow\ \Delta t\sim N^{-q}" /></div>
        <div className="tiles"><Tile big={s('d2|collocation')} label="pendiente difusión (→ 4)" tone="bad" /><Tile big={s('d1|collocation')} label="pendiente advección (→ 2)" /></div>
        <Pts items={[<>Fourier: <b>N, N², N³</b> para ∂ₓ, ∂ₓₓ, ∂ₓₓₓ.</>, <>Más precisión espacial ⇒ más costo temporal: hay que tratar la parte rígida <b>implícita o exactamente</b>.</>]} />
      </Col>
    </Frame>
  )
}

export function Spectra() {
  const [op, setOp] = useState('d2')
  const ms = [['galerkin', 'Galerkin'], ['tau', 'tau'], ['collocation', 'colocación LGL'], ['chebcol', 'Chebyshev']]
  const series = ms.map(([m, n], i) => {
    const e = stab.operators[`${op}|${m}`]
    if (op === 'd2') { const a = e.re.map((r) => Math.abs(r)).sort((u, v) => u - v); return { name: n, x: a.map((_, k) => k + 1), y: a, color: PALETTE[i] } }
    return { name: n, x: e.re, y: e.im, color: PALETTE[i] }
  })
  const O = stab.operators
  const ratio = (O['d2|tau'].rho / O['d2|galerkin'].rho).toFixed(1)
  const rCol = (O['d2|tau'].rho / O['d2|collocation'].rho).toFixed(0)
  const rAdv = (O['d1|tau'].rho / O['d1|collocation'].rho).toFixed(2)
  return (
    <Frame kicker="3 · Del espacio al tiempo" title="Espectros: la desventaja de tau (difusión) es una constante" lead={<>En difusión (N=32), tau es <b>{ratio}× más rígido</b> que Galerkin (≈{rCol}× que colocación); en advección es al revés (≈{rAdv}×). No aparecen eigenvalores inestables.</>}>
      <Col w={700} gap={10}>
        <div className="seg"><button className={op === 'd2' ? 'on' : ''} onClick={() => setOp('d2')}>difusión ν∂ₓₓ</button><button className={op === 'd1' ? 'on' : ''} onClick={() => setOp('d1')}>advección −∂ₓ</button></div>
        {op === 'd2'
          ? <Plot plain series={series} ylog width={700} height={400} xlabel="k (eigenvalores ordenados por |λ|)" ylabel="|λₖ| (adim.)" points markers />
          : <Plot plain series={series} width={700} height={400} xlabel="Re λ (adim.)" ylabel="Im λ (adim.)" points markers xlim={[-30, 1]} />}
      </Col>
      <Col grow gap={20}>
        <div className="tiles"><Tile big={`${ratio}×`} label="ρ de tau frente a Galerkin (difusión, N=32)" tone="bad" /><Tile big={`${(O['d2|chebcol'].rho / O['d2|collocation'].rho).toFixed(2)}×`} label="Chebyshev frente a LGL (difusión)" /></div>
        <Pts items={op === 'd2'
          ? [<>Todos reales y negativos; solo los ≈2N/π más bajos son exactos. <b>El extremo no convergido fija la rigidez.</b></>, <>Desventaja de <b>constante</b> (rigidez), no de signo (inestabilidad).</>]
          : [<>Galerkin y colocación quedan casi sobre el <b>eje imaginario</b>: poca disipación.</>, <>Tau: espectro amortiguado (todos complejos, ninguno con Re λ &gt; 0) y ρ ≈{rAdv}× la colocación: Δt de RK4 ≈3× mayor.</>]} />
      </Col>
    </Frame>
  )
}
