// Genera, a partir de los mismos datos que usa React (src/v2/fichas/*.js), las piezas de la presentación Beamer:
//   ../presentacion_tablas.tex   tablas de ecuaciones, métodos espaciales y esquemas temporales (filas con enlace a su ficha)
//   ../presentacion_fichas.tex   índice de fichas y una diapositiva por ficha, con «volver» y «ver también»
// Los destinos válidos de «ver también» se leen de los \destino{id}{título} de ../presentacion.tex.
// Uso: npm run beamer   (luego compilar con: cd .. && latexmk -xelatex presentacion.tex)
import { readFileSync, writeFileSync } from 'node:fs'
import { NORMAS, ECUACIONES, ESPACIALES } from '../src/v2/fichas/espacio.js'
import { TEMPORALES } from '../src/v2/fichas/temporales.js'

const OUT = new URL('../../', import.meta.url)
const HEAD = '% Archivo generado por presentacion_react/scripts/beamer.mjs a partir de src/v2/fichas/*.js. No editar a mano.\n'

// Símbolos Unicode que dentro de una fórmula deben ser comandos de LaTeX.
const MATH_UNI = { '−': '-', '·': '\\cdot ', '×': '\\times ', '≈': '\\approx ', '≤': '\\le ', '≥': '\\ge ', '∼': '\\sim ', '→': '\\to ', '⇒': '\\Rightarrow ', '‖': '\\|', '…': '\\dots ', 'ρ': '\\rho ', 'λ': '\\lambda ', 'ν': '\\nu ', 'κ': '\\kappa ', 'Δ': '\\Delta ', 'φ': '\\varphi ', 'ε': '\\varepsilon ', '∂': '\\partial ', '≲': '\\lesssim ', '≫': '\\gg ', '∞': '\\infty ' }
const mathTeX = (s) => [...s].map((c) => MATH_UNI[c] ?? c).join('').replace(/\\operatorname\{Re\}/g, '\\operatorname{Re}')

