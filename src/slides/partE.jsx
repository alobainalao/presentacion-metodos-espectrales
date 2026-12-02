import Slide from './Slide.jsx'
import Plot, { PALETTE } from '../components/Plot.jsx'
import { M } from '../components/Math.jsx'
import { classics, largeN, chebFull, kdvEqual, stNonlinear, shock } from '../data/index.js'

const MN = { galerkin: 'Legendre–Galerkin', tau: 'Legendre–tau', collocation: 'Legendre–colocación', chebgalerkin: 'Chebyshev–Galerkin', chebtau: 'Chebyshev–tau', chebcol: 'Chebyshev–colocación' }
const METHODS = Object.keys(MN)
const NS = [8, 12, 16, 24, 32, 48, 64, 96, 128]
const fx = (v, d = 2) => (v === null || v === undefined ? '—' : v.toExponential(d))

export function SixSpatial() {
  const series = METHODS.map((m, i) => ({ name: MN[m], x: NS, y: chebFull.rho[`d2|${m}`], color: PALETTE[i], dash: m.startsWith('cheb') ? '6 3' : '' }))
  const tauG = chebFull.rho['d2|chebtau'][4] / chebFull.rho['d2|collocation'][4]
  const orders = ['rk4', 'sbdf3', 'cnrk3', 'ars443', 'ark46', 'ifrk4', 'etdrk4', 'cn']
  const AC = (m, s) => chebFull.nl[`AC eps=1e-3|${m}|${s}`].order
  const same = METHODS.every((m) => orders.every((s) => Math.abs(AC(m, s) - AC('galerkin', s)) < 0.1))
  return (
    <Slide kicker="Límites cubiertos · 1" title="Chebyshev completo: Galerkin, tau y colocación en las dos bases">
      <div className="col grow">
        <Plot series={series} xlog ylog width={560} height={360} xlabel="N" ylabel="ρ(ν∂ₓₓ)" title="Radio espectral de ν∂ₓₓ (Dirichlet)" />
        <div className="tiny">Chebyshev–Galerkin: base T<sub>k</sub>−T<sub>k+2</sub> con peso de Chebyshev; Chebyshev–tau: filas de residuo con las condiciones de frontera eliminadas. Primer eigenvalor −(π/2)² con error &lt;10⁻⁸ en ambos (test).</div>
      </div>
      <div className="col" style={{ width: 600 }}>
        <div className="card" style={{ padding: 0 }}>
          <table className="small"><thead><tr><th>método</th><th className="num">ρ(∂ₓₓ), N=32</th><th className="num">Δt máx RK4</th><th className="num">ρ(−∂ₓ), N=32</th></tr></thead>
            <tbody>{METHODS.map((m) => <tr key={m}><td>{MN[m]}</td><td className="num">{fx(chebFull.rho[`d2|${m}`][4], 1)}</td><td className="num">{fx(chebFull.dtmax[`d2|${m}`], 1)}</td><td className="num">{chebFull.rho[`d1|${m}`][4].toFixed(0)}</td></tr>)}</tbody></table>
        </div>
        <div className="card"><h3>Lectura</h3>
          <ul className="small">
            <li><b>Chebyshev–tau es la discretización más rígida</b>: ρ(∂ₓₓ) = {tauG.toFixed(0)}× la de colocación LGL y Δt máx de RK4 ≈ {(chebFull.dtmax['d2|collocation'] / chebFull.dtmax['d2|chebtau']).toFixed(0)}× menor; en advección ρ = {chebFull.rho['d1|chebtau'][4].toFixed(0)} frente a {chebFull.rho['d1|collocation'][4].toFixed(0)}.</li>
            <li>Todas escalan como N⁴ en difusión; en advección ≈N² (tau, N^1.6–1.85).</li>
            <li>Chebyshev–Galerkin <i>amortigua</i> la advección (máx Re λ≈−3.0 en N=32; colocación CGL −2.6; ambos tau ≈−4.9) más que Legendre–Galerkin (−0.27), que hereda d/dt‖u‖²=−u(1)²; el amortiguamiento no es exclusivo del peso.</li>
            <li>Burgers (ν=0.01) y Allen–Cahn (ε=10⁻³), N=24, 8 esquemas: {same ? <b>órdenes idénticos en las 6 discretizaciones</b> : 'órdenes distintos'} (p.ej., en Allen–Cahn: RK4 4.0, ARK4(3)6L 4.1, SBDF3 3.0, CN 2.0; en Burgers RK4, ARK4(3)6L, IFRK4 y ETDRK4 quedan en el piso, sin orden medible).</li>
          </ul></div>
      </div>
    </Slide>
  )
}

