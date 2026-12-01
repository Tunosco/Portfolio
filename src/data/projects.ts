/**
 * Projets exposés dans les bâtiments de la place.
 * Ajouter un objet dans `projects` suffit : une borne apparaît à l'endroit choisi (`wing`),
 * et une fiche dans le panneau Projets.
 *   universitaire, domaine â†’ grande salle du bÃ¢timent central (moitiÃ© gauche / moitiÃ© droite)
 *   jeux                   â†’ bÃ¢timent de gauche, Â« DÃ©veloppement Â»
 *   associatif             â†’ bÃ¢timent de droite
 *
 * Règle : ne rien inventer. Un champ inconnu reste `null` (ou []) et n'est pas affiché.
 * Illustration : déposer une image dans public/projects/ et renseigner `image`.
 */

export const projectCategories = [
  'Data Science',
  'Data Engineering',
  'Développement Web',
  'Business Intelligence',
  'Projets personnels',
  'Jeux vidéo',
  'Projets universitaires',
  'Projets associatifs',
] as const
export type ProjectCategory = (typeof projectCategories)[number]

/** Emplacements des projets. Chaque projet appartient à un emplacement. */
export const wings = [
  { id: 'universitaire', title: 'Projets universitaires', short: 'UNIVERSITÉ', color: 0xe8c170, desc: 'Projets réalisés dans le cadre du BUT Science des Données. Bâtiment central.' },
  { id: 'domaine', title: 'Projets data', short: 'PROJETS DATA', color: 0x4fd1e8, desc: 'Projets liés à mon domaine : data engineering, BI, analyse de données. Bâtiment central.' },
  { id: 'jeux', title: 'Développement', short: 'DÉVELOPPEMENT', color: 0xff4fa3, desc: 'Développement web, jeux vidéo et projets personnels. Bâtiment de gauche.' },
  { id: 'associatif', title: 'Projets associatifs', short: 'ASSOCIATIONS', color: 0x46e0b0, desc: 'Projets menés dans le monde associatif. Bâtiment de droite. L’engagement scout est détaillé dans le parcours.' },
] as const
export type WingId = (typeof wings)[number]['id']

export type Project = {
  id: string
  title: string
  wing: WingId
  categories: ProjectCategory[]
  summary: string
  problem: string | null
  goals: string[]
  stack: string[]
  myRole: string | null
  results: string[]
  github: string | null
  demo: string | null
  image: string | null // ex. 'projects/bridgeevent.png'
}

