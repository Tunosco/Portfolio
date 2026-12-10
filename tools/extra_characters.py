"""Ajoute à characters.png les personnages dessinés à la main (lignes 9 et +).

Usage (après tools/build_assets.py, qui régénère les lignes 0-8) :
    python tools/extra_characters.py

Idempotent : garde les 9 premières lignes et réécrit les suivantes.
L'ordre de CHARACTERS fixe les numéros de ligne utilisés dans src/data et src/game.
"""
from pathlib import Path

from PIL import Image

from build_assets import T, frames

ROOT = Path(__file__).resolve().parents[1]
SHEET = ROOT / "public/assets/sprites/characters.png"
BASE_ROWS = 9

# H/h cheveux, S/s peau, E yeux, M lèvres, T/t haut, U devant du haut, b ceinture,
# P/p pantalon, K jupe, k chaussures
WOMAN = """\
................
.....hhhhhh.....
....hHHHHHHh....
....hHSSSSHh....
...hHSSSSSSHh...
...hHSESSESHh...
.ttHHSSMMSSHHtt.
tTTHHSSSSSSHHTTt
tTTHHTTTTTTHHTTt
tTTHhTTTTTTHhTTt
sSStTTTTTTTTtSSs
sSStTTTTTTTTtSSs
sSStTTTTTTTTtSSs
sSSKKKKKKKKKKSSs
.ssKKKKKKKKKKss.
...kSSk..kSSk...
"""
MAN = """\
................
................
.....hhhhhh.....
....hHHHHHHh....
....hSSSSSSh....
....sSESSESs....
.tttsSSSSSSsttt.
tTTTTSSSSSSTTTTt
tTTTUUUUUUUUTTTt
tTTTUUUUUUUUTTTt
sSSUUUUUUUUUUSSs
sSSbbbbbbbbbbSSs
sSStUUUUUUUUtSSs
sSSpPPPPPPPPpSSs
.sspPPppppPPpss.
...pPPp..pPPp...
"""
MAN_LONG_HAIR = """\
................
.....hhhhhh.....
....hHHHHHHh....
....hHSSSSHh....
...hHSSSSSSHh...
...hHSESSESHh...
.ttHHSSSSSSHHtt.
tTTHhSSSSSShHTTt
tTTThUUUUUUhTTTt
tTTTUUUUUUUUTTTt
sSSUUUUUUUUUUSSs
sSSbbbbbbbbbbSSs
sSStUUUUUUUUtSSs
sSSpPPPPPPPPpSSs
.sspPPppppPPpss.
...pPPp..pPPp...
"""
# barbe de la couleur des cheveux : favoris, joues, menton (bouche visible au centre)
MAN_BEARD = MAN.replace(
    "....sSESSESs....\n.tttsSSSSSSsttt.\ntTTTTSSSSSSTTTTt",
    "....hSESSESh....\n.ttthHHHHHHhttt.\ntTTTTHHSSHHTTTTt",
)
assert MAN_BEARD != MAN
# cheveux tirés en arrière, queue de cheval qui dépasse derrière l'oreille droite
MAN_PONYTAIL = MAN.replace(
    "....hSSSSSSh....\n....sSESSESs....\n.tttsSSSSSSsttt.",
    "....hSSSSSShh...\n....sSESSESsH...\n.tttsSSSSSSsHtt.",
)
assert MAN_PONYTAIL != MAN

