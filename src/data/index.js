import stationary from './stationary.json'
import cauchy from './cauchy.json'
import eigs from './eigs.json'
import dtmax from './dtmax.json'
import cost from './cost.json'
import ranking from './ranking.json'
import chebyshev from './chebyshev.json'
import nonlinearCheb from './nonlinear_cheb.json'
import imexCheb from './imex_cheb.json'
import timeOrder from './time_order.json'
import spatial from './spatial.json'
import classics from './classics.json'
import largeN from './large_n.json'
import chebFull from './cheb_full.json'
import kdvEqual from './kdv_equal.json'
import stNonlinear from './st_nonlinear.json'
import shock from './shock.json'

export { classics, largeN, chebFull, kdvEqual, stNonlinear, shock, stationary, cauchy, eigs, dtmax, cost, ranking, chebyshev, nonlinearCheb, imexCheb, timeOrder, spatial }

import animHeat from './anim_heat.json'
import animBurgers from './anim_burgers.json'
import animKdv from './anim_kdv.json'
import animAc from './anim_ac.json'
export const anim = { heat: animHeat, burgers: animBurgers, kdv: animKdv, ac: animAc }

export function fitSlope(x, y, i0 = 0, i1 = x.length) {
  const px = x.slice(i0, i1).map(Math.log), py = y.slice(i0, i1).map(Math.log)
  const n = px.length, mx = px.reduce((a, b) => a + b, 0) / n, my = py.reduce((a, b) => a + b, 0) / n
  let sxy = 0, sxx = 0
  for (let i = 0; i < n; i++) { sxy += (px[i] - mx) * (py[i] - my); sxx += (px[i] - mx) ** 2 }
  return sxy / sxx
}
