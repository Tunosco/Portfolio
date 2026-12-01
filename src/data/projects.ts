/**
 * Projets exposÃ©s dans les bÃ¢timents de la place.
 * Ajouter un objet dans `projects` suffit : une borne apparaÃ®t Ã  l'endroit choisi (`wing`),
 * et une fiche dans le panneau Projets.
 *   universitaire, domaine â†’ grande salle du bÃ¢timent central (moitiÃ© gauche / moitiÃ© droite)
 *   jeux                   â†’ bÃ¢timent de gauche, Â« DÃ©veloppement Â»
 *   associatif             â†’ bÃ¢timent de droite
 *
 * RÃ¨gle : ne rien inventer. Un champ inconnu reste `null` (ou []) et n'est pas affichÃ©.
 * Illustration : dÃ©poser une image dans public/projects/ et renseigner `image`.
 */

export const projectCategories = [
  'Data Science',
  'Data Engineering',
  'DÃ©veloppement Web',
  'Business Intelligence',
  'Projets personnels',
  'Jeux vidÃ©o',
  'Projets universitaires',
  'Projets associatifs',
] as const
export type ProjectCategory = (typeof projectCategories)[number]

/** Emplacements des projets. Chaque projet appartient Ã  un emplacement. */
export const wings = [
  { id: 'universitaire', title: 'Projets universitaires', short: 'UNIVERSITÃ‰', color: 0xe8c170, desc: 'Projets rÃ©alisÃ©s dans le cadre du BUT Science des DonnÃ©es. BÃ¢timent central.' },
  { id: 'domaine', title: 'Projets data', short: 'PROJETS DATA', color: 0x4fd1e8, desc: 'Projets liÃ©s Ã  mon domaine : data engineering, BI, analyse de donnÃ©es. BÃ¢timent central.' },
  { id: 'jeux', title: 'DÃ©veloppement', short: 'DÃ‰VELOPPEMENT', color: 0xff4fa3, desc: 'DÃ©veloppement web, jeux vidÃ©o et projets personnels. BÃ¢timent de gauche.' },
  { id: 'associatif', title: 'Projets associatifs', short: 'ASSOCIATIONS', color: 0x46e0b0, desc: 'Projets menÃ©s dans le monde associatif. BÃ¢timent de droite. Lâ€™engagement scout est dÃ©taillÃ© dans le parcours.' },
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
    wing: 'universitaire',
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
    wing: 'universitaire',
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
    title: 'L’utilisation de l’IA dans la vie quotidienne et le travail',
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
    categories: ['DÃ©veloppement Web', 'Projets personnels'],
    summary:
      'Plateforme de mise en relation entre clients et prestataires Ã©vÃ©nementiels, dÃ©veloppÃ©e dans le cadre de PÃ©pite MÃ©diterranÃ©e.',
    problem: 'Organiser un Ã©vÃ©nement oblige Ã  chercher, comparer et contacter des prestataires dispersÃ©s.',
    goals: [
      'RÃ©unir prestataires et clients sur une mÃªme plateforme.',
      'Faciliter la prise de contact pour un Ã©vÃ©nement.',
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
    title: 'Plateforme mÃ©tÃ©o en temps rÃ©el',
    wing: 'domaine',
    categories: ['Data Engineering', 'Business Intelligence'],
    summary:
      'Pipeline automatisÃ© sur Microsoft Fabric qui rÃ©cupÃ¨re les donnÃ©es mÃ©tÃ©orologiques de 15 villes franÃ§aises toutes les 15 minutes via Open-Meteo, avec des tableaux de bord Power BI.',
    problem: 'Disposer de donnÃ©es mÃ©tÃ©o fraÃ®ches et historisÃ©es sans collecte manuelle.',
    goals: [
      'Automatiser la collecte toutes les 15 minutes.',
      'Structurer le traitement des donnÃ©es dans Fabric.',
      'Restituer les mesures dans Power BI.',
    ],
    stack: ['Microsoft Fabric', 'API Open-Meteo', 'Power BI'],
    myRole: null, // Ã€ COMPLÃ‰TER
    results: ['15 villes franÃ§aises suivies, rafraÃ®chissement toutes les 15 minutes.'],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'data-city',
    title: 'Data City, portfolio jouable',
    wing: 'jeux',
    categories: ['Jeux vidÃ©o', 'DÃ©veloppement Web', 'Projets personnels'],
    summary:
      'Ce portfolio : une ville cyberpunk en pixel art Ã  explorer, avec personnages, dialogues, missions, succÃ¨s et ambiance sonore gÃ©nÃ©rÃ©e par le navigateur.',
    problem: 'PrÃ©senter un parcours data de faÃ§on mÃ©morable sans perdre en lisibilitÃ© pour un recruteur pressÃ©.',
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
    categories: ['DÃ©veloppement Web'],
    summary:
      'Application de suivi dâ€™athlÃ¨tes (projet Sport du BUT) : donnÃ©es de capteurs, consentement RGPD par catÃ©gorie et accÃ¨s sÃ©parÃ©s selon le rÃ´le.',
    problem: 'Exploiter des donnÃ©es de santÃ© sensibles (frÃ©quence cardiaque, GPS, sommeil) sans exposer plus que nÃ©cessaire.',
    goals: [
      'Recueillir un consentement RGPD distinct pour chaque catÃ©gorie de donnÃ©es.',
      'RÃ©server le dossier mÃ©dical au mÃ©decin grÃ¢ce Ã  des accÃ¨s par rÃ´le.',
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
      'EntrepÃ´t de donnÃ©es des sessions Parcoursup 2018 Ã  2025 : architecture mÃ©daillon, modÃ¨le en Ã©toile et rapport Power BI.',
    problem: 'Comparer huit sessions de vÅ“ux alors que certaines dÃ©finitions dâ€™indicateurs changent dâ€™une annÃ©e Ã  lâ€™autre.',
    goals: [
      'Organiser les donnÃ©es en couches Bronze, Silver et Gold dans un Lakehouse.',
      'Construire un Warehouse en Ã©toile et un modÃ¨le sÃ©mantique Direct Lake.',
      'Fiabiliser les chargements avec un pipeline et des contrÃ´les qualitÃ©.',
    ],
    stack: ['Microsoft Fabric', 'Lakehouse', 'Warehouse', 'Power BI', 'DAX'],
    myRole: null, // Ã€ COMPLÃ‰TER
    results: ['DonnÃ©es de 2018 Ã  2025, comptÃ©es en vÅ“ux et non en candidats.'],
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
    title: 'Jeux vidÃ©o avec Unity',
    wing: 'jeux',
    categories: ['Jeux vidÃ©o', 'Projets personnels'],
    summary: 'Deux jeux dÃ©veloppÃ©s avec Unity : un clone de Flappy Bird et un jeu de survie en 2,5D.',
    problem: null,
    goals: ['Apprendre le moteur Unity sur deux genres diffÃ©rents.'],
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
    categories: ['Jeux vidÃ©o'],
    summary: 'Jeu de morpion Ã©crit en Python en programmation orientÃ©e objet, rÃ©alisÃ© au lycÃ©e.',
    problem: null,
    goals: ['DÃ©couvrir la programmation orientÃ©e objet avec un jeu complet.'],
    stack: ['Python'],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
]