SKIN = {  # S, s, E, M
    "claire": ((229, 196, 157), (170, 143, 111), (114, 88, 57), (196, 110, 110)),
    "mate": ((214, 172, 130), (163, 128, 92), (96, 70, 44), (176, 100, 90)),  # blanche légèrement foncée
    "yanis": ((200, 164, 128), (156, 118, 80), (156, 118, 80), (160, 100, 80)),  # = ligne 6
    "basanee": ((198, 152, 104), (146, 106, 68), (70, 46, 28), (160, 90, 80)),
    "foncee": ((166, 116, 74), (118, 80, 48), (50, 32, 20), (130, 70, 60)),
    "noire": ((116, 76, 46), (82, 52, 30), (30, 20, 14), (100, 56, 46)),
}
HAIR = {  # H, h
    "noirs": ((44, 38, 42), (22, 19, 22)),
    "bruns": ((104, 66, 38), (70, 44, 24)),
    "auburn": ((168, 82, 44), (118, 54, 28)),
    "blonds": ((226, 212, 168), (191, 177, 131)),
    "marron_fonce": ((74, 48, 30), (50, 32, 20)),
    "chatains": ((161, 125, 82), (114, 88, 57)),  # = ancienne ligne 5
}
PANTS = {"P": (79, 79, 79), "p": (64, 64, 64), "b": (176, 128, 82), "k": (64, 64, 64)}


def shade(c, f=0.72):
    return tuple(int(v * f) for v in c)


def woman(skin, hair, top, skirt):
    return WOMAN, skin, hair, {"T": top, "t": shade(top), "K": skirt, "k": PANTS["k"]}


def man(skin, hair, top, tpl=MAN):
    return tpl, skin, hair, {"T": shade(top, 0.8), "t": shade(top, 0.6), "U": top, **PANTS}


# ligne 9 et suivantes
CHARACTERS = [
    woman("claire", "auburn", (176, 72, 96), (176, 72, 96)),     # 9  Nicoleta (robe)
    woman("claire", "bruns", (92, 120, 186), (70, 70, 84)),      # 10 Ambre
    woman("claire", "noirs", (150, 110, 190), (70, 70, 84)),     # 11 Yasmine (hôtesse)
    woman("noire", "noirs", (222, 172, 58), (70, 70, 84)),       # 12 Kayliah
    man("yanis", "noirs", (196, 72, 88), MAN_BEARD),             # 13 Bilel
    man("noire", "noirs", (76, 150, 96)),                        # 14 Yasser, promeneur
    man("basanee", "bruns", (70, 94, 130), MAN_LONG_HAIR),       # 15 Milhane, vigile
    man("claire", "blonds", (210, 120, 50)),                     # 16 Maksym, vigile
    man("noire", "noirs", (160, 132, 196)),                      # 17 Nestor, vendeur de café
    man("claire", "chatains", (156, 145, 120)),                  # 18 Iban, marchand de crêpes
    woman("claire", "bruns", (84, 150, 110), (70, 70, 84)),      # 19 Alysée, habitante discrète
    man("basanee", "noirs", (44, 52, 70)),                       # 20 Irariana, hôte des associations
    man("yanis", "noirs", (44, 52, 70), MAN_BEARD),              # 21 Mohammed-Redha, hôte des associations
    woman("yanis", "noirs", (226, 132, 150), (70, 70, 84)),      # 22 Lily, au parc
    man("claire", "bruns", (64, 120, 160)),                      # 23 Baptiste, au parc
    man("mate", "noirs", (120, 120, 128), MAN_PONYTAIL),         # 24 Bradley, au parc
    man("mate", "noirs", (180, 60, 50)),                         # 25 Samuel, promeneur
    man("yanis", "marron_fonce", (90, 130, 70)),                 # 26 Ethan, promeneur
    woman("noire", "noirs", (60, 150, 160), (70, 70, 84)),       # 27 Elodie, cliente de Nestor
    woman("noire", "noirs", (200, 110, 60), (96, 64, 48)),       # 28 Mariame, promeneuse
    woman("yanis", "noirs", (240, 236, 224), (70, 90, 130)),     # 29 Maryam, promeneuse
]