export function LargeN() {
  const N = largeN.N
  const G = largeN.galerkin_banded, D = largeN.dense_cheb
  const ser = (k, nm, col, dash) => ({ name: nm, x: N, y: k.map((r) => r.med), color: col, dash })
  const s1 = [ser(G.cn, 'banda · CN (1 solve + 1 apply)', PALETTE[0]), ser(D.cn, 'densa · CN', PALETTE[1], '6 3'), ser(G.rk4, 'banda · RK4', PALETTE[2]), ser(D.rk4, 'densa · RK4', PALETTE[3], '6 3')]
  const s2 = [ser(G.factor, 'banda (SuperLU)', PALETTE[0]), ser(D.factor, 'densa (LAPACK LU)', PALETTE[1], '6 3')]
  const last = N.length - 1
  return (
    <Slide kicker="Límites cubiertos · 2" title="Estructura banda frente a densa con N hasta 4096">
      <div className="col grow" style={{ flexDirection: 'row' }}>
        <Plot series={s1} xlog ylog width={400} height={340} xlabel="N" ylabel="s por paso (mediana de 7)" title="Tiempo por paso" />
        <Plot series={s2} xlog ylog width={350} height={340} xlabel="N" ylabel="s" title="Factorización de I−cA" />
      </div>
      <div className="col" style={{ width: 370 }}>
        <div className="card"><h3>N = 4096 (mediana de 7)</h3>
          <table className="small"><thead><tr><th></th><th className="num">banda</th><th className="num">densa</th><th className="num">cociente</th></tr></thead><tbody>
            <tr><td>factorización</td><td className="num">{fx(G.factor[last].med, 1)} s</td><td className="num">{fx(D.factor[last].med, 1)} s</td><td className="num">{(D.factor[last].med / G.factor[last].med).toFixed(0)}×</td></tr>
            <tr><td>paso CN/SBDF2</td><td className="num">{fx(G.cn[last].med, 1)} s</td><td className="num">{fx(D.cn[last].med, 1)} s</td><td className="num">{(D.cn[last].med / G.cn[last].med).toFixed(0)}×</td></tr>
            <tr><td>paso RK4</td><td className="num">{fx(G.rk4[last].med, 1)} s</td><td className="num">{fx(D.rk4[last].med, 1)} s</td><td className="num">{(D.rk4[last].med / G.rk4[last].med).toFixed(0)}×</td></tr></tbody></table></div>
        <div className="card"><h3>Lectura</h3>
          <ul className="small"><li>Con SuperLU/LAPACK haciendo el trabajo, <b>la ventaja de Galerkin de Shen aparece</b>: factorización O(N) frente a O(N³); paso implícito O(N) frente a O(N²).</li>
            <li>Con la implementación general (e5) no se veía a N≤256; con solvers banda el cociente CN densa/banda ya es 5 en N=256 y crece de 2 (N=128) a 9 (N=512) y 171 (N=4096).</li>
            <li>φₖ(ΔtA) con A densa: N=256 (≈23–61 s; ≈2 s en N=128); N≥512 no se midió (expm de matriz 4N×4N).</li>
            <li>Operadores: u<sub>t</sub>=u<sub>xx</sub>; Shen armado analíticamente y verificado contra el código general (N=32).</li></ul></div>
      </div>
    </Slide>
  )
}

