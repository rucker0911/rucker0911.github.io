import { useState } from 'react'
import { PROFILE_NODES as NODES, PROFILE_PROJECTS } from '../lib/profile'
import { useMediaQuery } from '../hooks/useMediaQuery'
import ProjectDetail from './ProjectDetail'
import NodeProjects from './NodeProjects'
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

function usesLink({ path }, [a, b]) {
  const i = path.indexOf(a)
  const j = path.indexOf(b)
  return i >= 0 && j >= 0 && Math.abs(i - j) === 1
}

export default function Topology() {
  const [project, setProject] = useState(() => SHOWN.find((item) => item.id === 'signalctl'))
  const [nodeId, setNodeId] = useState(null)
  const narrow = useMediaQuery('(max-width: 1139px)')
  const layout = narrow ? TALL : WIDE
  const toPath = narrow ? tallPath : widePath

  const matches = nodeId ? SHOWN.filter((item) => item.path.includes(nodeId)) : []
  const shown = nodeId ? matches : [project]
  const isUsed = (link) => shown.some((item) => usesLink(item, link))
  // 同一條線在不同專案的方向可能相反，所以反查元件時不顯示流向
  const wireClass = (link) => {
    if (!isUsed(link)) return 'topology__wire'
    if (nodeId) return 'topology__wire is-linked'
    const backward = project.path.indexOf(link[0]) > project.path.indexOf(link[1])
    return `topology__wire is-on${backward ? ' is-backward' : ''}`
  }
  const nodeClass = (id) => {
    if (id === nodeId || (!nodeId && project.path.includes(id))) return 'topology__node is-on'
    if (matches.some((item) => item.path.includes(id))) return 'topology__node is-related'
    return 'topology__node'
  }
  const wires = [...LINKS].sort((a, b) => Number(isUsed(a)) - Number(isUsed(b)))

  const pickProject = (item) => {
    setProject(item)
    setNodeId(null)
  }
  const toggleNode = (id) => setNodeId((current) => (current === id ? null : id))
  const onNodeKey = (event, id) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    toggleNode(id)
  }
  const pickFromList = (item) => {
    pickProject(item)
    document.getElementById(`pick-${item.id}`).focus()
  }

  return (
    <section className="panel topology" aria-label="專案與系統元件">
      <p className="topology__hint" role="status">
        {nodeId
          ? `「${NODES[nodeId][0]}」用在 ${matches.length} 個專案，清單在圖下方；再點一次取消`
          : '點選專案看使用哪些元件，或點選元件查看相關專案'}
      </p>
      <div className="topology__picks">
        {SHOWN.map((item) => (
          <button
            key={item.id}
            id={`pick-${item.id}`}
            type="button"
            className="topology__pick"
            aria-pressed={!nodeId && item === project}
            onClick={() => pickProject(item)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <svg
        className={`topology__graph${narrow ? ' topology__graph--tall' : ''}`}
        viewBox={layout.view}
        role="group"
        aria-label={nodeId ? '系統元件圖' : `${project.name}經過：${project.path.map((id) => NODES[id][0]).join('、')}`}
      >
        {wires.map(([a, b]) => (
          <path key={`${a}-${b}`} d={toPath(a, b)} className={wireClass([a, b])} />
        ))}
        {Object.entries(NODES).map(([id, [title, protocol]]) => {
          const [x, y] = layout.at[id]
          const step = nodeId ? -1 : project.path.indexOf(id)
          // 換專案時換 key，讓依序點亮的動畫重播
          const run = nodeId ? 'still' : project.id
          return (
            <g
              key={id}
              className={`${nodeClass(id)}${step >= 0 ? ' is-step' : ''}`}
              style={step >= 0 ? { '--step': step } : undefined}
              role="button"
              tabIndex={0}
              aria-pressed={id === nodeId}
              aria-label={`${title}，找用到它的專案`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => toggleNode(id)}
              onKeyDown={(event) => onNodeKey(event, id)}
            >
              <rect key={`${run}-box`} x={x + 1} y={y + 1} width={layout.width - 2} height={NODE_HEIGHT - 2} rx="8" />
              <text key={`${run}-title`} x={x + 14} y={y + 24} className="topology__title">{title}</text>
              <text key={`${run}-protocol`} x={x + 14} y={y + 43} className="topology__protocol">{protocol}</text>
            </g>
          )
        })}
      </svg>
      {nodeId
        ? <NodeProjects title={NODES[nodeId][0]} projects={matches} onPick={pickFromList} />
        : <ProjectDetail project={project} />}
    </section>
  )
}
