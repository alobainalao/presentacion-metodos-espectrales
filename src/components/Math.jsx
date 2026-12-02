import katex from 'katex'
import { useMemo } from 'react'

export function M({ t, block = false }) {
  const html = useMemo(
    () => katex.renderToString(t, { displayMode: block, throwOnError: false, strict: 'ignore' }),
    [t, block],
  )
  return <span dangerouslySetInnerHTML={{ __html: html }} />
}

export function F({ t }) {
  return (
    <div className="formula">
      <M t={t} block />
    </div>
  )
}
