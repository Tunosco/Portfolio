# Data City · Portfolio jouable

Portfolio de Gabriel, étudiant en BUT Science des Données, présenté comme un petit jeu en pixel art :
une ville cyberpunk de nuit, vue de dessus : une place centrale qui résume tout le profil, et une maison des projets où l'on entre par la porte.
Un **Recruiter Mode** donne accès à tout le contenu sur une seule page, sans jouer.

## Fonctionnalités

- **Un seul quartier** de 60 × 44 tuiles (16 px), bordé de routes à gauche, à droite et en bas. Sur la place : compétences,
  certifications, parcours, CV, contact (e-mail, LinkedIn, GitHub), journal des missions, commandes et la salle des serveurs.
- **Maison des projets** en haut de la place : on entre par la porte, l'intérieur compte trois ailes
  (projets universitaires, projets data, autres projets), avec une borne par projet.
- Collisions (voitures comprises : elles s'arrêtent devant le joueur et sont infranchissables), caméra qui suit le joueur, pluie, éclairage nocturne.
- **Déplacements** : ZQSD, WASD ou flèches ; Maj pour courir ; joystick virtuel et bouton A sur écran tactile.
  Les touches se changent dans le panneau **Commandes** (bouton en haut à droite), avec préréglages AZERTY / QWERTY.
- **Interactions** : invite « E » à l'approche d'un objet, clic direct possible, légende sous chaque objet.
- **8 PNJ** avec dialogues à écriture progressive, qui donnent de vraies informations et ouvrent la section liée.
- **Fenêtres** : présentation, compétences (par catégorie, sans niveaux inventés), projets (fiche détaillée + filtres),
  parcours (timeline filtrable), CV (aperçu, téléchargement, nouvel onglet), contact (liens + formulaire).
- **Journal de missions** (6 missions, barre de progression) et **10 succès** dont 3 secrets, sauvegardés dans le navigateur.
- **Terminal** : `help`, `about`, `projects`, `skills`, `contact`, `resume`, `clear`, `open`, `goto`, `ls`, `cat`…
- **Easter eggs** : commande cachée (indice : `ls -a`), personnage caché dans une ruelle, distributeur HTTP 418, serveur racine dans la salle des serveurs.
- **HUD**, **mini-carte** (espace courant, position du joueur), **carte plein écran** (touche M) avec téléportation,
  **menu principal** (Échap), **Recruiter Mode** (touche R ou menu). Les crédits sont dans le panneau Commandes, le menu et le Recruiter Mode.
- **Son** coupé par défaut : nappe électronique, arpège, pluie et effets, entièrement synthétisés par Web Audio (aucun fichier audio).
- **Accessibilité** : Recruiter Mode et lien d'évitement, navigation clavier, focus piégé dans les fenêtres, Échap partout,
  `prefers-reduced-motion` respecté (pluie, scintillements, animations et écriture progressive désactivés).

## Stack

| Rôle | Outil |
|---|---|
| Moteur de jeu (carte, collisions, caméra, PNJ, lumières) | Phaser 3.90 |
| Interface (HUD, fenêtres, menus, mode recruteur) | React 19 + TypeScript |
| Build | Vite |
| Icônes | lucide-react |
| Polices (auto-hébergées) | Pixelify Sans (jeu, titres), Inter (textes longs) |

## Lancer en local

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # vérifie les types puis génère dist/
npm run preview    # sert la version de production
```

## Personnaliser

Aucune modification du moteur n'est nécessaire.

| Quoi | Où |
|---|---|
| Identité, bio, disponibilité, liens (e-mail, LinkedIn, GitHub), formulaire | `src/data/profile.ts` |
| Compétences, certifications, parcours | `src/data/profile.ts` |
| Projets : champ `wing` (`universitaire`, `domaine`, `autres`) ; une borne apparaît dans l'aile choisie, 6 max par aile | `src/data/projects.ts` |
| Dialogues des PNJ | `src/data/dialogues.ts` |
| Missions et succès | `src/data/progression.ts` |
| Plan de la place et de la maison, objets interactifs, lieux de la carte | `src/game/cityLayout.ts` |

- **CV** : déposer le PDF dans `public/cv/CV.pdf`. Tant qu'il est absent, la fenêtre CV l'indique sobrement.
- **Captures de projets** : déposer l'image dans `public/projects/` et renseigner le champ `image`.
- **Champs vides** : une valeur `null` (ou une liste vide) est masquée pour les visiteurs. En `npm run dev`,
  un encadré rose signale les champs à compléter.
- **Formulaire de contact** : sans backend, il ouvre le client mail pré-rempli (`links.email`).
  Pour un envoi direct, créer un formulaire Formspree (ou équivalent) et renseigner `links.formEndpoint`.

## Déployer

Le build utilise des chemins relatifs (`base: './'`) : il fonctionne à la racine d'un domaine comme dans un sous-dossier.

- **GitHub Pages** : le workflow `.github/workflows/deploy.yml` publie à chaque push sur `main`.
  À activer une fois dans *Settings > Pages > Source : GitHub Actions*.
- **Vercel** : importer le dépôt, framework « Vite », commande `npm run build`, dossier `dist`.

## Architecture

```
src/
  data/       contenu personnel (profil, projets, dialogues, missions)
  state/      store partagé Phaser ↔ React, progression (localStorage)
  game/       moteur Phaser : plan de la ville, rendu, hologrammes, personnages, interactions, scènes
  ui/         interface React : HUD, fenêtres, panneaux, dialogues, menus, mode recruteur, tactile
  audio/      synthèse sonore Web Audio
  styles/     feuille de style globale
public/assets  tuiles et sprites (générés), licences
tools/        build_assets.py : génère les sprites à partir des packs Kenney
```

## Sources des assets

Tous les graphismes viennent d'**un seul auteur et d'une seule taille de tuile (16 × 16)**, pour garder une carte cohérente :

| Pack | Auteur | Licence | Usage |
|---|---|---|---|
| [Roguelike Modern City](https://kenney.nl/assets/roguelike-modern-city) | Kenney | CC0 | sol, routes, façades, toits, enseignes, mobilier, voitures |
| [Roguelike Characters](https://kenney.nl/assets/roguelike-characters) | Kenney | CC0 | personnages (calques corps, vêtements, cheveux) |

Licences copiées dans `public/assets/licenses/`.

Kenney ne fournit les personnages que de face et immobiles. `tools/build_assets.py` compose les calques et
**dérive les vues de dos et de profil ainsi que les frames de marche** (4 directions × 3 frames).
Pour régénérer : télécharger et décompresser les deux packs, puis `python tools/build_assets.py <dossier>` (Pillow requis).

L'ambiance nocturne (éclairage Light2D, enseignes lumineuses, fenêtres allumées), les panneaux holographiques,
la pluie, l'antenne et toute la partie sonore sont créés par le code, sans asset externe.

Les packs cyberpunk gratuits d'itch.io consultés (Neo Zero, Cyberpunk City Exterior) interdisent la redistribution des fichiers :
ils ne peuvent pas être versionnés dans un dépôt public, d'où le choix de Kenney (domaine public).
