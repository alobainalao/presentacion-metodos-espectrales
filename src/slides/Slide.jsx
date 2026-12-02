import { secInfo } from './sections.js'

export default function Slide({ kicker, title, children }) {
  const s = secInfo(kicker)
  return (
    <div className="slide">
      <div className="slide-head">
        <h1>{title}</h1>
        <span className={`chip${s.badge === '✓' ? ' extra' : ''}`}>{s.badge && <b>{s.badge}</b>}{s.label}</span>
      </div>
      <div className="slide-body">{children}</div>
    </div>
  )
}
