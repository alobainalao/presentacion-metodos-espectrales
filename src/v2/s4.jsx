import { Frame, Col, Pts, Note, Tile, Cap, Chip, Verdict } from './ui.jsx'
import { PRETTY } from './s2.jsx'
import Anim from '../components/Anim.jsx'
import { M } from '../components/Math.jsx'
import stab from '../data/stability.json'
import { anim, classics } from '../data/index.js'

const Eq = ({ t, txt }) => <span style={{ marginLeft: 'auto', fontSize: 16.5, color: 'var(--muted)', display: 'inline-flex', gap: 10, alignItems: 'center' }}><M t={t} />{txt}<span style={{ color: '#444' }}>· gris = referencia</span></span>

export function AnimHeat() {
  const O = stab.operators
  return (
    <Frame kicker="7 · Animaciones" title="Mala combinación: tau + RK4 en difusión" lead={<>Mismo integrador, mismo Δt = 5·10⁻⁵: colocación queda a {(5e-5 / O['d2|collocation'].dtmax.rk4).toFixed(2)}·Δt<sub>máx</sub> (estable), tau a <b>{(5e-5 / O['d2|tau'].dtmax.rk4).toFixed(2)}·Δt<sub>máx</sub> y explota</b>. La desventaja es solo en difusión: en advección Legendre–tau admite un Δt ≈3× mayor.</>}>
      <Anim id="heat" cols={3} panel={[372, 152]} sliderW={200} showCharts={false} extra={<Eq t="u_t=u_{xx}" txt="pulso gaussiano · N=32" />} />
    </Frame>
  )
}

export function AnimBurgers() {
  return (
    <Frame kicker="7 · Animaciones" title="Mala combinación 2: Burgers viscosa" lead={<>RK4 necesita Δt ≲ 6·10⁻⁴ (con 10⁻³ ya queda contaminada). Con Δt = 10⁻² explota, mientras <b>SBDF3 y ETDRK4</b> (y CN/RK3, ARS(4,4,3), ARK4(3)6L) <b>llegan al final</b> con ese mismo paso.</>}>
      <Anim id="burgers" pick={[0, 1, 2, 3, 4, 7]} cols={3} panel={[372, 152]} sliderW={200} showCharts={false} extra={<Eq t="u_t+uu_x=0.01\,u_{xx}" txt="Legendre N=64" />} />
    </Frame>
  )
}

export function AnimKdv() {
  return (
    <Frame kicker="7 · Animaciones" title="KdV con Fourier: dos solitones que se cruzan" lead={<>Con Δt = 10⁻² explotan RK4 (|λ|Δt≈10 &gt; 2.83), SBDF4 (BDF4 es inestable en 0&lt;|Im z|&lt;4.71: ahí caen los modos con |λ|&lt;470) y AB3 (cubre el eje imaginario solo hasta 0.72). Siguen el cruce <b>IFRK4, ETDRK4</b>, ARS(4,4,3) y ARK4(3)6L.</>}>
      <Anim id="kdv" pick={[0, 1, 2, 3, 6, 7]} cols={3} panel={[372, 152]} sliderW={200} showCharts={false} extra={<Eq t="u_t+6uu_x+u_{xxx}=0" txt="N=128" />} />
    </Frame>
  )
}

export function AnimAC() {
  return (
    <Frame kicker="7 · Animaciones" title="Allen–Cahn periódica" lead={<>RK4 tolera Δt ≲ 0.07 y explota con 0.2; <b>IMEX y exponenciales</b> reproducen la dinámica con Δt = 0.2: satura a ±1 con dos interfaces estacionarias.</>}>
      <Anim id="ac" cols={3} panel={[372, 152]} sliderW={200} showCharts={false} extra={<Eq t="u_t=\varepsilon u_{xx}+u-u^3" txt="ε=0.01 · Fourier N=128" />} />
    </Frame>
  )
}

