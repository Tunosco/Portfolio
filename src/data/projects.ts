/**
 * Projets exposés dans les bâtiments de la place.
 * Ajouter un objet dans `projects` suffit : une borne apparaît à l'endroit choisi (`wing`),
 * et une fiche dans le panneau Projets.
 *   universitaire, domaine → grande salle du bâtiment central (moitié gauche / moitié droite)
 *   jeux                   → bâtiment de gauche
 *   associatif             → bâtiment de droite
 *   place                  → borne en plein air sur la place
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
] as const
export type ProjectCategory = (typeof projectCategories)[number]

/** Emplacements des projets. Chaque projet appartient à un emplacement. */
export const wings = [
  { id: 'universitaire', title: 'Projets universitaires', short: 'UNIV', color: 0xe8c170, desc: 'Projets réalisés dans le cadre du BUT Science des Données. Bâtiment central.' },
  { id: 'domaine', title: 'Projets data', short: 'DATA', color: 0x4fd1e8, desc: 'Projets liés à mon domaine : data engineering, BI, analyse de données. Bâtiment central.' },
  { id: 'jeux', title: 'Jeux vidéo et création', short: 'JEUX', color: 0xff4fa3, desc: 'Développement et création de jeux vidéo. Bâtiment de gauche.' },
  { id: 'associatif', title: 'Projets associatifs', short: 'ASSO', color: 0x46e0b0, desc: 'Projets menés dans le monde associatif. Bâtiment de droite. L’engagement scout est détaillé dans le parcours.' },
  { id: 'place', title: 'Entrepreneuriat', short: 'PLACE', color: 0xffa24c, desc: 'Projets entrepreneuriaux, présentés sur la place.' },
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

export const projects: Project[] = [
  {
    id: 'bridgeevent',
    title: 'BridgeEvent',
    wing: 'place',
    categories: ['Développement Web', 'Projets personnels'],
    summary:
      'Plateforme de mise en relation entre clients et prestataires événementiels, développée dans le cadre de Pépite Méditerranée.',
    problem: 'Organiser un événement oblige à chercher, comparer et contacter des prestataires dispersés.',
    goals: [
      'Réunir prestataires et clients sur une même plateforme.',
      'Faciliter la prise de contact pour un événement.',
    ],
    stack: ['Supabase'], // À COMPLÉTER : front-end, hébergement…
    myRole: 'Porteur du projet en tant qu’étudiant-entrepreneur : conception et développement de la plateforme.',
    results: [], // À COMPLÉTER avec des résultats vérifiables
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
    myRole: null, // À COMPLÉTER
    results: ['15 villes françaises suivies, rafraîchissement toutes les 15 minutes.'],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'but-sd',
    title: 'Projets Data Science universitaires',
    wing: 'universitaire',
    categories: ['Data Science'],
    summary:
      'Projets du BUT Science des Données : analyse statistique, régression sur données réelles et modélisation.',
    problem: null,
    goals: ['Appliquer les méthodes statistiques à des jeux de données réels.'],
    stack: ['R'], // À COMPLÉTER
    myRole: null,
    results: [],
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
    goals: ['Rendre l’exploration agréable au clavier, à la souris et au tactile.', 'Garder un accès direct à chaque section depuis la barre du haut.'],
    stack: ['Phaser 3', 'React', 'TypeScript', 'Vite', 'Web Audio API'],
    myRole: null, // À COMPLÉTER
    results: [],
    github: 'https://github.com/Tunosco/Portfolio',
    demo: null,
    image: null,
  },
]
