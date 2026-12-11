/**
 * Fichier central des informations personnelles.
 * Tout ce qui s'affiche dans la ville et les fenêtres vient d'ici
 * (et de projects.ts). Aucune modification du moteur de jeu n'est nécessaire.
 *
 * Valeur `null` = information non renseignée : l'élément est masqué pour le visiteur
 * (et signalé en mode développement).
 */

export const profile = {
  firstName: 'Gabriel',
  lastName: 'Prévost' as string | null,
  email: 'gabriel.prevost06@gmail.com' as string | null,
  role: 'Étudiant en BUT Science des Données',
  tagline: 'Data, développement web et entrepreneuriat.',
  location: "Sophia Antipolis, Côte d'Azur",
  search: "Recherche un stage de 10 à 12 semaines à partir du 5 avril 2027",
  availability: "Recherche un stage dans la data à partir du 5 avril 2027 (data analyst, BI, analytics engineer, data scientist junior).",
  bio: [
    "Je suis en deuxième année de BUT Science des Données à l'Université Côte d'Azur, sur le site de Sophia Antipolis.",
    "J'aime les projets où la donnée sert une décision concrète : un pipeline qui tourne seul, un tableau de bord lisible, une analyse statistique qui tient la route.",
    "À côté des cours, je développe BridgeEvent avec le statut d'étudiant-entrepreneur de Pépite Méditerranée, et je construis des sites web et des outils d'automatisation en Python.",
  ],
  /** Fiche de personnage affichée par le serveur racine (salle des serveurs). */
  altBio: [
    ['Classe', 'Futur Ingénieur Data / IA'],
    ['Niveau', 'BUT SD, 2e année'],
    ['Rang', '3e de promo'],
    ['Guilde', 'Pépite Méditerranée (étudiant-entrepreneur)'],
    ['Quête active', "Stage de 10 à 12 semaines à partir du 5 avril 2027"],
    ['Talent', 'Diriger un camp scout sans perdre personne'],
  ] as [string, string][],
}

export const links = {
  email: 'gabriel.prevost06@gmail.com' as string | null,
  linkedin: 'https://www.linkedin.com/in/gabprevost' as string | null,
  github: 'https://github.com/Tunosco' as string | null,
  /** Endpoint de formulaire (Formspree, Getform…). null = le formulaire ouvre le client mail. */
  formEndpoint: 'https://ppstrndobsdymoeenyns.supabase.co/functions/v1/portfolio-contact' as string | null,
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
      { name: 'Microsoft Fabric', detail: 'Lakehouse, pipelines et modèles sémantiques.' },
      { name: 'Power BI', detail: 'Mesures DAX, table de dates, rapports.' },
      { name: 'R Shiny', detail: 'Applications interactives d’exploration de données.' },
      { name: 'Excel', detail: 'Analyses rapides, tableaux croisés dynamiques.' },
    ],
  },
  {
    id: 'dev',
    title: 'Développement',
    summary: 'Construire les outils et les interfaces autour de la donnée.',
    items: [
      { name: 'Python', detail: "Analyse de données et scripts d'automatisation." },
      { name: 'R', detail: 'Statistiques inférentielles et tests d’hypothèses.' },
      { name: 'SQL', detail: 'Requêtes analytiques, jointures, agrégations (MySQL, PostgreSQL).' },
      { name: 'Java', detail: 'Programmation orientée objet.' },
      { name: 'HTML / CSS', detail: 'Sites vitrines et interfaces responsives.' },
      { name: 'VBA', detail: 'Automatisation de classeurs Excel.' },
      { name: 'C++', detail: 'Bases du langage.' },
    ],
  },
  {
    id: 'tools',
    title: 'Outils',
    summary: 'La boîte à outils du quotidien.',
    items: [
      { name: 'VS Code', detail: 'Éditeur principal.' },
      { name: 'GitHub', detail: 'Versionnement et travail collaboratif.' },
      { name: 'Jira', detail: 'Suivi de tâches en mode projet.' },
      { name: 'Unity', detail: 'Moteur de jeu.' },
      { name: 'IA', detail: 'Claude / Claude Code, ChatGPT, Copilot, autres IA et multi-fournisseurs de LLM.' },
      { name: 'Vercel', detail: 'Déploiement de sites web.' },
      { name: 'Supabase', detail: 'Authentification et base PostgreSQL.' },
      { name: 'Brevo', detail: 'Envoi d’e-mails transactionnels (SMTP).' },
    ],
  },
]

