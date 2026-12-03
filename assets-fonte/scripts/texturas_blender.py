"""Gera as texturas no Blender: nós procedurais assados (bake) em imagens PNG com o Cycles.

Segue a aula 05 (Procedural no Blender: forma, material e bake): nós Noise, Voronoi,
Brick e ColorRamp no Base Color, bake do tipo Diffuse só com Color, imagens de até 1024 px.

Uso (na raiz do repositório):
  blender -b -P assets-fonte/scripts/texturas_blender.py

Saída em assets-fonte/texturas/:
  metal-painel.png / metal-painel-emissao.png    painéis de metal com filetes de luz
  circuito.png / circuito-emissao.png            trilhas de circuito ciano e magenta
  campo-porta.png                                campo de energia, com transparência
"""
import math
import os
from array import array

import bpy

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SAIDA = os.path.join(RAIZ, 'assets-fonte', 'texturas')
os.makedirs(SAIDA, exist_ok=True)

# cores em espaço linear
CIANO = (0.027, 0.89, 0.89, 1)
MAGENTA = (1.0, 0.147, 0.89, 1)


class Nos:
    """Atalho para montar a árvore de nós de um material."""

    def __init__(self, mat):
        self.arvore = mat.node_tree
        self.arvore.nodes.clear()

    def __call__(self, tipo, **props):
        n = self.arvore.nodes.new(tipo)
        for k, v in props.items():
            if k in n.inputs:
                entrada = n.inputs[k]
                if isinstance(v, bpy.types.NodeSocket):
                    self.arvore.links.new(v, entrada)
                else:
                    entrada.default_value = v
            else:
                setattr(n, k, v)
        return n

    def ligar(self, saida, entrada):
        self.arvore.links.new(saida, entrada)

    # operações matemáticas em uma linha
    def mat(self, op, a, b=0.0, clamp=False):
        n = self.arvore.nodes.new('ShaderNodeMath')
        n.operation = op
        n.use_clamp = clamp
        for i, v in enumerate((a, b)):
            if isinstance(v, bpy.types.NodeSocket):
                self.arvore.links.new(v, n.inputs[i])
            else:
                n.inputs[i].default_value = v
        return n.outputs[0]

    def misturar(self, fator, a, b, modo='MIX'):
        n = self.arvore.nodes.new('ShaderNodeMix')
        n.data_type = 'RGBA'
        n.blend_type = modo
        for sock, v in ((n.inputs[0], fator), (n.inputs[6], a), (n.inputs[7], b)):
            if isinstance(v, bpy.types.NodeSocket):
                self.arvore.links.new(v, sock)
            else:
                sock.default_value = v
        return n.outputs[2]

    def rampa(self, fator, pontos):
        n = self.arvore.nodes.new('ShaderNodeValToRGB')
        self.arvore.links.new(fator, n.inputs[0])
        el = n.color_ramp.elements
        el[0].position, el[0].color = pontos[0]
        el[1].position, el[1].color = pontos[-1]
        for pos, cor in pontos[1:-1]:
            e = el.new(pos)
            e.color = cor
        return n.outputs[0]


def preparar_cena():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    cena = bpy.context.scene
    cena.render.engine = 'CYCLES'
    cena.cycles.device = 'CPU'
    cena.cycles.samples = 1
    bpy.ops.mesh.primitive_plane_add(size=1)
    return bpy.context.active_object


def assar(nome, largura, altura, montar):
    """Monta o material com 'montar(nos, uv)' (que devolve a cor) e assa em PNG."""
    plano = preparar_cena()
    mat = bpy.data.materials.new(nome)
    try:
        mat.use_nodes = True
    except Exception:
        pass
    plano.data.materials.append(mat)
    n = Nos(mat)
    uv = n('ShaderNodeTexCoord').outputs['UV']
    cor = montar(n, uv)
    # como na aula 05: a cor procedural vai no Base Color e o bake é Diffuse, só Color
    bsdf = n('ShaderNodeBsdfPrincipled')
    if isinstance(cor, bpy.types.NodeSocket):
        n.ligar(cor, bsdf.inputs['Base Color'])
    else:
        bsdf.inputs['Base Color'].default_value = cor
    saida = n('ShaderNodeOutputMaterial')
    n.ligar(bsdf.outputs[0], saida.inputs['Surface'])

    img = bpy.data.images.new(nome, largura, altura, alpha=True)
    alvo = n('ShaderNodeTexImage', image=img)
    for no in n.arvore.nodes:
        no.select = False
    alvo.select = True
    n.arvore.nodes.active = alvo

    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, margin=0, use_clear=True)
    img.filepath_raw = os.path.join(SAIDA, nome + '.png')
    img.file_format = 'PNG'
    img.save()
    print(f'[textura] {nome}.png {largura}x{altura}')
    return img


def eixos(n, uv):
    sep = n('ShaderNodeSeparateXYZ', Vector=uv)
    return sep.outputs['X'], sep.outputs['Y']


def faixa(n, valor, centro, meia_largura):
    """1 onde |valor - centro| < meia_largura."""
    return n.mat('LESS_THAN', n.mat('ABSOLUTE', n.mat('SUBTRACT', valor, centro)), meia_largura)


# ---------- Metal em painéis ----------