# ligne suivante : le chien d'Alysée, dessiné vue par vue (frames() ne sait faire que des humains).
# D/d pelage, E yeux, N truffe, C collier. Une vue = [arrêt, pas A, pas B].
DOG_PAL = {"D": (196, 150, 98), "d": (140, 100, 60), "E": (30, 22, 16), "N": (30, 22, 16), "C": (200, 50, 50)}
DOG_FRONT = """\
................
................
................
................
................
................
....dd....dd....
....dDDDDDDd....
.....DEDDED.....
.....DDNNDD.....
......CCCC......
.....DDDDDD.....
.....DDDDDD.....
.....DDDDDD.....
.....Dd..dD.....
.....dd..dd.....
"""
DOG_BACK = DOG_FRONT.replace(".....DEDDED.....\n.....DDNNDD.....", ".....DDDDDD.....\n.....DDDDDD.....").replace(
    ".....DDDDDD.....\n.....DDDDDD.....\n.....Dd..dD.....", ".....DDdDDD.....\n.....DDdDDD.....\n.....Dd..dD....."
)
DOG_SIDE = """\
................
................
................
................
................
................
................
............dd..
...........dDDd.
..d........DDEDN
...d.......DDDDd
...dDDDDDDDCDdd.
....DDDDDDDCDd..
....DDDDDDDDDd..
....Dd.....Dd...
....dd.....dd...
"""
FEET = ".....Dd..dD.....\n.....dd..dd....."
SIDE_LEGS = "....Dd.....Dd...\n....dd.....dd..."


def dog_views():
    lift = lambda v, feet: v.replace(FEET, ".....Dd..dD.....\n" + feet)  # une patte levée
    views = [
        DOG_FRONT, lift(DOG_FRONT, ".........dd....."), lift(DOG_FRONT, ".....dd........."),
        DOG_SIDE, DOG_SIDE.replace(SIDE_LEGS, "...Dd.......Dd..\n...dd.......dd.."), DOG_SIDE.replace(SIDE_LEGS, ".....Dd...Dd....\n.....dd...dd...."),
        DOG_BACK, lift(DOG_BACK, ".........dd....."), lift(DOG_BACK, ".....dd........."),
    ]
    assert len(set(views)) == len(views), "chaque vue du chien doit différer"
    im = [draw_tpl(v, DOG_PAL) for v in views]
    left = [f.transpose(Image.FLIP_LEFT_RIGHT) for f in im[3:6]]
    return im[0:3] + left + im[3:6] + im[6:9]  # ordre des lignes : bas, gauche, droite, haut


def draw_tpl(tpl, pal):
    rows = tpl.splitlines()
    assert len(rows) == T and all(len(r) == T for r in rows), "gabarit 16x16 attendu"
    im = Image.new("RGBA", (T, T))
    for y, line in enumerate(rows):
        for x, ch in enumerate(line):
            if ch != ".":
                im.putpixel((x, y), pal[ch] + (255,))
    return im


def draw(tpl, skin, hair, extra):
    S, s, E, M = SKIN[skin]
    H, h = HAIR[hair]
    pal = {"S": S, "s": s, "E": E, "M": M, "H": H, "h": h, "G": (24, 24, 28), **extra}
    return draw_tpl(tpl, pal), {S, s}


def main():
    base = Image.open(SHEET).convert("RGBA").crop((0, 0, T * 12, T * BASE_ROWS))
    rows = BASE_ROWS + len(CHARACTERS) + 1  # + le chien
    out = Image.new("RGBA", (T * 12, T * rows))
    out.alpha_composite(base)
    for i, spec in enumerate(CHARACTERS):
        im, skin = draw(*spec)
        for j, f in enumerate(frames(im, skin)):
            out.alpha_composite(f, (j * T, (BASE_ROWS + i) * T))
    for j, f in enumerate(dog_views()):  # 30 Biscuit, chien d'Alysée
        out.alpha_composite(f, (j * T, (rows - 1) * T))
    out.save(SHEET, optimize=True)
    print("OK :", rows, "personnages")


if __name__ == "__main__":
    main()
