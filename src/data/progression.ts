import { projects } from './projects'

/** Les trois bâtiments enterables (id de zones de src/game/cityLayout.ts). */
const BUILDING_ZONES = ['central', 'jeux', 'asso']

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
  { section: 'about', title: 'Découvrir le profil', hint: 'Parle à Gabriel, à l’entrée de la ville.' },
  { section: 'skills', title: 'Explorer les compétences', hint: 'L’écran des compétences, à gauche du chemin.' },
  { section: 'projects', title: 'Consulter les projets', hint: 'Entre dans les bâtiments au bout du chemin.' },
  { section: 'journey', title: 'Découvrir le parcours', hint: 'Parle à Marthe, l’archiviste, à gauche du chemin.' },
  { section: 'resume', title: 'Accéder au CV', hint: 'Parle à Claire, la recruteuse, ou utilise le bouton CV en haut de l’écran.' },
  { section: 'contact', title: 'Trouver la boîte aux lettres', hint: 'Devant le bâtiment des projets, au bout du chemin.' },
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
  {
    id: 'data-explorer',
    title: 'Data Explorer',
    desc: 'Consulter les compétences et les certifications.',
    test: (p) => has(p.sections, 'skills') && has(p.sections, 'certifications'),
  },
  {
    id: 'project-hunter',
    title: 'Project Hunter',
    desc: 'Consulter toutes les fiches projets.',
    test: (p) => projects.every((pr) => has(p.projects, pr.id)),
  },
  { id: 'knowledge-seeker', title: 'Knowledge Seeker', desc: 'Découvrir le parcours.', test: (p) => has(p.sections, 'journey') },
  { id: 'recruiter-mode', title: 'CV en main', desc: 'Consulter le CV.', test: (p) => has(p.sections, 'resume') },
  { id: 'connected', title: 'Connected', desc: 'Accéder aux contacts.', test: (p) => has(p.sections, 'contact') },
  {
    id: 'city-explorer',
    title: 'City Explorer',
    desc: 'Entrer dans les trois bâtiments de la place.',
    test: (p) => BUILDING_ZONES.every((z) => has(p.zones, z)),
  },
  { id: 'root-access', title: 'Root Access', desc: 'Trouver le serveur racine.', secret: true, test: (p) => has(p.secrets, 'room') },
  { id: 'night-owl', title: 'Oiseau de nuit', desc: 'Parler à l’habitant que personne ne voit.', secret: true, test: (p) => has(p.secrets, 'hidden-npc') },
]