def metal_cor(n, uv):
    tijolo = n('ShaderNodeTexBrick', Vector=uv, Scale=1.0, offset=0.0, squash=1.0,
               **{'Color1': (0.004, 0.007, 0.02, 1), 'Color2': (0.009, 0.014, 0.034, 1),
                  'Mortar': (0.001, 0.002, 0.005, 1), 'Mortar Size': 0.004,
                  'Brick Width': 0.25, 'Row Height': 0.25})
    sujeira = n('ShaderNodeTexNoise', Vector=uv, Scale=14.0, Detail=8.0)
    tom = n.rampa(sujeira.outputs['Fac'], [(0.3, (0.55, 0.55, 0.6, 1)), (0.75, (1.0, 1.0, 1.0, 1))])
    base = n.misturar(1.0, tijolo.outputs['Color'], tom, 'MULTIPLY')
    return n.misturar(filete_metal(n, uv), base, (0.004, 0.07, 0.08, 1))


def filete_metal(n, uv):
    u, v = eixos(n, uv)
    fu = n.mat('FRACT', n.mat('MULTIPLY', u, 4.0))
    fv = n.mat('FRACT', n.mat('MULTIPLY', v, 4.0))
    linha = faixa(n, fu, 0.5, 0.004)
    dentro = faixa(n, fv, 0.5, 0.44)
    return n.mat('MULTIPLY', linha, dentro)


def metal_emissao(n, uv):
    return n.misturar(filete_metal(n, uv), (0, 0, 0, 1), CIANO)


# ---------- Circuito (4:1) ----------

def trilhas(n, uv):
    u, v = eixos(n, uv)
    vet = n('ShaderNodeCombineXYZ', X=n.mat('MULTIPLY', u, 4.0), Y=v).outputs[0]
    camadas = []
    for largura, altura, escala_mascara, limiar in ((0.37, 0.25, 6.0, 0.55), (0.53, 0.33, 5.0, 0.66)):
        t = n('ShaderNodeTexBrick', Vector=vet, Scale=1.0, offset=0.5,
              **{'Mortar Size': 0.006, 'Brick Width': largura, 'Row Height': altura})
        mascara = n('ShaderNodeTexNoise', Vector=vet, Scale=escala_mascara, Detail=1.0)
        camadas.append(n.mat('MULTIPLY', t.outputs['Fac'],
                             n.mat('GREATER_THAN', mascara.outputs['Fac'], limiar)))
    return camadas


def circuito_emissao(n, uv):
    ciano, magenta = trilhas(n, uv)
    cor = n.misturar(ciano, (0, 0, 0, 1), CIANO)
    return n.misturar(magenta, cor, MAGENTA)


def circuito_cor(n, uv):
    ruido = n('ShaderNodeTexNoise', Vector=uv, Scale=8.0, Detail=4.0)
    base = n.rampa(ruido.outputs['Fac'], [(0.3, (0.003, 0.005, 0.015, 1)), (0.7, (0.008, 0.012, 0.03, 1))])
    ciano, magenta = trilhas(n, uv)
    base = n.misturar(n.mat('MULTIPLY', ciano, 0.5), base, CIANO)
    return n.misturar(n.mat('MULTIPLY', magenta, 0.5), base, MAGENTA)


# ---------- Campo de energia da porta ----------

def campo_alfa(n, uv):
    u, v = eixos(n, uv)
    borda = n.mat('POWER', n.mat('MULTIPLY', n.mat('MAXIMUM',
                  n.mat('ABSOLUTE', n.mat('SUBTRACT', u, 0.5)),
                  n.mat('ABSOLUTE', n.mat('SUBTRACT', v, 0.5))), 2.0), 3.0)
    linhas = n.mat('GREATER_THAN', n.mat('SINE', n.mat('MULTIPLY', v, math.pi * 120)), 0.92)
    grade = n.mat('MAXIMUM',
                  n.mat('LESS_THAN', n.mat('ABSOLUTE', n.mat('SINE', n.mat('MULTIPLY', u, math.pi * 8))), 0.02),
                  n.mat('LESS_THAN', n.mat('ABSOLUTE', n.mat('SINE', n.mat('MULTIPLY', v, math.pi * 16))), 0.02))
    a = n.mat('ADD', 0.12, n.mat('MULTIPLY', borda, 0.55))
    a = n.mat('ADD', a, n.mat('MULTIPLY', linhas, 0.25))
    a = n.mat('ADD', a, n.mat('MULTIPLY', grade, 0.2), clamp=True)
    cinza = n('ShaderNodeCombineColor', Red=a, Green=a, Blue=a)
    return cinza.outputs[0]


def campo_porta():
    # cada assar() recomeça a cena, então lê o alfa antes de assar a cor
    alfa = assar('campo-porta-alfa', 512, 1024, campo_alfa)
    total = 512 * 1024 * 4
    px_alfa = array('f', [0.0]) * total
    alfa.pixels.foreach_get(px_alfa)
    cor = assar('campo-porta', 512, 1024, lambda n, uv: CIANO)
    px_cor = array('f', [0.0]) * total
    cor.pixels.foreach_get(px_cor)
    px_cor[3::4] = px_alfa[0::4]
    cor.pixels.foreach_set(px_cor)
    cor.save()
    os.remove(os.path.join(SAIDA, 'campo-porta-alfa.png'))
    print('[textura] campo-porta.png com transparência')


assar('metal-painel', 1024, 1024, metal_cor)
assar('metal-painel-emissao', 1024, 1024, metal_emissao)
assar('circuito', 1024, 256, circuito_cor)
assar('circuito-emissao', 1024, 256, circuito_emissao)
campo_porta()
