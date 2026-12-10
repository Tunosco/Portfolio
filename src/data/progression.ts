import { projects } from './projects'
import { buildCity } from '../game/cityLayout'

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
  { section: 'skills', title: 'Explorer les compétences', hint: 'L’écran des compétences, à gauche du chemin.' },
  { section: 'projects', title: 'Consulter les projets', hint: 'Entrez dans les bâtiments au bout du chemin.' },
  { section: 'resume', title: 'Accéder au CV', hint: 'Parlez à Ambre, la recruteuse, au milieu du chemin, ou utilisez le bouton CV en haut de l’écran.' },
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
  {
    id: 'data-explorer',
    title: 'Data Explorer',
    desc: 'Consulter les compétences, les certifications et les diplômes.',
    test: (p) => has(p.sections, 'skills') && has(p.sections, 'certifications'),
  },
  {
    id: 'project-hunter',
    title: 'Project Hunter',
    desc: 'Consulter toutes les fiches projets.',
    test: (p) => projects.every((pr) => has(p.projects, pr.id)),
  },
  { id: 'recruiter-mode', title: 'CV en main', desc: 'Consulter le CV.', test: (p) => has(p.sections, 'resume') },
  { id: 'connected', title: 'Connected', desc: 'Accéder aux contacts.', test: (p) => has(p.sections, 'contact') },
  {
    id: 'city-explorer',
    title: 'City Explorer',
    desc: 'Entrer dans les trois bâtiments de la place.',
    test: (p) => BUILDING_ZONES.every((z) => has(p.zones, z)),
  },
  { id: 'character', title: 'Qui est-ce ?', desc: 'Ouvrir la fiche Personnage du serveur racine.', test: (p) => has(p.secrets, 'character') },
  { id: 'crash-test', title: 'Crash test', desc: 'Essayer de se faire percuter sur la route.', test: (p) => has(p.secrets, 'car') },
  { id: 'edge', title: 'Bord du monde', desc: 'Essayer de sortir de la carte.', test: (p) => has(p.secrets, 'edge') },
  { id: 'grass', title: 'Ce ne sont que des pixels', desc: 'Toucher de l’herbe. Pour la vraie, il faudra sortir de chez vous.', test: (p) => has(p.secrets, 'grass') },
  { id: 'pole', title: 'Aïe', desc: 'Se prendre un poteau.', test: (p) => has(p.secrets, 'pole') },
  {
    id: 'sociable',
    title: 'Sociable',
    desc: 'Parler à tous les personnages.',
    test: (p) => (npcIds ??= buildCity().npcs.map((n) => n.id)).every((id) => has(p.secrets, `talk:${id}`)),
  },
]
let npcIds: string[] | undefined // plan de la ville construit une seule fois, au premier test
