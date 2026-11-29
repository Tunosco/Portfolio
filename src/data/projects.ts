/**
 * Projets de la maison des projets.
 * Ajouter un objet dans `projects` suffit : une borne apparaît dans l'aile choisie (`wing`)
 * de la maison des projets (6 bornes max par aile),
 * une fiche dans le panneau Projets, le terminal et le mode recruteur.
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
] as const
export type ProjectCategory = (typeof projectCategories)[number]

/** Les trois ailes de la maison des projets. Chaque projet appartient à une aile. */
export const wings = [
  { id: 'universitaire', title: 'Projets universitaires', short: 'UNIV', color: 0xe8c170, desc: 'Projets réalisés dans le cadre du BUT Science des Données.' },
  { id: 'domaine', title: 'Projets data', short: 'DATA', color: 0x4fd1e8, desc: 'Projets liés à mon domaine : data engineering, BI, analyse de données.' },
  { id: 'autres', title: 'Autres projets', short: 'AUTRES', color: 0x9d7bff, desc: 'Entrepreneuriat, développement web et projets personnels.' },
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
    wing: 'autres',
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
]
