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
  { id: 'host-asso-door', area: 'asso', name: 'Mohammed-Redha, hôte des associations', row: 21 },
  { id: 'host-asso-hall', area: 'asso', name: 'Irariana, hôte des associations', row: 20 },
]
const hostDialogue = (h: (typeof hosts)[number]): Dialogue => {
  const r = ROOMS[h.area]
  const titles = featured[h.area].map((id) => projects.find((p) => p.id === id)!.title.replace(/ \(.*\)$/, ''))
  const list = `${titles.slice(0, -1).join(', ')} et ${titles[titles.length - 1]}`
  return {
    name: h.name,
    row: h.row,
    lines: [
      `Bienvenue dans ${r.name}. Si vous n’avez le temps d’en voir que quelques-uns, commencez par ${list} : ce sont les projets les plus intéressants de la salle.`,
      `Leurs bornes brillent en ${r.color}, vous ne pouvez pas les rater.`,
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
      'Je cherche des profils data pour un stage de 10 à 12 semaines à partir du 5 avril 2027. Ça tombe bien, c’est la période que vise Gabriel.',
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
      'Petit conseil : faites le tour de la place avant d’entrer dans les bâtiments, chaque coin a quelque chose à montrer.',
    ],
  },
  'vendor-crepes': {
    name: 'Iban, marchand de crêpes',
    row: 18,
    lines: [
      'Crêpes au sucre, au chocolat ou à la confiture ! Je les fais cuire devant vous.',
      'La carte (touche M) vous ramène où vous voulez si vous vous perdez dans Data City.',
    ],
  },
  'vendor-roast': {
    name: 'Ethan, rôtisseur',
    row: 26,
    lines: [
      'Poulet rôti, pommes de terre au jus, tout sort de la broche !',
      'Samuel me demande de la chantilly depuis tout à l’heure. Je fais de la rôtisserie, moi, je n’en ai pas.',
    ],
  },
  'client-samuel': {
    name: 'Samuel, client d’Ethan',
    row: 25,
    lines: ['Je voulais juste de la chantilly… Ethan n’en a pas. Allez voir Iban à côté, ses crêpes valent le détour.'],
  },
  'walker-yasser': {
    name: 'Yasser, promeneur',
    row: 14,
    lines: [
      'Je tiens compagnie à Milhane pendant sa garde, on refait le monde.',
      'Lui et Maksym ne vous laisseront entrer dans leurs bâtiments qu’après la salle des projets, celle du milieu.',
    ],
  },
  'guard-jeux': {
    name: 'Maksym, vigile du Développement',
    row: 16,
    lines: [
      'Halte. Le bâtiment Développement n’est pas encore ouvert pour vous.',
      'Commencez par la salle des projets, le bâtiment du milieu. Revenez ensuite, je vous laisserai passer.',
    ],
  },
  'guard-jeux-ok': {
    name: 'Maksym, vigile du Développement',
    row: 16,
    lines: ['Vous avez vu la salle des projets, c’est bon. Vous pouvez entrer.'],
  },
  'guard-asso': {
    name: 'Milhane, vigile de l’Associatif',
    row: 15,
    lines: [
      'Désolé, on ne passe pas encore. La visite commence par la salle des projets, juste à côté.',
      'Une fois que vous l’aurez explorée, la porte sera ouverte.',
    ],
  },
  'guard-asso-ok': {
    name: 'Milhane, vigile de l’Associatif',
    row: 15,
    lines: ['La salle des projets est faite. Bienvenue au bâtiment associatif.'],
  },
  'client-elodie': {
    name: 'Elodie, cliente de Nestor',
    row: 27,
    lines: ['Je prends toujours un café ici avant de visiter. Les vendeurs connaissent la place mieux que personne, parlez-leur.'],
  },
  'park-lily': {
    name: 'Lily, au parc',
    row: 22,
    lines: ['On vient souvent discuter près de la fontaine. Il y a la même de l’autre côté de la place, mais avec une statue de femme.'],
  },
  'park-baptiste': {
    name: 'Baptiste, au parc',
    row: 23,
    lines: ['Vous cherchez le travail de Gabriel ? Commencez par le bâtiment du milieu, au bout du chemin pavé : c’est la salle des projets.'],
  },
  'park-bradley': {
    name: 'Bradley, au parc',
    row: 24,
    lines: ['Les vigiles des deux autres bâtiments ne laissent passer qu’après la salle des projets. Inutile d’insister.'],
  },
  'walker-mariam': {
    name: 'Mariame, promeneuse',
    row: 28,
    lines: ['Je me balade seule, c’est calme par ici. Pour écrire à Gabriel, la boîte aux lettres est devant le bâtiment des projets.'],
  },
  'walker-maryam': {
    name: 'Maryam, promeneuse',
    row: 29,
    lines: ['On me confond souvent avec Mariame, mais on ne s’écrit pas pareil.'],
  },
  hidden: {
    name: 'Alysée, habitante discrète',
    row: 19,
    lines: [
      'Bonjour ! Je promène Ruby, elle adore faire le tour de la fontaine.',
      'Une anecdote : la musique que vous entendez quand le son est activé n’existe dans aucun fichier. Votre navigateur la synthétise en direct.',    ],
    secret: 'hidden-npc',
  },
  'alysee-dog': {
    name: 'Ruby, chienne d’Alysée',
    row: 30,
    lines: ['Wouf ! Ruby remue la queue et retourne près d’Alysée.'],
  },
}