const MET = { collocation: 'LGL', tau: 'tau', chebcol: 'Cheb', fourier: 'Fourier' }
const dtTxt = (d) => (d >= 0.01 ? String(d) : d.toExponential(0).replace('e-', '·10⁻').replace(/⁻(\d)/, (_, x) => '⁻' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[+x]))

export function Diagnostics() {
  const cases = [['heat', 'Calor'], ['burgers', 'Burgers'], ['kdv', 'KdV'], ['ac', 'Allen–Cahn']]
  const all = cases.flatMap(([k]) => anim[k].runs)
  const n = (f) => all.filter(f).length
  const st = (r) => (r.status === 'ok' ? 'ok' : r.steps_done < r.steps ? 'bad' : 'warn')
  return (
    <Frame kicker="7 · Animaciones" title="Diagnóstico de todas las corridas" lead={<>Cada ficha es una ejecución real de <code>integrators.run</code>, comparada con una referencia del mismo semidiscreto. Nada ajustado a mano.</>}>
      <Col grow gap={16}>
        {cases.map(([k, name]) => (
          <div key={k} style={{ display: 'flex', gap: 16, alignItems: 'baseline' }}>
            <div style={{ width: 110, fontSize: 18.5, fontWeight: 700, color: 'var(--ink)', flex: '0 0 auto' }}>{name}</div>
            <div className="chips2">{anim[k].runs.map((r, i) => <Chip key={i} tone={st(r)} title={`error final ${r.err_final ?? '∞'}`}>{MET[r.method]} + {PRETTY[r.scheme]} <small>Δt={dtTxt(r.dt)}</small></Chip>)}</div>
          </div>
        ))}
        <div className="tiles" style={{ marginTop: 8, maxWidth: 760 }}>
          <Tile big={n((r) => r.status === 'ok')} label="estables" tone="ok" />
          <Tile big={n((r) => r.status !== 'ok' && r.steps_done < r.steps)} label="explotan (|u| > 10¹⁰)" tone="bad" />
          <Tile big={n((r) => r.status !== 'ok' && r.steps_done >= r.steps)} label="contaminada (error ≥ 10 % del máximo)" tone="warn" />
        </div>
        <Cap>Tabla completa (pasos, tiempo final, error, milisegundos) en la vista de detalle: tecla D.</Cap>
      </Col>
    </Frame>
  )
}

export function Requirements() {
  const rows = [
    ['ρ(∂ₓₓ) ∼ N⁴ en Legendre/Chebyshev (medido 3.9–3.97)', 'la difusión no puede ir explícita (RK4, ν=1, N=64: Δt ≈ 6·10⁻⁶)', 'C1', 'tratar L implícita o exactamente'],
    ['error espacial ≈ 10⁻¹¹ con N ≈ 16 (pruebas de Legendre)', 'el error temporal decide; a 10⁻⁹ solo un esquema de orden 2 (CN/RK3) llega, en 2 de 7 problemas', 'C2', 'orden ≥ 3 medido en EDP'],
    ['Fourier: espectro sobre el eje imaginario', 'SBDF3/4 y AB3 explotan en KdV (N=128) con Δt = 0.01', 'C3', 'estable en el eje imaginario'],
    ['rigidez y capas internas pueden reducir el orden', 'el orden clásico no garantiza el orden real', 'C4', 'no perder orden'],
    ['estructura: diagonal, banda o densa', 'φₖ cuesta O(N³) para toda A no diagonal (φₖ de una banda es densa)', 'C5', 'pre-cálculo acorde a la estructura'],
  ]
  return (
    <Frame kicker="8 · Síntesis" title="Del espectro a los requisitos del integrador" lead={<>Los criterios de selección <b>no son de gusto</b>: salen de lo que medimos en el espectro de los operadores.</>}>
      <Col grow>
        <table className="t2" style={{ fontSize: 19 }}>
          <thead><tr><th>Hallazgo medido</th><th>Consecuencia para el tiempo</th><th style={{ width: 340 }}>Criterio</th></tr></thead>
          <tbody>{rows.map(([a, b, c, d]) => <tr key={c}><td><b>{a}</b></td><td>{b}</td><td><Chip tone="acc">{c}</Chip> <span style={{ marginLeft: 6, color: 'var(--ink)', fontWeight: 600 }}>{d}</span></td></tr>)}</tbody>
        </table>
      </Col>
    </Frame>
  )
}

