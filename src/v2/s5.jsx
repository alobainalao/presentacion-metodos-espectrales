// Diapositivas propias de la versión de 30 minutos: error y norma, familias con su fórmula, experimentos,
// parejas buenas y malas, conclusiones y el índice del material de respaldo.
import { useContext } from 'react'
import { Frame, Col, Note, Chip, Cap } from './ui.jsx'
import { PlayerCtx } from './ctx.js'
import { PALETTE } from '../components/Plot.jsx'
import { M } from '../components/Math.jsx'

export function ErrorNorm() {
  const rows = [['L^2', '\\big(\\textstyle\\int e^2\\,dx\\big)^{1/2}', 'error medio · métrica principal'], ['L^\\infty', '\\max_x |e(x)|', 'peor error puntual'], ['H^1', '\\big(\\|e\\|^2+\\|e\'\\|^2\\big)^{1/2}', 'incluye la derivada']]
  return (
    <Frame kicker="1 · Error y convergencia" title="Cómo medimos el error" lead={<>Medimos en una <b>norma</b>, y la desigualdad triangular separa el error en una parte <b>espacial</b> y una <b>temporal</b>.</>}>
      <Col grow gap={28}>
        <div className="big-formula" style={{ fontSize: 24 }}>
          <M block t="\|u(T)-u_N^{\Delta t}\|\;\le\;\underbrace{\|u(T)-u_N(T)\|}_{\text{espacial}\ \sim\ \rho^{-N}}\;+\;\underbrace{\|u_N(T)-u_N^{\Delta t}\|}_{\text{temporal}\ \sim\ C\,\Delta t^{\,p}}" />
        </div>
        <div style={{ display: 'flex', gap: 44 }}>
          <Col w={580} gap={12}>
            <div className="lbl">La norma: el tamaño de un error</div>
            <div style={{ fontSize: 18, color: 'var(--ink2)' }}><M t="\|v\|=0\Leftrightarrow v=0,\quad \|\alpha v\|=|\alpha|\,\|v\|,\quad \|v+w\|\le\|v\|+\|w\|" /></div>
            <table className="t2" style={{ fontSize: 18.5 }}><tbody>{rows.map(([a, b, c]) => <tr key={a}><td style={{ width: 60 }}><M t={a} /></td><td><M t={b} /></td><td style={{ color: 'var(--muted)' }}>{c}</td></tr>)}</tbody></table>
            <Cap>En dimensión infinita las normas no son equivalentes: elegir la norma es elegir la pregunta.</Cap>
          </Col>
          <Col grow gap={14}>
            <div className="lbl">Consecuencia</div>
            <Note tone="warn" title="El error temporal decide">Con <M t="N\approx16" /> el error espacial ya es ≈10⁻¹¹. Para no desperdiciarlo, el integrador necesita <b>orden alto</b> o pasos muy pequeños.</Note>
            <Note title="Orden observado p">Pendiente de log‖e‖ frente a log Δt, medida contra una referencia <b>del mismo semidiscreto</b>, para aislar el error temporal.</Note>
          </Col>
        </div>
      </Col>
    </Frame>
  )
}

const FAM3 = [
  {
    n: 'Explícitos', c: '#7a8699', tone: 'bad',
    f: 's^{n+1}=s^n+\\Delta t\\,\\big(Ls^n+N(s^n)\\big)', R: 'R(z)=1+z',
    what: <>Región <b>acotada</b>: <M t="\Delta t\lesssim c/\rho(L)" />, o sea <M t="\Delta t\sim N^{-4}" /> en difusión con Legendre o Chebyshev.</>,
    s: [['RK4', 4], ['SSP-RK3', 3], ['AB2 / AB3', '2/3']],
  },
  {
    n: 'IMEX', c: PALETTE[0], tone: 'ok',
    f: '(I-\\Delta t L)\\,s^{n+1}=s^n+\\Delta t\\,N(s^n)', R: 'R(z)=\\dfrac{1}{1-z}',
    what: <><M t="|R|\le1" /> en <b>todo</b> <M t="\operatorname{Re}z\le0" />: L ya no limita el paso (BDF3/4: solo un sector de 86°/73°). Uno o s sistemas por paso, LU fija.</>,
    s: [['CN/AB2', 2], ['SBDF2–4', '2–4'], ['CN/RK3', 2], ['ARS(4,4,3)', 3], ['ARK4(3)6L', 4]],
  },
  {
    n: 'Exponenciales', c: PALETTE[1], tone: 'ok',
    f: 's^{n+1}=e^{\\Delta tL}s^n+\\Delta t\\,\\varphi_1(\\Delta tL)\\,N(s^n)', R: 'R(z)=e^{z}',
    what: <>L se integra <b>exacta</b>. Hay que precalcular <M t="e^{\Delta tL}" /> y <M t="\varphi_k" />: casi gratis si L es diagonal (Fourier).</>,
    s: [['IFRK4', 4], ['ETDRK4', 4]],
  },
]

