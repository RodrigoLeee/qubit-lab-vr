"""Ponte da nave espacial do menu, com a janela de onde se vê a Terra.

Usa as funções de modelos.py (materiais, extrudar, barra, contorno, exportar). Casco cinza
e luz branca, sem neon. A sala tem 10 x 10 m; a janela fica na frente (+Y no Blender,
-Z no glTF, para onde o jogador olha ao entrar). As três portas (porta_nave, neste script) são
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
    teto e uma janela retangular simples."""
    novo_arquivo('nave-menu')
    casco = material('casco-paineis', textura=textura_casco(), rugosidade=0.6, metalico=0.15)
    estrutura = material('estrutura-cinza', cor=(0.16, 0.165, 0.18, 1), rugosidade=0.55, metalico=0.2)
    piso = material('piso-cinza', cor=(0.2, 0.205, 0.215, 1), rugosidade=0.7, metalico=0.1)
    luz = material('luz-branca', cor=(1, 1, 1, 1), cor_emissao=(1, 0.98, 0.95, 1), forca=3.0,
                   rugosidade=0.3, metalico=0.0)

    # piso, paredes laterais, painéis inclinados, teto e parede do fundo
    extrudar([(-L, -P), (L, -P), (L, P), (-L, P)], 'XY', -0.1, 0.1, piso)
    for s in (-1, 1):
        caixa((0.2, 2 * P, H), (s * (L + 0.1), 0, H / 2), casco, uv=2.0)
        inclinado = [(s * L, H), (s * (L + 0.2), H), (s * (LT + 0.2), HT + 0.2), (s * LT, HT)]
        extrudar(inclinado, 'XZ', -P, 2 * P, casco, uv=2.0)
        # rodapé e faixa de piso mais escura junto às paredes
        caixa((0.06, 2 * P, 0.12), (s * (L - 0.03), 0, 0.06), estrutura)
    caixa((2 * LT + 0.4, 2 * P, 0.2), (0, 0, HT + 0.1), casco, uv=2.0)
    caixa((2 * L + 0.4, 0.2, HT + 0.3), (0, -P - 0.1, (HT + 0.3) / 2), casco, uv=2.0)

    # parede da frente com a janela retangular
    jx, jz0, jz1 = 2.6, 0.95, 2.65
    y = P + 0.1
    caixa((2 * L + 0.4, 0.2, jz0), (0, y, jz0 / 2), casco, uv=2.0)
    caixa((2 * L + 0.4, 0.2, HT + 0.3 - jz1), (0, y, (jz1 + HT + 0.3) / 2), casco, uv=2.0)
    for s in (-1, 1):
        lado = L + 0.2 - jx
        caixa((lado, 0.2, jz1 - jz0), (s * (jx + lado / 2), y, (jz0 + jz1) / 2), casco, uv=2.0)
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
