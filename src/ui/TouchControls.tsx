import { useEffect, useRef } from 'react'
import { useStore, virtualPad } from '../state/store'

const R = 48 // rayon utile du joystick (px)

/** Joystick virtuel + bouton d'action, affichés sur écrans tactiles. */
export function TouchControls() {
  const knob = useRef<HTMLSpanElement>(null)
  const canInteract = useStore((s) => s.canInteract)
  const origin = useRef<{ x: number; y: number; id: number } | null>(null)

  // écrit directement dans le style : pas de rendu React à chaque mouvement du doigt
  const setKnob = (x: number, y: number) => {
    if (knob.current) knob.current.style.transform = `translate(${x}px, ${y}px)`
  }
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
    setKnob(dx, dy)
    const m = Math.min(len, R) / R
    virtualPad.x = m < 0.2 ? 0 : dx / R
    virtualPad.y = m < 0.2 ? 0 : dy / R
    virtualPad.walk = m < 0.5
  }
  const end = () => {
    origin.current = null
    setKnob(0, 0)
    virtualPad.x = virtualPad.y = 0
    virtualPad.walk = false
  }
  // un dialogue ou une fenêtre retire le joystick sous le doigt : sans ça, le personnage repart tout seul à la fermeture
  useEffect(() => end, [])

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
        <span ref={knob} className="stick-knob" />
      </div>
      {canInteract && (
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
      )}
    </div>
  )
}
