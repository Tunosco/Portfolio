/**
 * Fichier central des informations personnelles.
 * Tout ce qui s'affiche dans la ville, le terminal et le mode recruteur vient d'ici
 * (et de projects.ts). Aucune modification du moteur de jeu n'est nécessaire.
 *
 * Valeur `null` = information non renseignée : l'élément est masqué pour le visiteur
 * (et signalé en mode développement).
 */

export const profile = {
  firstName: 'Gabriel',
  lastName: null as string | null, // À COMPLÉTER
  role: 'Étudiant en BUT Science des Données',
  tagline: 'Data, développement web et entrepreneuriat.',
  location: "Sophia Antipolis, Côte d'Azur",
  availability: 'Recherche un stage data du 5 avril au 27 juin 2027 (data analyst, BI, analytics engineer, data scientist junior).',
  bio: [
    "Je suis en deuxième année de BUT Science des Données à l'Université Côte d'Azur, sur le site de Sophia Antipolis.",
    "J'aime les projets où la donnée sert une décision concrète : un pipeline qui tourne seul, un tableau de bord lisible, une analyse statistique qui tient la route.",
    "À côté des cours, je développe BridgeEvent avec le statut d'étudiant-entrepreneur de Pépite Méditerranée, et je construis des sites web et des outils d'automatisation en Python.",
  ],
  /** Présentation alternative affichée par une commande secrète du terminal. */
  altBio: [
    'CLASSE ........ Data Scientist (apprenti)',
    'NIVEAU ........ BUT SD, 2e année',
    'RANG .......... 3e de promo aux semestres 1 et 2',
    'GUILDE ........ Pépite Méditerranée (étudiant-entrepreneur)',
    'QUÊTE ACTIVE .. Stage data, avril → juin 2027',
    'TALENT ........ Diriger un camp scout sans perdre personne',
  ],
}

export const links = {
  email: null as string | null, // ex. 'prenom.nom@example.com' : À COMPLÉTER
  linkedin: null as string | null, // ex. 'https://www.linkedin.com/in/ton-profil' : À COMPLÉTER
  github: 'https://github.com/Tunosco' as string | null, // compte du dépôt : à vérifier
  /** Endpoint de formulaire (Formspree, Getform…). null = le formulaire ouvre le client mail. */
  formEndpoint: null as string | null,
}

/** CV : dépose le fichier dans public/cv/ sous ce nom. */
export const cv = {
  file: 'cv/CV.pdf',
  downloadName: 'CV-Gabriel.pdf',
}

export type SkillCategoryId = 'data' | 'dev' | 'tools'
export type SkillCategory = {
  id: SkillCategoryId
  title: string
  summary: string
  items: { name: string; detail: string }[]
}

/** Pas de niveaux ni de pourcentages : une ligne concrète par compétence. */
export const skills: SkillCategory[] = [
  {
    id: 'data',
    title: 'Data Science',
    summary: 'Explorer, tester, modéliser, puis raconter les données.',
    items: [
      { name: 'Python', detail: "Analyse de données et scripts d'automatisation." },
      { name: 'R', detail: 'Statistiques inférentielles, tests d’hypothèses, applications R Shiny.' },
      { name: 'SQL', detail: 'Requêtes analytiques, jointures, agrégations (MySQL, PostgreSQL).' },
      { name: 'Statistiques', detail: 'Tests, régression, lecture critique des résultats.' },
      { name: 'Machine Learning', detail: 'Modèles supervisés étudiés en BUT SD.' },
      { name: 'Analyse de données', detail: 'Nettoyage, indicateurs définis et justifiés avant les graphiques.' },
      { name: 'Data Visualisation', detail: 'Graphiques et tableaux de bord pensés pour être lus.' },
    ],
  },
  {
    id: 'dev',
    title: 'Développement',
    summary: 'Construire les outils et les interfaces autour de la donnée.',
    items: [
      { name: 'HTML / CSS', detail: 'Sites vitrines et interfaces responsives.' },
      { name: 'JavaScript / TypeScript', detail: 'Applications web, dont ce portfolio.' },
      { name: 'React', detail: 'Interfaces à composants, gestion d’état.' },
      { name: 'Git / GitHub', detail: 'Versionnement et travail collaboratif.' },
      { name: 'API REST', detail: 'Consommation d’API publiques, par exemple Open-Meteo.' },
    ],
  },
  {
    id: 'tools',
    title: 'Outils',
    summary: 'La boîte à outils du quotidien.',
    items: [
      { name: 'Microsoft Fabric', detail: 'Lakehouse, pipelines et modèles sémantiques.' },
      { name: 'Power BI', detail: 'Mesures DAX, table de dates, rapports.' },
      { name: 'VS Code', detail: 'Éditeur principal.' },
      { name: 'Jira', detail: 'Suivi de tâches en mode projet.' },
      { name: 'Excel', detail: 'Analyses rapides, tableaux croisés, VBA.' },
      { name: 'PostgreSQL', detail: 'Bases relationnelles, notamment via Supabase.' },
    ],
  },
]

/** Certifications : laisser vide tant qu'il n'y en a pas, le panneau l'indique sobrement. */
export const certifications: { name: string; issuer: string; year: string; url?: string }[] = []

export type JourneyEntry = {
  kind: 'formation' | 'experience' | 'entrepreneuriat' | 'engagement'
  period: string
  title: string
  place: string
  points: string[]
}

export const journey: JourneyEntry[] = [
  {
    kind: 'formation',
    period: 'Depuis 2025',
    title: 'BUT Science des Données, 2e année',
    place: "Université Côte d'Azur, site de Sophia Antipolis",
    points: ['Classé 3e lors des deux premiers semestres.', 'Statistiques, programmation, bases de données, visualisation.'],
  },
  {
    kind: 'entrepreneuriat',
    period: 'En cours',
    title: 'Étudiant-entrepreneur, Pépite Méditerranée',
    place: 'Projet BridgeEvent',
    points: ['Développement d’une plateforme de mise en relation entre clients et prestataires événementiels.'],
  },
  {
    kind: 'engagement',
    period: 'Engagement associatif',
    title: 'Animateur scout et directeur de camp',
    place: 'Scoutisme',
    points: ['Gestion d’équipe et encadrement.', 'Organisation de projets et de camps.', 'Gestion budgétaire.'],
  },
  // À COMPLÉTER : diplômes précédents (baccalauréat…), expériences professionnelles, jobs.
  // { kind: 'formation', period: '2025', title: 'Baccalauréat …', place: '…', points: ['…'] },
]

export const fullName = () => [profile.firstName, profile.lastName].filter(Boolean).join(' ')