export function KdvEqual() {
  const dts = kdvEqual.dts
  const names = Object.keys(kdvEqual.runs)
  const series = names.map((n, i) => ({ name: n, x: kdvEqual.runs[n].time, y: kdvEqual.runs[n].err, color: PALETTE[i] }))
  const tols = Object.keys(kdvEqual.best)
  return (
    <Slide kicker="Límites cubiertos · 3" title="KdV a error igual: ¿ganan los exponenciales?">
      <div className="col grow">
        <Plot series={series} xlog ylog ylim={[1e-7, 1]} width={580} height={380} xlabel="tiempo de cómputo (s)" ylabel="error L² en T=4" title="KdV, dos solitones, N=128: trabajo–precisión" />
        <div className="tiny">Δt ∈ {dts.map((d) => d.toExponential(0)).join(', ')}. Faltan puntos donde el esquema explota. Referencia: ETDRK4 con Δt=5·10⁻⁴.</div>
      </div>
      <div className="col" style={{ width: 560 }}>
        <div className="card" style={{ padding: 0 }}>
          <table className="small"><thead><tr><th>tol.</th><th>1.º</th><th>2.º</th><th>3.º</th><th>RK4</th></tr></thead><tbody>
            {tols.map((t) => { const row = Object.entries(kdvEqual.best[t]).filter(([, v]) => v).sort((a, b) => a[1][0] - b[1][0]); const rk = kdvEqual.best[t].rk4
              return <tr key={t}><td>{t}</td>{[0, 1, 2].map((i) => <td key={i}>{row[i] ? `${row[i][0]} (${(row[i][1][0] * 1e3).toFixed(0)} ms)` : '—'}</td>)}<td>{rk ? `${(rk[0] * 1e3).toFixed(0)} ms` : 'no alcanza'}</td></tr> })}</tbody></table></div>
        <div className="card"><h3>Conclusión</h3>
          <ul className="small"><li><b>Corrige la lectura anterior</b>: con Δt=0.01 los exponenciales tenían más error que RK4 con Δt=2·10⁻³, pero ese no es el criterio. A <i>igual error</i>, ETDRK4 es 1.º o 2.º en las 4 tolerancias (1.º en 3; ARS(4,4,3) 1.º a 10⁻⁴).</li>
            <li>RK4 solo es estable con Δt≤2.5·10⁻³ (error 7.7·10⁻⁷): no puede ofrecer tolerancias mayores; a 10⁻⁶ queda a la par de ETDRK4.</li>
            <li>ARK4(3)6L (Kennedy–Carpenter, implementado y verificado) es 4.º orden y competitivo; SBDF4 no es estable en ningún Δt probado y SBDF3 solo con Δt≥0.02 (error 0.3–0.5).</li></ul></div>
      </div>
    </Slide>
  )
}

export function NonlinearST() {
  const names = Object.keys(stNonlinear)
  const s1 = names.map((n, i) => ({ name: n.split(' (')[0], x: stNonlinear[n].map((r) => r.Nt), y: stNonlinear[n].map((r) => r.err_exact), color: PALETTE[i] }))
  const sch = Object.keys(shock.temporal)
  return (
    <Slide kicker="Límites cubiertos · 4" title="Espacio-tiempo no lineal (Newton global) y un choque viscoso">
      <div className="col" style={{ width: 460 }}>
        <Plot series={s1} ylog ylim={[1e-13, 1]} width={450} height={235} xlabel="Nₜ" ylabel="error L² en T" title="Newton global (azul Burgers, naranja A–C)" legend={false} />
        <div className="card" style={{ padding: "6px 12px" }}><p className="small" style={{ margin: 0 }}>Newton global (Jacobiana por diferencias finitas por nodo): 4–6 iteraciones; error 10⁻¹¹ (piso espacial) con Nₜ≈8–12 en Burgers (ν=0.1) y Allen–Cahn (ε=0.01), N=16.</p></div>
        <Plot series={[{ name: 'Burgers choque, error vs N=256', x: shock.spatial.N, y: shock.spatial.err, color: PALETTE[2] }]} xlog ylog width={450} height={225} xlabel="N" ylabel="error RMS" title="Capa interna (ν=0.01): convergencia espacial" legend={false} />
      </div>
      <div className="col grow">
        <div className="card" style={{ padding: 0 }}>
          <table className="small"><thead><tr><th>esquema</th><th className="num">orden medido (choque)</th><th className="num">error a 3200 pasos</th></tr></thead>
            <tbody>{sch.map((s) => <tr key={s}><td>{s}</td><td className="num">{shock.temporal[s].order === null ? '—' : shock.temporal[s].order.toFixed(2)}</td><td className="num">{shock.temporal[s].err[5] === null ? 'inestable' : shock.temporal[s].err[5].toExponential(1)}</td></tr>)}</tbody></table></div>
        <div className="card"><h3>Lectura</h3>
          <ul className="small"><li>Burgers viscosa con <b>capa interna</b> (choque viscoso, sin discontinuidad; u₀=−sin πx, ν=0.01, sin forzamiento), N=64: conservan el orden CN (2.0), SBDF3 (3.0), ARS(4,4,3) (3.0), ARK4(3)6L (3.9), ETDRK4 (4.0), CN/RK3 (2.1, nominal 2) y SBDF4 (4.0 entre pasos; el 3.7 del ajuste sale de un punto en el piso ≈10⁻¹¹). Solo se degrada <b>IFRK4 (4→≈3)</b>. «—»: error en el piso de la referencia (RK4: inestable para ≤800 pasos).</li>
            <li>Espacialmente la capa necesita N≈100–190: el error cae de 10⁻² (N=64) a 5·10⁻⁵ (N=192), convergencia geométrica a ritmo constante desde N≈32 (una década cada ≈55 grados).</li>
            <li>Siguen sin estudiarse capas límite de contorno (Dirichlet con gradiente extremo) ni choques en Fourier.</li></ul></div>
      </div>
    </Slide>
  )
}