const Y = (t) => ['ok', t], X = (t) => ['bad', t], P = (t) => ['warn', t], D = ['mut', '']
const GLYPH = { ok: '✔', bad: '✘', warn: '≈', mut: '—' }
export function Funnel() {
  const R = [
    ['RK4', X('Δt∼N⁻⁴'), Y('4.0'), X('Δt=0.01'), X(''), Y(''), 'cond'],
    ['SSP-RK3', X('Δt∼N⁻⁴'), Y('3.0'), D, D, Y(''), 'out'],
    ['AB2 / AB3', X('Δt∼N⁻⁴'), P('2–3'), X(''), D, Y(''), 'out'],
    ['CN/AB2', Y(''), X('2.0'), Y(''), Y('2.00'), Y(''), 'cond'],
    ['SBDF2', Y(''), X('2.0'), Y(''), Y('2.01'), Y(''), 'cond'],
    ['SBDF3', Y(''), Y('3.0'), X(''), Y('3.02'), Y(''), 'core'],
    ['SBDF4', Y(''), Y('4.0'), X(''), Y('4.0'), Y(''), 'core'],
    ['CN/RK3', Y(''), X('2.0'), Y(''), Y('2.13'), Y(''), 'cond'],
    ['ARS(2,2,2)', Y(''), X('2.0'), Y(''), Y('1.99'), Y(''), 'out'],
    ['ARS(4,4,3)', Y(''), Y('3.0'), Y(''), Y('2.97'), Y(''), 'core'],
    ['ARK4(3)6L', Y(''), Y('4.0'), Y(''), Y('3.92'), P('1 LU, 5 resoluciones'), 'core'],
    ['IFRK4', Y(''), Y('4.0'), Y(''), P('2.97'), Y(''), 'core'],
    ['ETDRK4', Y(''), Y('4.0'), Y(''), Y('4.00'), P('φₖ O(N³)'), 'core'],
    ['Gauss-2 / Radau-5', Y(''), Y('4.0 / 5.0'), D, D, X('sN×sN'), 'cond'],
    ['SDC / espacio-tiempo', Y(''), Y('4 / esp.'), D, D, X('caro'), 'cond'],
  ]
  const Cell = ({ c: [tone, t] }) => <td style={{ textAlign: 'center', color: tone === 'mut' ? '#b5bcc6' : `var(--${tone})`, fontWeight: 700, padding: '3px 8px' }}>{GLYPH[tone]}{t && <small style={{ fontWeight: 500, marginLeft: 5, fontSize: 14.5 }}>{t}</small>}</td>
  return (
    <Frame kicker="8 · Síntesis" title="Embudo de selección" lead={<>17 esquemas frente a los 5 criterios: quedan <b>6 en el núcleo</b>, 7 condicionales (más espacio-tiempo) y 4 descartados.</>}>
      <Col w={860}>
        <table className="t2" style={{ fontSize: 17.5 }}>
          <thead><tr><th>Esquema</th>{['C1 rigidez', 'C2 orden', 'C3 eje imag.', 'C4 capa int.', 'C5 costo'].map((c) => <th key={c} style={{ textAlign: 'center' }}>{c}</th>)}<th>Veredicto</th></tr></thead>
          <tbody>{R.map((r) => <tr key={r[0]}><td style={{ padding: '3px 12px' }}><b>{r[0]}</b></td>{r.slice(1, 6).map((c, i) => <Cell key={i} c={c} />)}<td style={{ padding: '3px 12px' }}><Verdict k={r[6]} /></td></tr>)}</tbody>
        </table>
      </Col>
      <Col grow gap={16}>
        <Pts size={18.5} items={[<>✔ cumple · ≈ parcial · ✘ falla · — no medido.</>, <>C3: KdV (N=128) con Δt = 0.01. C4: orden en la capa interna de Burgers (ν=0.01).</>, <>Descartados por costo medido en el ranking: RK4 más rápido que SSP-RK3 (14 de 17) y que AB3 (14 de 14); CN/RK3 más rápido que ARS(2,2,2) (10 de 10). AB2 no contiene el eje imaginario.</>]} />
      </Col>
    </Frame>
  )
}

