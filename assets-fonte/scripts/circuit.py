"""Modela as peças da sala Circuit no Blender: fios, encaixes, portas quânticas e acessórios.

Uso (na raiz do repositório):
  blender -b -P assets-fonte/scripts/circuit.py
ou enviado pelo MCP for Blender para o Blender aberto (cena nova, sem mexer na que estiver aberta).

Usa as funções e o estilo de modelos.py (o mesmo da bancada de experimentos, que já existe):
low-poly facetado, sombreamento plano, hexágonos e filetes de luz nas arestas.

O circuito é montado num painel vertical, de frente para o jogador, como um diagrama:
os fios dos qubits correm na horizontal (eixo X) e as portas encaixam neles, com a face
do símbolo para a frente (-Y no Blender, +Z no glTF). A ligação do CNOT é vertical (eixo Z).

Gera assets-fonte/blender/circuit-pecas.blend e jogo/assets/models/circuit-pecas.glb.
No .glb cada peça é um nó com nome próprio e pivô no centro (ou na base, para o que fica
apoiado), para o jogo clonar a peça pelo nome. Toda peça tem mapa UV.
"""
import math
import os

import bpy
from mathutils import Vector

try:
    _RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
except NameError:  # código enviado pelo MCP for Blender, sem __file__
    _RAIZ = os.path.expanduser(os.path.join('~', 'Documents', 'GitHub', 'qubit-lab'))

# Funções de modelos.py (materiais, caixa, prisma, barra, exportar...), sem rodar os modelos dele.
_fonte = open(os.path.join(_RAIZ, 'assets-fonte', 'scripts', 'modelos.py'), encoding='utf-8').read()
exec(_fonte.split('# Estilo: futurista e facetado.')[0].split('"""', 2)[2], globals())

_neon_modelos = neon
_neons = {}


def neon(cor=CIANO, nome='neon-ciano'):
    """Um material de luz por cor (o de modelos.py cria um novo a cada chamada)."""
    if nome not in _neons:
        _neons[nome] = _neon_modelos(cor, nome)
    return _neons[nome]

# Cores das portas (lineares). Cada porta tem uma cor para ser reconhecida de longe.
CORES = {
    'h': (0.027, 0.89, 0.89, 1),     # ciano
    'x': (1.0, 0.06, 0.25, 1),       # vermelho-rosa
    'y': (0.12, 1.0, 0.25, 1),       # verde
    'z': (0.2, 0.35, 1.0, 1),        # azul
    's': (1.0, 0.78, 0.0, 1),        # amarelo
    't': (1.0, 0.32, 0.02, 1),       # laranja
    'medicao': (0.9, 0.95, 1.0, 1),  # branco
    'cnot': (1.0, 0.147, 0.89, 1),   # magenta
    'fio': (1.0, 0.85, 0.0, 1),      # amarelo do Circuit (#ffe600)
}

LADO = 0.16          # aresta do bloco de porta: cabe na mão
FACE = -LADO / 2     # plano da face da frente (Y)

# Desenho de cada símbolo: traços entre pontos de -1 a 1 (x, z) na face da frente.
SIMBOLOS = {
    'h': [[(-1, -1), (-1, 1)], [(1, -1), (1, 1)], [(-1, 0), (1, 0)]],
    'x': [[(-1, -1), (1, 1)], [(-1, 1), (1, -1)]],
    'y': [[(-1, 1), (0, 0)], [(1, 1), (0, 0)], [(0, 0), (0, -1)]],
    'z': [[(-1, 1), (1, 1), (-1, -1), (1, -1)]],
    's': [[(1, 1), (-1, 1), (-1, 0), (1, 0), (1, -1), (-1, -1)]],
    't': [[(-1, 1), (1, 1)], [(0, 1), (0, -1)]],
}


def mover(objs, desloc):
    for o in objs:
        o.location = Vector(o.location) + Vector(desloc)
    return objs


def girar_x(objs, angulo, centro=(0, 0, 0)):
    """Gira em volta do eixo X passando por 'centro' (deita peças modeladas em pé)."""
    from mathutils import Matrix
    m = Matrix.Translation(centro) @ Matrix.Rotation(angulo, 4, 'X') @ Matrix.Translation(-Vector(centro))
    for o in objs:
        o.data.transform(m @ o.matrix_world)
        o.matrix_world = Matrix.Identity(4)
    return objs


def tracos(linhas, escala, y, mat, e=0.012, sx=0.7):
    objs = []
    for linha in linhas:
        pts = [(x * escala * sx, y, z * escala) for x, z in linha]
        objs += contorno(pts, mat, e)
    return objs


