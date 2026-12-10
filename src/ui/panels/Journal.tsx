import { Check, Lock } from 'lucide-react'
import { achievements, missions } from '../../data/progression'
import { useStore } from '../../state/store'

export function Journal() {
  const p = useStore((s) => s.progress)
  const done = missions.filter((m) => p.sections.includes(m.section)).length
  const pct = Math.round((done / missions.length) * 100)
  const unlocked = achievements.filter((a) => p.achievements.includes(a.id)).length
  return (
    <div className="journal">
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={missions.length} aria-valuenow={done} aria-label="Missions accomplies">
        <span style={{ width: `${pct}%` }} />
      </div>
      <p className="muted small">
        {done}/{missions.length} missions accomplies
      </p>
      <h3 className="subhead">Missions</h3>
      <ul className="missions">
        {missions.map((m) => {
          const ok = p.sections.includes(m.section)
          return (
            <li key={m.section} className={ok ? 'is-done' : ''}>
              <span className="mission-mark" aria-hidden="true">
                {ok ? <Check size={14} /> : null}
              </span>
              <span>
                <span className="mission-title">{m.title}</span>
                <span className="muted small">{ok ? 'Terminée' : m.hint}</span>
              </span>
            </li>
          )
        })}
      </ul>
      <h3 className="subhead">
        Succès <span className="muted small">{unlocked}/{achievements.length}</span>
      </h3>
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