export function Choice() {
  const col = (k, title, items) => (
    <div className="fam" style={{ gap: 14 }}>
      <div className="fam-top" style={{ background: `var(--${k === 'core' ? 'ok' : k === 'cond' ? 'warn' : 'bad'})` }} />
      <h3><Verdict k={k} /> <span style={{ marginLeft: 6 }}>{title}</span></h3>
      {items.map(([chips, txt]) => <div key={txt}><div className="chips2" style={{ marginBottom: 5 }}>{chips.map((c) => <Chip key={c} tone={k === 'core' ? 'ok' : k === 'cond' ? 'warn' : 'bad'}>{c}</Chip>)}</div><div style={{ fontSize: 16, color: 'var(--ink2)', lineHeight: 1.33 }}>{txt}</div></div>)}
    </div>
  )
  return (
    <Frame kicker="8 · Síntesis" title="¿Qué esquemas valen la pena?" lead={<>La base espacial cambia la constante del Δt; <b>no cambia la clasificación temporal</b>.</>}>
      <div style={{ display: 'flex', gap: 18, width: '100%', alignSelf: 'flex-start' }}>
        {col('core', 'usar', [[['ETDRK4'], 'Fourier, y Legendre con N ≲ 100. 1.º o 2.º en KdV a igual error (1.º en 3 de 4).'], [['IFRK4'], 'Fourier, más simple. A 10⁻⁹ IFRK4 o ETDRK4 son 1.º o 2.º en 7 de 7; IFRK4 encabeza 5, con márgenes de 1–12 % (dentro del ruido). Baja a ≈3 en la capa de Burgers.'], [['ARS(4,4,3)', 'ARK4(3)6L'], 'Colocación o Galerkin con difusión o reacción (base: orden, estabilidad con Δt grande y KdV a igual error; no están en el ranking de tiempo).'], [['SBDF3', 'SBDF4'], 'Núcleo en difusión/Burgers sin dispersión (SBDF4 más rápido en 11/14; Δt máx ≈3× menor); fallan en KdV.']])}
        {col('cond', 'solo si…', [[['RK4'], 'Advección, o difusión débil con N pequeño (1.º en Allen–Cahn, N=16); evitar en difusión con N≳32.'], [['SBDF2', 'CN/AB2', 'CN/RK3'], 'Robustos pero de orden 2: a 10⁻⁷ alguno llega en 5 de 7 problemas; CN/RK3 llega a 10⁻⁹ en Burgers y Allen–Cahn.'], [['Radau-5', 'Gauss-2'], 'Solo lineales aquí; competitivos con N pequeño (1.º en 3 de 6 casos lineales de Legendre, N=16), caros a N grande (sistema sN×sN).'], [['SDC'], 'Pierde orden con rigidez (1.6).']])}
        {col('out', '', [[['AB2', 'AB3'], 'AB2 no contiene el eje imaginario (Δt 36× menor que RK4 en advección, N=32); AB3: región comparable a RK4 por evaluación, pero más lento que RK4 en 14 de 14 casos del ranking.'], [['SSP-RK3'], 'RK4 más rápido en 14 de 17 casos (fuera de limitadores).'], [['ARS(2,2,2)'], 'Orden 2; CN/RK3 más rápido en 10 de 10 casos del ranking (frente a ARS(4,4,3) no se midió).'], [['tau + RK4 (difusión)'], 'En difusión tau es ≈4× y Chebyshev–tau 11× más rígido que colocación; en advección Legendre–tau es ≈3× menos rígido.']])}
      </div>
    </Frame>
  )
}