export function Classics() {
  const rows = [
    ['RK4, eje real', '2.785', classics.rk4.real], ['RK4, eje imaginario', '2.828', classics.rk4.imag],
    ['SSP-RK3, eje real', '2.513', classics.ssprk3.real], ['AB2, eje real', '1', classics.ab2.real], ['AB3, eje real', '6/11 = 0.5455', classics.ab3.real],
    ['BDF3, ángulo A(α) [°]', '86.03', classics.bdf3_alpha_deg], ['BDF4, ángulo A(α) [°]', '73.35', classics.bdf4_alpha_deg],
    ['CN: R(−10¹²)', '→ −1', classics.cn_R_at_minus_1e12 ?? classics['cn_R_at_-1e12']],
  ]
  const refs = [
    ['Shen 1994, SISC 15(6):1489–1505', 'verificada en línea (SIAM, DOI 10.1137/0915089)'],
    ['Minion 2003, CMS 1(3):471–500', 'verificada (Project Euclid, DOI 10.4310/CMS.2003.V1.N3.A6)'],
    ['Gottlieb–Shu–Tadmor 2001, SIAM Rev. 43(1):89–112', 'verificada (DOI 10.1137/S003614450036757X)'],
    ['Shu–Osher 1988, JCP', 'existencia, año y DOI 10.1016/0021-9991(88)90177-5 verificados; volumen/páginas (77, 439–471) sin confirmar'],
    ['Kennedy–Carpenter 2003, APNUM 44:139–181', 'verificada; tablas ARK4(3)6L[2]SA transcritas del informe NASA/TM-2001-211038 y validadas numéricamente'],
    ['Canuto et al. 2006; Boyd 2001; Trefethen 2000; Shen–Tang–Wang 2011; Hairer–Nørsett–Wanner 1993; Hairer–Wanner 1996; Gottlieb–Orszag 1977', 'existencia, editorial y año verificados en catálogos; no se leyeron los libros completos'],
  ]
  return (
    <Slide kicker="Límites cubiertos · 5" title="Hechos clásicos medidos y bibliografía verificada">
      <div className="col" style={{ width: 560 }}>
        <div className="card" style={{ padding: 0 }}>
          <table className="small"><thead><tr><th>hecho clásico</th><th className="num">teoría</th><th className="num">medido (e13)</th></tr></thead>
            <tbody>{rows.map(([a, b, c]) => <tr key={a}><td>{a}</td><td className="num">{b}</td><td className="num">{typeof c === 'number' ? (Math.abs(c) < 1e-3 ? c.toExponential(2) : c.toPrecision(5)) : c}</td></tr>)}</tbody></table></div>
        <div className="tiny">Límites en los ejes por bisección sobre |R(z)|≤1 (o radio espectral del polinomio característico); ángulos con resolución 0.25°. Ya no son datos «de memoria»: se recalcularon.</div>
      </div>
      <div className="col grow">
        <div className="card" style={{ padding: 0 }}>
          <table className="small"><thead><tr><th>fuente</th><th>estado de verificación</th></tr></thead>
            <tbody>{refs.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody></table></div>
        <div className="tiny">Verificación = búsqueda en línea de los registros (editorial, DOI, catálogo); no equivale a haber leído cada texto.</div>
      </div>
    </Slide>
  )
}
