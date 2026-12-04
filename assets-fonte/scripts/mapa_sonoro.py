"""Desenha o mapa sonoro do Qubit Lab VR sobre a planta das salas (aula 2, atualizada com a nave).

Marca cada fonte sonora (número do inventário em docs/mapa_sonoro.md), a direção de chegada
até o jogador e os pontos em que o corpo se vira para ouvir.

Uso: python assets-fonte/scripts/mapa_sonoro.py  ->  docs/imagens/mapa-sonoro.png
"""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parents[2]
SAIDA = RAIZ / 'docs' / 'imagens' / 'mapa-sonoro.png'
FONTES = Path('C:/Windows/Fonts')

W, H = 1920, 1080
FUNDO = '#050B1C'
LINHA = '#2EF2F2'
TEXTO = '#E6FBFF'
SUAVE = '#9FC3D9'
CAMADA = {'FX': '#2EF2F2', 'VO': '#FFD23D', 'TRILHA': '#FF6BF2', 'SIL': '#9FB0C3'}


def fonte(tam, negrito=False):
    nome = 'segoeuib.ttf' if negrito else 'segoeui.ttf'
    return ImageFont.truetype(str(FONTES / nome), tam)


img = Image.new('RGB', (W, H), FUNDO)
d = ImageDraw.Draw(img)


def sala(x0, y0, x1, y1, nome, sub, cor=LINHA):
    d.rounded_rectangle((x0, y0, x1, y1), radius=22, outline=cor, width=4, fill='#081436')
    d.text((x0 + 24, y0 + 16), nome, font=fonte(34, True), fill=TEXTO)
    d.text((x0 + 24, y0 + 58), sub, font=fonte(22), fill=SUAVE)


def porta(x, y, vertical):
    # vão da porta: uma abertura clara na parede
    if vertical:
        d.rectangle((x - 7, y - 38, x + 7, y + 38), fill='#E6FBFF')
    else:
        d.rectangle((x - 38, y - 7, x + 38, y + 7), fill='#E6FBFF')