export function Families30() {
  return (
    <Frame kicker="3 · Integradores" title="Familias: cómo trata cada una la parte rígida" lead={<>Separamos <M t="\dot{\mathbf s}=L\mathbf s+N(\mathbf s)" />: L lineal y rígida, N no lineal. Las familias se distinguen por <b>qué hacen con L</b>.</>}>
      <Col grow gap={16}>
        <div style={{ display: 'flex', gap: 18, alignSelf: 'stretch' }}>
          {FAM3.map((f) => (
            <div key={f.n} className="fam" style={{ gap: 12 }}>
              <div className="fam-top" style={{ background: f.c }} />
              <h3 style={{ fontSize: 21 }}>{f.n}</h3>
              <div className="lbl" style={{ marginBottom: -6 }}>prototipo de orden 1</div>
              <div style={{ fontSize: 18.5, color: 'var(--ink)' }}><M t={f.f} /></div>
              <div style={{ fontSize: 21, color: `var(--${f.tone})` }}><M t={f.R} /></div>
              <div style={{ fontSize: 17, color: 'var(--ink2)', lineHeight: 1.4, minHeight: 66 }}>{f.what}</div>
              <div className="chips2">{f.s.map(([a, o]) => <Chip key={a}>{a} <small>p={o}</small></Chip>)}</div>
            </div>
          ))}
        </div>
        <Cap>R(z) es el factor de amplificación sobre <M t="y'=\lambda y" />, con <M t="z=\Delta t\lambda" />; <M t="\varphi_1(z)=(e^z-1)/z" />. También probamos Gauss-2, Radau-5, SDC y colocación espacio-tiempo: muy precisos; competitivos solo a N pequeño (sistema acoplado).</Cap>
      </Col>
    </Frame>
  )
}

export function Experiments() {
  const B = [
    ['17', 'esquemas temporales', 'explícitos, IMEX, exponenciales e implícitos; más colocación espacio-tiempo'],
    ['7', 'discretizaciones espaciales', 'Legendre y Chebyshev × Galerkin, tau y colocación; Fourier en los periódicos'],
    ['5', 'EDP de prueba', 'calor, advección, Burgers, Allen–Cahn y KdV; además Poisson y EDO de Cauchy'],
  ]
  const T = [['p', 'Orden observado', 'pendiente del error frente a Δt'], ['Δt máx', 'Paso máximo estable', 'eigenvalores; simulación en RK4'], ['t(tol)', 'Tiempo hasta tolerancia', 'la corrida más barata que cumple'], ['✔ ✘', 'Estable o explota', '31 corridas animadas']]
  return (
    <Frame kicker="4 · Experimentos" title="Qué se hizo para comprobar la teoría" lead={<>Experimentos dirigidos (no un factorial completo): cada uno responde una pregunta, y cada número es <b>reproducible</b>.</>}>
      <Col grow gap={30}>
        <div style={{ display: 'flex', gap: 36 }}>
          {B.map(([n, a, b]) => (
            <div key={a} style={{ flex: 1 }}>
              <div style={{ fontSize: 56, fontWeight: 760, letterSpacing: -2, lineHeight: 1, color: 'var(--sec-dk)' }}>{n}</div>
              <div style={{ fontSize: 20.5, fontWeight: 680, color: 'var(--ink)', marginTop: 6 }}>{a}</div>
              <div style={{ fontSize: 17, color: 'var(--muted)', marginTop: 4, lineHeight: 1.4 }}>{b}</div>
            </div>
          ))}
        </div>
        <div>
          <div className="lbl" style={{ marginBottom: 10 }}>Qué se midió</div>
          <div style={{ display: 'flex', gap: 28 }}>
            {T.map(([a, b, c]) => (
              <div key={a} style={{ flex: 1, borderTop: '3px solid var(--sec)', paddingTop: 10 }}>
                <div style={{ fontSize: 24, fontWeight: 720, color: 'var(--ink)' }}>{a}</div>
                <div style={{ fontSize: 18, fontWeight: 650, color: 'var(--ink2)', marginTop: 2 }}>{b}</div>
                <div style={{ fontSize: 16, color: 'var(--muted)', marginTop: 3 }}>{c}</div>
              </div>
            ))}
          </div>
        </div>
        <Note tone="ok" title="Validación · 22/22 comprobaciones automáticas">Se recuperan los órdenes teóricos, la convergencia espectral, el primer eigenvalor exacto y el escalamiento N⁴; y el límite de RK4 (calor, N=16) coincide con la simulación: a 0.95·Δt₀ decae, a 1.05·Δt₀ explota.</Note>
      </Col>
    </Frame>
  )
}

