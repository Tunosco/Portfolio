/**
 * Projets exposés dans les bâtiments de la place.
 * Ajouter un objet dans `projects` suffit : une borne apparaît à l'endroit choisi (`wing`),
 * et une fiche dans le panneau Projets.
 *   universitaire, domaine → grande salle du bâtiment central (moitié gauche / moitié droite)
 *   jeux                   → bâtiment de gauche, « Développement »
 *   associatif             → bâtiment de droite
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

/** Projets mis en avant dans chaque salle (clé = salle) : borne éclairée à la couleur de la salle et message à l'entrée. */
export const featured: Record<'central' | 'jeux' | 'asso', string[]> = {
  central: ['ia-vie-quotidienne-travail', 'pib-bien-etre', 'demographie-francaise'],
  jeux: ['data-city', 'bridgeevent'],
  asso: ['solidarite-internationale', 'ferme-refuge'],
}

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
  imageWidth?: number // largeur affichée en px (ex. logo) ; par défaut toute la largeur
  downloads?: { label: string; url: string }[]
}

export const projects: Project[] = [  {
    id: 'pib-bien-etre',
    title: 'Le PIB et le bien-être',
    wing: 'universitaire',
    categories: ['Data Science', 'Projets universitaires'],
    summary: 'Étude de groupe (5 étudiants) sur le lien entre le PIB par habitant et le bien-être subjectif. À partir de données de la Banque mondiale et du World Values Survey, l’analyse compare plusieurs pays et périodes pour observer les effets de la croissance, de la stabilité économique et des services publics.',
    problem: 'À partir de quel niveau de richesse le sentiment de bonheur cesse-t-il d’augmenter ?',
    goals: [
      'Comparer l’évolution du PIB par habitant et de la satisfaction de vie dans plusieurs pays.',
      'Étudier la forme de la relation entre richesse et bien-être, ainsi que ses limites.',
    ],
    stack: ['Banque mondiale', 'World Values Survey'],
    myRole: null,
    results: ['L’étude met en évidence une relation non linéaire et estime un seuil de saturation variant selon les périodes, entre 34 000 $ et 93 000 $ par habitant.'],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'demographie-francaise',
    title: 'Analyse de la démographie française',
    wing: 'domaine',
    categories: ['Data Science', 'Business Intelligence'],
    summary: 'Analyse de la démographie française de 1975 à 2023 à partir de données de l’INSEE. Le rapport Power BI explore l’évolution de la population, le vieillissement et les contrastes entre régions et départements.',
    problem: 'Comment rendre comparables des données démographiques détaillées par année, département, âge et genre, malgré des erreurs et des anomalies dans les fichiers sources ?',
    goals: [
      'Décrire les évolutions de population et de structure par âge sur près de cinquante ans.',
      'Comparer les tendances entre territoires et périodes.',
      'Repérer et traiter les anomalies avant de restituer les indicateurs.',
    ],
    stack: ['Power BI', 'Données INSEE', 'CSV'],
    myRole: null,
    results: ['En 2023, la France compte 68 millions d’habitants, soit 13 millions de plus qu’en 1975 ; les 65 ans et plus représentent 21,3 % de la population.'],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'projet-ratp',
    title: 'Projet RATP',
    wing: 'domaine',
    categories: ['Data Science', 'Business Intelligence'],
    summary: 'Projet de Business Intelligence en équipe de trois, sur un jeu de données ferroviaires et voyageurs de 7 tables : le rapport Power BI analyse la satisfaction client, les trajets, les annulations, le remplissage et les revenus afin de dégager des pistes d’action.',
    problem: 'Comment transformer des données de transport en indicateurs lisibles pour suivre l’activité et orienter les décisions ?',
    goals: [
      'Préparer et décrire les données avant leur analyse.',
      'Comparer la satisfaction selon les profils et les services.',
      'Suivre les flux, les annulations, le remplissage et la performance financière.',
    ],
    stack: ['Power BI'],
    myRole: null,
    results: ['Le rapport analyse 12 578 avis et relève une satisfaction moyenne de 2,78/5.'],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'ia-vie-quotidienne-travail',
    title: 'Étude sur l’utilisation de l’IA',
    wing: 'universitaire',
    categories: ['Data Science', 'Projets universitaires'],
    summary: 'Étude de groupe sur les usages, les connaissances et les perceptions de l’intelligence artificielle dans la vie quotidienne et au travail. Le questionnaire en ligne a été diffusé via Sphinx sur les canaux de l’Université Côte d’Azur et les réseaux sociaux ; les réponses ont été exploitées dans Excel.',
    problem: 'Quels bénéfices les répondants associent-ils à l’IA, et quelles inquiétudes expriment-ils concernant le travail, la dépendance technologique et les données personnelles ?',
    goals: [
      'Décrire les répondants et leurs usages de l’IA.',
      'Comparer leurs opinions et perceptions, notamment selon les profils.',
      'Présenter les résultats en tenant compte des limites de l’échantillon.',
    ],
    stack: ['Sphinx', 'Excel'],
    myRole: null,
    results: ['L’enquête a recueilli 507 réponses. L’échantillon de convenance ne permet pas de généraliser les résultats à l’ensemble de la population.'],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'bridgeevent',
    title: 'BridgeEvent (JavaScript)',
    wing: 'jeux',
    categories: ['Développement Web', 'Projets personnels'],
    summary:
      'Plateforme de mise en relation entre clients et prestataires événementiels, développée en équipe de quatre étudiants dans le cadre de Pépite Méditerranée.',
    problem: 'Organiser un événement oblige à chercher, comparer et contacter des prestataires dispersés.',
    goals: [
      'Réunir prestataires et clients sur une même plateforme.',
      'Faciliter la prise de contact pour un événement.',
    ],
    stack: ['React', 'Vite', 'Node.js (Express)', 'Supabase', 'Brevo (SMTP)', 'Vercel'],
    myRole: 'Étudiant-entrepreneur dans une équipe de quatre, sans rôles figés : chacun participe au développement du site.',
    results: [],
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
    id: 'data-city',
    title: 'Data City, portfolio jouable (TypeScript)',
    wing: 'jeux',
    categories: ['Jeux vidéo', 'Développement Web', 'Projets personnels'],
    summary:
      'Ce portfolio : une ville cyberpunk en pixel art à explorer, avec personnages, dialogues, succès et ambiance sonore générée par le navigateur.',
    problem: 'Présenter un parcours data de façon mémorable sans perdre en lisibilité pour un recruteur pressé.',
    goals: ['Rendre l’exploration agréable au clavier, à la souris et au tactile.', 'Garder un accès direct à chaque section depuis la barre du haut.'],
    stack: ['Phaser 3', 'React', 'TypeScript', 'Vite', 'Web Audio API'],
    myRole: null, // À COMPLÉTER
    results: [],
    github: 'https://github.com/Tunosco/Portfolio',
    demo: null,
    image: null,
  },
  {
    id: 'the-art-of-data',
    title: 'The Art of Data',
    wing: 'jeux',
    categories: ['Développement Web', 'Projets personnels'],
    summary:
      'Portfolio en cours de développement pour une amie : un musée en 3D que l’on visite pour découvrir ses projets.',
    problem: null,
    goals: ['Faire découvrir chaque projet comme une œuvre exposée dans une salle du musée.'],
    stack: [], // À COMPLÉTER
    myRole: null, // À COMPLÉTER
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'sportshield',
    title: 'SportShield',
    wing: 'universitaire',
    categories: ['Projets universitaires'],
    summary:
      'Application de suivi d’athlètes (projet Sport du BUT) : données de capteurs, consentement RGPD par catégorie et accès séparés selon le rôle.',
    problem: 'Exploiter des données de santé sensibles (fréquence cardiaque, GPS, sommeil) sans exposer plus que nécessaire.',
    goals: [
      'Recueillir un consentement RGPD distinct pour chaque catégorie de données.',
      'Réserver le dossier médical au médecin grâce à des accès par rôle.',
      'Proposer un indicateur de forme explicable, dans l’esprit de l’AI Act.',
    ],
    stack: ['React', 'Tailwind CSS v4', 'Supabase'],
    myRole: null, // À COMPLÉTER
    results: [],
    github: null, // À COMPLÉTER si le dépôt est public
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
    problem: 'Comparer huit sessions de vœux alors que certaines définitions d’indicateurs changent d’une année à l’autre.',
    goals: [
      'Organiser les données en couches Bronze, Silver et Gold dans un Lakehouse.',
      'Construire un Warehouse en étoile et un modèle sémantique Direct Lake.',
      'Fiabiliser les chargements avec un pipeline et des contrôles qualité.',
    ],
    stack: ['Microsoft Fabric', 'Lakehouse', 'Warehouse', 'Power BI', 'DAX'],
    myRole: null, // À COMPLÉTER
    results: ['Données de 2018 à 2025, comptées en vœux et non en candidats.'],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'uk-after-brexit',
    title: 'UK after Brexit',
    wing: 'universitaire',
    categories: ['Data Science', 'Projets universitaires'],
    summary: 'Étude de groupe (4 étudiants), présentée en anglais, sur l’évolution du Royaume-Uni après le Brexit à travers quatre indicateurs : PIB, salaires, inflation et chômage. Les données proviennent de l’Office for National Statistics (ONS).',
    problem: 'Comment les principaux indicateurs économiques et sociaux du Royaume-Uni ont-ils évolué après le Brexit ?',
    goals: [
      'Suivre l’activité économique, les rémunérations, les prix et l’emploi.',
      'Présenter les tendances à l’aide d’indicateurs complémentaires plutôt que d’un seul chiffre.',
    ],
    stack: ['Données ONS'],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'powerbi',
    title: 'Ventes d’un hypermarché (Power BI)',
    wing: 'domaine',
    categories: ['Business Intelligence'],
    summary: 'Rapport Power BI pour un chef d’entreprise : 10 000 lignes de ventes sur 4 ans et 15 pays, du nettoyage au tableau de bord.',
    problem: 'Quelles zones, quels pays, quels produits font vraiment la rentabilité ?',
    goals: [],
    stack: ['Power BI'],
    myRole: null,
    results: ['2,65 M€ de chiffre d’affaires et 373 k€ de profit sur 2017-2020, dont 165 k€ perdus en remises.'],
    github: null,
    demo: null,
    image: null,
    downloads: [{ label: 'Télécharger le rapport Power BI (.pbix)', url: 'projects/ventes-hypermarche/Ventes_Hypermarche.pbix' }],
  },
  {
    id: 'crypto-fabric',
    title: 'Cryptomonnaies en temps réel',
    wing: 'domaine',
    categories: ['Data Engineering', 'Business Intelligence'],
    summary:
      'Chaîne de données complète sur Microsoft Fabric pour suivre BTC, ETH, SOL, BNB et XRP : collecte Binance et CoinGecko, couches Bronze, Silver et Gold, Warehouse et rapport Power BI.',
    problem: 'Suivre cinq cryptomonnaies en continu sans perdre l’historique ni dépasser les quotas des API.',
    goals: [
      'Collecter les prix (Binance), la capitalisation et l’offre (CoinGecko).',
      'Reprendre après interruption et signaler les mouvements inhabituels sans les supprimer.',
      'Alimenter un rapport Power BI sans intervention manuelle.',
    ],
    stack: ['Microsoft Fabric', 'API Binance', 'API CoinGecko', 'Power BI'],
    myRole: null,
    results: ['109 689 bougies de marché pour 5 cryptomonnaies.'],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'evaluation-performance',
    title: 'Évaluation de la performance des entreprises technologiques',
    wing: 'universitaire',
    categories: ['Data Science', 'Projets universitaires'],
    summary: 'Étude de groupe (6 étudiants) comparant des start-ups, scale-ups et grands groupes technologiques sur la période 2021–2023. Elle met en regard des indicateurs financiers (revenus, marges, croissance) et d’innovation (dépenses de R&D, brevets) à partir de données publiques.',
    problem: 'La relation entre innovation et performance diffère-t-elle selon la taille de l’entreprise (start-up, scale-up, grand groupe) ?',
    goals: [
      'Comparer les indicateurs de performance selon la taille et le stade de développement des entreprises.',
      'Étudier les liens entre dépenses de R&D, croissance et performance financière.',
      'Décrire l’évolution des entreprises sur trois ans sans confondre corrélation et causalité.',
    ],
    stack: [],
    myRole: null,
    results: ['La corrélation observée entre la part du chiffre d’affaires consacrée à la R&D et la croissance est d’environ 0,50 ; elle ne suffit pas à établir un lien de causalité.'],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'cas23-fraudes-cac40',
    title: 'Fraudes et irrégularités au CAC 40',
    wing: 'universitaire',
    categories: ['Business Intelligence', 'Data Science', 'Projets universitaires'],
    summary: 'Étude d’événement réalisée avec Microsoft Fabric et Power BI : analyse de la réaction boursière de 32 sociétés du CAC 40 autour de 80 annonces liées à des fraudes et irrégularités.',
    problem: 'Les révélations, enquêtes et sanctions liées aux affaires entraînent-elles une baisse anormale du cours des sociétés du CAC 40 ?',
    goals: [
      'Recenser 108 étapes d’affaires et constituer un échantillon de 80 événements exploitables.',
      'Estimer les rendements attendus avec un modèle de marché et calculer les rendements anormaux cumulés (CAR).',
      'Comparer les réactions selon le type d’étape et tester leur significativité.',
    ],
    stack: ['Microsoft Fabric', 'Power BI', 'Python', 'Données Euronext et Yahoo Finance'],
    myRole: 'Conception de l’étude, analyse des rendements anormaux et réalisation des rapports.',
    results: ['Sur 80 étapes, le CAR moyen sur trois séances est de -1,24 % (p = 0,0026). À la révélation, il atteint -3,64 % sur 18 cas (p = 0,0048) ; l’effet moyen des sanctions n’est pas significatif.'],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'rassemblement-regional-scouts',
    title: 'Rassemblement régional de scouts',
    wing: 'associatif',
    categories: ['Projets associatifs'],
    summary: 'Organisation en équipe d’un rassemblement de 300 scouts, âgés pour la plupart de 11 à 14 ans, le temps d’un week-end à la base scoute de Malamaire.',
    problem: null,
    goals: ['Préparer les activités du week-end.', 'Organiser les repas et la logistique pour 300 participants.'],
    stack: [],
    myRole: 'Membre de l’équipe d’organisation : gestion de projet et gestion d’équipe.',
    results: ['300 scouts accueillis pendant un week-end.'],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'ferme-refuge',
    title: 'Aide dans une ferme-refuge',
    wing: 'associatif',
    categories: ['Projets associatifs'],
    summary: 'Camp scout de deux semaines à la ferme-refuge « Les 3 Dindes », au-dessus de Montauban, pour aider l’association au quotidien.',
    problem: null,
    goals: ['Construire des enclos.', 'Nourrir les animaux.', 'Nettoyer les enclos.'],
    stack: [],
    myRole: null,
    results: [],
    github: null,
    demo: 'https://www.les3dindes.org/',
    image: 'projects/ferme-refuge/logo-les-3-dindes.png',
    imageWidth: 185,
  },
  {
    id: 'habitants-roya',
    title: 'Aide à des habitants de la Roya après la tempête Alex',
    wing: 'associatif',
    categories: ['Projets associatifs'],
    summary: 'Camp de deux semaines chez un particulier de la vallée de la Roya pour aider à la reconstruction après la tempête Alex.',
    problem: null,
    goals: ['Reconstruire des murs.', 'Déboucher un canal.'],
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
    summary: 'Deux participations à la No Finish Line, une course solidaire où les kilomètres parcourus par les participants sont convertis en dons pour des projets en faveur des enfants.',
    problem: null,
    goals: [],
    stack: [],
    myRole: null,
    results: ['Plus de 42 km parcourus lors d’une des deux éditions.'],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'solidarite-internationale',
    title: 'Projet de solidarité internationale',
    wing: 'associatif',
    categories: ['Projets associatifs'],
    summary: 'Création en équipe d’un camp de trois semaines au Cameroun avec l’association NOKAYO.',
    problem: null,
    goals: [
      'Aider la population locale : construction d’une champignonnière et formations à la culture des champignons.',
      'Découvrir une autre culture et vivre des échanges interculturels.',
    ],
    stack: [],
    myRole: 'Gestion de projet et gestion du budget.',
    results: ['Budget d’environ 12 000 € financé par une subvention européenne, des petits boulots et des dons.'],
    github: null,
    demo: null,
    image: 'projects/solidarite-internationale/camp-cameroun.webp',
  },
  {
    id: 'camp-scout',
    title: 'Direction de camp scout',
    wing: 'associatif',
    categories: ['Projets associatifs'],
    summary: 'Direction d’un camp scout de deux semaines.',
    problem: null,
    goals: ['Organiser les activités, les repas, la logistique et les lieux du camp.'],
    stack: [],
    myRole: 'Directeur de camp : gestion d’équipe, gestion des imprévus et du budget.',
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'unity',
    title: 'Jeux vidéo avec Unity (C#)',
    wing: 'jeux',
    categories: ['Jeux vidéo', 'Projets personnels'],
    summary: 'Deux jeux développés avec Unity : un clone de Flappy Bird et un jeu de survie en 2,5D.',
    problem: null,
    goals: ['Apprendre le moteur Unity sur deux genres différents.'],
    stack: ['Unity', 'C#'],
    myRole: null, // À COMPLÉTER
    results: [],
    github: null,
    demo: null,
    image: 'projects/unity/flappy-bird.png',
  },
  {
    id: 'bots-python',
    title: 'Automatisation de jeux vidéo (Python)',
    wing: 'jeux',
    categories: ['Jeux vidéo', 'Projets personnels'],
    summary:
      'Bots Python qui jouent à des jeux de stratégie mobile à la place du joueur : ils repèrent les éléments du jeu à l’écran par reconnaissance d’images, puis cliquent et saisissent les commandes.',
    problem: null,
    goals: [
      'Repérer ressources, boutons et monstres à l’écran par reconnaissance d’images, avec un seuil de confiance par élément.',
      'Parcourir la carte par coordonnées, envoyer les troupes collecter, aider la guilde, activer un bouclier, trier les quêtes.',
      'Arrêter le bot à tout moment avec la touche Espace.',
    ],
    stack: ['Python', 'pyautogui', 'keyboard', 'pywin32'],
    myRole: null,
    results: ['Mode d’emploi rédigé pour que d’autres joueurs installent et lancent le bot de récolte.'],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'calculatrice-polynomes',
    title: 'Calculatrice de polynômes (Java)',
    wing: 'jeux',
    categories: ['Projets universitaires'],
    summary:
      'Programme Java en console qui lit des polynômes à plusieurs variables puis les additionne, soustrait, multiplie ou divise (quotient et reste).',
    problem: null,
    goals: ['Modéliser polynômes et monômes en programmation orientée objet.', 'Valider chaque saisie et redemander en cas d’erreur.'],
    stack: ['Java'],
    myRole: null,
    results: [],
    github: null,
    demo: null,
    image: null,
  },
  {
    id: 'morpion',
    title: 'Morpion (Python)',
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
    downloads: [{ label: 'Télécharger le notebook Python (.ipynb)', url: 'projects/morpion/morpion-en-poo.ipynb' }],
  },
]

