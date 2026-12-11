"""Convertit les documents des projets (PDF) en diapositives JPEG pour la visionneuse du site.

Usage :
    python -m pip install pymupdf pillow
    python tools/build_slides.py

Sorties :
    public/projects/<id projet>/<n>/01.webp, 02.webp...  une image par page
    src/data/slides.json                              { id projet: [{ title, dir, pages }] }

Les .docx sont à exporter en PDF au préalable (Word : Enregistrer sous > PDF).
Ne pas ajouter de sujet d'enseignant ni de document contenant des coordonnées personnelles.
"""

import json
import shutil
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
# shortcut: chemins propres au PC de Gabriel, à adapter si les documents changent de place
DOCS = Path(r'C:\Users\gabri\Desktop\Etudes\Portfolio\Documents')
UNI = DOCS / 'Université'
BE = Path(r'C:\Users\gabri\Desktop\BridgeEvent')
JAVA = DOCS / 'Développement' / 'Calculatrice de Polynomes' / 'Calculatrice_De_Polynomes'
BOT = Path(r'C:\Users\gabri\Desktop\Bot')

SOURCES = {
    # Projets (bâtiment central)
    'crypto-fabric': [('Rapport Power BI', DOCS.parent / 'Crypto Market Analytics.pdf')],
    'meteo-fabric': [('Rapport Power BI', DOCS.parent / 'RPT_Meteo_France.pdf')],
    'parcoursup-fabric': [('Rapport Power BI', DOCS.parent / 'RPT_Parcoursup.pdf')],
    'demographie-francaise': [
        ('Rapport Power BI', UNI / 'Démographie française' / 'PowerBI.pdf'),
        ('Compte rendu', UNI / 'Démographie française' / 'prevost.pdf'),
    ],
    'projet-ratp': [('Cahier des charges', UNI / 'Projet RATP avec PowerBI' / 'Cahier des Charges.pdf')],
    'powerbi': [('Rapport Power BI', DOCS.parent / 'Ventes_Hypermarché.pdf')],
    'pib-bien-etre': [
        ('Présentation', UNI / 'Le PIB et le Bien être' / 'LE PIB ET LE BIEN-ÊTRE .pdf'),
        ('Compte rendu', UNI / 'Le PIB et le Bien être' / 'Rapport.pdf'),
    ],
    'ia-vie-quotidienne-travail': [('Résultats de l’enquête', UNI / "Etude sur l'utilisation de l'IA" / 'Résultats Enquête IA.pdf')],
    'evaluation-performance': [('Présentation', UNI / 'Evaluation de la performance' / 'Présentation  Évaluation de la performance dans les entreprises technologiques .pdf')],
    'uk-after-brexit': [('Présentation', UNI / 'UK after Brexit' / 'Presentation - UK after Brexit.pdf')],
    'cas23-fraudes-cac40': [
        ('Rapport Fabric', DOCS.parent / 'Fabric_Cas23_Fraudes_CAC40.pdf'),
        ('Rapport d’analyse', DOCS.parent / 'Rapport_Cas23_Fraudes_CAC40.pdf'),
    ],
    'sportshield': [
        ('Poster', UNI / 'SportShield' / 'SportShield_Poster.pdf'),
        ('Guide de la plateforme', UNI / 'SportShield' / 'Guide_Plateforme_SportShield.pdf'),
        ('Guide de test', UNI / 'SportShield' / 'SportShield_Guide_de_test.pdf'),
    ],
    # Développement (bâtiment de gauche)
    'bridgeevent': [
        ('Présentation Pépite', BE / 'Pépite' / 'Présentation Pépite EventBridge.pdf'),
        ('Affiche', BE / 'Présentations - Affiches' / 'BridgeEvent_affiche_paysage.pdf'),
    ],
    # une liste de (titre, fichier ou texte) devient des pages de code via code_pdf()
    'calculatrice-polynomes': [('Exécution et code source', [
        ("Exemples d'exécution (opérations appliquées de gauche à droite)", 'RUNS'),
        ('Principal.java', JAVA / 'Principal.java'),
        ('Polynome.java', JAVA / 'Polynome.java'),
    ])],
    'bots-python': [
        ('Bot de récolte', [('Tout.py : récolte, aide de guilde, bouclier, chasse', BOT / 'Geek' / 'Tout.py')]),
        ('Bot de quêtes', [('GF.py : tri automatique des quêtes', BOT / 'GF' / 'GF.py')]),
    ],
}

# Sorties réelles du programme (javac + java, saisies montrées après les invites).
RUNS = """\
Nombre de polynômes à utiliser : 3
Polynôme 1 (ex. 2x^2y^3z + 2xy) : 2x^2y + 3x - 1
Polynôme 2 (ex. 2x^2y^3z + 2xy) : x - 4
Polynôme 3 (ex. 2x^2y^3z + 2xy) : x + 1
Saisissez 2 opération(s) (+, -, *, /), dans l'ordre et séparées par des espaces : + *
Résultat : 2x^3y+2x^2y+4x^2-x-5

Nombre de polynômes à utiliser : 2
Polynôme 1 (ex. 2x^2y^3z + 2xy) : x^3 - 2x^2 + 4
Polynôme 2 (ex. 2x^2y^3z + 2xy) : x - 3
Saisissez 1 opération(s) (+, -, *, /), dans l'ordre et séparées par des espaces : /
Quotient : x^2+x+3
Reste : 13
"""


def code_pdf(blocks):
    """Textes ou fichiers source mis en pages A4 à police fixe."""
    doc = pymupdf.open()
    per_page = 68
    for title, src in blocks:
        text = RUNS if src == 'RUNS' else src.read_text(encoding='utf-8')
        text = text.replace('\t', '    ')
        lines = [l for raw in text.splitlines() for l in (raw[i:i + 95] for i in range(0, max(len(raw), 1), 95))]
        for start in range(0, len(lines), per_page):
            page = doc.new_page(width=595, height=842)
            page.insert_text((40, 40), title, fontsize=12, fontname='helv')
            page.insert_text((40, 70), '\n'.join(lines[start:start + per_page]), fontsize=8.5, fontname='cour', lineheight=1.25)
    return doc


def render(doc, out: Path) -> int:
    shutil.rmtree(out, ignore_errors=True)
    out.mkdir(parents=True)
    for i, page in enumerate(doc, 1):
        zoom = 1600 / max(page.rect.width, page.rect.height)  # côté le plus long : 1600 px, compromis netteté / poids
        page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom)).pil_save(out / f'{i:02d}.webp', format='WEBP', quality=80, method=6)  # WebP : environ 30 % plus léger que le JPEG, netteté identique
    return len(doc)


def main():
    manifest = {}
    for pid, docs in SOURCES.items():
        manifest[pid] = []
        for n, (title, src) in enumerate(docs, 1):
            doc = code_pdf(src) if isinstance(src, list) else pymupdf.open(src)
            rel = f'projects/{pid}/{n}'
            manifest[pid].append({'title': title, 'dir': rel, 'pages': render(doc, ROOT / 'public' / rel)})
            print(f'{pid}: {title} -> {manifest[pid][-1]["pages"]} pages')
    (ROOT / 'src' / 'data' / 'slides.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
