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
      'Nouveau en ville ? ZQSD, WASD ou les flèches pour marcher, Maj pour courir, E ou Espace pour interagir. Tu peux aussi cliquer sur les objets.',
      'Le Data Lab est au nord-ouest, les projets au nord-est, le parcours à l’ouest, le CV au sud et le centre de communication à l’est.',
      'Pressé ? Le bouton Recruiter Mode, en haut à droite, réunit tout sur une seule page.',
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
      'Le projet dont on parle le plus ici : une plateforme météo sur Microsoft Fabric.',
      'Un pipeline récupère les données de 15 villes françaises toutes les 15 minutes via l’API Open-Meteo, puis Power BI les restitue.',
      'Chaque borne de la place présente un projet. L’archive, à droite, permet de filtrer par catégorie.',
    ],
    action: { label: 'Voir les projets', panel: 'projects' },
  },
  entrepreneur: {
    name: 'Inès, entrepreneuse',
    row: 4,
    lines: [
      'Gabriel a le statut d’étudiant-entrepreneur au sein de Pépite Méditerranée.',
      'Il y développe BridgeEvent, une plateforme qui met en relation des clients et des prestataires événementiels : bridgeevent.fr.',
      'Pour lui écrire, la boîte aux lettres et les terminaux sont juste derrière moi.',
    ],
    action: { label: 'Ouvrir les contacts', panel: 'contact' },
  },
  recruiter: {
    name: 'Claire, recruteuse',
    row: 5,
    lines: [
      'Je cherche des profils data pour un stage d’avril à juin 2027. Ça tombe bien, c’est la période que vise Gabriel.',
      'Son CV est sur l’ordinateur du bureau, juste à côté. On peut l’afficher, le télécharger ou l’ouvrir dans un nouvel onglet.',
      'Astuce : le Recruiter Mode donne présentation, compétences, projets et contact sur une seule page.',
    ],
    action: { label: 'Consulter le CV', panel: 'resume' },
  },
  archivist: {
    name: 'Marthe, archiviste',
    row: 7,
    lines: [
      'Bienvenue au Knowledge District. Ici, on garde la trace du parcours de Gabriel.',
      'Avant les données, il y a eu le scoutisme : animateur, puis directeur de camp.',
      'Diriger un camp, c’est encadrer une équipe, tenir un budget et organiser un projet de A à Z. Des bases utiles pour piloter n’importe quel projet.',
    ],
    action: { label: 'Consulter le parcours', panel: 'journey' },
  },
  hidden: {
    name: 'Byte, habitant discret',
    row: 8,
    lines: [
      'Tiens, quelqu’un m’a trouvé. Peu de visiteurs passent derrière ces arbres.',
      'Une anecdote : la musique que tu entends quand le son est activé n’existe dans aucun fichier. Ton navigateur la synthétise en direct.',
      'Un autre secret : il existe une salle des serveurs au sud-est. Contourne le parking par le sud, puis longe le bord de la ville.',
    ],
    secret: 'hidden-npc',
  },
}
