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
  // shortcut: « avril prochain » devient faux après avril 2027, à mettre à jour à ce moment-là
  search: "Recherche stage de 10 semaines à partir d'avril prochain",
  availability: "Recherche un stage dans la data à partir d'avril prochain (data analyst, BI, analytics engineer, data scientist junior).",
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
    ['Quête active', "Stage d'environ 10 semaines à partir d'avril"],
    ['Talent', 'Diriger un camp scout sans perdre personne'],
  ] as [string, string][],
}

export const links = {
  email: 'gabriel.prevost06@gmail.com' as string | null,
  linkedin: 'https://www.linkedin.com/in/gabprevost' as string | null,
  github: 'https://github.com/Tunosco' as string | null, // compte du dépôt : à vérifier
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
