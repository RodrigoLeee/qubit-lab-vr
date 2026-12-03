"""Ponte da nave espacial do menu, com a janela de onde se vê a Terra.

Usa as funções de modelos.py (materiais, extrudar, barra, contorno, exportar). Casco cinza
e luz branca, sem neon. A sala tem 10 x 10 m; a janela fica na frente (+Y no Blender,
-Z no glTF, para onde o jogador olha ao entrar). As três portas (porta-neon.glb) são
colocadas pelo jogo nas paredes da esquerda, de trás e da direita.

Uso:
  blender -b -P assets-fonte/scripts/nave_menu.py
  ou, no Blender aberto com o MCP: exec(open(caminho).read())
"""
import os

try:
    _RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
except NameError:
    _RAIZ = os.path.expanduser(os.path.join('~', 'Documents', 'GitHub', 'qubit-lab'))
_fonte = open(os.path.join(_RAIZ, 'assets-fonte', 'scripts', 'modelos.py'), encoding='utf-8').read()
exec(_fonte.rsplit('porta()\npedestal()\nbancada()', 1)[0], globals())

L, P = 5.0, 5.0          # meia largura (X) e meia profundidade (Y)
H, HT, LT = 2.6, 3.4, 4.0  # altura da parede, do teto e meia largura do teto


def nave():
    """Estética de nave real: casco cinza, costelas estruturais, painéis de luz branca no
    teto e uma janela retangular simples."""
    novo_arquivo('nave-menu')
    casco = material('casco-cinza', cor=(0.32, 0.33, 0.35, 1), rugosidade=0.6, metalico=0.15)
    estrutura = material('estrutura-cinza', cor=(0.16, 0.165, 0.18, 1), rugosidade=0.55, metalico=0.2)
    piso = material('piso-cinza', cor=(0.2, 0.205, 0.215, 1), rugosidade=0.7, metalico=0.1)
    luz = material('luz-branca', cor=(1, 1, 1, 1), cor_emissao=(1, 0.98, 0.95, 1), forca=3.0,
                   rugosidade=0.3, metalico=0.0)

    # piso, paredes laterais, painéis inclinados, teto e parede do fundo
    extrudar([(-L, -P), (L, -P), (L, P), (-L, P)], 'XY', -0.1, 0.1, piso)
    for s in (-1, 1):
        caixa((0.2, 2 * P, H), (s * (L + 0.1), 0, H / 2), casco)
        inclinado = [(s * L, H), (s * (L + 0.2), H), (s * (LT + 0.2), HT + 0.2), (s * LT, HT)]
        extrudar(inclinado, 'XZ', -P, 2 * P, casco)
        # rodapé e faixa de piso mais escura junto às paredes
        caixa((0.06, 2 * P, 0.12), (s * (L - 0.03), 0, 0.06), estrutura)
    caixa((2 * LT + 0.4, 2 * P, 0.2), (0, 0, HT + 0.1), casco)
    caixa((2 * L + 0.4, 0.2, HT + 0.3), (0, -P - 0.1, (HT + 0.3) / 2), casco)

    # parede da frente com a janela retangular
    jx, jz0, jz1 = 2.6, 0.95, 2.65
    y = P + 0.1
    caixa((2 * L + 0.4, 0.2, jz0), (0, y, jz0 / 2), casco)
    caixa((2 * L + 0.4, 0.2, HT + 0.3 - jz1), (0, y, (jz1 + HT + 0.3) / 2), casco)
    for s in (-1, 1):
        lado = L + 0.2 - jx
        caixa((lado, 0.2, jz1 - jz0), (s * (jx + lado / 2), y, (jz0 + jz1) / 2), casco)
    moldura = 0.08
    for z in (jz0, jz1):
        caixa((2 * jx + 2 * moldura, 0.14, moldura), (0, P - 0.03, z + (moldura / 2 if z == jz1 else -moldura / 2)),
              estrutura)
    for s in (-1, 1):
        caixa((moldura, 0.14, jz1 - jz0), (s * (jx + moldura / 2), P - 0.03, (jz0 + jz1) / 2), estrutura)

    # costelas estruturais cinza a cada 3 m, entre as portas
    for yc in (-4.5, -1.6, 1.6, 4.5):
        contorno([(-L + 0.05, yc, 0.0), (-L + 0.05, yc, H), (-LT + 0.05, yc, HT - 0.05),
                  (LT - 0.05, yc, HT - 0.05), (L - 0.05, yc, H), (L - 0.05, yc, 0.0)], estrutura, 0.14)

    # painéis de luz branca no teto, entre as costelas
    for s in (-1, 1):
        for y0, y1 in ((-4.3, -1.8), (-1.4, 1.4), (1.8, 4.3)):
            caixa((0.5, y1 - y0, 0.03), (s * 1.6, (y0 + y1) / 2, HT - 0.015), luz)

    # console embaixo da janela
    perfil = [(P - 1.0, 0), (P - 0.05, 0), (P - 0.05, 0.85), (P - 0.6, 1.0), (P - 1.0, 0.92)]
    extrudar(perfil, 'YZ', -2.4, 4.8, estrutura, chanfro=0.02)
    caixa((4.6, 0.02, 0.02), (0, P - 1.0, 0.93), luz)

    exportar('nave-menu')


nave()
