"""Ponte da nave espacial do menu, com a janela de onde se vê a Terra.

Usa as funções de modelos.py (materiais, extrudar, barra, contorno, exportar) e as texturas
de assets-fonte/texturas. A sala tem 10 x 10 m; a janela fica na frente (+Y no Blender,
-Z no glTF, para onde o jogador olha ao entrar). As três portas neon (porta-neon.glb) são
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
    novo_arquivo('nave-menu')
    # pouco metálico: no jogo não há mapa de reflexo, e metal puro fica preto
    metal = material('metal-painel', textura='metal-painel.png', emissao='metal-painel-emissao.png',
                     forca=0.8, rugosidade=0.55, metalico=0.15)
    escuro = material('metal-escuro', cor=(0.03, 0.04, 0.08, 1), rugosidade=0.6, metalico=0.15)
    luz = neon()
    rosa = neon(MAGENTA, 'neon-magenta')

    # piso, paredes laterais, painéis inclinados, teto e parede do fundo
    extrudar([(-L, -P), (L, -P), (L, P), (-L, P)], 'XY', -0.1, 0.1, metal, uv=2.0)
    for s in (-1, 1):
        caixa((0.2, 2 * P, H), (s * (L + 0.1), 0, H / 2), metal, uv=2.0)
        inclinado = [(s * L, H), (s * (L + 0.2), H), (s * (LT + 0.2), HT + 0.2), (s * LT, HT)]
        extrudar(inclinado, 'XZ', -P, 2 * P, escuro)
    caixa((2 * LT + 0.4, 2 * P, 0.2), (0, 0, HT + 0.1), escuro)
    caixa((2 * L + 0.4, 0.2, HT + 0.3), (0, -P - 0.1, (HT + 0.3) / 2), metal, uv=2.0)

    # parede da frente com a janela octogonal
    jx, jz0, jz1, canto = 3.2, 0.9, 3.0, 0.6
    y = P + 0.1
    caixa((2 * L + 0.4, 0.2, jz0), (0, y, jz0 / 2), metal, uv=2.0)
    caixa((2 * L + 0.4, 0.2, HT + 0.3 - jz1), (0, y, (jz1 + HT + 0.3) / 2), metal, uv=2.0)
    for s in (-1, 1):
        lado = L + 0.2 - jx
        caixa((lado, 0.2, jz1 - jz0), (s * (jx + lado / 2), y, (jz0 + jz1) / 2), metal, uv=2.0)
        for zc, dz in ((jz1, -canto), (jz0, canto)):
            extrudar([(s * jx, zc), (s * (jx - canto), zc), (s * jx, zc + dz)], 'XZ', P, 0.2, escuro)
    janela = [(-jx + canto, jz0), (jx - canto, jz0), (jx, jz0 + canto), (jx, jz1 - canto),
              (jx - canto, jz1), (-jx + canto, jz1), (-jx, jz1 - canto), (-jx, jz0 + canto)]
    contorno([(x, P - 0.02, z) for x, z in janela], luz, 0.04, fechado=True)
    for xm in (-1.07, 1.07):  # montantes da janela
        caixa((0.08, 0.12, jz1 - jz0), (xm, P, (jz0 + jz1) / 2), escuro)

    # costelas de luz a cada 3 m, entre as portas
    for yc in (-4.5, -1.6, 1.6, 4.5):
        cor = rosa if abs(yc) < 2 else luz
        contorno([(-L + 0.03, yc, 0.05), (-L + 0.03, yc, H), (-LT + 0.03, yc, HT - 0.02),
                  (LT - 0.03, yc, HT - 0.02), (L - 0.03, yc, H), (L - 0.03, yc, 0.05)], cor, 0.035)

    # faixas de luz no teto e no piso, perto das paredes
    for s in (-1, 1):
        barra((s * 1.6, -P, HT - 0.03), (s * 1.6, P, HT - 0.03), luz, 0.05)
        barra((s * (L - 0.15), -P + 0.15, 0.01), (s * (L - 0.15), P - 0.15, 0.01), luz, 0.03)
    barra((-L + 0.15, -P + 0.15, 0.01), (L - 0.15, -P + 0.15, 0.01), luz, 0.03)

    # console embaixo da janela, com a borda iluminada
    perfil = [(P - 1.0, 0), (P - 0.05, 0), (P - 0.05, 0.85), (P - 0.6, 1.0), (P - 1.0, 0.92)]
    extrudar(perfil, 'YZ', -2.4, 4.8, metal, chanfro=0.02, uv=1.0)
    barra((-2.4, P - 1.0, 0.93), (2.4, P - 1.0, 0.93), luz, 0.03)
    barra((-2.4, P - 0.6, 1.01), (2.4, P - 0.6, 1.01), rosa, 0.02)

    exportar('nave-menu')


nave()
