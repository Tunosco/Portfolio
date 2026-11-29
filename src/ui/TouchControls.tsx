import { useRef, useState } from 'react'
import { virtualPad } from '../state/store'

const R = 48 // rayon utile du joystick (px)

/** Joystick virtuel + bouton d'action, affichés sur écrans tactiles. */
export function TouchControls() {
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const origin = useRef<{ x: number; y: number; id: number } | null>(null)

  const move = (e: React.PointerEvent) => {
    const o = origin.current
    if (!o || o.id !== e.pointerId) return
    let dx = e.clientX - o.x
    let dy = e.clientY - o.y
    const len = Math.hypot(dx, dy)
    if (len > R) {
      dx = (dx / len) * R
      dy = (dy / len) * R
    }
    setKnob({ x: dx, y: dy })
    const m = Math.min(len, R) / R
    virtualPad.x = m < 0.2 ? 0 : dx / R
    virtualPad.y = m < 0.2 ? 0 : dy / R
    virtualPad.run = m > 0.9
  }
  const end = () => {
    origin.current = null
    setKnob({ x: 0, y: 0 })
    virtualPad.x = virtualPad.y = 0
    virtualPad.run = false
  }

  return (
    <div className="touch" aria-hidden="true">
      <div
        className="stick"
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          origin.current = { x: r.left + r.width / 2, y: r.top + r.height / 2, id: e.pointerId }
          e.currentTarget.setPointerCapture(e.pointerId)
          move(e)
        }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <span className="stick-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
      </div>
      <button
        className="action-btn"
        tabIndex={-1}
        onPointerDown={(e) => {
          e.preventDefault()
          virtualPad.action = true
        }}
      >
        A
      </button>
    </div>
  )
}
