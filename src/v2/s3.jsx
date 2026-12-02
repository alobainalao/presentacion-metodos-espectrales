import { useState } from 'react'
import { Frame, Col, Pts, Note, Tile, Cap, Bars, Verdict } from './ui.jsx'
import { PRETTY } from './s2.jsx'
import Plot, { PALETTE } from '../components/Plot.jsx'
import { dtmax, cost, ranking, chebyshev, imexCheb, chebFull, largeN, kdvEqual, fitSlope } from '../data/index.js'

const e1 = (v) => v.toExponential(1).replace('e-', '·10⁻').replace('e+', '·10').replace(/⁻(\d)/g, (_, d) => '⁻' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d])

export function DtMax() {
  const E = dtmax.explicit, I = dtmax.imex
  const series = [
    { name: 'difusión', x: E['d2|collocation|rk4'].N, y: E['d2|collocation|rk4'].dtmax, color: PALETTE[1], label: 'difusión' },
    { name: 'advección', x: E['d1|collocation|rk4'].N, y: E['d1|collocation|rk4'].dtmax, color: PALETTE[0], label: 'advección' },
    ...['galerkin', 'tau'].flatMap((m) => ['d2', 'd1'].map((o) => ({ name: `${o}${m}`, x: E[`${o}|${m}|rk4`].N, y: E[`${o}|${m}|rk4`].dtmax, muted: true }))),
  ]
  const sl2 = fitSlope(E['d2|collocation|rk4'].N, E['d2|collocation|rk4'].dtmax, 2)
  const sl1 = fitSlope(E['d1|collocation|rk4'].N, E['d1|collocation|rk4'].dtmax, 2)
  const base = I['burgers|collocation|rk4'].dtmax[3]
  const rows = ['cn', 'ars222', 'cnrk3', 'sbdf2', 'etdrk4'].map((s) => { const v = I[`burgers|collocation|${s}`].dtmax[3] / base; return { label: s === 'cn' ? 'CN/AB2' : PRETTY[s], value: v, text: (s === 'etdrk4' ? '≥ ' : '') + v.toFixed(0) + '×', tone: s === 'etdrk4' ? 'ok' : '' } })
  return (
    <Frame kicker="5 · PDE: estabilidad" title="Δt máximo frente a N: la factura de la rigidez" lead={<>Con RK4 el paso cae como <b>N⁻⁴</b> en difusión. IMEX de orden 2 y ETDRK4: pasos <b>60 a 800 veces mayores</b> (Burgers ν=0.1, N=32; el cociente crece con N).</>}>
      <Col w={600} gap={6}>
        <Plot plain endLabels labelW={96} series={series} xlog ylog width={600} height={400} xlabel="N (grado del polinomio)" ylabel="Δt máx de RK4 (adim.)" slopes={[{ label: 'N⁻⁴', x0: 16, y0: 1e-3, p: -4 }, { label: 'N⁻²', x0: 16, y0: 0.1, p: -2 }]} />
        <Cap>Pendientes medidas (colocación): difusión <b>{sl2.toFixed(2)}</b>, advección <b>{sl1.toFixed(2)}</b>. En gris: Galerkin y tau.</Cap>
      </Col>
      <Col grow gap={14}>
        <div style={{ fontSize: 19.5, fontWeight: 650, color: 'var(--ink)' }}>Δt estable / Δt de RK4 (cociente, adim.) · Burgers ν=0.1, N=32</div>
        <Bars rows={rows} log width={500} labelW={120} valueW={70} min={10} h={30} gap={10} />
        <Cap>ETDRK4 llegó al tope de la búsqueda (Δt=1): 794× es una cota inferior.</Cap>
        <Note title="Lectura">El paso ya no lo fija la difusión sino <b>la convección o la precisión</b>.</Note>
      </Col>
    </Frame>
  )
}

