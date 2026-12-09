/**
 * Dialogues des PNJ. Chaque PNJ apporte une vraie information sur le parcours,
 * puis propose d'ouvrir la section correspondante.
 * Les PNJ sont des personnages du jeu ; les faits sur Gabriel, eux, sont réels.
 */
import type { PanelId } from '../state/store'
import { featured, projects } from './projects'

export type Dialogue = {
  name: string
  row: number // ligne du personnage dans characters.png (portrait)
  lines: string[]
  action?: { label: string; panel: PanelId; arg?: string }
  secret?: string // secret débloqué en parlant au PNJ
}

/** Hôtes postés à chaque entrée des salles (porte et couloirs) : ils parlent dès qu'on entre. */
const ROOMS = {
  jeux: { name: 'la salle Développement', color: 'rose', arg: 'wing:jeux' },
  central: { name: 'la salle des projets', color: 'violet', arg: 'central' },
  asso: { name: 'la salle des associations', color: 'vert', arg: 'wing:associatif' },
} as const
export type HostArea = keyof typeof ROOMS
export const hosts: { id: string; area: HostArea; name: string; row: number }[] = [
  { id: 'host-jeux-door', area: 'jeux', name: 'Bilel, hôte du Développement', row: 13 },
  { id: 'host-jeux-hall', area: 'jeux', name: 'Yanis, hôte du Développement', row: 6 },
  { id: 'host-central-door', area: 'central', name: 'Yasmine, hôtesse des projets', row: 11 },
  { id: 'host-central-hall-l', area: 'central', name: 'Kayliah, hôtesse des projets', row: 12 },
  { id: 'host-central-hall-r', area: 'central', name: 'Nicoleta, hôtesse des projets', row: 9 },
  { id: 'host-asso-door', area: 'asso', name: 'Milhane, hôte des associations', row: 15 },
  { id: 'host-asso-hall', area: 'asso', name: 'Yasser, hôte des associations', row: 14 },
]
const hostDialogue = (h: (typeof hosts)[number]): Dialogue => {
  const r = ROOMS[h.area]
  const titles = featured[h.area].map((id) => projects.find((p) => p.id === id)!.title.replace(/ \(.*\)$/, ''))
  const list = `${titles.slice(0, -1).join(', ')} et ${titles[titles.length - 1]}`
  return {
    name: h.name,
    row: h.row,
    lines: [
      `Bienvenue dans ${r.name}. Si tu n’as le temps d’en voir que quelques-uns, commence par ${list} : ce sont les projets les plus intéressants de la salle.`,
      `Leurs bornes brillent en ${r.color}, tu ne peux pas les rater.`,
    ],
    action: { label: 'Voir les projets de la salle', panel: 'projects', arg: r.arg },
  }
}

export const dialogues: Record<string, Dialogue> = {
  ...Object.fromEntries(hosts.map((h) => [h.id, hostDialogue(h)])),
  recruiter: {
    name: 'Ambre, recruteuse',
    row: 10,
    lines: [
      'Je cherche des profils data pour un stage d’avril à juin 2027. Ça tombe bien, c’est la période que vise Gabriel.',
      'Son CV est juste ici : on peut l’afficher, le télécharger ou l’ouvrir dans un nouvel onglet.',
      'Astuce : le bouton CV, en haut de l’écran, l’ouvre depuis n’importe où dans la ville.',
    ],
    action: { label: 'Consulter le CV', panel: 'resume' },
  },
  'vendor-coffee': {
    name: 'Nestor, vendeur de café',
    row: 17,
    lines: [
      'Un café ? Ici, les développeurs du bâtiment d’à côté sont mes meilleurs clients.',
      'Petit conseil : fais le tour de la place avant d’entrer dans les bâtiments, chaque coin a quelque chose à montrer.',
    ],
  },
  'vendor-crepes': {
    name: 'Iban, marchand de crêpes',
    row: 18,
    lines: [
      'Crêpes au sucre, au chocolat ou à la confiture ! Je les fais cuire devant toi.',
      'La carte (touche M) te ramène où tu veux si tu te perds dans Data City.',
    ],
  },
  'vendor-fruits': {
    name: 'Maksym, marchand de fruits',
    row: 16,
    lines: [
      'Des fruits frais, tout juste arrivés. Le chantier de l’autre côté de la place fait du bruit, mais ça n’empêche pas les clients de venir.',
    ],
  },
  hidden: {
    name: 'Alysée, habitante discrète',
    row: 19,
    lines: [
      'Tiens, quelqu’un m’a trouvée. Peu de visiteurs se glissent dans cette ruelle entre deux bâtiments.',
      'Une anecdote : la musique que tu entends quand le son est activé n’existe dans aucun fichier. Ton navigateur la synthétise en direct.',
      'Un autre secret : dans la salle des serveurs, à droite du chemin, le serveur racine a des choses à raconter.',
    ],
    secret: 'hidden-npc',
  },
}