def seta(x0, y0, x1, y1, cor, recuo=34):
    ang = math.atan2(y1 - y0, x1 - x0)
    xa, ya = x0 + recuo * math.cos(ang), y0 + recuo * math.sin(ang)
    xb, yb = x1 - 22 * math.cos(ang), y1 - 22 * math.sin(ang)
    # tracejada
    comp = math.hypot(xb - xa, yb - ya)
    passos = int(comp // 18)
    for i in range(passos):
        if i % 2 == 0:
            t0, t1 = i / passos, min(1, (i + 1) / passos)
            d.line((xa + (xb - xa) * t0, ya + (yb - ya) * t0, xa + (xb - xa) * t1, ya + (yb - ya) * t1), fill=cor, width=4)
    p = 18
    d.polygon([(xb, yb),
               (xb - p * math.cos(ang - 0.45), yb - p * math.sin(ang - 0.45)),
               (xb - p * math.cos(ang + 0.45), yb - p * math.sin(ang + 0.45))], fill=cor)


def fonte_sonora(n, x, y, camada):
    r = 26
    d.ellipse((x - r, y - r, x + r, y + r), fill=CAMADA[camada], outline=FUNDO, width=3)
    t = str(n)
    f = fonte(26, True)
    w = d.textlength(t, font=f)
    d.text((x - w / 2, y - 18), t, font=f, fill=FUNDO)


def jogador(x, y):
    d.ellipse((x - 16, y - 16, x + 16, y + 16), fill=TEXTO)
    d.ellipse((x - 7, y - 7, x + 7, y + 7), fill=FUNDO)


def vira(x, y, cor='#FFD23D'):
    # arco com ponta: "o corpo se vira para ouvir"
    caixa = (x - 34, y - 34, x + 34, y + 34)
    d.arc(caixa, start=200, end=340, fill=cor, width=6)
    a = math.radians(340)
    px, py = x + 34 * math.cos(a), y + 34 * math.sin(a)
    d.polygon([(px + 12, py - 2), (px - 6, py - 12), (px - 2, py + 10)], fill=cor)


def cabeca(x, y, itens):
    # sons presos à cabeça (não espacializados): números coloridos pela camada
    f = fonte(22, True)
    rotulo = 'Na cabeça:'
    larg = 18 + d.textlength(rotulo, font=f) + 12 + len(itens) * 46 + 8
    d.rounded_rectangle((x, y, x + larg, y + 48), radius=24, outline=SUAVE, width=3)
    d.text((x + 18, y + 10), rotulo, font=f, fill=TEXTO)
    cx = x + 18 + d.textlength(rotulo, font=f) + 12 + 18
    for n, camada in itens:
        r = 18
        d.ellipse((cx - r, y + 24 - r, cx + r, y + 24 + r), fill=CAMADA[camada])
        t = str(n)
        w = d.textlength(t, font=fonte(20, True))
        d.text((cx - w / 2, y + 10), t, font=fonte(20, True), fill=FUNDO)
        cx += 46


MATH = ImageFont.truetype(str(FONTES / 'cambria.ttc'), 22, index=1)

# título
d.text((60, 36), 'Mapa sonoro — Qubit Lab VR', font=fonte(48, True), fill=TEXTO)
d.text((60, 100), 'Planta das salas da aula 2, atualizada com a nave e as portas. Números = linhas do inventário.',
       font=fonte(24), fill=SUAVE)

# ---------- Menu: ponte da nave ----------
sala(720, 230, 1200, 600, 'Menu · ponte da nave', 'portas abrem ao chegar perto')
d.line((850, 230, 1070, 230), fill='#7FB8FF', width=10)
d.text((875, 190), 'janela · Terra', font=fonte(22), fill='#7FB8FF')
porta(720, 440, True)
porta(1015, 600, False)
porta(775, 600, False)
porta(1200, 440, True)
jm = (960, 470)
fonte_sonora(1, 960, 345, 'FX')
fonte_sonora(2, 765, 440, 'FX')
fonte_sonora(3, 1015, 560, 'FX')
seta(960, 345, *jm, CAMADA['FX'])
seta(765, 440, *jm, CAMADA['FX'])
seta(1015, 560, *jm, CAMADA['FX'])
jogador(*jm)
vira(1045, 470)
d.text((1005, 395), 'vira para a porta', font=fonte(20), fill='#FFD23D')
cabeca(742, 530, [(4, 'FX'), (15, 'TRILHA')])

# ---------- Quântico ----------
sala(130, 230, 610, 760, '1 · Quântico', 'sala fechada com névoa em volta do jogador')
d.ellipse((200, 320, 500, 620), outline='#3D6FA8', width=3)  # bolha sem névoa
d.text((235, 330), 'fenômeno em foco', font=fonte(20), fill=SUAVE)
jq = (550, 470)
fonte_sonora(7, 300, 395, 'FX')
fonte_sonora(10, 345, 480, 'FX')
fonte_sonora(8, 245, 530, 'FX')
fonte_sonora(11, 425, 385, 'FX')
fonte_sonora(11, 300, 590, 'FX')
for x, y in [(245, 530), (425, 385), (300, 590)]:
    seta(x, y, *jq, CAMADA['FX'])
jogador(*jq)
vira(550, 540)
d.text((420, 600), 'vira para onde', font=fonte(20), fill='#FFD23D')
d.text((420, 622), 'a girafa aparece', font=fonte(20), fill='#FFD23D')
cabeca(155, 694, [(5, 'VO'), (6, 'TRILHA'), (9, 'SIL'), (12, 'FX'), (15, 'TRILHA')])

# ---------- Qubit ----------
sala(840, 680, 1200, 1040, '2 · Qubit', 'galáxia rosa; o qubit no pilar')
jb = (920, 975)
fonte_sonora(13, 930, 830, 'FX')
d.ellipse((870, 770, 990, 890), outline='#FF6BF2', width=3)
seta(930, 830, *jb, CAMADA['FX'], recuo=64)
jogador(*jb)
d.text((1005, 805), 'tom de |0⟩ e |1⟩', font=MATH, fill=TEXTO)
d.text((1005, 835), 'volume =', font=fonte(20), fill=SUAVE)
d.text((1005, 857), 'probabilidade', font=fonte(20), fill=SUAVE)
cabeca(950, 952, [(14, 'FX'), (15, 'TRILHA')])

# ---------- Assets (galeria) ----------
sala(130, 800, 610, 1040, '4 · Assets', 'galeria com todos os assets do jogo')
ja = (540, 960)
jogador(*ja)
cabeca(155, 936, [(15, 'TRILHA')])

# ---------- Circuit ----------
sala(1310, 230, 1790, 600, '3 · Circuit', 'em construção: só a trilha')
jc = (1420, 440)
jogador(*jc)
cabeca(1460, 416, [(15, 'TRILHA')])

# vazamento: o som do destino passa pelo vão aberto (linha 3 vale para as três portas)
for (x0, y0, x1, y1) in [(610, 440, 720, 440), (1200, 440, 1310, 440), (1015, 600, 1015, 680),
                         (775, 600, 775, 920), (775, 920, 610, 920)]:
    d.line((x0, y0, x1, y1), fill='#FF6BF2', width=4)
d.text((1030, 622), 'o som do destino vaza', font=fonte(20), fill='#FF6BF2')
d.text((1030, 644), 'pelo vão aberto (3)', font=fonte(20), fill='#FF6BF2')

# ---------- legenda ----------
lx, ly = 1310, 680
d.rounded_rectangle((lx, ly, 1790, 1040), radius=22, outline='#2A4A7A', width=3, fill='#081436')
d.text((lx + 24, ly + 16), 'Legenda', font=fonte(30, True), fill=TEXTO)
itens = [('FX', 'Efeito (FX)'), ('VO', 'Voz (VO, narração)'), ('TRILHA', 'Trilha'), ('SIL', 'Silêncio')]
for i, (k, nome) in enumerate(itens):
    y = ly + 70 + i * 38
    d.ellipse((lx + 24, y, lx + 52, y + 28), fill=CAMADA[k])
    d.text((lx + 66, y - 2), nome, font=fonte(22), fill=TEXTO)
y = ly + 228
jogador(lx + 38, y + 14)
d.text((lx + 66, y), 'Jogador (ponto de escuta)', font=fonte(22), fill=TEXTO)
seta(lx + 10, y + 56, lx + 80, y + 56, LINHA, recuo=0)
d.text((lx + 96, y + 42), 'Direção de chegada', font=fonte(22), fill=TEXTO)
vira(lx + 44, y + 112)
d.text((lx + 96, y + 84), 'O corpo se vira para ouvir', font=fonte(22), fill='#FFD23D')

SAIDA.parent.mkdir(parents=True, exist_ok=True)
img.save(SAIDA)
print(SAIDA)
