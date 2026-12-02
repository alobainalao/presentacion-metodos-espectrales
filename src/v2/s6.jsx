// Teoría con tablas navegables: orden, ecuaciones, métodos espaciales y temporales. Cada fila o esquema abre su ficha
// (src/v2/fichas/*.js) en el material de respaldo; el botón «volver» regresa a la tabla.
import { useContext } from 'react'
import { Frame, Col, Note, Cap, Verdict } from './ui.jsx'
import { PlayerCtx } from './ctx.js'
import { M } from '../components/Math.jsx'
import { NORMAS, ECUACIONES, ESPACIALES } from './fichas/espacio.js'
import { TEMPORALES } from './fichas/temporales.js'
import { THEO } from './s2.jsx'

export const FICHAS = [
  ['Normas', NORMAS],
  ['Ecuaciones', ECUACIONES],
  ['Métodos espaciales', ESPACIALES],
  ['Métodos temporales', TEMPORALES],
]

/** Texto con mini-marcado: $…$ fórmula en línea, **…** negrita. */
export function Rich({ t }) {
  if (!t) return null
  return String(t).split(/(\$[^$]+\$|\*\*[^*]+\*\*)/g).map((p, i) => {
    if (p.length > 2 && p.startsWith('$') && p.endsWith('$')) return <M key={i} t={p.slice(1, -1)} />
    if (p.length > 4 && p.startsWith('**') && p.endsWith('**')) return <b key={i}><Rich t={p.slice(2, -2)} /></b>
    return p
  })
}

const useGo = () => useContext(PlayerCtx).goTo

export function OrderDef() {
  const go = useGo()
  return (
    <Frame kicker="1 · Norma y orden" title="Orden de convergencia" lead={<>Un método tiene <b>orden p</b> si el error, medido en la norma, decae como la potencia p del tamaño de la discretización.</>}>
      <Col w={600} gap={18}>
        <div className="lbl">Definición</div>
        <div className="big-formula" style={{ fontSize: 22 }}><M block t="\|e(h)\|\le C\,h^{\,p},\qquad h=\begin{cases}\Delta t & \text{(tiempo)}\\ 1/N & \text{(espacio)}\end{cases}" /></div>
        <div className="lbl">Orden observado: la pendiente log–log</div>
        <div className="big-formula" style={{ fontSize: 22 }}><M block t="p\approx\frac{\log(e_1/e_2)}{\log(\Delta t_1/\Delta t_2)}" /></div>
        <div className="lbl">El error total se separa (desigualdad triangular)</div>
        <div className="big-formula" style={{ fontSize: 19 }}><M block t="\|u-u_N^{\Delta t}\|\le\underbrace{\|u-u_N\|}_{\text{espacial}}+\underbrace{\|u_N-u_N^{\Delta t}\|}_{\text{temporal}\ \sim\ C\Delta t^{p}}" /></div>
      </Col>
      <Col grow gap={14}>
        <Note title="En espacio">DF y EF: el orden lo fija el método (esténcil de orden <M t="p" />; EF de grado <M t="k" />: <M t="h^{k+1}" /> en <M t="L^2" />) y no mejora aunque <M t="u" /> sea más suave. Las de referencia aquí, DF de 2.º orden y EF P1, dan <M t="N^{-2}" />. Espectral: <M t="N^{-s}" /> si <M t="u\in H^s" />, <M t="\rho^{-N}" /> si es analítica; el orden <b>crece con la suavidad</b>.</Note>
        <Note title="En tiempo">Error local <M t="O(\Delta t^{p+1})" /> por paso, global <M t="O(\Delta t^{p})" />. Consistencia + estabilidad ⇒ convergencia (Dahlquist con N fijo; si N→∞ a la vez, Lax–Richtmyer).</Note>
        <Note tone="warn" title="El error temporal decide">Legendre con solución analítica: <M t="N\approx16" /> ya da ≈10⁻¹¹; el integrador necesita orden 3–4 o pasos muy pequeños.</Note>
        <button className="linkish" onClick={() => go('orden', true)}>Orden clásico frente a orden rígido (reducción de orden) ›</button>
      </Col>
    </Frame>
  )
}