export function Cost() {
  const rows = [['galerkin', 'Galerkin', 'banda (φₖ densa)'], ['tau', 'tau', 'densa'], ['collocation', 'colocación', 'densa'], ['fourier', 'Fourier', 'diagonal']].flatMap(([m, n, s]) => {
    const c = cost[`${m}|setup|256`]
    return [{ label: n, sub: `${s} · φₖ(ΔtA)`, value: c.phis, text: c.phis >= 1 ? `${c.phis.toFixed(0)} s` : `${(c.phis * 1e3).toFixed(1)} ms`, tone: c.phis > 1 ? 'bad' : 'ok' }, { label: '', sub: 'LU de I−cA', value: c.factor, text: `${+(c.factor * 1e3).toPrecision(2)} ms`, tone: 'mut' }]
  })
  return (
    <Frame kicker="5 · PDE: costo" title="Costo por paso y pre-cálculo" lead={<>Con la implementación general, a N ≤ 256 el costo por paso apenas depende de la estructura. Lo que sí pesa es el <b>pre-cálculo de φₖ</b>: O(N³) para toda A no diagonal (φₖ de una banda es densa).</>}>
      <Col w={620} gap={10}>
        <div style={{ fontSize: 19.5, fontWeight: 650, color: 'var(--ink)' }}>Tiempo de pre-cálculo en frío [s o ms], N = 256 (escala log)</div>
        <Bars rows={rows} log width={620} labelW={190} valueW={80} h={24} gap={6} />
        <Cap>Galerkin: 61 s en frío; 23.6 s al repetir.</Cap>
      </Col>
      <Col grow gap={20}>
        <Pts items={[
          <><b>Por paso</b>, con la implementación general (e5), banda y densa quedan dentro del ruido a N ≤ 256; con solvers banda (e14) ya a N=256 la LU es 22× y el paso CN 5× más rápido.</>,
          <><b>ETDRK4 con A no diagonal</b>: decenas de segundos de pre-cálculo, frente a milisegundos de una LU. Aquí los multipaso arrancan con ETDRK4 y pagan ese mismo costo.</>,
          <><b>Fourier</b>: A diagonal, exponenciales prácticamente gratis.</>,
        ]} />
        <Note title="Matiz">Con Δt constante y geometría fija, el pre-cálculo se amortiza en ≳2·10⁴ pasos.</Note>
      </Col>
    </Frame>
  )
}

const PNAME = { heat: 'Calor (Legendre)', advection: 'Advección (Legendre)', burgers: 'Burgers (Legendre)', allen_cahn: 'Allen–Cahn (Legendre)', fourier_advection: 'Advección (Fourier)', fourier_burgers: 'Burgers (Fourier)', kdv: 'KdV (Fourier)' }
const ORD2 = ['cn', 'sbdf2', 'cnrk3', 'ars222']