const GOOD = [
  { p: 'Fourier + ETDRK4 / IFRK4', why: <>L diagonal: se integra exacta y <M t="\varphi_k" /> cuesta casi nada.</>, ev: 'KdV y Allen–Cahn con Δt grande; a 10⁻⁹, 1.º en los 3 problemas de Fourier' },
  { p: 'Colocación o Galerkin + IMEX de orden 3–4', sub: 'SBDF3/4 · ARS(4,4,3) · ARK4(3)6L, sin dispersión', why: <>Difusión implícita: su Δt ya no depende de N.</>, ev: 'Burgers ν=0.01, N=64, Δt=10⁻²: terminan; RK4 explota' },
  { p: 'RK4 con rigidez moderada', cond: true, why: <>Advección, o difusión débil con N pequeño (1.º en Allen–Cahn, N=16).</> },
]
const BAD = [
  { p: 'Tau + RK4 en difusión', why: <>Tau ≈4× más rígido que colocación: mismo Δt, tau explota.</> },
  { p: 'Explícitos en difusión con N grande', why: <><M t="\Delta t\sim N^{-4}" />: RK4 pide 6·10⁻⁶ con N=64 (ν=1).</> },
  { p: 'SBDF3/SBDF4 o AB3 en KdV', why: <>BDF3/4 inestables en el eje imaginario cerca del origen; AB3 lo cubre solo hasta 0.72.</> },
  { p: 'AB2 en advección o dispersión', why: <>No contiene el eje imaginario: Δt 36× menor que RK4 (N=32).</> },
]
const Item = ({ it, tone }) => (
  <div style={{ borderLeft: `3px solid var(--${it.cond ? 'warn' : tone})`, paddingLeft: 14 }}>
    <div style={{ fontSize: 20.5, fontWeight: 700, color: 'var(--ink)' }}>{it.p}{it.cond && <span className="verd warn" style={{ marginLeft: 10, verticalAlign: 2 }}>condicional</span>}</div>
    {it.sub && <div style={{ fontSize: 16.5, color: 'var(--muted)', marginTop: 1 }}>{it.sub}</div>}
    <div style={{ fontSize: 17.5, color: 'var(--ink2)', lineHeight: 1.38, marginTop: 3 }}>{it.why}</div>
    {it.ev && <div style={{ fontSize: 15.5, color: `var(--${tone})`, marginTop: 3, fontWeight: 550 }}>{it.ev}</div>}
  </div>
)

export function Pairs() {
  return (
    <Frame kicker="5 · Combinaciones" title="Buenas y malas combinaciones" lead={<>Cada veredicto se explica con la misma pregunta: <b>¿caen todos los Δt·λ dentro de la región de estabilidad?</b></>}>
      <Col grow gap={20}>
        <div style={{ display: 'flex', gap: 48 }}>
          <Col grow gap={18}>
            <div className="lbl" style={{ color: 'var(--ok)', fontSize: 16.5 }}>✔ Funcionan</div>
            {GOOD.map((it) => <Item key={it.p} it={it} tone="ok" />)}
          </Col>
          <Col grow gap={18}>
            <div className="lbl" style={{ color: 'var(--bad)', fontSize: 16.5 }}>✘ Fallan</div>
            {BAD.map((it) => <Item key={it.p} it={it} tone="bad" />)}
          </Col>
        </div>
        <Note title="Regla general">La parte lineal rígida, <b>implícita o exacta</b> (su región debe contener los Δt·λ); la no lineal, explícita. La base solo cambia la constante del Δt.</Note>
      </Col>
    </Frame>
  )
}