export type Credential = { name: string; issuer?: string; year?: string; url?: string }

export const certifications: Credential[] = [{ name: 'Atlassian Credentialed in JSM Fundamentals with AI', issuer: 'Atlassian' }]

export const diplomas: Credential[] = [
  { name: 'Permis de conduire', issuer: 'Permis B' },
  { name: 'PSC1', issuer: 'Prévention et secours civiques de niveau 1' },
  { name: 'BAFA', issuer: 'Brevet d’aptitude aux fonctions d’animateur' },
  { name: 'MAAS', issuer: 'Direction de camp dans le scoutisme' },
]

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
    period: '2025 - en cours',
    title: 'BUT Science des Données, 2e année',
    place: "Université Côte d'Azur, site de Sophia Antipolis",
    points: ['Classé 3e sur 27 lors des deux premiers semestres.', 'Statistiques, programmation, bases de données, visualisation.'],
  },
  {
    kind: 'formation',
    period: '2024 - 2025',
    title: 'Prépa intégrée',
    place: 'Télécom Saint-Étienne',
    points: [],
  },
  {
    kind: 'formation',
    period: '2024',
    title: 'Baccalauréat général, mention assez bien',
    place: 'Lycée Masséna, Nice',
    points: ['Spécialités mathématiques, informatique, physique-chimie.'],
  },
  {
    kind: 'entrepreneuriat',
    period: '2026 - en cours',
    title: 'Étudiant-entrepreneur, Pépite Méditerranée',
    place: 'Projet BridgeEvent',
    points: ['Statut national d’étudiant-entrepreneur.', 'Développement d’une plateforme de mise en relation entre clients et prestataires événementiels.'],
  },
  {
    kind: 'experience',
    period: '2024 - en cours',
    title: 'Développeur',
    place: 'Projets personnels',
    points: ['Programmes d’automatisation en Python.', 'Création de jeux vidéo.'],
  },
  {
    kind: 'experience',
    period: '2024 - 2026 (10 semaines)',
    title: 'Animateur BAFA',
    place: 'Centre de loisirs Prince Albert II, Monaco',
    points: ['Encadrement d’enfants de 3 à 15 ans.'],
  },
  {
    kind: 'experience',
    period: 'Avril - juin 2025',
    title: 'Ambassadeur de marque',
    place: "Geninc, Côte d'Azur",
    points: ['Vente en face à face.'],
  },
  {
    kind: 'engagement',
    period: '2018 - en cours',
    title: 'Animateur scout et directeur de camp',
    place: 'Scoutisme, Mont Alban (Nice)',
    points: [
      '8 ans de scoutisme, dont 3 comme animateur (tranches 8-11, 11-14 puis 15-17 ans).',
      'Gestion d’équipe et encadrement.',
      'Organisation de projets et de camps.',
      'Gestion budgétaire.',
    ],
  },
  {
    kind: 'engagement',
    period: 'Été 2026 (3 semaines)',
    title: 'Projet de solidarité internationale',
    place: 'Cameroun',
    points: ['Construction d’une champignonnière.', 'Recherche de financements (environ 12 000 €) et gestion de projet.'],
  },
  {
    kind: 'engagement',
    period: '2021 - 2025 (4 semaines)',
    title: 'Bénévolat',
    place: 'Vallée de la Roya et ferme-refuge',
    points: ['Déblaiements dans la Roya après la tempête Alex.', 'Actions dans une ferme-refuge.'],
  },
]

export const fullName = () => [profile.firstName, profile.lastName].filter(Boolean).join(' ')
