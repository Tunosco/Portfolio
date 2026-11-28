# Data City // Portfolio

Portfolio interactif cyberpunk construit comme une petite ville explorable. Les quartiers donnent accès au profil, aux compétences, aux projets, au parcours, au CV et aux contacts.

## Stack

- React + TypeScript + Vite
- CSS custom responsive
- Lucide React pour les icônes

## Fonctionnalités

- Carte interactive et districts accessibles au clic
- HUD, progression des missions, achievements visuels
- Archive de projets et fiches détaillées
- Terminal fonctionnel (`help`, `about`, `projects`, `skills`, `contact`, `resume`, `clear`)
- Recruiter Mode avec accès rapide
- Responsive desktop/mobile

## Installation

```bash
npm install
npm run dev
```

Build de production : `npm run build`, puis `npm run preview`.

## Personnalisation

Le contenu principal se trouve dans `src/main.tsx` : `projects`, `skills`, `missions` et les liens de contact sont regroupés au début du fichier. Remplace les placeholders de contact et ajoute le CV réel sous `public/cv.pdf`.

## Déploiement

Le projet est compatible avec Vercel, Netlify ou tout hébergeur de fichiers statiques. Lancez `npm run build` et publiez le dossier `dist`.

## Assets

La direction artistique est réalisée en CSS et avec des icônes Lucide React, sans asset propriétaire externe. La police Google Fonts est chargée à distance ; elle peut être remplacée par des fichiers locaux pour un déploiement totalement autonome.
