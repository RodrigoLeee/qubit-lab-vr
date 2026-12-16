"""Nave espacial do menu, em L, com a janela de vidro do chão ao teto na dobra.

Usa as funções de modelos.py (materiais, extrudar, barra, contorno, exportar). Casco cinza
e luz branca, sem neon. No Blender o jogador entra olhando para +Y (-Z no glTF):
  - corredor das fases (4 x 11 m): portas do Quântico, do Qubit e do Circuit;
  - dobra do L (4 x 4 m): vidro do chão ao teto na frente e na esquerda, de onde se vê a Terra;
  - ala à direita (7 x 4 m): portas de Assets e Vertical Slice e o lugar de uma porta futura.
As portas (porta_nave, neste script) são colocadas pelo jogo nas paredes (index.html).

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

L = 2.0                    # meia largura do corredor (X de -L a L)
Y0, YD, Y1 = -10.0, -1.0, 3.0  # começo do corredor, começo da dobra e parede da frente
X1 = 9.0                   # fim da ala da direita
H, HT, C = 2.6, 3.2, 0.5   # altura da parede, do teto e recuo do chanfro do teto


def textura_casco(nome='casco-paineis', tam=1024):
    """Chapas de casco de nave em cinza: painéis de tamanhos variados (Brick), juntas escuras
    e desgaste leve (Noise). Assada com o Cycles (Diffuse, só Color) num PNG, como na aula 05."""
    cena = bpy.context.scene
    motor = cena.render.engine
    cena.render.engine = 'CYCLES'
    cena.cycles.samples = 1
    cena.cycles.use_denoising = False
    bpy.ops.mesh.primitive_plane_add(size=1)
    plano = bpy.context.active_object
    mat = bpy.data.materials.new('bake-casco')
    mat.use_nodes = True
    plano.data.materials.append(mat)
    nos, links = mat.node_tree.nodes, mat.node_tree.links
    uv = nos.new('ShaderNodeTexCoord').outputs['UV']
    chapas = nos.new('ShaderNodeTexBrick')
    chapas.offset = 0.0
    chapas.squash = 1.0
    for k, v in (('Scale', 1.0), ('Mortar Size', 0.004), ('Brick Width', 0.5), ('Row Height', 0.5),
                 ('Color1', (0.42, 0.43, 0.45, 1)), ('Color2', (0.36, 0.37, 0.39, 1)),
                 ('Mortar', (0.12, 0.125, 0.13, 1)), ('Bias', 0.0)):
        chapas.inputs[k].default_value = v
    links.new(uv, chapas.inputs['Vector'])
    detalhe = nos.new('ShaderNodeTexBrick')
    detalhe.offset = 0.0
    for k, v in (('Scale', 1.0), ('Mortar Size', 0.002), ('Brick Width', 0.25), ('Row Height', 0.125),
                 ('Color1', (1, 1, 1, 1)), ('Color2', (0.95, 0.95, 0.96, 1)), ('Mortar', (0.7, 0.7, 0.72, 1))):
        detalhe.inputs[k].default_value = v
    links.new(uv, detalhe.inputs['Vector'])
    ruido = nos.new('ShaderNodeTexNoise')
    ruido.inputs['Scale'].default_value = 12.0
    ruido.inputs['Detail'].default_value = 8.0
    links.new(uv, ruido.inputs['Vector'])
    rampa = nos.new('ShaderNodeValToRGB')
    el = rampa.color_ramp.elements
    el[0].position, el[0].color = 0.35, (0.82, 0.82, 0.84, 1)
    el[1].position, el[1].color = 0.7, (1.0, 1.0, 1.0, 1)
    links.new(ruido.outputs['Fac'], rampa.inputs[0])
    m1 = nos.new('ShaderNodeMix')
    m1.data_type, m1.blend_type = 'RGBA', 'MULTIPLY'
    m1.inputs[0].default_value = 1.0
    links.new(chapas.outputs['Color'], m1.inputs[6])
    links.new(detalhe.outputs['Color'], m1.inputs[7])
    m2 = nos.new('ShaderNodeMix')
    m2.data_type, m2.blend_type = 'RGBA', 'MULTIPLY'
    m2.inputs[0].default_value = 1.0
    links.new(m1.outputs[2], m2.inputs[6])
    links.new(rampa.outputs[0], m2.inputs[7])
    p = next(n for n in nos if n.type == 'BSDF_PRINCIPLED')
    links.new(m2.outputs[2], p.inputs['Base Color'])
    img = bpy.data.images.new(nome, tam, tam)
    alvo = nos.new('ShaderNodeTexImage')
    alvo.image = img
    for n in nos:
        n.select = False
    alvo.select = True
    nos.active = alvo
    ativar(plano)
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, margin=0, use_clear=True)
    img.filepath_raw = os.path.join(TEX, nome + '.png')
    img.file_format = 'PNG'
    img.save()
    bpy.data.objects.remove(plano, do_unlink=True)
    bpy.data.materials.remove(mat)
    bpy.data.images.remove(img)
    cena.render.engine = motor
    return nome + '.png'


def nave():
    """Estética de nave real: casco cinza, costelas estruturais, painéis de luz branca no
    teto e, na dobra do L, duas paredes de vidro do chão ao teto."""
    novo_arquivo('nave-menu')
    casco = material('casco-paineis', textura=textura_casco(), rugosidade=0.6, metalico=0.15)
    estrutura = material('estrutura-cinza', cor=(0.16, 0.165, 0.18, 1), rugosidade=0.55, metalico=0.2)
    piso = material('piso-cinza', cor=(0.2, 0.205, 0.215, 1), rugosidade=0.7, metalico=0.1)
    luz = material('luz-branca', cor=(1, 1, 1, 1), cor_emissao=(1, 0.98, 0.95, 1), forca=3.0,
                   rugosidade=0.3, metalico=0.0)
    vidro = material('vidro', cor=(0.55, 0.75, 0.9, 1), rugosidade=0.05, metalico=0.0)
    next(n for n in vidro.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Alpha'].default_value = 0.06
    vidro.surface_render_method = 'BLENDED'

    # piso e teto em L
    planta = [(-L, Y0), (L, Y0), (L, YD), (X1, YD), (X1, Y1), (-L, Y1)]
    extrudar(planta, 'XY', -0.1, 0.1, piso)
    extrudar(planta, 'XY', HT, 0.2, casco, uv=2.0)

    # corredor das fases: paredes, chanfros do teto, rodapés e parede do fundo
    comp, meio = YD - Y0, (Y0 + YD) / 2
    for s in (-1, 1):
        caixa((0.2, comp, H), (s * (L + 0.1), meio, H / 2), casco, uv=2.0)
        extrudar([(s * L, H), (s * (L + 0.2), H), (s * (L - C + 0.2), HT + 0.2), (s * (L - C), HT)],
                 'XZ', Y0, comp, casco, uv=2.0)
        caixa((0.06, comp, 0.12), (s * (L - 0.03), meio, 0.06), estrutura)
    caixa((2 * L + 0.4, 0.2, HT + 0.2), (0, Y0 - 0.1, (HT + 0.2) / 2), casco, uv=2.0)

    # ala da direita: o mesmo perfil, girado, e a parede do fim (lugar da porta futura)
    comp, meio = X1 - L, (L + X1) / 2
    caixa((comp - 0.2, 0.2, H), (meio + 0.1, YD - 0.1, H / 2), casco, uv=2.0)
    caixa((comp, 0.2, H), (meio, Y1 + 0.1, H / 2), casco, uv=2.0)
    for y, s in ((YD, -1), (Y1, 1)):
        extrudar([(y, H), (y + s * 0.2, H), (y + s * (0.2 - C), HT + 0.2), (y - s * C, HT)],
                 'YZ', L, comp, casco, uv=2.0)
        caixa((comp, 0.06, 0.12), (meio, y - s * 0.03, 0.06), estrutura)
    caixa((0.2, Y1 - YD + 0.4, HT + 0.2), (X1 + 0.1, (YD + Y1) / 2, (HT + 0.2) / 2), casco, uv=2.0)

    # triângulos que fecham o vão entre o chanfro e o teto, no encontro com a dobra
    for s in (-1, 1):
        extrudar([(s * L, H), (s * L, HT), (s * (L - C), HT)], 'XZ', YD - 0.1, 0.1, casco, uv=2.0)
    for y, s in ((YD, -1), (Y1, 1)):
        extrudar([(y, H), (y, HT), (y - s * C, HT)], 'YZ', L, 0.1, casco, uv=2.0)

    # dobra do L: vidro do chão ao teto na frente e na esquerda, com uma moldura fina
    caixa((2 * L, 0.02, HT), (0, Y1 + 0.03, HT / 2), vidro)
    caixa((0.02, Y1 - YD, HT), (-L - 0.03, (YD + Y1) / 2, HT / 2), vidro)
    for x, y in ((-L, Y1), (L, Y1), (-L, YD)):
        caixa((0.12, 0.12, HT), (x, y, HT / 2), estrutura)
    for z in (0.02, HT - 0.02):
        caixa((2 * L, 0.1, 0.04), (0, Y1, z), estrutura)
        caixa((0.1, Y1 - YD, 0.04), (-L, (YD + Y1) / 2, z), estrutura)

    # costelas estruturais entre as portas
    for y in (-9.9, -8.3, -5.75, -3.45, YD - 0.07):
        contorno([(-L + 0.05, y, 0), (-L + 0.05, y, H), (-L + C + 0.05, y, HT - 0.05),
                  (L - C - 0.05, y, HT - 0.05), (L - 0.05, y, H), (L - 0.05, y, 0)], estrutura, 0.14)
    for x in (L + 0.07, 5.5, 7.75, X1 - 0.07):
        contorno([(x, YD + 0.05, 0), (x, YD + 0.05, H), (x, YD + C + 0.05, HT - 0.05),
                  (x, Y1 - C - 0.05, HT - 0.05), (x, Y1 - 0.05, H), (x, Y1 - 0.05, 0)], estrutura, 0.14)

    # painéis de luz branca no teto, entre as costelas; a dobra fica mais escura, para a vista
    for s in (-1, 1):
        for a, b in ((-9.7, -8.5), (-8.1, -5.95), (-5.55, -3.65), (-3.25, -1.3)):
            caixa((0.3, b - a, 0.03), (s * 0.8, (a + b) / 2, HT - 0.015), luz)
        for a, b in ((2.35, 5.3), (5.7, 7.55), (7.95, 8.75)):
            caixa((b - a, 0.3, 0.03), ((a + b) / 2, 1.0 + s * 0.8, HT - 0.015), luz)

    exportar('nave-menu')


def porta_nave():
    """Porta de nave retangular, cinza e sem neon: batentes e verga com chapas, folha com
    frisos que sobe para dentro da verga (actions 'Abrir' e 'Fechar'). Vão de 1,3 x 2,2 m.

    Nós do .glb: 'moldura' (fixa), 'folha' (pivô no topo do vão) e 'campo' (luz do corredor
    atrás da folha, que acende quando o jogador aponta para a porta)."""
    novo_arquivo('porta-nave')
    chapa = material('casco-paineis', textura='casco-paineis.png', rugosidade=0.6, metalico=0.15)
    estrutura = material('estrutura-cinza', cor=(0.16, 0.165, 0.18, 1), rugosidade=0.55, metalico=0.2)
    corredor = material('luz-corredor', cor=(0.5, 0.52, 0.55, 1), cor_emissao=(0.55, 0.58, 0.62, 1),
                        forca=1.0, rugosidade=0.8, metalico=0.0)
    W, A, prof = 0.65, 2.2, 0.3

    def novos(antes):
        return [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.name not in antes]

    antes = {o.name for o in bpy.context.scene.objects}
    for s in (-1, 1):
        caixa((0.35, prof, 2.55), (s * (W + 0.175), 0, 1.275), chapa, chanfro=0.01, uv=2.0)
        caixa((0.05, prof + 0.02, A), (s * (W + 0.025), 0, A / 2), estrutura)
        extrudar([(s * W, A), (s * (W - 0.12), A), (s * W, A - 0.12)], 'XZ', -prof / 2, prof, estrutura)
    caixa((2 * W + 0.7, prof, 0.35), (0, 0, A + 0.175), chapa, chanfro=0.01, uv=2.0)
    caixa((2 * W + 0.1, prof + 0.02, 0.05), (0, 0, A + 0.025), estrutura)
    caixa((2 * W + 0.1, prof + 0.1, 0.02), (0, 0, 0.01), estrutura)
    moldura = novos(antes)

    antes = {o.name for o in bpy.context.scene.objects}
    caixa((2 * W, 0.06, A), (0, 0, A / 2), chapa, uv=2.0)
    for z in (0.7, 1.45):
        caixa((2 * W, 0.075, 0.035), (0, 0, z), estrutura)
    caixa((0.025, 0.075, A), (0, 0, A / 2), estrutura)
    folha = novos(antes)

    antes = {o.name for o in bpy.context.scene.objects}
    plano_poligono([(-W, 0), (W, 0), (W, A), (-W, A)], prof / 2 - 0.02, corredor)
    campo = novos(antes)

    def animar(nos):
        f = nos['folha']
        cena = bpy.context.scene
        cena.render.fps = 30
        for nome_acao, de, para in (('Abrir', 1.0, 0.001), ('Fechar', 0.001, 1.0)):
            f.animation_data_clear()
            f.scale = (1, 1, de)
            f.keyframe_insert('scale', frame=1)
            f.scale = (1, 1, para)
            f.keyframe_insert('scale', frame=20)
            acao = f.animation_data.action
            acao.name = nome_acao
            acao.use_fake_user = True
            f.animation_data.action = None
        f.scale = (1, 1, 1)
        cena.frame_start, cena.frame_end = 1, 20

    exportar('porta-nave', [('moldura', moldura, (0, 0, 0)), ('folha', folha, (0, 0, A)),
                            ('campo', campo, (0, 0, 0))], depois=animar)


nave()
porta_nave()