def bloco_porta(nome, corpo, vidro, cor=None):
    """Bloco chanfrado com a face da frente rebaixada em vidro escuro e moldura neon."""
    luz = neon(cor or CORES[nome], 'neon-porta-' + nome)
    objs = [caixa((LADO, LADO, LADO), (0, 0, 0), corpo, chanfro=0.014, uv=0.5)]
    m = LADO / 2 - 0.018
    objs.append(placa(2 * m, 2 * m, (0, FACE - 0.002, 0), vidro))
    objs += contorno([(-m, FACE - 0.004, -m), (m, FACE - 0.004, -m), (m, FACE - 0.004, m), (-m, FACE - 0.004, m)],
                     luz, 0.01, fechado=True)
    # filete na aresta de cima, visível de longe e de cima
    objs.append(barra((-m, FACE + 0.01, LADO / 2 + 0.002), (m, FACE + 0.01, LADO / 2 + 0.002), luz, 0.01))
    return objs, luz


# ---------- Peças ----------

def porta_simples(nome, corpo, vidro):
    objs, luz = bloco_porta(nome, corpo, vidro)
    objs += tracos(SIMBOLOS[nome], 0.042, FACE - 0.008, luz)
    return objs


def porta_vazia(corpo, vidro):
    objs, _ = bloco_porta('vazia', corpo, vidro, cor=(0.6, 0.65, 0.7, 1))
    return objs


def porta_medicao(corpo, vidro):
    """Bloco do medidor: arco de mostrador e ponteiro."""
    objs, luz = bloco_porta('medicao', corpo, vidro)
    y = FACE - 0.008
    r, cz = 0.045, -0.022
    arco = [(r * math.cos(math.radians(a)), y, cz + r * math.sin(math.radians(a))) for a in range(165, 10, -31)]
    objs += contorno(arco, luz, 0.01)
    objs.append(barra((0, y, cz), (0.85 * r * math.cos(math.radians(55)), y, cz + 0.85 * r * math.sin(math.radians(55))), luz, 0.01))
    objs.append(caixa((0.016, 0.01, 0.016), (0, y, cz), luz))
    return objs


def cnot_controle(corpo):
    """Ponto de controle do CNOT: disco hexagonal com um botão de luz."""
    luz = neon(CORES['cnot'], 'neon-cnot')
    objs = [prisma(6, 0.06, 0.055, 0.03, -0.015, corpo, giro=math.pi / 6, chanfro=0.004, uv=0.5)]
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.032, location=(0, 0, 0.02))
    objs.append(finalizar(bpy.context.active_object, luz))
    return girar_x(objs, math.pi / 2)


def cnot_alvo(corpo):
    """Alvo do CNOT: anel com uma cruz (o símbolo ⊕)."""
    luz = neon(CORES['cnot'], 'neon-cnot')
    objs = [prisma(12, 0.07, 0.066, 0.02, -0.02, corpo, chanfro=0.003, uv=0.5)]
    objs += anel_poligonal(12, 0.055, 0.004, 0.012, luz)
    objs.append(barra((-0.055, 0, 0.004), (0.055, 0, 0.004), luz, 0.012))
    objs.append(barra((0, -0.055, 0.004), (0, 0.055, 0.004), luz, 0.012))
    return girar_x(objs, math.pi / 2)


def cnot_ligacao():
    """Ligação vertical entre o controle e o alvo, 1 m (o jogo estica no eixo do comprimento)."""
    luz = neon(CORES['cnot'], 'neon-cnot')
    return [barra((0, 0, -0.5), (0, 0, 0.5), luz, 0.012)]


def fio_qubit(corpo):
    """Trecho de fio de 1 m: núcleo de luz amarela dentro de uma calha escura."""
    luz = neon(CORES['fio'], 'neon-fio')
    return [barra((-0.5, 0, 0), (0.5, 0, 0), luz, 0.018),
            caixa((1.0, 0.03, 0.05), (0, 0.018, 0), corpo, uv=0.5)]


def fio_curva(corpo):
    """Curva de 90° do fio (raio 0,12 m), para desviar o caminho no painel."""
    luz = neon(CORES['fio'], 'neon-fio')
    r = 0.12  # quarto de círculo de (0, 0, r) até (r, 0, 0)
    pts = [(r * math.cos(math.radians(a)), 0, r * math.sin(math.radians(a))) for a in range(90, -1, -15)]
    return contorno(pts, luz, 0.018)


