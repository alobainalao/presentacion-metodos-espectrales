// Exposición de 30 minutos (S, con narración) y material de respaldo (R, sin narración, para preguntas).
// Cada diapositiva tiene versión limpia (Comp, src/v2) y, si existe, la versión detallada original (Detail, partA–F), tecla D.
import * as A from './partA.jsx'
import * as B from './partB.jsx'
import * as C from './partC.jsx'
import * as D from './partD.jsx'
import * as E from './partE.jsx'
import * as F from './partF.jsx'
import * as V1 from '../v2/s1.jsx'
import * as V2 from '../v2/s2.jsx'
import * as V3 from '../v2/s3.jsx'
import * as V4 from '../v2/s4.jsx'
import * as V5 from '../v2/s5.jsx'

import * as V6 from '../v2/s6.jsx'

// refs: citas autor–año de la bibliografía del reporte (verificadas en línea); se muestran al pie de la diapositiva.
const S = (id, kicker, title, Comp, Detail = null, refs = null) => ({ id, kicker, title, Comp, Detail, refs, backup: false })
const R = (id, group, title, Comp, Detail = null) => ({ id, kicker: `Respaldo · ${group}`, group, title, Comp, Detail, backup: true })

const main = [
  S('title', 'Portada', 'Integración temporal para métodos espectrales 1D', V1.Title),
  S('ruta', 'Ruta', 'Pregunta central y recorrido', V1.Roadmap, A.Roadmap),
  S('normas', '1 · Norma y orden', 'Norma: qué es y por qué hace falta', V1.Norms, A.Norms, 'Canuto et al. (2006) · Shen, Tang y Wang (2011)'),
  S('ordendef', '1 · Norma y orden', 'Orden de convergencia', V6.OrderDef, A.Metrics, 'Hairer, Nørsett y Wanner (1993) · Canuto et al. (2006)'),
  S('ecs', '2 · Ecuaciones', 'Las ecuaciones que resolvemos', V6.EqTable, null, 'Kassam y Trefethen (2005) · Hairer y Wanner (1996)'),
  S('esp', '3 · Métodos espaciales', 'Métodos espectrales en espacio', V6.SpatialTable, null, 'Canuto et al. (2006) · Shen (1994) · Boyd (2001) · Trefethen (2000)'),
  S('temp', '4 · Métodos temporales', 'Esquemas temporales', V6.TemporalTable, B.Families, 'Ascher, Ruuth y Wetton (1995) · Ascher, Ruuth y Spiteri (1997) · Kennedy y Carpenter (2003) · Cox y Matthews (2002) · Dutt, Greengard y Rokhlin (2000)'),
  S('conv', '5 · Rigidez y estabilidad', 'Convergencia espectral frente a algebraica', V1.Convergence, A.Convergence, 'Canuto et al. (2006) · Trefethen (2000)'),
  S('rigidez', '5 · Rigidez y estabilidad', 'Método de líneas y rigidez', V1.Stiffness, B.Stiffness, 'Weideman y Trefethen (1988) · Boyd (2001)'),
  S('espectros', '5 · Rigidez y estabilidad', 'Espectros: la desventaja de tau en difusión', V1.Spectra, B.Spectra, 'Weideman y Trefethen (1988) · Canuto et al. (2006)'),
  S('estab', '5 · Rigidez y estabilidad', 'Región de estabilidad × eigenvalores', V2.StabSlide, B.StabSlide, 'Hairer y Wanner (1996)'),
  S('familias', '5 · Rigidez y estabilidad', 'Familias: cómo tratan la parte rígida', V5.Families30, B.Families, 'Ascher, Ruuth y Wetton (1995) · Cox y Matthews (2002) · Kassam y Trefethen (2005)'),
  S('exp', '6 · Experimentos', 'Qué se midió', V5.Experiments, D.Validation),
  S('dtmax', '6 · Experimentos', 'Δt máximo: la factura de la rigidez', V3.DtMax, C.DtMax, 'Datos de este trabajo · Ascher, Ruuth y Wetton (1995)'),
  S('a1', '6 · Experimentos', 'Mala combinación: tau + RK4 en difusión', V4.AnimHeat, D.AnimHeat, 'Datos de este trabajo'),
  S('a3', '6 · Experimentos', 'KdV: el eje imaginario decide', V4.AnimKdv, D.AnimKdv, 'Datos de este trabajo · Kassam y Trefethen (2005)'),
  S('parejas', '7 · Conclusiones', 'Buenas y malas combinaciones', V5.Pairs, D.DebateMatrix, 'Datos de este trabajo · Kassam y Trefethen (2005) · Ascher, Ruuth y Wetton (1995)'),
  S('concl', '7 · Conclusiones', 'Conclusiones', V5.Conclusions30, D.Conclusions),
  S('refs', 'Referencias', 'Fuentes', V4.Refs, D.Refs),
]

