import { DISTRICTS } from '../../game/cityLayout'
import { profile } from '../../data/profile'
import { actions, useStore } from '../../state/store'
import { CityMapCanvas } from '../Minimap'

const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`

export function Controls() {
  const rows: [string, string][] = [
    ['ZQSD, WASD ou flèches', 'Se déplacer'],
    ['Maj (maintenir)', 'Courir'],
    ['E ou Espace', 'Interagir, parler, faire défiler un dialogue'],
    ['Clic', 'Interagir directement avec un objet ou un personnage'],
    ['J', 'Journal de missions et succès'],
    ['M', 'Carte de la ville'],
    ['T', 'Terminal'],
    ['R', 'Recruiter Mode'],
    ['Échap', 'Fermer une fenêtre, ouvrir le menu'],
  ]
  return (
    <div>
      <p>Bienvenue dans Data City. Une ville, plusieurs projets, des données à explorer.</p>
      <table className="keys">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}>
              <th scope="row">
                <kbd>{k}</kbd>
              </th>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">Sur mobile : joystick en bas à gauche, bouton A pour interagir. Pousse le joystick au maximum pour courir.</p>
    </div>
  )
}

export function MapPanel() {
  const visited = useStore((s) => s.progress.zones)
  const zone = useStore((s) => s.zone)
  return (
    <div className="map-panel">
      <CityMapCanvas scale={5} className="map-big" />
      <ul className="district-list">
        {DISTRICTS.filter((d) => d.main).map((d) => (
          <li key={d.id} style={{ '--d': hex(d.color) } as React.CSSProperties}>
            <span>
              <span className="district-name">{d.name}</span>
              <span className="muted small">
                {d.sub}
                {d.id === zone ? ' · tu es ici' : visited.includes(d.id) ? ' · visité' : ''}
              </span>
            </span>
            <button className="btn btn-small" onClick={() => actions.teleport(d.id)}>
              Y aller
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Note({ arg }: { arg?: string }) {
  if (arg === 'teapot')
    return (
      <div className="terminal">
        <div className="t-accent">HTTP/1.1 418 I’m a teapot</div>
        <div className="t-out">Ce distributeur refuse de servir du café : il affirme être une théière.</div>
        <div className="t-out">Référence : RFC 2324, protocole HTCPCP, publiée le 1er avril 1998.</div>
      </div>
    )
  return null
}

export function Secret() {
  return (
    <div>
      <p className="callout">Salle des serveurs trouvée. Tu fais partie des visiteurs curieux.</p>
      <div className="terminal">
        <div className="t-accent">root@data-city:~# cat /etc/profil</div>
        {profile.altBio.map((l) => (
          <div key={l} className="t-out">
            {l}
          </div>
        ))}
      </div>
      <p className="muted">Si tu es arrivé jusqu’ici, tu as sans doute le goût du détail. Parlons-en :</p>
      <div className="row-actions">
        <button className="btn" onClick={() => actions.openPanel('contact')}>
          Me contacter
        </button>
      </div>
    </div>
  )
}
