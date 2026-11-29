import { projects } from './projects'

/** Quartiers principaux : leurs id sont ceux de DISTRICTS dans src/game/cityLayout.ts. */
export const MAIN_DISTRICTS = ['central', 'datalab', 'projects', 'knowledge', 'hq', 'comms'] as const

export type Progress = {
  zones: string[]
  sections: string[]
  projects: string[]
  secrets: string[]
  achievements: string[]
  introSeen: boolean
}

/** Une mission se valide quand la section correspondante est réellement ouverte. */
export const missions = [
  { section: 'about', title: 'Découvrir le profil', hint: 'Parle à Gabriel, au centre du Central District.' },
  { section: 'skills', title: 'Explorer le Data Lab', hint: 'Au nord-ouest : ordinateurs, tableau de bord, bibliothèque.' },
  { section: 'projects', title: 'Consulter les projets', hint: 'Les bornes du Project District, au nord-est.' },
  { section: 'journey', title: 'Découvrir le parcours', hint: 'La bibliothèque du Knowledge District, à l’ouest.' },
  { section: 'resume', title: 'Accéder au CV', hint: 'Le bureau du Headquarters, au sud.' },
  { section: 'contact', title: 'Trouver le centre de communication', hint: 'À l’est, près de l’antenne.' },
] as const

export type Achievement = {
  id: string
  title: string
  desc: string
  secret?: boolean
  test: (p: Progress) => boolean
}

const has = (list: string[], v: string) => list.includes(v)

export const achievements: Achievement[] = [
  { id: 'first-contact', title: 'First Contact', desc: 'Découvrir la présentation.', test: (p) => has(p.sections, 'about') },
  { id: 'data-explorer', title: 'Data Explorer', desc: 'Visiter le Data Lab.', test: (p) => has(p.zones, 'datalab') },
  {
    id: 'project-hunter',
    title: 'Project Hunter',
    desc: 'Consulter toutes les fiches projets.',
    test: (p) => projects.every((pr) => has(p.projects, pr.id)),
  },
  { id: 'knowledge-seeker', title: 'Knowledge Seeker', desc: 'Découvrir le parcours.', test: (p) => has(p.sections, 'journey') },
  { id: 'recruiter-mode', title: 'Recruiter Mode', desc: 'Consulter le CV.', test: (p) => has(p.sections, 'resume') },
  { id: 'connected', title: 'Connected', desc: 'Accéder aux contacts.', test: (p) => has(p.sections, 'contact') },
  {
    id: 'city-explorer',
    title: 'City Explorer',
    desc: 'Entrer dans les six quartiers.',
    test: (p) => MAIN_DISTRICTS.every((d) => has(p.zones, d)),
  },
  { id: 'root-access', title: 'Root Access', desc: 'Trouver la salle des serveurs cachée.', secret: true, test: (p) => has(p.secrets, 'room') },
  { id: 'sudo', title: 'Superutilisateur', desc: 'Trouver la commande cachée du terminal.', secret: true, test: (p) => has(p.secrets, 'terminal') },
  { id: 'night-owl', title: 'Oiseau de nuit', desc: 'Parler à l’habitant que personne ne voit.', secret: true, test: (p) => has(p.secrets, 'hidden-npc') },
]