export function Ranking() {
  const [p, setP] = useState('burgers')
  const [tol, setTol] = useState('1e-07')
  const rows = ranking[`${p}|${tol}`] || []
  const best = {}
  rows.forEach((r) => { if (Number.isFinite(r.time) && (!best[r.scheme] || r.time < best[r.scheme].time)) best[r.scheme] = r })
  const list = Object.values(best).sort((a, b) => a.time - b.time)
  const miss = [...new Set(rows.map((r) => r.scheme))].filter((s) => !best[s])
  const cnt = {}
  list.forEach((r) => { cnt[r.method] = (cnt[r.method] || 0) + 1 })
  const main = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0]
  const MNAME = { collocation: 'colocación', tau: 'tau', galerkin: 'Galerkin', fourier: 'Fourier', chebcol: 'Chebyshev' }
  const bars = list.slice(0, 11).map((r, i) => ({ label: <>{PRETTY[r.scheme] || r.scheme}{r.method !== main && <small style={{ display: 'inline', marginLeft: 6 }}>{MNAME[r.method] || r.method}</small>}</>, value: r.time, text: `${(r.time * 1e3).toFixed(1)} ms`, tone: i === 0 ? 'ok' : ORD2.includes(r.scheme) ? 'mut' : '' }))
  return (
    <Frame kicker="5 · PDE: eficiencia" title="Tiempo hasta alcanzar una tolerancia" lead={<>Para cada esquema, la corrida <b>más barata</b> que cumple el error (Legendre N=16 y Fourier; corridas únicas). A 10⁻⁹ solo llega un esquema de orden 2.</>}>
      <Col w={680} gap={12}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select value={p} onChange={(e) => setP(e.target.value)}>{Object.entries(PNAME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <div className="seg">{['0.0001', '1e-07', '1e-09'].map((t) => <button key={t} className={t === tol ? 'on' : ''} onClick={() => setTol(t)}>tol {t === '0.0001' ? '10⁻⁴' : t === '1e-07' ? '10⁻⁷' : '10⁻⁹'}</button>)}</div>
        </div>
        {list.length ? <Bars rows={bars} log width={680} labelW={150} valueW={90} h={25} gap={6} /> : <div className="cap">Ningún esquema alcanza esta tolerancia en la malla de pasos probada.</div>}
        <Cap>Discretización: {({ collocation: 'colocación', fourier: 'Fourier', tau: 'tau', galerkin: 'Galerkin' })[main] || main}, salvo indicación.{miss.length > 0 && <> No alcanzan la tolerancia: {miss.map((s) => PRETTY[s] || s).join(', ')}.</>} Tolerancia = error temporal frente a la referencia del mismo semidiscreto (en KdV, N=64, el error espacial es 1.7·10⁻³).</Cap>
      </Col>
      <Col grow gap={20}>
        <Pts items={[<>A 10⁻⁷ algún esquema de <b>orden 2</b> (en gris) llega en 5 de 7 problemas; a 10⁻⁹ solo CN/RK3, en Burgers y Allen–Cahn.</>, <>A 10⁻⁹ <b>IFRK4 o ETDRK4</b> son 1.º o 2.º en 7 de 7; IFRK4 encabeza 5, con márgenes de 1–12 % (dentro del ruido).</>]} />
        <Note tone="warn" title="Sesgo conocido">N=16 (rigidez moderada) y Python: entre 1.º y 2.º la diferencia es &lt; 30 % en 17 de 21 casos. No prueba el régimen de N grande, donde RK4 paga Δt ∼ N⁻⁴ en difusión.</Note>
      </Col>
    </Frame>
  )
}

export function KdvEqual() {
  const hi = { etdrk4: PALETTE[1], rk4: PALETTE[0], ark46: PALETTE[2], ifrk4: PALETTE[3] }
  const series = Object.keys(kdvEqual.runs).map((n) => ({ name: PRETTY[n], x: kdvEqual.runs[n].time, y: kdvEqual.runs[n].err, color: hi[n], muted: !hi[n] }))
  const tols = Object.keys(kdvEqual.best)
  const tolTxt = { '0.001': '10⁻³', '0.0001': '10⁻⁴', '1e-05': '10⁻⁵', '1e-06': '10⁻⁶' }
  return (
    <Frame kicker="Límites cubiertos · 3" title="KdV a error igual: ¿ganan los exponenciales?" lead={<>Comparando a <b>igual error</b> (no a igual Δt), ETDRK4 es 1.º o 2.º en las 4 tolerancias (1.º en 3 de 4).</>}>
      <Col w={620} gap={6}>
        <Plot plain series={series} xlog ylog ylim={[1e-7, 1]} width={620} height={400} xlabel="tiempo de cómputo [s]" ylabel="error L² en T = 4 (adim.)" title="Dos solitones, Fourier N=128" />
        <Cap>Faltan puntos donde el esquema explota. En gris: CN/RK3, ARS(4,4,3), SBDF3, SBDF4.</Cap>
      </Col>
      <Col grow gap={18}>
        <table className="t2"><thead><tr><th>tol.</th><th>1.º</th><th>2.º</th><th className="num">RK4</th></tr></thead>
          <tbody>{tols.map((t) => {
            const row = Object.entries(kdvEqual.best[t]).filter(([, v]) => v).sort((a, b) => a[1][0] - b[1][0])
            const rk = kdvEqual.best[t].rk4
            return <tr key={t}><td><b>{tolTxt[t] || t}</b></td>{[0, 1].map((i) => <td key={i} style={{ color: row[i]?.[0] === 'etdrk4' ? 'var(--ok)' : undefined, fontWeight: row[i]?.[0] === 'etdrk4' ? 650 : 400 }}>{row[i] ? PRETTY[row[i][0]] : '—'}</td>)}<td className="num">{rk ? `${(rk[0] * 1e3).toFixed(0)} ms` : '—'}</td></tr>
          })}</tbody></table>
        <Pts size={19.5} items={[<>RK4 solo es estable con Δt ≤ 2.5·10⁻³: no ofrece tolerancias gruesas baratas.</>, <>SBDF3 y SBDF4: inestables a todo Δt probado con N=128 (dos solitones).</>]} />
        <Cap>Un solo problema dispersivo: no se generaliza sin medirlo.</Cap>
      </Col>
    </Frame>
  )
}

export function ChebVsLegendre() {
  const NS = [8, 12, 16, 24, 32, 48, 64, 96, 128], c = chebyshev
  const rho = [
    { name: 'ν∂ₓₓ LGL', x: NS, y: c.rho['d2|collocation'], color: PALETTE[0], label: 'difusión · Legendre' },
    { name: 'ν∂ₓₓ CGL', x: NS, y: c.rho['d2|chebcol'], color: PALETTE[1], label: 'difusión · Chebyshev' },
    { name: '−∂ₓ LGL', x: NS, y: c.rho['d1|collocation'], color: PALETTE[0], dash: '6 3', label: 'advección · Legendre' },
    { name: '−∂ₓ CGL', x: NS, y: c.rho['d1|chebcol'], color: PALETTE[1], dash: '6 3', label: 'advección · Chebyshev' },
  ]
  const r64 = c.rho['d2|chebcol'][6] / c.rho['d2|collocation'][6]
  const same = ['cn', 'sbdf2', 'sbdf3', 'sbdf4', 'cnrk3', 'ars222', 'ifrk4', 'etdrk4'].every((s) => imexCheb[`collocation|32|${s}`] === imexCheb[`chebcol|32|${s}`])
  return (
    <Frame kicker="5 · PDE: base espacial" title="Chebyshev frente a Legendre" lead={<>Chebyshev <b>desplaza una constante</b> ({r64.toFixed(2)}× en ρ); no cambia el escalamiento ni la clasificación de esquemas.</>}>
      <Col w={640}>
        <Plot plain endLabels labelW={190} series={rho} xlog ylog width={640} height={420} xlabel="N (grado del polinomio)" ylabel="ρ(A) (adim.)" />
      </Col>
      <Col grow gap={22}>
        <div className="tiles"><Tile big={`${r64.toFixed(2)}×`} label="ρ(∂ₓₓ) Chebyshev / Legendre, N=64" /></div>
        <div className="tiles"><Tile big={e1(imexCheb['collocation|32|rk4'])} label="Δt máx RK4 · Legendre (Burgers N=32)" small /><Tile big={e1(imexCheb['chebcol|32|rk4'])} label="Δt máx RK4 · Chebyshev (malla ×1.47)" small tone="warn" /></div>
        <Pts size={19.5} items={[<>Δt de RK4 con Chebyshev: 1.5–1.8× menor en difusión (≈2 en Burgers), casi igual en advección (≤ 8 %).</>, same ? <>IMEX y exponenciales: <b>mismo Δt máx</b> en ambas bases con N=32 (con N=16 difiere CN: 0.10 frente a 0.147).</> : null, <>Órdenes y errores <b>idénticos</b> en Burgers y Allen–Cahn.</>]} />
      </Col>
    </Frame>
  )
}

const MN = { galerkin: 'Legendre–Galerkin', tau: 'Legendre–tau', collocation: 'Legendre–colocación', chebgalerkin: 'Chebyshev–Galerkin', chebtau: 'Chebyshev–tau', chebcol: 'Chebyshev–colocación' }

export function SixSpatial() {
  const ref = chebFull.rho['d2|collocation'][4]
  const rows = Object.keys(MN).map((m) => { const v = chebFull.rho[`d2|${m}`][4]; return { label: MN[m], value: v, text: `${(v / ref).toFixed(v / ref < 2 ? 2 : 1)}×`, tone: v / ref > 5 ? 'bad' : v / ref > 1.5 ? 'warn' : 'ok' } }).sort((a, b) => a.value - b.value)
  return (
    <Frame kicker="Límites cubiertos · 1" title="Las seis discretizaciones polinomiales" lead={<>Chebyshev–tau es la más rígida: <b>{(chebFull.rho['d2|chebtau'][4] / ref).toFixed(0)}× la colocación LGL</b>. Pero los órdenes temporales son idénticos en las seis.</>}>
      <Col w={680} gap={10}>
        <div style={{ fontSize: 17.5, fontWeight: 650, color: 'var(--ink2)' }}>Radio espectral de ν∂ₓₓ con N = 32, relativo a Legendre–colocación</div>
        <Bars rows={rows} width={680} labelW={210} valueW={70} h={34} gap={12} />
      </Col>
      <Col grow gap={22}>
        <Pts items={[
          <>Todas escalan como <b>N⁴</b> en difusión; en advección como N² (Legendre–tau algo menos, N^1.6–1.85).</>,
          <>En advección, Chebyshev–tau llega a ρ = {chebFull.rho['d1|chebtau'][4].toFixed(0)} frente a {chebFull.rho['d1|collocation'][4].toFixed(0)}; Legendre–tau baja a {chebFull.rho['d1|tau'][4].toFixed(0)}.</>,
          <>Burgers y Allen–Cahn, 8 esquemas: <b>mismos órdenes</b> (SBDF3 3.0, CN 2.0; RK4 4.0 medido solo en Allen–Cahn).</>,
        ]} />
        <Note title="Mensaje">La base cambia la <b>estabilidad</b> (las constantes), no la convergencia temporal.</Note>
      </Col>
    </Frame>
  )
}

export function LargeN() {
  const N = largeN.N, G = largeN.galerkin_banded, D = largeN.dense_cheb, L = N.length - 1
  const ser = (k, nm, col, dash) => ({ name: nm, x: N, y: k.map((r) => r.med), color: col, dash, label: nm })
  return (
    <Frame kicker="Límites cubiertos · 2" title="Banda frente a densa con N hasta 4096" lead={<>Con la implementación general (e5) no se veía; con solvers banda, Galerkin–Shen <b>ya gana a N=256</b> (LU 22×, CN 5×) y llega a 8084×/171× en N=4096.</>}>
      <Col w={390} gap={6}>
        <Plot plain endLabels labelW={70} series={[ser(G.factor, 'banda', PALETTE[0]), ser(D.factor, 'densa', PALETTE[1], '6 3')]} xlog ylog width={390} height={330} xlabel="N (grado del polinomio)" ylabel="tiempo [s]" title="Factorización de I − cA" />
      </Col>
      <Col w={390} gap={6}>
        <Plot plain endLabels labelW={70} series={[ser(G.cn, 'banda', PALETTE[0]), ser(D.cn, 'densa', PALETTE[1], '6 3')]} xlog ylog width={390} height={330} xlabel="N (grado del polinomio)" ylabel="tiempo por paso [s]" title="Paso implícito (CN)" />
        <Cap>Mediana de 7 corridas.</Cap>
      </Col>
      <Col grow gap={22}>
        <div className="tiles"><Tile big={`${(D.factor[L].med / G.factor[L].med).toFixed(0)}×`} label="factorización más barata (N=4096)" tone="ok" /></div>
        <div className="tiles"><Tile big={`${(D.cn[L].med / G.cn[L].med).toFixed(0)}×`} label="paso implícito más rápido (N=4096)" tone="ok" /></div>
        <Cap>Solo se midió el núcleo lineal, no la EDP completa a N &gt; 256.</Cap>
      </Col>
    </Frame>
  )
}

export function DebateMatrix() {
  const G = [
    ['rec', [['Fourier + ETDRK4 / IFRK4', 'parte lineal exacta; φₖ diagonales ≈ gratis', 'solo periódico'], ['Colocación (Legendre/Chebyshev) + SBDF3–4, CN/RK3, ARS(4,4,3), ARK4(3)6L', 'Δt 20–160× el de RK4 en Burgers (SBDF4 ≈20×, SBDF3 ≈70×, CN/RK3 ≈160×; N=32); SBDF3, ARS(4,4,3), ARK4(3)6L estables con Δt=10⁻² donde RK4 explota (ν=0.01, N=64)', 'LU reutilizables con Δt fijo']]],
    ['cond', [['Galerkin (Shen) + IMEX', 'con solvers banda ya gana a N=256 (LU 22×, CN 5×); 171× por paso en N=4096', 'requiere solver banda'], ['Legendre + ETDRK4', 'entre los 3 primeros a tol 10⁻⁹ (4 problemas de Legendre, N=16)', 'φₖ: O(N³), N ≲ 100'], ['Colocación + RK4 (advección)', 'Δt ∼ N⁻²: razonable', 'N moderado']]],
    ['bad', [['Colocación + RK4 (difusión, Burgers)', 'Δt ∼ N⁻⁴: 6·10⁻⁶ en difusión ν=1 (N=64); ≈6·10⁻⁴ en Burgers ν=0.01', 'animación 2'], ['Tau + RK4 (difusión)', 'en difusión tau es ≈4× y Chebyshev–tau 11× más rígido que colocación; en advección Legendre–tau es ≈3× menos rígido', 'animación 1'], ['Cualquiera + AB2 / AB3', 'AB2 no contiene el eje imaginario (Δt 36× menor que RK4 en advección); AB3, más lento que RK4 en 14 de 14 casos del ranking', ''], ['Fourier + SBDF3–4 / AB3 (KdV)', 'BDF4 inestable en 0<|Im z|<4.7 (BDF3: <1.9), cerca del origen; AB3 solo cubre |Im z|≤0.72', 'animación 3']]],
  ]
  return (
    <Frame kicker="6 · Debate" title="Matriz de decisión" lead={<>Cada pareja espacial × temporal con un veredicto y <b>la razón principal</b>. Son juicios sobre estos datos (1D, suave, N ≤ 256), no teoremas.</>}>
      <Col grow>
        <table className="t2" style={{ fontSize: 17 }}>
          <thead><tr><th style={{ width: 150 }}>Veredicto</th><th>Pareja</th><th>Por qué</th><th>Nota</th></tr></thead>
          <tbody>{G.flatMap(([k, rows]) => rows.map(([a, b, c], i) => <tr key={a}><td>{i === 0 && <Verdict k={k} />}</td><td><b>{a}</b></td><td>{b}</td><td style={{ color: 'var(--muted)', fontSize: 15.5 }}>{c}</td></tr>))}</tbody>
        </table>
      </Col>
    </Frame>
  )
}
