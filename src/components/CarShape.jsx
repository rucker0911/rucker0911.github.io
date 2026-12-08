import './CarShape.css'

export default function CarShape() {
  return (
    <svg className="car" viewBox="0 0 50 18" width="50" height="18">
      <path className="car__beam" d="M34 9.5L48 7v8l-14-3.5Z" />
      <path className="car__body" d="M2 14v-4q0-1.6 2-2l5-.8 4-4.2q.8-.8 2-.8h8q1.4 0 2.4 1L29 7.6l3.5.8q1.5.4 1.5 2.2V14Z" />
      <path className="car__window" d="M12.2 7.2 15 4h3.6v3.2ZM20.2 4h3.2l3 3.4h-6.2Z" />
      <rect className="car__headlight" x="32.4" y="9.4" width="1.8" height="2" rx=".9" />
      <rect className="car__taillight" x="2" y="9.6" width="1.6" height="2" rx=".8" />
      {[9, 27].map((x) => (
        <g key={x}>
          <circle className="car__tyre" cx={x} cy="14" r="3.6" />
          <circle className="car__hub" cx={x} cy="14" r="1.2" />
        </g>
      ))}
    </svg>
  )
}