export function Recommendations() {
  const R = [
    ['Difusión / reacción-difusión', 'Dirichlet', ['SBDF2–4', 'CN/RK3', 'ARS(4,4,3)', 'ETDRK4 (N≲100)'], ['RK4 con N≳32', 'AB2/AB3', 'tau + RK4']],
    ['Burgers viscosa', 'Legendre / Chebyshev', ['SBDF3/4', 'CN/RK3', 'ARS(4,4,3)', 'ETDRK4'], ['RK4 con Δt > 6·10⁻⁴']],
    ['Allen–Cahn', 'Fourier', ['ETDRK4', 'IFRK4', 'ARS(4,4,3)', 'SBDF2'], ['RK4 con Δt > 0.07']],
    ['KdV (Fourier)', 'N=128, dos solitones', ['ETDRK4', 'IFRK4', 'ARS(4,4,3) hasta 10⁻⁵', 'CN/RK3 hasta 10⁻⁴'], ['SBDF3/4', 'AB3 con Δt=0.01', 'RK4 con Δt > 3·10⁻³']],
    ['Advección periódica', 'Fourier', ['IFRK4', 'ETDRK4', 'RK4'], ['SBDF3/4']],
    ['Advección con entrada', 'Legendre / Chebyshev', ['RK4', 'Radau-5 (lineal)', 'ETDRK4', 'SSP-RK3'], ['AB2', 'BDF3/4']],
  ]
  return (
    <Frame kicker="8 · Conclusión" title="Qué esquema usar en cada problema" lead={<>Regla general: <b>la parte rígida, implícita o exponencial</b>; la no lineal, explícita y de orden coherente.</>}>
      <Col grow>
        <table className="t2" style={{ fontSize: 18.5 }}>
          <thead><tr><th style={{ width: 300 }}>Problema</th><th style={{ color: 'var(--ok)' }}>Combinar con</th><th style={{ color: 'var(--bad)' }}>Evitar</th></tr></thead>
          <tbody>{R.map(([a, b, ok, bad]) => <tr key={a}><td><b>{a}</b><div style={{ fontSize: 15.5, color: 'var(--muted)' }}>{b}</div></td><td><div className="chips2">{ok.map((c) => <Chip key={c} tone="ok">{c}</Chip>)}</div></td><td><div className="chips2">{bad.map((c) => <Chip key={c} tone="bad">{c}</Chip>)}</div></td></tr>)}</tbody>
        </table>
      </Col>
    </Frame>
  )
}

export function Classics() {
  const rows = [['RK4, eje real', '2.785', classics.rk4.real], ['RK4, eje imaginario', '2.828', classics.rk4.imag], ['SSP-RK3, eje real', '2.513', classics.ssprk3.real], ['AB3, eje real', '0.5455', classics.ab3.real], ['BDF3, ángulo A(α)', '86.03°', classics.bdf3_alpha_deg], ['BDF4, ángulo A(α)', '73.35°', classics.bdf4_alpha_deg]]
  return (
    <Frame kicker="Límites cubiertos · 5" title="Hechos clásicos recalculados y fuentes verificadas" lead={<>Lo que antes se citaba de memoria ahora está <b>medido</b>, y los registros clave de la bibliografía se contrastaron en línea.</>}>
      <Col w={560} gap={10}>
        <table className="t2"><thead><tr><th>Hecho clásico</th><th className="num">Teoría</th><th className="num">Medido</th></tr></thead>
          <tbody>{rows.map(([a, b, c]) => <tr key={a}><td>{a}</td><td className="num">{b}</td><td className="num" style={{ color: 'var(--ok)', fontWeight: 650 }}>{typeof c !== 'number' ? c : a.includes('ángulo') ? `${c}°` : c.toPrecision(5)}</td></tr>)}</tbody></table>
        <Cap>Bisección sobre |R(z)| ≤ 1; ángulos en una malla de 0.25° (de ahí 86.25° y 73.5° frente a 86.03° y 73.35°).</Cap>
      </Col>
      <Col grow gap={20}>
        <Pts items={[<><b>Artículos clave verificados</b> (DOI y registro): Shen 1994, Minion 2003, Kennedy–Carpenter 2003, Gottlieb–Shu–Tadmor 2001.</>, <>Libros: existencia, editorial y año verificados en catálogos.</>, <>Shu–Osher 1988: año y DOI verificados; pendiente: volumen y páginas.</>]} />
        <Note tone="warn">Verificar un registro <b>no equivale</b> a haber leído el texto completo.</Note>
      </Col>
    </Frame>
  )
}

