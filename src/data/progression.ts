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

/** Sections dont la visite complète déclenche l'écran « Exploration terminée ». */
export const CORE_SECTIONS = ['skills', 'projects', 'resume', 'contact']

export type Achievement = {
  id: string
  title: string
  desc: string
  secret?: boolean
  test: (p: Progress) => boolean
}

const has = (list: string[], v: string) => list.includes(v)

export const achievements: Achievement[] = [
  { id: 'skills', title: 'Compétences', desc: 'Explorer les compétences, sur l’écran à gauche du chemin.', test: (p) => has(p.sections, 'skills') },
  { id: 'projects', title: 'Premier projet', desc: 'Consulter les projets, dans les bâtiments au bout du chemin.', test: (p) => has(p.sections, 'projects') },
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
  { id: 'recruiter-mode', title: 'CV en main', desc: 'Consulter le CV : la borne devant le bâtiment des projets, Ambre la recruteuse ou le bouton CV.', test: (p) => has(p.sections, 'resume') },
  { id: 'connected', title: 'Connected', desc: 'Trouver la boîte aux lettres devant le bâtiment des projets.', test: (p) => has(p.sections, 'contact') },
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
  { id: 'outfit', title: 'Relooking', desc: 'Changer de tenue dans la cabine d’essayage.', test: (p) => has(p.secrets, 'outfit') },
  {
    id: 'sociable',
    title: 'Sociable',
    desc: 'Parler à tous les personnages.',
    test: (p) => (npcIds ??= buildCity().npcs.map((n) => n.id)).every((id) => has(p.secrets, `talk:${id}`)),
  },
]
let npcIds: string[] | undefined // plan de la ville construit une seule fois, au premier test
