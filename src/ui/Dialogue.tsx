import { useEffect, useRef, useState } from 'react'
import { dialogues } from '../data/dialogues'
import { actions, codesFor, getState, prefersReducedMotion, useStore } from '../state/store'
import { sfx } from '../audio/sound'
import { Portrait } from './Portrait'

/** Boîte de dialogue avec écriture progressive. E, Espace, Entrée ou clic pour avancer. */
export function Dialogue({ npcId }: { npcId: string }) {
  const d = dialogues[npcId]
  const key = useStore((s) => s.bindings.interact[0]?.label ?? 'E')
  const [line, setLine] = useState(0)
  const [shown, setShown] = useState(0)
  const actionRef = useRef<HTMLButtonElement>(null)
  const text = d?.lines[line] ?? ''
  const typing = shown < text.length
  const last = line === (d?.lines.length ?? 1) - 1

  useEffect(() => {
    if (d?.secret) actions.unlockSecret(d.secret)
  }, [d])

  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(text.length)
      return
    }
    setShown(0)
    const id = setInterval(() => {
      setShown((n) => {
        if (n >= text.length) {
          clearInterval(id)
          return n
        }
        if (n % 3 === 0) sfx('type')
        return n + 1
      })
    }, 22)
    return () => clearInterval(id)
  }, [text])

  useEffect(() => {
    if (!typing && last) actionRef.current?.focus()
  }, [typing, last])

  const advance = () => {
    if (typing) setShown(text.length)
    else if (!last) {
      setLine((l) => l + 1)
      sfx('blip')
    } else actions.endDialogue()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && !codesFor(getState().bindings, 'interact').includes(e.keyCode)) return
      // sur la dernière réplique, Entrée/Espace activent le bouton qui a le focus
      if (!typing && last && (e.key === 'Enter' || e.key === ' ') && document.activeElement?.closest('.dialogue-actions')) return
      e.preventDefault()
      advance()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!d) return null
  return (
    <div className="dialogue" role="dialog" aria-label={`Dialogue avec ${d.name}`}>
      <div className="dialogue-box" onClick={(e) => !(e.target as HTMLElement).closest('button') && advance()}>
        <Portrait row={d.row} size={72} />
        <div className="dialogue-main">
          <p className="dialogue-name">{d.name}</p>
          <p className="dialogue-text" aria-live="polite">
            {text.slice(0, shown)}
            <span className="sr-only">{text.slice(shown)}</span>
          </p>
          <div className="dialogue-foot">
            <span className="muted small">
              {line + 1}/{d.lines.length}
            </span>
            {!typing && last ? (
              <div className="dialogue-actions">
                {d.action && (
                  <button
                    ref={actionRef}
                    className="btn btn-small"
                    onClick={() => actions.openPanel(d.action!.panel, d.action!.arg)}
                  >
                    {d.action.label}
                  </button>
                )}
                <button className="btn btn-ghost btn-small" onClick={() => actions.endDialogue()} ref={d.action ? undefined : actionRef}>
                  Au revoir
                </button>
              </div>
            ) : (
              <span className="dialogue-next">{typing ? `${key} : passer` : `${key} : suite`}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