const Row = ({ id, children }) => {
  const go = useGo()
  return <tr className="clk" onClick={() => go(`f-${id}`, true)} title="Abrir la ficha">{children}<td className="go">›</td></tr>
}

export function EqTable() {
  return (
    <Frame kicker="2 · Ecuaciones" title="Las ecuaciones que resolvemos" fit lead={<>Cada ecuación pone a prueba <b>un tipo distinto de rigidez</b>. Clic en una fila para ver su ficha.</>}>
      <Col grow>
        <table className="t2 dense">
          <thead><tr><th style={{ width: 300 }}>Ecuación</th><th style={{ width: 190 }}>Tipo</th><th style={{ width: 230 }}>Dominio · frontera · base</th><th>Por qué la elegimos</th><th /></tr></thead>
          <tbody>{Object.entries(ECUACIONES).map(([k, e]) => (
            <Row key={k} id={k}><td><b>{e.name}</b><div className="eq"><M t={e.row.eq} /></div></td><td>{e.row.tipo}</td><td>{e.row.donde}</td><td>{e.row.por}</td></Row>
          ))}</tbody>
        </table>
      </Col>
    </Frame>
  )
}

export function SpatialTable() {
  const go = useGo()
  const rows = Object.entries(ESPACIALES).filter(([k]) => k !== 'dfef')
  return (
    <Frame kicker="3 · Métodos espaciales" title="Métodos espectrales en espacio" fit lead={<>Mismo espacio de polinomios, <b>distinta forma de imponer la ecuación</b>: eso cambia la matriz y su rigidez. Clic en una fila para ver su ficha.</>}>
      <Col grow gap={10}>
        <table className="t2 dense">
          <thead><tr><th style={{ width: 280 }}>Método</th><th>Cómo impone la ecuación</th><th style={{ width: 170 }}>Matriz A</th><th className="num" style={{ width: 130, textTransform: 'none', letterSpacing: 0, fontSize: 15 }}>ρ(ν∂ₓₓ) · N=32</th><th style={{ width: 280 }}>Cuándo conviene</th><th /></tr></thead>
          <tbody>{rows.map(([k, e]) => (
            <Row key={k} id={k}><td><b>{e.name}</b></td><td>{e.row.idea}</td><td>{e.row.matriz}</td><td className="num"><b>{e.row.rho}</b></td><td>{e.row.uso}</td></Row>
          ))}</tbody>
        </table>
        <Cap>ρ relativo a Legendre–colocación: cuánto más rígido es el operador de difusión (y cuánto menor el Δt de un explícito). Referencia de comparación: <button className="linkish inline" onClick={() => go('f-dfef', true)}>diferencias y elementos finitos ›</button></Cap>
      </Col>
    </Frame>
  )
}

const FAMS = [
  { n: 'Explícitos', s: ['rk4', 'ssprk3', 'ab2', 'ab3'], L: 'explícita', est: <>región acotada: <M t="\Delta t\lesssim c/\rho(A)" /></>, cost: '1 a 4 evaluaciones' },
  { n: 'IMEX multipaso', s: ['cnab2', 'sbdf2', 'sbdf3', 'sbdf4'], L: 'implícita (CN o BDF); N extrapolada', est: 'CN y BDF2 A-estables; BDF3, BDF4 A(α): 86°, 73°', cost: '1 sistema lineal (LU fija)' },
  { n: 'IMEX Runge–Kutta', s: ['cnrk3', 'ars222', 'ars443', 'ark46'], L: 'implícita por etapas; N explícita', est: 'ARS y ARK: parte implícita L-estable', cost: 's sistemas lineales' },
  { n: 'Exponenciales', s: ['ifrk4', 'etdrk4'], L: <>exacta: <M t="e^{\Delta tL},\ \varphi_k(\Delta tL)" /></>, est: 'L no limita el paso', cost: 'φₖ: gratis si L es diagonal' },
  { n: 'Implícitos y alto orden', s: ['gauss2', 'radau5', 'sdc', 'st'], L: 'todo implícito o un sistema global', est: 'Gauss y Radau A-estables', cost: 'sistemas de tamaño sN o NₓNₜ' },
]