const esc = (s) => s.replace(/[\\{}&%#_^~$]/g, (c) => ({ '\\': '\\textbackslash{}', '^': '\\^{}', '~': '\\textasciitilde{}' })[c] ?? `\\${c}`)
// letras griegas sueltas en el texto: con la fuente de las fórmulas (en Inter, ν parece una v)
const GREEK = { 'α': '\\alpha', 'β': '\\beta', 'γ': '\\gamma', 'δ': '\\delta', 'ε': '\\varepsilon', 'κ': '\\kappa', 'λ': '\\lambda', 'μ': '\\mu', 'ν': '\\nu', 'π': '\\pi', 'ρ': '\\rho', 'σ': '\\sigma', 'τ': '\\tau', 'φ': '\\varphi', 'ω': '\\omega', 'Δ': '\\Delta', 'Λ': '\\Lambda' }
const escText = (s) => esc(s).replace(/[αβγδεκλμνπρστφωΔΛ]/g, (c) => `$${GREEK[c]}$`)

/** Texto con el mini-marcado de las fichas ($…$ fórmula, **…** negrita) → LaTeX. */
export function tex(t) {
  if (t == null) return ''
  return String(t).split(/(\$[^$]+\$|\*\*[^*]+\*\*)/g).map((p) => {
    if (p.length > 2 && p.startsWith('$') && p.endsWith('$')) return `$${mathTeX(p.slice(1, -1))}$`
    if (p.length > 4 && p.startsWith('**') && p.endsWith('**')) return `\\textbf{${tex(p.slice(2, -2))}}`
    return escText(p)
  }).join('')
}

const GROUPS = [
  ['Normas', NORMAS, 'normas', 'Norma'],
  ['Ecuaciones', ECUACIONES, 'ecs', 'Las ecuaciones que resolvemos'],
  ['Métodos espaciales', ESPACIALES, 'esp', 'Métodos espectrales en espacio'],
  ['Métodos temporales', TEMPORALES, 'temp', 'Esquemas temporales'],
]

// Destinos definidos en la presentación: \destino{id}{título}
const main = readFileSync(new URL('presentacion.tex', OUT), 'utf8')
const DEST = Object.fromEntries([...main.matchAll(/\\destino\{([\w-]+)\}\{((?:[^{}]|\{[^{}]*\})*)\}/g)].map((m) => [m[1], m[2]]))
for (const [, F] of GROUPS) for (const [k, f] of Object.entries(F)) { DEST[`f-${k}`] = tex(f.name); DEST[`f-${k}-b`] = tex(f.name) }

const link = (id, body) => `\\hyperlink{${id}}{${body}}`
const ord = (k) => ({ rk4: 4, ssprk3: 3, ab2: 2, ab3: 3, cnab2: 2, sbdf2: 2, sbdf3: 3, sbdf4: 4, cnrk3: 2, ars222: 2, ars443: 3, ark46: 4, ifrk4: 4, etdrk4: 4, gauss2: 4, radau5: 5, sdc: 4, st: 'esp.' })[k]

// ---------- tablas de la teoría ----------
const rowsEcs = Object.entries(ECUACIONES).map(([k, e]) =>
  `${link(`f-${k}`, `\\textbf{${tex(e.name)}}`)}\\newline $${mathTeX(e.row.eq)}$ & ${tex(e.row.tipo)} & ${tex(e.row.por)} & ${link(`f-${k}`, '\\irficha')}\\\\`)
const rowsEsp = Object.entries(ESPACIALES).filter(([k]) => k !== 'dfef').map(([k, e]) =>
  `${link(`f-${k}`, `\\textbf{${tex(e.name)}}`)} & ${tex(e.row.idea)} & ${tex(e.row.matriz)} & \\textbf{${tex(e.row.rho)}} & ${tex(e.row.uso)} & ${link(`f-${k}`, '\\irficha')}\\\\`)
const FAMS = [
  ['Explícitos', ['rk4', 'ssprk3', 'ab2', 'ab3'], 'explícita', 'región acotada: $\\Delta t\\lesssim c/\\rho(A)$', '1 a 4 evaluaciones'],
  ['IMEX multipaso', ['cnab2', 'sbdf2', 'sbdf3', 'sbdf4'], 'implícita (CN o BDF); $N$ extrapolada', 'CN y BDF2 A-estables; BDF3, BDF4 A($\\alpha$): 86°, 73°', '1 sistema lineal (LU fija)'],
  ['IMEX Runge–Kutta', ['cnrk3', 'ars222', 'ars443', 'ark46'], 'implícita por etapas; $N$ explícita', 'ARS y ARK: parte implícita L-estable', '$s$ sistemas lineales'],
  ['Exponenciales', ['ifrk4', 'etdrk4'], 'exacta: $e^{\\Delta t L}$, $\\varphi_k(\\Delta t L)$', '$L$ no limita el paso', '$\\varphi_k$: gratis si $L$ es diagonal'],
  ['Implícitos y alto orden', ['gauss2', 'radau5', 'sdc', 'st'], 'todo implícito o un sistema global', 'Gauss y Radau A-estables', 'sistemas de tamaño $sN$ o $N_xN_t$'],
]
const rowsTemp = FAMS.map(([n, s, L, est, cost]) =>
  `\\textbf{${n}} & {\\scriptsize ${s.map((k) => link(`f-${k}`, `\\chip{${tex(TEMPORALES[k].name)}\\,{\\tiny p=${ord(k)}}}`)).join(' ')}} & ${L} & ${est}\\\\`)

writeFileSync(new URL('presentacion_tablas.tex', OUT), `${HEAD}
\\newcommand{\\TablaEcuaciones}{\\setlength{\\tabcolsep}{4pt}%
\\begin{tabularx}{\\textwidth}{@{}>{\\raggedright}p{3.9cm}>{\\raggedright}p{2.5cm}>{\\raggedright\\arraybackslash}X@{\\hspace{3pt}}c@{}}
\\toprule Ecuación & Tipo & Por qué la elegimos & \\\\\\midrule
${rowsEcs.join('\n\\tsep\n')}
\\bottomrule\\end{tabularx}}

\\newcommand{\\TablaEspaciales}{\\setlength{\\tabcolsep}{3pt}%
\\begin{tabularx}{\\textwidth}{@{}>{\\raggedright}p{2.5cm}>{\\raggedright}X>{\\raggedright}p{1.6cm}>{\\centering}p{0.8cm}>{\\raggedright\\arraybackslash}p{3.6cm}@{\\hspace{3pt}}c@{}}
\\toprule Método & Cómo impone la ecuación & Matriz $A$ & $\\rho$ rel. & Cuándo conviene & \\\\\\midrule
${rowsEsp.join('\n\\tsep\n')}
\\bottomrule\\end{tabularx}}

\\newcommand{\\TablaTemporales}{\\setlength{\\tabcolsep}{4pt}%
\\begin{tabularx}{\\textwidth}{@{}>{\\raggedright}p{2.15cm}>{\\raggedright}p{5.0cm}>{\\raggedright}X>{\\raggedright\\arraybackslash}p{3.3cm}@{}}
\\toprule Familia & Esquemas (orden $p$) & Parte lineal $L$ & Estabilidad\\\\\\midrule
${rowsTemp.join('\n\\tsep\n')}
\\bottomrule\\end{tabularx}}
`)

// ---------- fichas ----------
const VERD = { core: 'core', cond: 'cond', out: 'out' }
function ficha(group, back, backTitle, k, f) {
  const see = (f.see || []).filter((id) => DEST[id]).map((id) => link(id, DEST[id]))
  const name = tex(f.name)
  const nav = `\\volver{${back}}{${backTitle}}`
  const one = [
    `\\begin{frame}{${name}}`,
    `\\destino{f-${k}}{${name}}${nav}\\fuente{\\hyperlink{f-${k}-b}{\\enlace{${f.concl?.length ? 'Lo medido, conclusiones y preguntas' : 'Lo medido y preguntas'}}}}`,
    '\\begin{autofit}',
    f.full ? `{\\fichasub ${tex(f.full)}}\\par\\smallskip` : '',
    `{\\fichalead ${tex(f.idea)}}\\par\\medskip`,
    '\\begin{columns}[T,onlytextwidth]',
    '\\begin{column}{0.44\\textwidth}\\fichabody',
    `${f.family ? `\\chip{${tex(f.family)}}` : ''}${f.verdict ? ` \\veredicto{${VERD[f.verdict[0]]}}\\par\\smallskip ${tex(f.verdict[1])}` : ''}\\par`,
    f.formula?.length ? `\\begin{fx}\n${f.formula.map((t) => `\\fxl{${mathTeX(t)}}`).join('\\\\[5pt]\n')}\n\\end{fx}` : '',
    '\\end{column}',
    '\\begin{column}{0.53\\textwidth}\\fichabody',
    (f.props || []).length ? `\\begin{props}\n${f.props.map(([a, b]) => `${tex(a)} & ${tex(b)}\\\\`).join('\n\\tsep\n')}\n\\end{props}` : '',
    '\\end{column}',
    '\\end{columns}',
    '\\end{autofit}',
    '\\end{frame}',
  ]
  const seeTex = see.length ? `\\par\\medskip{\\scriptsize\\fichalbl{Ver también}\\par\\smallskip ${see.map((l) => l.replace(/\\hyperlink\{([^}]*)\}\{(.*)\}$/, '\\hyperlink{$1}{\\enlace{$2}}')).join('\\\\\n')}}` : ''
  const measuredTex = (f.measured || []).length ? `\\fichalbl{En este trabajo}\n\\begin{itemize}\n${f.measured.map((m) => `\\item ${tex(m)}`).join('\n')}\n\\end{itemize}` : ''
  const qaTex = (f.qa || []).map(([q, a]) => `\\sipreguntan{${tex(q)}}{${tex(a)}}`)
  // con conclusiones: lo medido | conclusiones, y las preguntas en una tercera página
  const hasConcl = (f.concl || []).length > 0
  const two = [
    `\\begin{frame}{${name} · lo medido}`,
    `\\destino{f-${k}-b}{${name} (2)}${nav}${hasConcl ? `\\fuente{\\hyperlink{f-${k}-c}{\\enlace{Preguntas}}}` : ''}`,
    '\\begin{autofit}',
    '\\begin{columns}[T,onlytextwidth]',
    '\\begin{column}{0.49\\textwidth}\\fichabody',
    measuredTex,
    '\\end{column}',
    '\\begin{column}{0.48\\textwidth}\\fichabody',
    // los enlaces siguen funcionando dentro de la caja escalada (xdvipdfmx transforma sus rectángulos)
    ...(hasConcl ? [`\\conclbox{\\begin{itemize}\n${f.concl.map((m) => `\\item ${tex(m)}`).join('\n')}\n\\end{itemize}}`, seeTex] : [...qaTex, seeTex]),
    '\\end{column}',
    '\\end{columns}',
    '\\end{autofit}',
    '\\end{frame}',
  ]
  if (hasConcl) two.push('', `\\begin{frame}{${name} · preguntas}`, `\\destino{f-${k}-c}{${name} (3)}${nav}`, '\\begin{autofit}\\fichabody', ...qaTex, '\\end{autofit}', '\\end{frame}')
  return [...one, '', ...two].filter((l) => l !== '').join('\n')
}

const index = `\\begin{frame}{Fichas de respaldo}
\\destino{fichas}{Fichas de respaldo}\\volver{respaldo}{Material de respaldo}
\\begin{autofit}
Una ficha por norma, ecuación y método. También se abren con clic desde las tablas de la teoría.\\par\\medskip
${GROUPS.map(([g, F]) => `\\fichalbl{${g}}\\par\\nobreak\\smallskip{\\fichabody ${Object.entries(F).map(([k, f]) => link(`f-${k}`, `\\chip{${tex(f.name)}}`)).join(' ')}}\\par\\medskip`).join('\n')}
\\end{autofit}
\\end{frame}`

const frames = GROUPS.flatMap(([g, F, back, backTitle]) => Object.entries(F).map(([k, f]) => ficha(g, back, backTitle, k, f)))
writeFileSync(new URL('presentacion_fichas.tex', OUT), `${HEAD}\n${index}\n\n${frames.join('\n\n')}\n`)

const n = frames.length
const missing = new Set()
for (const [, F] of GROUPS) for (const f of Object.values(F)) for (const id of f.see || []) if (!DEST[id]) missing.add(id)
console.log(`tablas: 3 · fichas: ${n}${missing.size ? ` · «ver también» sin destino en Beamer: ${[...missing].join(', ')}` : ''}`)