export function Validation() {
  const items = [
    ['Órdenes teóricos', 'RK4 4, SBDF2/3/4, ARS, Gauss-2 4, Radau-5 5'],
    ['Convergencia espectral', '< 10⁻¹⁰ con N=24; DF con pendiente −2.00'],
    ['Eigenvalor exacto', 'λ₁ = −(π/2)² con error < 10⁻⁸'],
    ['Escalamiento de rigidez', 'N⁴ y N² (Legendre y Chebyshev)'],
    ['Estabilidad ≈ simulación', 'RK4, calor N=16: 0.95·Δt₀ decae, 1.05·Δt₀ explota'],
    ['Referencia temporal', 'autochequeo con la mitad de pasos'],
    ['Animaciones', '2 de las 31 corridas se recomputan (estado y error dentro de 1.5 décadas)'],
    ['ARK4(3)6L y Chebyshev G/T', 'tableau validado; calor exacto'],
    ['Hechos clásicos', 'límites y ángulos recalculados (≤ 0.5°)'],
    ['Gran N, KdV, capa de Burgers', 'chequeos sobre los JSON'],
    ['Instrumentación', 'no altera resultados (bit a bit)'],
  ]
  return (
    <Frame kicker="9 · Validación" title="Cómo se validó" lead={<>Todo número de la presentación sale de una <b>medición reproducible</b>; lo que no, se marca como clásico, teoría o estimación.</>}>
      <Col w={300} gap={16}>
        <div style={{ fontSize: 96, fontWeight: 760, letterSpacing: -3, lineHeight: 1, color: 'var(--ok)' }}>22/22</div>
        <div style={{ fontSize: 19.5, color: 'var(--ink2)' }}>comprobaciones automáticas pasan.</div>
        <code style={{ fontSize: 15.5, padding: '8px 10px', display: 'block' }}>python3 codigo/tests_validacion.py</code>
      </Col>
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 28px', alignContent: 'start' }}>
        {items.map(([a, b]) => <div key={a} style={{ display: 'flex', gap: 10 }}><span style={{ color: 'var(--ok)', fontWeight: 800, fontSize: 19.5 }}>✓</span><div><div style={{ fontWeight: 650, fontSize: 18.5, color: 'var(--ink)' }}>{a}</div><div style={{ fontSize: 16.5, color: 'var(--muted)' }}>{b}</div></div></div>)}
      </div>
    </Frame>
  )
}