export function TemporalTable() {
  const go = useGo()
  const ord = (k) => ({ ...THEO, cnab2: 2, ab2: 2, st: 'espectral' })[k] ?? ''
  return (
    <Frame kicker="4 · Métodos temporales" title="Esquemas temporales" fit lead={<>Separamos <M t="\dot{\mathbf s}=L\mathbf s+N(\mathbf s)" />: las familias se distinguen por <b>cómo tratan la parte lineal rígida L</b>. Clic en un esquema para ver su ficha.</>}>
      <Col grow>
        <table className="t2 dense">
          <thead><tr><th style={{ width: 170 }}>Familia</th><th style={{ width: 400 }}>Esquemas (orden p)</th><th>Parte lineal L</th><th>Estabilidad</th><th style={{ width: 190 }}>Costo por paso</th></tr></thead>
          <tbody>{FAMS.map((f) => (
            <tr key={f.n}><td><b>{f.n}</b></td>
              <td><div className="chips2">{f.s.map((k) => <button key={k} className="chip2 clkchip" onClick={() => go(`f-${k}`, true)}>{TEMPORALES[k]?.name || k}{ord(k) && <small>p={ord(k)}</small>}</button>)}</div></td>
              <td>{f.L}</td><td>{f.est}</td><td>{f.cost}</td></tr>
          ))}</tbody>
        </table>
      </Col>
    </Frame>
  )
}

/** Ficha de respaldo: definición, propiedades, lo medido en este trabajo y preguntas típicas. */
export function Ficha({ f, group }) {
  const { goTo: go, titles = {} } = useContext(PlayerCtx)
  return (
    <Frame kicker={`Ficha · ${group}`} title={<span className="f-title"><span>{f.name}</span>{f.full && <span className="f-sub">{f.full}</span>}</span>} lead={<Rich t={f.idea} />} className="ficha" fit>
      <Col w={590} gap={14}>
        <div className="chips2">{f.family && <span className="chip2 acc">{f.family}</span>}{f.verdict && <><Verdict k={f.verdict[0]} /><span className="vtxt"><Rich t={f.verdict[1]} /></span></>}</div>
        {f.formula?.length > 0 && <div className="fx">{f.formula.map((t, i) => <M key={i} block t={t} />)}</div>}
        <table className="t2 props"><tbody>{(f.props || []).map(([a, b]) => <tr key={a}><td>{a}</td><td><Rich t={b} /></td></tr>)}</tbody></table>
      </Col>
      <Col grow gap={14}>
        <div className="lbl">En este trabajo</div>
        <ul className="pts sm">{(f.measured || []).map((m, i) => <li key={i}><Rich t={m} /></li>)}</ul>
        {f.concl?.length > 0 && <div className="note ok qa"><b className="note-t">Conclusiones</b><ul className="pts sm">{f.concl.map((m, i) => <li key={i}><Rich t={m} /></li>)}</ul></div>}
        {(f.qa || []).map(([q, a]) => <div key={q} className="note qa"><b className="note-t">Si preguntan</b><div><b><Rich t={q} /></b> <Rich t={a} /></div></div>)}
        {f.see?.length > 0 && <div className="see">Ver también: {f.see.filter((id) => titles[id]).map((id, k) => <span key={id}>{k > 0 && ' · '}<button className="linkish inline" onClick={() => go(id, false)}>{titles[id]}</button></span>)}</div>}
      </Col>
    </Frame>
  )
}

export function FichasIndex() {
  const go = useGo()
  return (
    <Frame kicker="Respaldo · Fichas" title="Fichas de respaldo" lead={<>Una ficha por norma, ecuación y método. También se abren con clic desde las tablas de la teoría.</>}>
      <Col grow gap={20}>
        {FICHAS.map(([g, F]) => (
          <div key={g}>
            <div className="lbl" style={{ marginBottom: 8 }}>{g}</div>
            <div className="chips2">{Object.entries(F).map(([k, f]) => <button key={k} className="chip2 clkchip" onClick={() => go(`f-${k}`, true)}>{f.name}</button>)}</div>
          </div>
        ))}
      </Col>
    </Frame>
  )
}
