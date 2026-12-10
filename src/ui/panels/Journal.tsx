import { Check, Lock } from 'lucide-react'
import { achievements } from '../../data/progression'
import { useStore } from '../../state/store'

export function Journal() {
  const p = useStore((s) => s.progress)
  const unlocked = achievements.filter((a) => p.achievements.includes(a.id)).length
  return (
    <div className="journal">
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={achievements.length} aria-valuenow={unlocked} aria-label="Succès débloqués">
        <span style={{ width: `${Math.round((unlocked / achievements.length) * 100)}%` }} />
      </div>
      <p className="muted small">
        {unlocked}/{achievements.length} succès débloqués
      </p>
      <ul className="achievements">
        {achievements.map((a) => {
          const ok = p.achievements.includes(a.id)
          const hidden = a.secret && !ok
          return (
            <li key={a.id} className={ok ? 'is-done' : ''}>
              <span className="ach-icon" aria-hidden="true">
                {ok ? <Check size={14} /> : <Lock size={13} />}
              </span>
              <span>
                <span className="mission-title">{hidden ? 'Succès secret' : a.title}</span>
                <span className="muted small">{hidden ? 'Continuez d’explorer la ville.' : a.desc}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
