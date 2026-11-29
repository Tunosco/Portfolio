import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

type Props = {
  title: string
  path: string
  accent?: string
  closing?: boolean
  wide?: boolean
  onClose: () => void
  children: ReactNode
}

/**
 * Fenêtre « terminal holographique » : modale accessible (focus piégé, Échap géré par App),
 * animation d'ouverture et de fermeture (désactivée si réduction des animations).
 */
export function Window({ title, path, accent = 'var(--cyan)', closing, wide, onClose, children }: Props) {
  const ref = useRef<HTMLElement>(null)
  const titleId = useId()

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    const first = ref.current?.querySelector<HTMLElement>('[data-autofocus]') ?? ref.current?.querySelector<HTMLElement>('.window-close')
    first?.focus()
    return () => prev?.focus?.()
  }, [])

  const trap = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !ref.current) return
    const items = [...ref.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,textarea,select,[tabindex="0"]')]
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <div className={`overlay${closing ? ' is-closing' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section
        ref={ref}
        className={`window${wide ? ' window-wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={{ '--accent': accent } as React.CSSProperties}
        onKeyDown={trap}
      >
        <header className="window-bar">
          <span className="window-path">{path}</span>
          <button className="window-close" onClick={onClose} aria-label="Fermer la fenêtre (Échap)">
            <X size={16} />
          </button>
        </header>
        <div className="window-body">
          <h2 id={titleId} className="window-title">
            {title}
          </h2>
          {children}
        </div>
      </section>
    </div>
  )
}
