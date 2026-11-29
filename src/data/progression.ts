import { projects } from './projects'

/** Les trois ailes de la maison des projets (id de zones de src/game/cityLayout.ts). */
const WING_ZONES = ['wing-universitaire', 'wing-domaine', 'wing-autres']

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
  { section: 'about', title: 'Découvrir le profil', hint: 'Parle à Gabriel, au centre de la place.' },
  { section: 'skills', title: 'Explorer les compétences', hint: 'Le terminal des compétences, à gauche de la place.' },
  { section: 'projects', title: 'Consulter les projets', hint: 'Entre dans la maison des projets, en haut de la place.' },
  { section: 'journey', title: 'Découvrir le parcours', hint: 'Le registre du parcours, en bas à gauche.' },
  { section: 'resume', title: 'Accéder au CV', hint: 'Le poste de travail, à côté du registre.' },
  { section: 'contact', title: 'Trouver l’antenne de contact', hint: 'À droite de la place.' },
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
  { id: 'recruiter-mode', title: 'Recruiter Mode', desc: 'Consulter le CV.', test: (p) => has(p.sections, 'resume') },
  { id: 'connected', title: 'Connected', desc: 'Accéder aux contacts.', test: (p) => has(p.sections, 'contact') },
  {
    id: 'city-explorer',
    title: 'City Explorer',
    desc: 'Visiter les trois ailes de la maison des projets.',
    test: (p) => WING_ZONES.every((z) => has(p.zones, z)),
  },
  { id: 'root-access', title: 'Root Access', desc: 'Trouver le serveur racine.', secret: true, test: (p) => has(p.secrets, 'room') },
  { id: 'sudo', title: 'Superutilisateur', desc: 'Trouver la commande cachée du terminal.', secret: true, test: (p) => has(p.secrets, 'terminal') },
  { id: 'night-owl', title: 'Oiseau de nuit', desc: 'Parler à l’habitant que personne ne voit.', secret: true, test: (p) => has(p.secrets, 'hidden-npc') },
]