export const projects: Project[] = [  {
    id: 'pib-bien-etre',
    title: 'Le PIB et le Bien-être',
    wing: 'universitaire',
    categories: ['Data Science'],
    summary: 'Analyse du lien entre le PIB et le bien-être.',
    problem: null,
    goals: [],
    stack: [],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'demographie-francaise',
    title: 'Analyse de Démographie française',
    wing: 'domaine',
    categories: ['Data Science'],
    summary: 'Analyse de l’évolution de la démographie française.',
    problem: null,
    goals: [],
    stack: [],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'battle-marketing',
    title: 'Battle d’analyse de données marketing',
    wing: 'universitaire',
    categories: ['Data Science'],
    summary: 'Battle d’analyse de données marketing.',
    problem: null,
    goals: [],
    stack: [],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'projet-ratp',
    title: 'Projet RATP',
    wing: 'domaine',
    categories: ['Data Science'],
    summary: 'Projet d’analyse de données autour du réseau RATP.',
    problem: null,
    goals: [],
    stack: [],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'ia-vie-quotidienne-travail',
    title: "Etude sur l'utilisation de l'IA",
    wing: 'universitaire',
    categories: ['Data Science'],
    summary: 'Étude de l’utilisation de l’intelligence artificielle dans la vie quotidienne et le travail.',
    problem: null,
    goals: [],
    stack: [],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'bridgeevent',
    title: 'BridgeEvent',
    wing: 'jeux',
    categories: ['Développement Web', 'Projets personnels'],
    summary:
      'Plateforme de mise en relation entre clients et prestataires événementiels, développée dans le cadre de Pépite Méditerranée.',
    problem: 'Organiser un événement oblige à chercher, comparer et contacter des prestataires dispersés.',
    goals: [
      'Réunir prestataires et clients sur une même plateforme.',
      'Faciliter la prise de contact pour un événement.',
    ],
    stack: ['Supabase', 'Brevo (SMTP)'], // Ã€ COMPLÃ‰TER : front-end, hÃ©bergementâ€¦
    myRole: 'Porteur du projet en tant quâ€™Ã©tudiant-entrepreneur : conception et dÃ©veloppement de la plateforme.',
    results: [], // Ã€ COMPLÃ‰TER avec des rÃ©sultats vÃ©rifiables
    github: null,
    demo: 'https://bridgeevent.fr',
    image: null,
  },
  {
    id: 'meteo-fabric',
    title: 'Plateforme météo en temps réel',
    wing: 'domaine',
    categories: ['Data Engineering', 'Business Intelligence'],
    summary:
      'Pipeline automatisé sur Microsoft Fabric qui récupère les données météorologiques de 15 villes françaises toutes les 15 minutes via Open-Meteo, avec des tableaux de bord Power BI.',
    problem: 'Disposer de données météo fraîches et historisées sans collecte manuelle.',
    goals: [
      'Automatiser la collecte toutes les 15 minutes.',
      'Structurer le traitement des données dans Fabric.',
      'Restituer les mesures dans Power BI.',
    ],
    stack: ['Microsoft Fabric', 'API Open-Meteo', 'Power BI'],
    myRole: null, // Ã€ COMPLÃ‰TER
    results: ['15 villes françaises suivies, rafraîchissement toutes les 15 minutes.'],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'data-city',
    title: 'Data City, portfolio jouable',
    wing: 'jeux',
    categories: ['Jeux vidéo', 'Développement Web', 'Projets personnels'],
    summary:
      'Ce portfolio : une ville cyberpunk en pixel art à explorer, avec personnages, dialogues, missions, succès et ambiance sonore générée par le navigateur.',
    problem: 'Présenter un parcours data de façon mémorable sans perdre en lisibilité pour un recruteur pressé.',
    goals: ['Rendre lâ€™exploration agrÃ©able au clavier, Ã  la souris et au tactile.', 'Garder un accÃ¨s direct Ã  chaque section depuis la barre du haut.'],
    stack: ['Phaser 3', 'React', 'TypeScript', 'Vite', 'Web Audio API'],
    myRole: null, // Ã€ COMPLÃ‰TER
    results: [],
    github: 'https://github.com/Tunosco/Portfolio',
    demo: null,
    image: null,
  },
  {
    id: 'sportshield',
    title: 'SportShield',
    wing: 'universitaire',
    categories: ['Développement Web'],
    summary:
      'Application de suivi dâ€™athlÃ¨tes (projet Sport du BUT) : donnÃ©es de capteurs, consentement RGPD par catÃ©gorie et accÃ¨s sÃ©parÃ©s selon le rÃ´le.',
    problem: 'Exploiter des données de santé sensibles (fréquence cardiaque, GPS, sommeil) sans exposer plus que nécessaire.',
    goals: [
      'Recueillir un consentement RGPD distinct pour chaque catégorie de données.',
      'Réserver le dossier médical au médecin grâce à des accès par rôle.',
      'Proposer un indicateur de forme explicable, dans lâ€™esprit de lâ€™AI Act.',
    ],
    stack: ['React', 'Tailwind CSS v4', 'Supabase'],
    myRole: null, // Ã€ COMPLÃ‰TER
    results: [],
    github: null, // Ã€ COMPLÃ‰TER si le dÃ©pÃ´t est public
    demo: null,
    image: null,
  },
  {
    id: 'parcoursup-fabric',
    title: 'Parcoursup sur Microsoft Fabric',
    wing: 'domaine',
    categories: ['Data Engineering', 'Business Intelligence'],
    summary:
      'Entrepôt de données des sessions Parcoursup 2018 à 2025 : architecture médaillon, modèle en étoile et rapport Power BI.',
    problem: 'Comparer huit sessions de vÅ“ux alors que certaines dÃ©finitions dâ€™indicateurs changent dâ€™une annÃ©e Ã  lâ€™autre.',
    goals: [
      'Organiser les données en couches Bronze, Silver et Gold dans un Lakehouse.',
      'Construire un Warehouse en étoile et un modèle sémantique Direct Lake.',
      'Fiabiliser les chargements avec un pipeline et des contrôles qualité.',
    ],
    stack: ['Microsoft Fabric', 'Lakehouse', 'Warehouse', 'Power BI', 'DAX'],
    myRole: null, // Ã€ COMPLÃ‰TER
    results: ['DonnÃ©es de 2018 Ã  2025, comptÃ©es en vÅ“ux et non en candidats.'],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'uk-after-brexit',
    title: 'UK after Brexit',
    wing: 'universitaire',
    categories: ['Data Science'],
    summary: 'Analyse des conséquences du Brexit au Royaume-Uni.',
    problem: null,
    goals: [],
    stack: [],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'infographies',
    title: 'Infographies',
    wing: 'domaine',
    categories: ['Data Science'],
    summary: 'Création d’infographies pour présenter des données.',
    problem: null,
    goals: [],
    stack: [],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'powerbi',
    title: 'PowerBI',
    wing: 'domaine',
    categories: ['Business Intelligence'],
    summary: 'Réalisation de tableaux de bord avec Power BI.',
    problem: null,
    goals: [],
    stack: ['Power BI'],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'rassemblement-regional-scouts',
    title: 'Rassemblement régional de scouts',
    wing: 'associatif',
    categories: ['Projets associatifs'],
    summary: 'Participation à un rassemblement régional de scouts.',
    problem: null,
    goals: [],
    stack: [],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'ferme-refuge',
    title: 'Aide dans une ferme-refuge',
    wing: 'associatif',
    categories: ['Projets associatifs'],
    summary: 'Aide bénévole dans une ferme-refuge.',
    problem: null,
    goals: [],
    stack: [],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'habitants-roya',
    title: 'Aide à des habitants de la Roya après la tempête Alex',
    wing: 'associatif',
    categories: ['Projets associatifs'],
    summary: 'Aide apportée aux habitants de la Roya après la tempête Alex.',
    problem: null,
    goals: [],
    stack: [],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'no-finish-line',
    title: 'No Finish Line',
    wing: 'associatif',
    categories: ['Projets associatifs'],
    summary: 'Participation à la No Finish Line.',
    problem: null,
    goals: [],
    stack: [],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'solidarite-internationale',
    title: 'Projet de solidarité internationale',
    wing: 'associatif',
    categories: ['Projets associatifs'],
    summary: 'Projet mené dans le cadre d’une action de solidarité internationale.',
    problem: null,
    goals: [],
    stack: [],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'camp-scout',
    title: 'Direction de camp scout',
    wing: 'associatif',
    categories: ['Projets associatifs'],
    summary: 'Organisation et direction de camps scouts en tant quâ€™animateur puis directeur de camp.',
    problem: null,
    goals: ['PrÃ©parer le camp et son budget.', 'Encadrer lâ€™Ã©quipe dâ€™animation et les jeunes.'],
    stack: [],
    myRole: 'Directeur de camp : gestion dâ€™Ã©quipe, organisation, budget.',
    results: [], // Ã€ COMPLÃ‰TER : nombre de jeunes, durÃ©e, budgetâ€¦
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'unity',
    title: 'Jeux vidéo avec Unity',
    wing: 'jeux',
    categories: ['Jeux vidéo', 'Projets personnels'],
    summary: 'Deux jeux développés avec Unity : un clone de Flappy Bird et un jeu de survie en 2,5D.',
    problem: null,
    goals: ['Apprendre le moteur Unity sur deux genres différents.'],
    stack: ['Unity', 'C#'],
    myRole: null, // Ã€ COMPLÃ‰TER
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'morpion',
    title: 'Morpion en Python',
    wing: 'jeux',
    categories: ['Jeux vidéo'],
    summary: 'Jeu de morpion écrit en Python en programmation orientée objet, réalisé au lycée.',
    problem: null,
    goals: ['Découvrir la programmation orientée objet avec un jeu complet.'],
    stack: ['Python'],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
]

