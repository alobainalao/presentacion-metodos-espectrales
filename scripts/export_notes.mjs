// Genera ../guion_explicativo.md a partir de src/notes.js y los títulos de src/slides/index.jsx
import { readFileSync, writeFileSync } from 'node:fs'
import notes from '../src/notes.js'

const idx = readFileSync(new URL('../src/slides/index.jsx', import.meta.url), 'utf8')
// S(...) = exposición (con narración); R(...) = respaldo (sin narración).
const rows = [...idx.matchAll(/\b([SR])\('([^']+)',\s*'([^']+)',\s*'([^']+)'/g)].map((m) => ({ backup: m[1] === 'R', id: m[2], kicker: m[1] === 'R' ? `Respaldo · ${m[3]}` : m[3], title: m[4] }))
const main = rows.filter((r) => !r.backup)
let md = '# Guion explicativo de la presentación\n\nCada diapositiva: qué se ve, cómo leerla y qué mensaje debe quedar. En la presentación se muestra con la tecla **N**.\n\n'
let nb = 0
rows.forEach((r, i) => {
  const n = notes[r.id]
  if (!n) throw new Error('sin nota: ' + r.id)
  if (r.backup && nb++ === 0) md += '---\n\n# Material de respaldo\n\nNo se presenta en los 30 minutos: sirve para responder preguntas.\n\n'
  md += `## ${r.backup ? `R${nb - 1}` : i + 1}. ${r.title}\n*${r.kicker}*\n\n**Qué se ve.** ${n.ve}\n\n**Cómo leerla.** ${n.lee}\n\n**Mensaje.** ${n.msg}\n\n`
})
writeFileSync(new URL('../../guion_explicativo.md', import.meta.url), md)
console.log('diapositivas', main.length, '+ respaldo', rows.length - main.length)

// Guion narrado (el texto del audio) con el título de cada diapositiva, para estudiar en papel o en el celular.
const narr = readFileSync(new URL('../src/narracion.md', import.meta.url), 'utf8')
let k = 0
const titled = narr.replace(/^##\s+(\S+)\s*$/gm, (_, id) => {
  const r = main.find((x) => x.id === id)
  return `## ${++k}. ${r ? r.title : id}`
}).replace(/^# .*$/m, '# Guion narrado de la presentación (30 min)\n\nEs el mismo texto que lee el audio (`narracion_completa.mp3` o el botón ▶ en la presentación). Se edita en `presentacion_react/src/narracion.md` y el audio se regenera con `npm run narrar`.')
writeFileSync(new URL('../../guion_narrado.md', import.meta.url), titled)
console.log('guion narrado', k)

// Fichas de respaldo (normas, ecuaciones, métodos espaciales y temporales) en un solo documento para estudiar.
const { NORMAS, ECUACIONES, ESPACIALES } = await import('../src/v2/fichas/espacio.js')
const { TEMPORALES } = await import('../src/v2/fichas/temporales.js')
const VERD = { core: 'Núcleo', cond: 'Condicional', out: 'Descartar' }
const tex = (t) => String(t ?? '')
let fm = '# Fichas de respaldo\n\nUna ficha por norma, ecuación, método espacial y esquema temporal. En la presentación se abren con clic desde las tablas de la teoría (diapositivas 3 a 7). Las fórmulas van en notación LaTeX entre `$…$`.\n\n'
for (const [g, F] of [['Normas', NORMAS], ['Ecuaciones', ECUACIONES], ['Métodos espaciales', ESPACIALES], ['Métodos temporales', TEMPORALES]]) {
  fm += `---\n\n# ${g}\n\n`
  for (const f of Object.values(F)) {
    fm += `## ${f.name}${f.full ? ` — ${f.full}` : ''}\n\n${tex(f.idea)}\n\n`
    if (f.family || f.verdict) fm += `*${[f.family, f.verdict && `${VERD[f.verdict[0]] || f.verdict[0]}: ${f.verdict[1]}`].filter(Boolean).join(' · ')}*\n\n`
    if (f.formula?.length) fm += f.formula.map((t) => `$$${t}$$`).join('\n') + '\n\n'
    if (f.props?.length) fm += f.props.map(([a, b]) => `- **${a}:** ${tex(b)}`).join('\n') + '\n\n'
    if (f.measured?.length) fm += '**En este trabajo**\n\n' + f.measured.map((m) => `- ${tex(m)}`).join('\n') + '\n\n'
    if (f.concl?.length) fm += '**Conclusiones**\n\n' + f.concl.map((m) => `- ${tex(m)}`).join('\n') + '\n\n'
    if (f.qa?.length) fm += f.qa.map(([q, a]) => `> **${q}** ${a}`).join('\n>\n') + '\n\n'
  }
}
writeFileSync(new URL('../../fichas_respaldo.md', import.meta.url), fm)
console.log('fichas', [NORMAS, ECUACIONES, ESPACIALES, TEMPORALES].reduce((a, F) => a + Object.keys(F).length, 0))
