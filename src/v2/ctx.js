import { createContext } from 'react'

// Lo provee App: estado del reproductor de narración, para que una diapositiva (la portada) pueda iniciarlo,
// y goTo(id) para que el índice de respaldo salte a una diapositiva.
export const PlayerCtx = createContext({ playing: false, toggle: () => {}, hasAudio: false, goTo: () => {} })

// Lo provee App por diapositiva: el kicker de src/slides/index.jsx manda sobre el que trae cada componente.
export const SlideCtx = createContext({ kicker: null })
