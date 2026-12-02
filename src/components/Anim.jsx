import { anim } from '../data/index.js'
import WaveRuns from './WaveRuns.jsx'

export default function Anim({ id, ...rest }) {
  return <WaveRuns data={anim[id]} {...rest} />
}
