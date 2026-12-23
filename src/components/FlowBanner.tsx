import './FlowBanner.css'

// `delay`: seconds into the cycle at which the pulse reaches each element
const TILES = [
  { x: 1290, y: 90, icon: 'python', label: 'Python', delay: 2 },
  { x: 1430, y: 90, icon: 'n8n', label: 'n8n', delay: 3 },
  { x: 1290, y: 222, icon: 'api', label: 'APIs', delay: 2 },
  { x: 1430, y: 222, icon: 'javascript', label: 'JavaScript', delay: 3 },
]

const WIRES = [
  { d: 'M250 92 C380 92 390 160 520 160', delay: 0 },
  { d: 'M1080 160 C1170 160 1150 90 1250 90', delay: 1 },
  { d: 'M1080 160 C1170 160 1150 222 1250 222', delay: 1 },
  { d: 'M1330 90 H1390', delay: 2 },
  { d: 'M1330 222 H1390', delay: 2 },
]

const PORTS = [[250, 92], [520, 160], [1080, 160]]

export function FlowBanner() {
  return (
    <svg
      className="flow-banner"
      viewBox="0 0 1600 320"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Automation Developer: OpenClaw agents, custom workflows and internal tools. Python, n8n, APIs, JavaScript"
    >
      <defs>
        <pattern id="flow-dots" width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="13" cy="13" r="1.3" className="flow-dot" />
        </pattern>
      </defs>
      <rect width="1600" height="320" className="flow-bg" />
      <rect width="1600" height="320" fill="url(#flow-dots)" />

      {WIRES.map(({ d, delay }) => (
        <g key={d}>
          <path d={d} className="flow-wire" />
          <path d={d} className="flow-pulse" pathLength={100} style={{ animationDelay: `${delay}s` }} />
        </g>
      ))}

      <rect x="120" y="30" width="130" height="124" rx="28" className="flow-node" />
      <image href="/stack/openclaw.png" x="137" y="44" width="96" height="96" />
      <text x="185" y="184" className="flow-label flow-label-strong">OpenClaw</text>

      {TILES.map((tile) => (
        <g key={tile.icon}>
          <rect
            x={tile.x - 40} y={tile.y - 40} width="80" height="80" rx="18"
            className="flow-node" style={{ animationDelay: `${tile.delay}s` }}
          />
          <image href={`/stack/${tile.icon}.svg`} x={tile.x - 25} y={tile.y - 25} width="50" height="50" />
          <text x={tile.x} y={tile.y + 64} className="flow-label">{tile.label}</text>
        </g>
      ))}

      <text x="800" y="90" className="flow-title">Automation Developer</text>
      <text x="800" y="132" className="flow-subtitle">OpenClaw agents, custom workflows</text>
      <text x="800" y="163" className="flow-subtitle flow-subtitle-muted">and internal tools</text>

      {PORTS.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6" className="flow-port" />
      ))}
    </svg>
  )
}