def encaixe(corpo):
    """Encaixe hexagonal no fio, onde a porta é colocada; acende quando a porta chega perto."""
    luz = neon(CORES['fio'], 'neon-fio')
    objs = [prisma(6, 0.115, 0.105, 0.016, -0.016, corpo, giro=math.pi / 6, chanfro=0.003, uv=0.5)]
    objs += anel_poligonal(6, 0.1, 0.002, 0.01, luz, giro=math.pi / 6)
    return girar_x(objs, math.pi / 2, (0, 0, 0))


def entrada_qubit(corpo, vidro):
    """Início de cada fio: emissor hexagonal com o qubit em |0⟩ (núcleo de luz)."""
    luz = neon(CORES['h'], 'neon-ciano')
    amarelo = neon(CORES['fio'], 'neon-fio')
    objs = [prisma(6, 0.1, 0.085, 0.12, -0.06, corpo, giro=math.pi / 6, chanfro=0.006, uv=0.5)]
    objs += anel_poligonal(6, 0.08, 0.062, 0.012, amarelo, giro=math.pi / 6)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.045, location=(0, 0, 0.07))
    objs.append(finalizar(bpy.context.active_object, luz))
    return girar_x(objs, math.pi / 2)


def detector_saida(corpo, vidro):
    """Fim de cada fio: tela com duas barras (resultados 0 e 1)."""
    objs = [caixa((0.26, 0.1, 0.2), (0, 0, 0), corpo, chanfro=0.012, uv=0.5)]
    objs.append(placa(0.22, 0.16, (0, -0.052, 0), vidro))
    ciano = neon(CORES['h'], 'neon-ciano')
    rosa = neon(CORES['cnot'], 'neon-cnot')
    objs.append(caixa((0.06, 0.01, 0.1), (-0.05, -0.056, -0.025), ciano))
    objs.append(caixa((0.06, 0.01, 0.05), (0.05, -0.056, -0.05), rosa))
    objs += contorno([(-0.11, -0.057, -0.08), (0.11, -0.057, -0.08)], neon(CORES['fio'], 'neon-fio'), 0.008)
    return objs


def painel_circuito(corpo):
    """Painel vertical de 2,6 × 1,2 m onde ficam os fios; cantos cortados em 45° e moldura amarela.
    Pivô na base, para apoiar no fundo da bancada."""
    luz = neon(CORES['fio'], 'neon-fio')
    L, A, c = 1.3, 1.2, 0.12
    contornoxz = [(-L + c, 0), (L - c, 0), (L, c), (L, A - c), (L - c, A), (-L + c, A), (-L, A - c), (-L, c)]
    objs = [extrudar(contornoxz, 'XZ', 0.0, 0.05, corpo, chanfro=0.008, uv=1.0)]
    objs += contorno([(x * 0.985, -0.004, 0.009 + z * 0.985) for x, z in contornoxz], luz, 0.014, fechado=True)
    return objs


def bandeja_portas(corpo):
    """Bandeja com seis vagas para as portas, apoiada na bancada. Pivô na base."""
    luz = neon(CORES['fio'], 'neon-fio')
    vagas, passo = 6, 0.2
    larg = vagas * passo + 0.04
    objs = [caixa((larg, 0.24, 0.03), (0, 0, 0.015), corpo, chanfro=0.006, uv=0.5)]
    for i in range(vagas + 1):
        x = -larg / 2 + 0.02 + i * passo
        objs.append(caixa((0.014, 0.22, 0.04), (x, 0, 0.05), corpo, uv=0.5))
    objs += contorno([(-larg / 2, -0.12, 0.032), (larg / 2, -0.12, 0.032)], luz, 0.012)
    return objs


def botao_executar(corpo):
    """Botão de executar o circuito: base hexagonal e tampa verde com o triângulo de 'play'."""
    verde = neon(CORES['y'], 'neon-verde')
    objs = [prisma(6, 0.15, 0.13, 0.06, 0, corpo, giro=math.pi / 6, chanfro=0.006, uv=0.5),
            prisma(6, 0.1, 0.095, 0.03, 0.06, verde, giro=math.pi / 6, chanfro=0.004)]
    triangulo = [(-0.03, -0.035), (-0.03, 0.035), (0.04, 0.0)]
    objs.append(extrudar(triangulo, 'XY', 0.09, 0.008, corpo))
    return objs


