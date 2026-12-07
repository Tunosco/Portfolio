/**
 * Dialogues des PNJ. Chaque PNJ apporte une vraie information sur le parcours,
 * puis propose d'ouvrir la section correspondante.
 * Les PNJ sont des personnages du jeu ; les faits sur Gabriel, eux, sont réels.
 */
import type { PanelId } from '../state/store'

export type Dialogue = {
  name: string
  row: number // ligne du personnage dans characters.png (portrait)
  lines: string[]
  action?: { label: string; panel: PanelId; arg?: string }
  secret?: string // secret débloqué en parlant au PNJ
}

export const dialogues: Record<string, Dialogue> = {
  gabriel: {
    name: 'Gabriel',
    row: 1,
    lines: [
      'Salut, moi c’est Gabriel. Bienvenue dans Data City, la ville que j’ai construite pour présenter mon parcours.',
      'Je suis en deuxième année de BUT Science des Données à l’Université Côte d’Azur, à Sophia Antipolis. J’ai été classé 3e aux deux premiers semestres.',
      'Je cherche un stage data du 5 avril au 27 juin 2027 : data analyst, BI, analytics engineer ou data scientist junior.',
      'Chaque quartier raconte une partie de mon profil. Le journal de missions (touche J) te dit où aller ensuite.',
    ],
    action: { label: 'Lire ma présentation', panel: 'about' },
  },
  guide: {
    name: 'Nox, informaticien de garde',
    row: 6,
    lines: [
      'Nouveau en ville ? ZQSD, WASD ou les flèches pour courir, Maj pour marcher, E ou Espace pour interagir. Les touches se changent dans le panneau Commandes, en haut à droite.',
      'Suis le chemin. D’abord, compétences et certifications à gauche, avec Marthe pour le parcours et Claire pour le CV ; missions et salle des serveurs à droite. Plus loin, le bâtiment Développement à gauche, l’Associatif à droite, et en face le bâtiment des projets universitaires et data, avec la boîte aux lettres devant.',
      'Pressé ? Les boutons en haut de l’écran ouvrent directement les projets, les compétences, le CV et le contact.',
    ],
    action: { label: 'Ouvrir la carte de la ville', panel: 'map' },
  },
  researcher: {
    name: 'Dr. Lina, chercheuse en Data Science',
    row: 2,
    lines: [
      'Ici, on travaille en Python, en R et en SQL. Les tests statistiques se font en R, les automatisations en Python.',
      'Méthode de la maison : on définit et on justifie un indicateur avant de tracer le moindre graphique, et on vérifie les chiffres par un second calcul.',
      'Et on ne confond jamais corrélation et causalité.',
    ],
    action: { label: 'Voir les compétences Data Science', panel: 'skills', arg: 'data' },
  },
  dev: {
    name: 'Sam, collègue développeur',
    row: 3,
    lines: [
      'Bienvenue dans la grande salle : projets universitaires à gauche, projets data à droite.',
      'Son pipeline récupère les données de 15 villes françaises toutes les 15 minutes via l’API Open-Meteo, puis Power BI les restitue.',
      'Chaque borne présente un projet, et les panneaux du fond ouvrent la liste complète. Côté data, la plateforme météo sur Microsoft Fabric.',
    ],
    action: { label: 'Voir les projets', panel: 'projects' },
  },
  entrepreneur: {
    name: 'Inès, entrepreneuse',
    row: 4,
    lines: [
      'Gabriel a le statut d’étudiant-entrepreneur au sein de Pépite Méditerranée.',
      'Il y développe BridgeEvent, une plateforme qui met en relation des clients et des prestataires événementiels : bridgeevent.fr.',
      'Pour lui écrire, sa boîte aux lettres est juste à côté de moi : e-mail, LinkedIn et GitHub. Sa borne BridgeEvent est dans le bâtiment Développement, à gauche.',
    ],
    action: { label: 'Ouvrir les contacts', panel: 'contact' },
  },
  recruiter: {
    name: 'Claire, recruteuse',
    row: 5,
    lines: [
      'Je cherche des profils data pour un stage d’avril à juin 2027. Ça tombe bien, c’est la période que vise Gabriel.',
      'Son CV est sur le poste de travail, juste à côté. On peut l’afficher, le télécharger ou l’ouvrir dans un nouvel onglet.',
      'Astuce : le bouton CV, en haut de l’écran, l’ouvre depuis n’importe où dans la ville.',
    ],
    action: { label: 'Consulter le CV', panel: 'resume' },
  },
  archivist: {
    name: 'Marthe, archiviste',
    row: 7,
    lines: [
      'Ici, on garde la trace du parcours de Gabriel : le registre juste à côté.',
      'Avant les données, il y a eu le scoutisme : animateur, puis directeur de camp.',
      'Diriger un camp, c’est encadrer une équipe, tenir un budget et organiser un projet de A à Z. Des bases utiles pour piloter n’importe quel projet.',
    ],
    action: { label: 'Consulter le parcours', panel: 'journey' },
  },
  'vendor-coffee': {
    name: 'Hugo, vendeur de café',
    row: 3,
    lines: [
      'Un café ? Ici, les développeurs du bâtiment d’à côté sont mes meilleurs clients.',
      'Petit conseil : fais le tour de la place avant d’entrer dans les bâtiments, chaque coin a quelque chose à montrer.',
    ],
  },
  'vendor-crepes': {
    name: 'Rosa, marchande de crêpes',
    row: 5,
    lines: [
      'Crêpes au sucre, au chocolat ou à la confiture ! Je les fais cuire devant toi.',
      'La carte (touche M) te ramène où tu veux si tu te perds dans Data City.',
    ],
  },
  'vendor-fruits': {
    name: 'Malik, marchand de fruits',
    row: 7,
    lines: [
      'Des fruits frais, tout juste arrivés. Le chantier de l’autre côté de la place fait du bruit, mais ça n’empêche pas les clients de venir.',
    ],
  },
  hidden: {
    name: 'Byte, habitant discret',
    row: 8,
    lines: [
      'Tiens, quelqu’un m’a trouvé. Peu de visiteurs se glissent dans cette ruelle entre deux bâtiments.',
      'Une anecdote : la musique que tu entends quand le son est activé n’existe dans aucun fichier. Ton navigateur la synthétise en direct.',
      'Un autre secret : dans la salle des serveurs, à droite du chemin, le serveur racine a des choses à raconter.',
    ],
    secret: 'hidden-npc',
  },
}
