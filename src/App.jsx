import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import slides, { MAIN } from './slides/index.jsx'
import { secInfo } from './slides/sections.js'
import notes from './notes.js'
import { PlayerCtx, SlideCtx } from './v2/ctx.js'

// Lo genera `npm run narrar`; si aún no existe, la app funciona sin audio.
const narr = Object.values(import.meta.glob('./data/narracion.json', { eager: true, import: 'default' }))[0] || {}

const W = 1280, H = 720
const RATES = [0.75, 1, 1.15, 1.3, 1.5, 1.75]
const load = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v) } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* sin almacenamiento */ } }
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const TALK = 30 * 60 // duración de la exposición, para el cronómetro de ensayo (tecla T)
const num = (k) => (k < MAIN ? `${k + 1}` : k === MAIN ? 'R' : `R${k - MAIN}`)
const TITLES = Object.fromEntries(slides.map((s) => [s.id, s.title]))
const BACKUP = slides.slice(MAIN + 1).map((s, k) => ({ id: s.id, title: s.title, group: s.group, n: `R${k + 1}`, ficha: !!s.ficha })).filter((s) => !s.ficha && s.id !== 'fichas')

class Boundary extends Component {
  state = { err: null }
  static getDerivedStateFromError(err) { return { err } }
  render() {
    if (this.state.err) return <div style={{ padding: 40, color: '#b3261e', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>Error en la diapositiva: {String(this.state.err.stack || this.state.err)}</div>
    return this.props.children
  }
}

function Transcript({ id, n, t, onSeek, onClose }) {
  const nar = narr[id]
  const body = useRef()
  let cur = -1, k = 0
  const flat = nar ? nar.paras.flat() : []
  flat.forEach((s, j) => { if (t >= s.t) cur = j })
  useEffect(() => { body.current?.querySelector('.s.cur')?.scrollIntoView({ block: 'center', behavior: 'smooth' }) }, [cur])
  return (
    <aside className="tr">
      <div className="tr-h">Narración · {n}<button onClick={onClose} title="Cerrar (N)">×</button></div>
      <div className="tr-body" ref={body}>
        {notes[id]?.msg && <div className="tr-msg"><b>Mensaje clave</b>{notes[id].msg}</div>}
        {nar ? nar.paras.map((p, i) => (
          <p key={i}>{p.map((s) => { const j = k++; return <span key={j} className={`s${j === cur ? ' cur' : j < cur ? ' past' : ''}`} onClick={() => onSeek(s.t)}>{s.text} </span> })}</p>
        )) : <div className="tr-empty">{slides.find((s) => s.id === id)?.backup ? 'Material de respaldo: no se presenta ni tiene narración. Úsalo para responder preguntas.' : <>Esta diapositiva aún no tiene audio. Genera la narración con <code>npm run narrar</code>.</>}</div>}
      </div>
    </aside>
  )
}

export default function App() {
  const [i, setI] = useState(() => {
    const h = parseInt(location.hash.replace('#', ''), 10)
    return Number.isFinite(h) && h >= 1 && h <= slides.length ? h - 1 : 0
  })
  const [over, setOver] = useState(() => /[?&]index/.test(location.search))
  const [scale, setScale] = useState(1)
  const [showTr, setShowTr] = useState(() => /[?&]notes/.test(location.search))
  const [detail, setDetail] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(0)
  const [rate, setRate] = useState(() => load('pres.rate', 1))
  const [auto, setAuto] = useState(() => load('pres.auto', true))
  const [clock, setClock] = useState({ t0: null, acc: 0 })
  const [ret, setRet] = useState(null) // diapositiva a la que regresa «volver» (desde una ficha)
  const iRef = useRef(i)
  iRef.current = i
  const [, tick] = useState(0)
  const audio = useRef(null)
  const S = slides[i]
  const nar = narr[S.id]

  useLayoutEffect(() => {
    const f = () => setScale(Math.min(window.innerWidth / W, window.innerHeight / H))
    f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f)
  }, [])
  const go = useCallback((d) => setI((v) => Math.max(0, Math.min(slides.length - 1, v + d))), [])
  const goTo = useCallback((id, back = false) => { const k = slides.findIndex((s) => s.id === id); if (k < 0) return; if (back) setRet(iRef.current); setI(k) }, [])
  const goBack = useCallback(() => { setRet((r) => { if (r !== null) setI(r); return null }) }, [])
  useEffect(() => { if (clock.t0 === null) return; const h = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(h) }, [clock.t0])
  const toggleClock = useCallback(() => setClock((c) => (c.t0 === null ? { t0: Date.now(), acc: c.acc } : { t0: null, acc: c.acc + (Date.now() - c.t0) / 1000 })), [])
  const elapsed = clock.acc + (clock.t0 === null ? 0 : (Date.now() - clock.t0) / 1000)
  useEffect(() => { history.replaceState(null, '', location.search + '#' + (i + 1)); setDetail(false) }, [i])

  // Audio: al cambiar de diapositiva se carga su narración; si estaba sonando, sigue con la nueva.
  useEffect(() => {
    const a = audio.current
    if (!a) return
    setT(0)
    if (!nar) { a.removeAttribute('src'); a.load(); return }
    a.src = nar.file
    a.playbackRate = rate
    if (playing) a.play().catch(() => setPlaying(false))
  }, [S.id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (audio.current) audio.current.playbackRate = rate; save('pres.rate', rate) }, [rate])
  useEffect(() => { save('pres.auto', auto) }, [auto])
  const toggle = useCallback(() => {
    const a = audio.current
    if (!a || !nar) return
    if (a.paused) { a.playbackRate = rate; a.play().then(() => setPlaying(true)).catch(() => setPlaying(false)) } else { a.pause(); setPlaying(false) }
  }, [nar, rate])
  const seek = useCallback((s) => { const a = audio.current; if (!a || !nar) return; a.currentTime = Math.max(0, Math.min(nar.dur, s)); setT(a.currentTime); if (a.paused) { a.play().then(() => setPlaying(true)).catch(() => {}) } }, [nar])
  const onEnded = () => {
    if (auto && i < MAIN - 1) go(1) // el modo continuo termina con la exposición; el respaldo no se narra
    else setPlaying(false)
  }

  useEffect(() => {
    const k = (e) => {
      if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(1) }
      else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(-1) }
      else if (e.key === 'Home') setI(0)
      else if (e.key === 'End') setI(slides.length - 1)
      else if (e.key === 'o' || e.key === 'Escape') setOver((v) => !v)
      else if (e.key === 'n') setShowTr((v) => !v)
      else if (e.key === 'd') setDetail((v) => !v)
      else if (e.key === 'a' || e.key === 'p') toggle()
      else if (e.key === 'j') seek((audio.current?.currentTime || 0) - 10)
      else if (e.key === 'l') seek((audio.current?.currentTime || 0) + 10)
      else if (e.key === 't') toggleClock()
      else if (e.key === 'Backspace') { e.preventDefault(); goBack() }
      else if (e.key === 'f') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.() }
    }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [go, toggle, seek, toggleClock, goBack])

  const info = secInfo(S.kicker)
  const groups = useMemo(() => {
    const gs = []
    slides.forEach((s, k) => {
      if (k === MAIN) return
      const g = secInfo(s.kicker)
      let G = gs.find((x) => x.name === g.group)
      if (!G) { G = { name: g.group, cls: g.cls, key: g.key, items: [] }; gs.push(G) }
      G.items.push([k, s])
    })
    return gs.sort((a, b) => a.key - b.key)
  }, [])
  const showDetail = detail && S.Detail
  const Body = showDetail ? S.Detail : S.Comp
  const dur = nar?.dur || 0
  const starts = useMemo(() => { let a = 0; return slides.map((s) => { const v = a; a += narr[s.id]?.dur || 0; return v }) }, [])
  const total = useMemo(() => slides.slice(0, MAIN).reduce((a, s) => a + (narr[s.id]?.dur || 0), 0), [])
  const ctx = useMemo(() => ({ playing, toggle, hasAudio: !!nar, goTo, backup: BACKUP, titles: TITLES }), [playing, toggle, nar, goTo])
  const sctx = useMemo(() => ({ kicker: S.kicker, refs: S.refs }), [S])

  return (
    <PlayerCtx.Provider value={ctx}>
      <div className="viewport">
        <audio ref={audio} preload="auto" onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onEnded={onEnded} onPause={() => { if (audio.current && !audio.current.ended) setPlaying(false) }} />
        <div className={`stage ${info.cls}`} style={{ transform: `translate(-50%,-50%) scale(${scale})` }}>
          <SlideCtx.Provider value={sctx}><Boundary key={S.id + (showDetail ? ':d' : '')}><Body /></Boundary></SlideCtx.Provider>
          {S.Detail && !showDetail && <button className="has-detail" onClick={() => setDetail(true)} title="Ver la diapositiva original con todos los datos">Detalle<kbd>D</kbd></button>}
          {S.backup && ret !== null && !showDetail && <button className="back-btn" onClick={goBack} title="Regresar (⌫)">← volver a «{slides[ret].title}»<kbd>⌫</kbd></button>}
          {showDetail && <button className="detail-tag" onClick={() => setDetail(false)}>Vista detallada · volver<kbd>D</kbd></button>}
          {!S.backup && <div className="progress2" style={{ width: `${((i + 1) / MAIN) * 100}%` }} />}
          <div className={`foot2${i === 0 ? ' dark' : ''}`}>
            <span className="sec">{i > 0 && <><i />{info.badge && info.badge !== '✓' ? `${info.badge} · ` : ''}{info.label}</>}</span>
            <div className="player">
              <button className={`pp${playing ? ' on' : ''}`} onClick={toggle} disabled={!nar} title="Reproducir / pausar narración (A)">{playing ? '❚❚' : '▶'}</button>
              <div className="bar" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * dur) }} title="Saltar a un punto (J/L: ±10 s)"><i style={{ width: dur ? `${(t / dur) * 100}%` : 0 }} /></div>
              <span className="tm">{nar ? `${mmss(t)} / ${mmss(dur)}` : S.backup ? 'respaldo · sin audio' : 'sin audio'}</span>
              <button className="pbtn" onClick={() => setRate(RATES[(RATES.indexOf(rate) + 1) % RATES.length])} title="Velocidad de la voz">{rate}×</button>
              <button className={`pbtn${auto ? ' on' : ''}`} onClick={() => setAuto(!auto)} title="Al terminar el audio, pasar a la siguiente diapositiva">{auto ? '⟳ continuo' : '⟳ manual'}</button>
              <button className={`pbtn${showTr ? ' on' : ''}`} onClick={() => setShowTr(!showTr)} title="Transcripción sincronizada (N)">≡ texto</button>
            </div>
            {(clock.t0 !== null || clock.acc > 0) && <button className={`clock${clock.t0 === null ? ' paused' : ''}${elapsed > TALK ? ' over' : elapsed > TALK - 300 ? ' late' : ''}`} onClick={() => setClock({ t0: null, acc: 0 })} title="Cronómetro de ensayo (T: iniciar/pausar · clic: reiniciar)">⏱ {mmss(elapsed)} / {mmss(TALK)}</button>}
            <span className="nav2"><button onClick={() => go(-1)} title="Anterior (←)">◀</button><span className="n">{S.backup ? (i === MAIN ? 'respaldo' : num(i)) : `${i + 1} / ${MAIN}`}</span><button onClick={() => go(1)} title="Siguiente (→)">▶</button><button onClick={() => setOver(true)} title="Índice (O)">☰</button></span>
          </div>
          {showTr && <Transcript id={S.id} n={S.backup ? (i === MAIN ? 'respaldo' : num(i)) : `${i + 1}/${MAIN}`} t={t} onSeek={seek} onClose={() => setShowTr(false)} />}
          {over && (
            <div className="overview" onClick={() => setOver(false)}>
              <h2>Exposición · {MAIN} diapositivas{total > 0 && ` · ${Math.round(total / 60)} min de narración`} <small style={{ fontSize: 14, color: '#8fa3bd', fontWeight: 500 }}>+ {slides.length - MAIN - 1} de respaldo</small></h2>
              <div className="hint">← → navegar · O / Esc índice · A narración · N transcripción · D detalle · J / L ±10 s · T cronómetro · ⌫ volver de una ficha · F pantalla completa</div>
              {groups.map((G) => (
                <div key={G.name} className={`ov-sec ${G.cls}`}>
                  <div className="lab"><i />{G.name}</div>
                  <div className="ov-grid">
                    {G.items.map(([k, s]) => <button key={s.id} className={`${secInfo(s.kicker).cls}${k === i ? ' cur' : ''}`} onClick={() => { setI(k); setOver(false) }}><em>{num(k)}</em>{s.title}{narr[s.id] && <small style={{ marginLeft: 'auto', color: '#6f86a6', fontSize: 12, whiteSpace: 'nowrap' }} title="minuto de inicio · duración">{mmss(starts[k])} · {mmss(narr[s.id].dur)}</small>}</button>)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PlayerCtx.Provider>
  )
}