export function Conclusions30() {
  const C = [
    ['El error temporal decide', 'Legendre con solución analítica: N≈16 ya da ≈10⁻¹¹ ⇒ hace falta orden 3–4.'],
    ['La rigidez es el precio espectral', 'Legendre/Chebyshev: ρ ∼ N⁴ (difusión) y N² (advección); Fourier: N² y N.'],
    ['La estabilidad se lee en el plano complejo', 'todos los Δt·λ en la región: la parte rígida, implícita o exacta.'],
    ['Buenas parejas, medidas', 'Fourier + ETDRK4/IFRK4; colocación o Galerkin + IMEX 3–4 en difusión.'],
    ['Malas parejas, medidas', 'tau + RK4 en difusión; explícitos con difusión y N grande; SBDF3/4 y AB3 en KdV.'],
    ['La base mueve constantes', 'Legendre o Chebyshev: mismas pendientes y misma clasificación.'],
    ['Alta precisión, solo a N pequeño', 'Gauss-2/Radau-5: 1.º en 3 de 6 casos lineales (N=16). Espacio-tiempo: piso espacial con Nₜ≈8–12, también no lineal. Su sistema acoplado crece como (sN)³ o (NₜN)³; SDC, sin ventaja medida.'],
  ]
  return (
    <Frame kicker="6 · Conclusiones" title="Conclusiones">
      <Col grow gap={22}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 44px' }}>
          {C.map(([a, b], i) => <div key={a} style={{ display: 'flex', gap: 14, gridColumn: i === C.length - 1 ? '1 / -1' : undefined }}><div style={{ fontSize: 28, fontWeight: 760, color: 'var(--sec-dk)', width: 26, lineHeight: 1.05 }}>{i + 1}</div><div><div style={{ fontSize: 21, fontWeight: 700, color: 'var(--ink)' }}>{a}</div><div style={{ fontSize: 18.5, color: 'var(--ink2)', lineHeight: 1.38, marginTop: 2 }}>{b}</div></div></div>)}
        </div>
        <div style={{ display: 'flex', gap: 18, alignItems: 'stretch' }}>
          <div style={{ width: 230, fontSize: 19.5, fontWeight: 700, color: 'var(--ink)', alignSelf: 'center', lineHeight: 1.3 }}>¿La mejor combinación? <span style={{ color: 'var(--muted)', fontWeight: 500 }}>No hay una única:</span></div>
          <Note tone="ok" title="Periódico"><b>Fourier + ETDRK4 o IFRK4</b> (empatan en tiempo; ETDRK4, más preciso)</Note>
          <Note tone="ok" title="No periódico, difusivo"><b>Colocación o Galerkin + IMEX 3–4</b> (N pequeño: también RK4, ETDRK4)</Note>
          <Note tone="bad" title="Evitar (medido)">tau + RK4 en difusión; explícitos con N grande; SBDF3/4 en KdV</Note>
        </div>
      </Col>
    </Frame>
  )
}

export function BackupIndex() {
  const { backup = [], goTo } = useContext(PlayerCtx)
  const groups = []
  backup.forEach((s) => {
    let g = groups.find((x) => x.name === s.group)
    if (!g) { g = { name: s.group, items: [] }; groups.push(g) }
    g.items.push(s)
  })
  return (
    <Frame kicker="Respaldo · Índice" title="Material de respaldo" lead={<>No se presenta. Sirve para <b>responder preguntas</b> con los datos completos: haz clic en un tema para abrirlo.</>}>
      <div className="bk-grid">
        {groups.map((g) => (
          <div key={g.name}>
            <div className="lbl">{g.name}</div>
            {g.items.map((s) => <button key={s.id} onClick={() => goTo(s.id)}><em>{s.n}</em>{s.title}</button>)}
          </div>
        ))}
      </div>
    </Frame>
  )
}