// Fichas de respaldo (una por norma, ecuación y método); se abren con clic desde las tablas.
const fichas = V6.FICHAS.flatMap(([group, F]) => Object.entries(F).map(([k, f]) => ({
  id: `f-${k}`, kicker: `Ficha · ${group}`, group, title: f.name, Comp: () => <V6.Ficha f={f} group={group} />, Detail: null, backup: true, ficha: true,
})))

const backup = [
  R('respaldo', 'Índice', 'Material de respaldo', V5.BackupIndex),
  R('fichas', 'Fichas', 'Fichas de respaldo', V6.FichasIndex),
  ...fichas,
  R('cond', 'Error y estacionario', 'Condicionamiento: el precio de la precisión', V1.Conditioning, A.Conditioning),
  R('orden', 'Integradores', 'Orden clásico frente a orden rígido', V2.Orders, B.Orders),
  R('normas-def', 'Error y estacionario', 'Norma: definición y propiedades', V1.Norms, A.Norms),
  R('metrica', 'Error y estacionario', 'Descomposición del error y métricas', V1.Metrics, A.Metrics),
  R('trade', 'Error y estacionario', 'Ventajas y desventajas frente a DF/EF', V1.Tradeoffs, A.Tradeoffs),
  R('cauchy', 'Integradores', 'Problema de Cauchy con todos los esquemas', V2.Cauchy, B.Cauchy),
  R('st', 'Integradores', 'SDC y espacio-tiempo', V2.SpaceTime, B.SpaceTime),
  R('stnl', 'Integradores', 'Espacio-tiempo no lineal y capa de Burgers', V2.NonlinearST, E.NonlinearST),
  R('costo', 'Costo', 'Costo y pre-cálculo', V3.Cost, C.Cost),
  R('ranking', 'Costo', 'Tiempo hasta tolerancia', V3.Ranking, C.Ranking),
  R('kdveq', 'Costo', 'KdV a error igual', V3.KdvEqual, E.KdvEqual),
  R('largen', 'Costo', 'Estructura banda a N hasta 4096', V3.LargeN, E.LargeN),
  R('cheb', 'Base espacial', 'Chebyshev frente a Legendre', V3.ChebVsLegendre, C.ChebVsLegendre),
  R('seis', 'Base espacial', 'Seis discretizaciones espaciales', V3.SixSpatial, E.SixSpatial),
  R('a2', 'Corridas', 'Burgers viscosa', V4.AnimBurgers, D.AnimBurgers),
  R('a4', 'Corridas', 'Allen–Cahn', V4.AnimAC, D.AnimAC),
  R('diag', 'Corridas', 'Diagnóstico de las 31 corridas', V4.Diagnostics, D.Diagnostics),
  R('matriz', 'Síntesis', 'Matriz de decisión', V3.DebateMatrix, D.DebateMatrix),
  R('req', 'Síntesis', 'Del espectro a los requisitos del integrador', V4.Requirements, F.Requirements),
  R('embudo', 'Síntesis', 'Embudo de selección de esquemas', V4.Funnel, F.Funnel),
  R('eleccion', 'Síntesis', 'Elección: núcleo, condicional, descartar', V4.Choice, F.Choice),
  R('recs', 'Síntesis', 'Esquemas apropiados por problema', V4.Recommendations, D.Recommendations),
  R('valid', 'Validación', 'Validación: 22/22', V4.Validation, D.Validation),
  R('clas', 'Validación', 'Hechos clásicos recalculados', V4.Classics, E.Classics),
  R('lim', 'Validación', 'Alcance y límites', V4.Limits, D.Limits),
]

export const MAIN = main.length
export default [...main, ...backup]