def cabo_energia(corpo):
    """Cabo grosso e flexível que sai do chão e sobe até o painel, com uma faixa de luz."""
    luz = neon(CORES['fio'], 'neon-fio')
    curva = bpy.data.curves.new('cabo', 'CURVE')
    curva.dimensions = '3D'
    curva.bevel_depth = 0.02
    curva.bevel_resolution = 1
    curva.resolution_u = 6
    sp = curva.splines.new('BEZIER')
    sp.bezier_points.add(2)
    pontos = [((-0.5, 0, 0.02), (-0.75, 0, 0.02), (-0.25, 0, 0.02)),
              ((0.15, 0, 0.1), (0.0, 0, 0.02), (0.3, 0, 0.2)),
              ((0.4, 0, 0.8), (0.4, 0, 0.5), (0.4, 0, 1.0))]
    for bp, (co, h1, h2) in zip(sp.bezier_points, pontos):
        bp.co, bp.handle_left, bp.handle_right = co, h1, h2
    obj = bpy.data.objects.new('cabo', curva)
    bpy.context.collection.objects.link(obj)
    ativar(obj)
    bpy.ops.object.convert(target='MESH')
    obj = bpy.context.active_object
    finalizar(obj, corpo, uv=0.3)
    # anéis de luz ao longo do cabo
    objs = [obj]
    for co in [(-0.3, 0, 0.02), (0.4, 0, 0.6)]:
        a = anel_poligonal(8, 0.024, 0, 0.008, luz)
        if co[2] < 0.1:
            from mathutils import Matrix
            for p in a:
                p.data.transform(Matrix.Rotation(math.pi / 2, 4, 'Y') @ p.matrix_world)
                p.matrix_world = Matrix.Identity(4)
        objs += mover(a, co)
    return objs


# ---------- Montagem ----------

def circuit():
    novo_arquivo('circuit-pecas')
    # ao refazer, apaga malhas e materiais da versão anterior para os nomes não ganharem '.001'
    _neons.clear()
    bpy.data.orphans_purge(do_local_ids=True, do_linked_ids=True, do_recursive=True)
    corpo = material('metal-painel', textura='metal-painel.png', emissao='metal-painel-emissao.png',
                     forca=1.0, rugosidade=0.45, metalico=0.6)
    vidro = material('vidro-escuro', cor=(0.008, 0.012, 0.03, 1), rugosidade=0.15, metalico=0.1)

    # (nome do nó, função, posição na vitrine do .blend, pivô relativo à peça)
    pecas = [
        ('porta-h', lambda: porta_simples('h', corpo, vidro), (0.0, 0, 1.6)),
        ('porta-x', lambda: porta_simples('x', corpo, vidro), (0.3, 0, 1.6)),
        ('porta-y', lambda: porta_simples('y', corpo, vidro), (0.6, 0, 1.6)),
        ('porta-z', lambda: porta_simples('z', corpo, vidro), (0.9, 0, 1.6)),
        ('porta-s', lambda: porta_simples('s', corpo, vidro), (1.2, 0, 1.6)),
        ('porta-t', lambda: porta_simples('t', corpo, vidro), (1.5, 0, 1.6)),
        ('porta-medicao', lambda: porta_medicao(corpo, vidro), (1.8, 0, 1.6)),
        ('porta-vazia', lambda: porta_vazia(corpo, vidro), (2.1, 0, 1.6)),
        ('cnot-controle', lambda: cnot_controle(corpo), (0.0, 0, 1.2)),
        ('cnot-alvo', lambda: cnot_alvo(corpo), (0.3, 0, 1.2)),
        ('cnot-ligacao', cnot_ligacao, (0.55, 0, 0.9)),
        ('encaixe', lambda: encaixe(corpo), (0.8, 0, 1.2)),
        ('entrada-qubit', lambda: entrada_qubit(corpo, vidro), (1.1, 0, 1.2)),
        ('detector-saida', lambda: detector_saida(corpo, vidro), (1.5, 0, 1.2)),
        ('fio-qubit', lambda: fio_qubit(corpo), (1.0, 0, 0.85)),
        ('fio-curva', lambda: fio_curva(corpo), (1.9, 0, 0.75)),
        ('painel-circuito', lambda: painel_circuito(corpo), (0.9, 0.6, 0.0)),
        ('bandeja-portas', lambda: bandeja_portas(corpo), (0.9, -0.5, 0.0)),
        ('botao-executar', lambda: botao_executar(corpo), (2.3, -0.5, 0.0)),
        ('cabo-energia', lambda: cabo_energia(corpo), (-0.9, 0.3, 0.0)),
    ]
    partes = []
    for nome, fazer, pos in pecas:
        antes = set(bpy.context.scene.objects)
        fazer()
        objs = [o for o in bpy.context.scene.objects if o not in antes and o.type == 'MESH']
        for o in objs:  # toda peça com mapa UV, inclusive os filetes de luz
            if not o.data.uv_layers:
                ativar(o)
                bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
                uv_cubo(o, 0.3)
        mover(objs, pos)
        partes.append((nome, objs, pos))
    exportar('circuit-pecas', partes)


circuit()
