import CarShape from './CarShape'
import './StreetSigns.css'

const MESSAGES = ['注意行人', '注意自行車', '減速慢行']
const LAMPS = [['red', '#c4857d', 304], ['yellow', '#ccb07f', 316], ['green', '#94ab90', 328]]

export default function StreetSigns() {
  return (
    <>
      <svg className="street" viewBox="1180 290 206 118" aria-hidden="true">
        <rect x="1180" y="290" width="6" height="118" />
        <rect x="1183" y="293" width="62" height="4" />
        <rect x="1231" y="293" width="18" height="46" rx="6" />
        <rect x="1290" y="320" width="6" height="88" />
        <rect x="1366" y="320" width="6" height="88" />
        <rect x="1276" y="296" width="110" height="36" rx="3" />
        {LAMPS.map(([name, color, y]) => (
          <circle key={name} cx="1240" cy={y} r="5" fill={color} className={`street__lamp street__lamp--${name}`} />
        ))}
        {MESSAGES.map((message) => (
          <text key={message} x="1331" y="321" className="street__message">{message}</text>
        ))}
      </svg>
      <div className="street-car" aria-hidden="true">
        <CarShape />
      </div>
    </>
  )
}