export function Limits() {
  const done = [['ARK de Kennedy–Carpenter', 'ARK4(3)6L implementado: orden 4 medido'], ['Chebyshev solo colocación', 'las 6 discretizaciones polinomiales comparadas'], ['Espacio-tiempo solo lineal', 'Newton global: error 10⁻¹¹'], ['N ≤ 256', 'N hasta 4096: banda 8000× en factorización'], ['Tiempos con ruido', 'mediana de 7 corridas a N grande; el ranking usa corridas únicas'], ['KdV a Δt distintos', 'comparado a igual error'], ['Sin choques', 'capa de Burgers: conservan el orden 9 de 10 esquemas (solo IFRK4 baja a ≈3)']]
  const left = ['Solo un esquema de la familia ARK', 'Solo 1D; a N grande, solo el núcleo lineal', '2D/3D (Navier–Stokes) y pasos adaptativos', 'Choques en Fourier y capas de contorno', 'Una sola máquina']
  return (
    <Frame kicker="9 · Validación" title="Alcance: qué se cubrió y qué queda" lead={<>Los límites declarados antes se convirtieron en <b>mediciones</b>; lo que sigue fuera, se dice explícitamente.</>}>
      <Col w={640} gap={12}>
        <div style={{ fontSize: 14.5, letterSpacing: 1.2, textTransform: 'uppercase', fontWeight: 700, color: 'var(--ok)' }}>Cubierto</div>
        {done.map(([a, b]) => <div key={a} style={{ display: 'flex', gap: 10, fontSize: 19 }}><span style={{ color: 'var(--ok)', fontWeight: 800 }}>✓</span><span style={{ color: 'var(--muted)', width: 230, flex: '0 0 auto' }}>{a}</span><span style={{ color: 'var(--ink)', fontWeight: 550 }}>{b}</span></div>)}
      </Col>
      <Col grow gap={12}>
        <div style={{ fontSize: 14.5, letterSpacing: 1.2, textTransform: 'uppercase', fontWeight: 700, color: 'var(--warn)' }}>Sigue pendiente</div>
        {left.map((a) => <div key={a} style={{ display: 'flex', gap: 10, fontSize: 19, color: 'var(--ink2)' }}><span style={{ color: 'var(--warn)', fontWeight: 800 }}>○</span>{a}</div>)}
      </Col>
    </Frame>
  )
}

export function Conclusions() {
  const C = [
    ['El error temporal decide', 'en las pruebas de Legendre, N≈16 ya da ≈10⁻¹¹ en espacio: hace falta orden 3–4.'],
    ['La rigidez es el precio espectral', 'ρ ∼ N⁴ (difusión), N² (advección) en Legendre/Chebyshev: Δt ∼ N⁻⁴ explícito.'],
    ['Dos buenas parejas generales', 'Fourier + ETDRK4/IFRK4; colocación o Galerkin + IMEX de orden 3–4.'],
    ['Malas parejas medidas', 'tau + RK4 en difusión, RK4 con difusión a N grande, SBDF3–4/AB3 en KdV.'],
    ['Legendre o Chebyshev', 'misma precisión y pendientes; Chebyshev desplaza la constante.'],
    ['Estructura', 'con solvers banda, Shen gana ya a N=256 (CN 5×) y ≈170× por paso a N=4096.'],
  ]
  return (
    <Frame kicker="10 · Conclusiones" title="Conclusiones">
      <Col grow gap={26}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px 40px' }}>
          {C.map(([a, b], i) => <div key={a} style={{ display: 'flex', gap: 14 }}><div style={{ fontSize: 28, fontWeight: 760, color: 'var(--sec-dk)', width: 26, lineHeight: 1.05 }}>{i + 1}</div><div><div style={{ fontSize: 20.5, fontWeight: 700, color: 'var(--ink)' }}>{a}</div><div style={{ fontSize: 18, color: 'var(--ink2)', lineHeight: 1.38, marginTop: 2 }}>{b}</div></div></div>)}
        </div>
        <div style={{ display: 'flex', gap: 18, alignItems: 'stretch' }}>
          <div style={{ width: 230, fontSize: 19.5, fontWeight: 700, color: 'var(--ink)', alignSelf: 'center', lineHeight: 1.3 }}>¿La mejor combinación? <span style={{ color: 'var(--muted)', fontWeight: 500 }}>No hay una única:</span></div>
          <Note tone="ok" title="Periódico"><b>Fourier + ETDRK4</b> (IFRK4 si se quiere más simple)</Note>
          <Note tone="ok" title="No periódico"><b>Colocación o Galerkin + IMEX de orden 3–4</b> (SBDF3/4, ARS(4,4,3)); ETDRK4 si N ≲ 100</Note>
          <Note tone="bad" title="Evitar">tau + RK4 en difusión, y explícitos en difusión con N grande</Note>
        </div>
      </Col>
    </Frame>
  )
}

