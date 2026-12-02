// Clasifica un kicker ("2 · Rigidez y estabilidad", "Respaldo · Costo", "Ruta") en sección visual.
export function secInfo(kicker) {
  const m = /^(\d+)\s·\s(.+)$/.exec(kicker)
  if (m) return { cls: `sec-${m[1]}`, badge: m[1], label: m[2], group: `${m[1]} · ${m[2]}`, key: +m[1] }
  if (kicker.startsWith('Ficha')) return { cls: 'sec-f', badge: '', label: kicker, group: kicker, key: 150, backup: true }
  if (kicker.startsWith('Respaldo')) return { cls: 'sec-r', badge: '', label: kicker, group: kicker, key: 200, backup: true }
  if (kicker.startsWith('Límites')) return { cls: 'sec-x', badge: '✓', label: kicker, group: 'Límites cubiertos', key: 99 }
  return { cls: 'sec-0', badge: '', label: kicker, group: kicker === 'Referencias' ? 'Referencias' : 'Inicio', key: kicker === 'Referencias' ? 100 : 0 }
}
