import { useState } from 'react'
import { PROFILE_NODES as NODES, PROFILE_PROJECTS } from '../lib/profile'
import { useMediaQuery } from '../hooks/useMediaQuery'
import ProjectDetail from './ProjectDetail'
import './Topology.css'

const LINKS = [
  ['reader', 'edge'], ['vision', 'edge'], ['edge', 'signal'], ['edge', 'cms'],
  ['edge', 'db'], ['db', 'api'], ['api', 'web'], ['db', 'web'],
]

const NODE_HEIGHT = 56

const WIDE = {
  view: '0 0 1040 330',
  width: 180,
  at: { reader: [0, 20], vision: [0, 100], signal: [0, 180], cms: [0, 260], edge: [290, 140], db: [575, 140], api: [860, 60], web: [860, 220] },
}

const TALL = {
  view: '0 0 340 442',
  width: 160,
  at: { reader: [0, 0], vision: [180, 0], signal: [0, 76], cms: [180, 76], edge: [90, 184], db: [90, 276], api: [0, 384], web: [180, 384] },
}

const SHOWN = PROFILE_PROJECTS.filter((project) => project.path.length > 0)

function widePath(a, b) {
  const [ax, ay] = WIDE.at[a]
  const [bx, by] = WIDE.at[b]
  const w = WIDE.width
  if (ax === bx) return `M${ax + w / 2} ${ay + NODE_HEIGHT} V${by}`
  const x1 = ax < bx ? ax + w : ax
  const x2 = ax < bx ? bx : bx + w
  const mid = (x1 + x2) / 2
  const y1 = ay + NODE_HEIGHT / 2
  const y2 = by + NODE_HEIGHT / 2
  return `M${x1} ${y1} H${mid} V${y2} H${x2}`
}

// 窄版的設備連線走中央走道，避免穿過其他方塊
function tallPath(a, b) {
  const [ax, ay] = TALL.at[a]
  const [bx, by] = TALL.at[b]
  if (ax === bx) return `M${ax + TALL.width / 2} ${ay + NODE_HEIGHT} V${by}`
  if (ay === by) return `M${ax + TALL.width} ${ay + NODE_HEIGHT / 2} H${bx}`
  if (a === 'db') return `M${bx < ax ? 120 : 220} ${ay + NODE_HEIGHT} V${by}`
  const fromEdge = a === 'edge'
  const [dx, dy] = fromEdge ? [bx, by] : [ax, ay]
  const side = dx < 170 ? dx + TALL.width : dx
  const y = dy + NODE_HEIGHT / 2
  const trunk = TALL.at.edge[1]
  return fromEdge ? `M170 ${trunk} V${y} H${side}` : `M${side} ${y} H170 V${trunk}`
}

export default function Topology() {
  const [current, setCurrent] = useState(() => SHOWN.find((project) => project.id === 'signalctl'))
  const narrow = useMediaQuery('(max-width: 1139px)')
  const layout = narrow ? TALL : WIDE
  const toPath = narrow ? tallPath : widePath

  const isUsed = ([a, b]) => {
    const i = current.path.indexOf(a)
    const j = current.path.indexOf(b)
    return i >= 0 && j >= 0 && Math.abs(i - j) === 1
  }
  const flowsBackward = ([a, b]) => current.path.indexOf(a) > current.path.indexOf(b)
  const wireClass = (link) => {
    if (!isUsed(link)) return 'topology__wire'
    return `topology__wire is-on${flowsBackward(link) ? ' is-backward' : ''}`
  }
  const wires = [...LINKS].sort((a, b) => Number(isUsed(a)) - Number(isUsed(b)))

  return (
    <section className="panel topology" aria-label="專案與系統元件">
      <p className="topology__hint">選一個專案，看它經過哪些元件</p>
      <div className="topology__picks">
        {SHOWN.map((project) => (
          <button
            key={project.id}
            type="button"
            className="topology__pick"
            aria-pressed={project === current}
            onClick={() => setCurrent(project)}
          >
            {project.name}
          </button>
        ))}
      </div>
      <svg
        className={`topology__graph${narrow ? ' topology__graph--tall' : ''}`}
        viewBox={layout.view}
        role="img"
        aria-label={`${current.name}經過：${current.path.map((id) => NODES[id][0]).join('、')}`}
      >
        {wires.map(([a, b]) => (
          <path key={`${a}-${b}`} d={toPath(a, b)} className={wireClass([a, b])} />
        ))}
        {Object.entries(NODES).map(([id, [title, protocol]]) => {
          const [x, y] = layout.at[id]
          return (
            <g key={id} className={current.path.includes(id) ? 'topology__node is-on' : 'topology__node'}>
              <rect x={x + 1} y={y + 1} width={layout.width - 2} height={NODE_HEIGHT - 2} rx="8" />
              <text x={x + 14} y={y + 24} className="topology__title">{title}</text>
              <text x={x + 14} y={y + 43} className="topology__protocol">{protocol}</text>
            </g>
          )
        })}
      </svg>
      <ProjectDetail project={current} />
    </section>
  )
}