export function Refs() {
  // Bibliografía del reporte (contrastados en línea solo los indicados en el pie; ver reporte.tex, «Verificación de la bibliografía»).
  const R = [
    <>Canuto, Hussaini, Quarteroni, Zang. <i>Spectral Methods: Fundamentals in Single Domains</i>. Springer, 2006.</>,
    <>Boyd. <i>Chebyshev and Fourier Spectral Methods</i>, 2.ª ed. Dover, 2001.</>,
    <>Trefethen. <i>Spectral Methods in MATLAB</i>. SIAM, 2000.</>,
    <>Shen, Tang, Wang. <i>Spectral Methods: Algorithms, Analysis and Applications</i>. Springer, 2011.</>,
    <>Gottlieb, Orszag. <i>Numerical Analysis of Spectral Methods</i>. SIAM, 1977.</>,
    <>Shen. Efficient spectral-Galerkin method I. <i>SIAM J. Sci. Comput.</i> 15(6) (1994) 1489–1505.</>,
    <>Weideman, Trefethen. The eigenvalues of second-order spectral differentiation matrices. <i>SIAM J. Numer. Anal.</i> 25(6) (1988) 1279–1298.</>,
    <>Hairer, Nørsett, Wanner. <i>Solving Ordinary Differential Equations I</i>. Springer, 1993.</>,
    <>Hairer, Wanner. <i>Solving Ordinary Differential Equations II</i>. Springer, 1996.</>,
    <>Gottlieb, Shu, Tadmor. Strong stability-preserving high-order time discretization methods. <i>SIAM Review</i> 43(1) (2001) 89–112.</>,
    <>Shu, Osher. Efficient implementation of essentially non-oscillatory shock-capturing schemes. <i>J. Comput. Phys.</i> 77 (1988) 439–471.</>,
    <>Ascher, Ruuth, Wetton. Implicit-explicit methods for time-dependent PDEs. <i>SIAM J. Numer. Anal.</i> 32(3) (1995) 797–823.</>,
    <>Ascher, Ruuth, Spiteri. Implicit-explicit Runge–Kutta methods for time-dependent PDEs. <i>Appl. Numer. Math.</i> 25 (1997) 151–167.</>,
    <>Spalart, Moser, Rogers. Spectral methods for the Navier–Stokes equations… <i>J. Comput. Phys.</i> 96(2) (1991) 297–324.</>,
    <>Kennedy, Carpenter. Additive Runge–Kutta schemes for convection–diffusion–reaction equations. <i>Appl. Numer. Math.</i> 44 (2003) 139–181.</>,
    <>Cox, Matthews. Exponential time differencing for stiff systems. <i>J. Comput. Phys.</i> 176(2) (2002) 430–455.</>,
    <>Kassam, Trefethen. Fourth-order time-stepping for stiff PDEs. <i>SIAM J. Sci. Comput.</i> 26(4) (2005) 1214–1233.</>,
    <>Dutt, Greengard, Rokhlin. Spectral deferred correction methods for ODEs. <i>BIT</i> 40(2) (2000) 241–266.</>,
    <>Minion. Semi-implicit spectral deferred correction methods for ODEs. <i>Commun. Math. Sci.</i> 1(3) (2003) 471–500.</>,
    <>Tal-Ezer. Spectral methods in time for parabolic problems. <i>SIAM J. Numer. Anal.</i> 26(1) (1989) 1–11.</>,
  ]
  return (
    <Frame kicker="Referencias" title="Fuentes">
      <Col grow gap={10}>
        <ol style={{ columns: 2, columnGap: 40, margin: 0, paddingLeft: 24, fontSize: 16, lineHeight: 1.36, color: 'var(--ink)' }}>{R.map((r, i) => <li key={i} style={{ marginBottom: 6, breakInside: 'avoid' }}>{r}</li>)}</ol>
        <Cap>Bibliografía del reporte. Contrastados en línea: Shen (1994), Minion (2003), Gottlieb–Shu–Tadmor (2001), Kennedy–Carpenter (2003) y los libros; de Shu y Osher (1988), año y DOI.</Cap>
      </Col>
    </Frame>
  )
}
