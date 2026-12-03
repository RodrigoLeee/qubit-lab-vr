"""Itens que o jogador pega no chão do mapa Quântico: pelúcia de girafa de borracha e esfera-esponja.

Feito no Blender pelo MCP (aula 05) e seguindo a aula 04: metros, transformações aplicadas,
origem na base, poucos materiais, textura assada de até 1024 px e um .glb por item.

Uso:
  blender -b -P assets-fonte/scripts/itens_quantico.py
  ou, no Blender aberto com o MCP: exec(open(caminho).read())

Saída:
  assets-fonte/blender/pelucia-girafa.blend e esfera-esponja.blend
  jogo/assets/models/pelucia-girafa.glb e esfera-esponja.glb
"""
import math
import os

import bpy
from mathutils import Vector

try:
    RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
except NameError:
    RAIZ = os.path.expanduser('~/Documents/GitHub/qubit-lab')
BLEND = os.path.join(RAIZ, 'assets-fonte', 'blender')
TEX = os.path.join(RAIZ, 'assets-fonte', 'texturas')
GLB = os.path.join(RAIZ, 'jogo', 'assets', 'models')
for pasta in (BLEND, TEX, GLB):
    os.makedirs(pasta, exist_ok=True)


# ---------- Cena e materiais ----------

def nova_cena(nome):
    """Sem interface: arquivo vazio. No Blender aberto: uma cena nova só para o item."""
    if bpy.app.background:
        bpy.ops.wm.read_homefile(use_empty=True, use_factory_startup=True)
    else:
        velha = bpy.data.scenes.get(nome)
        cena = bpy.data.scenes.new(nome + '-novo')
        bpy.context.window.scene = cena
        if velha:
            for o in list(velha.objects):
                bpy.data.objects.remove(o, do_unlink=True)
            bpy.data.scenes.remove(velha)
            bpy.data.orphans_purge(do_recursive=True)
        cena.name = nome
    bpy.context.scene.unit_settings.system = 'METRIC'
    return bpy.context.scene


def bsdf(mat):
    return next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')


def material(nome, cor, rugosidade=0.35, emissao=None, forca=0.0, especular=0.6):
    mat = bpy.data.materials.get(nome) or bpy.data.materials.new(nome)
    mat.use_nodes = True
    p = bsdf(mat)
    p.inputs['Base Color'].default_value = cor
    p.inputs['Roughness'].default_value = rugosidade
    p.inputs['Metallic'].default_value = 0.0
    if 'Specular IOR Level' in p.inputs:
        p.inputs['Specular IOR Level'].default_value = especular
    if emissao:
        p.inputs['Emission Color'].default_value = emissao
        p.inputs['Emission Strength'].default_value = forca
    return mat


def aplicar(obj, mat=None, suave=True):
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if suave:
        bpy.ops.object.shade_smooth()
    if mat:
        obj.data.materials.clear()
        obj.data.materials.append(mat)
    return obj


def esfera(raio, pos, escala=(1, 1, 1), mat=None, segmentos=24, aneis=16, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segmentos, ring_count=aneis, radius=raio,
                                         location=pos, rotation=rot)
    o = bpy.context.active_object
    o.scale = escala
    return aplicar(o, mat)


def cilindro(raio, altura, pos, mat, rot=(0, 0, 0), lados=16, raio_topo=None):
    if raio_topo is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=lados, radius=raio, depth=altura,
                                            location=pos, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=lados, radius1=raio, radius2=raio_topo,
                                        depth=altura, location=pos, rotation=rot)
    return aplicar(bpy.context.active_object, mat, suave=False)


def juntar(nome, objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    o = bpy.context.active_object
    o.name = nome
    o.data.name = nome
    # origem na base (aula 04), apoiada no chão
    zmin = min((o.matrix_world @ v.co).z for v in o.data.vertices)
    bpy.context.scene.cursor.location = (0, 0, zmin)
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    o.location = (0, 0, 0)
    return o


def salvar(nome, obj):
    bpy.ops.file.pack_all()
    cena = bpy.context.scene
    caminho = os.path.join(BLEND, nome + '.blend')
    if bpy.app.background:
        bpy.ops.wm.save_as_mainfile(filepath=caminho)
    else:
        bpy.data.libraries.write(caminho, {cena}, fake_user=True)
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.export_scene.gltf(filepath=os.path.join(GLB, nome + '.glb'), export_format='GLB',
                              use_selection=True, use_active_scene=True, export_yup=True, export_apply=True,
                              export_animations=False)
    tris = sum(len(p.vertices) - 2 for p in obj.data.polygons)
    print(f'[item] {nome}: {tris} triângulos -> {nome}.glb')


# ---------- Pelúcia de borracha: girafa ----------

def entre(p0, p1, r0, r1, mat, lados=8):
    """Tronco de cone (perna, pescoço, cauda) de p0 até p1."""
    p0, p1 = Vector(p0), Vector(p1)
    eixo = p1 - p0
    bpy.ops.mesh.primitive_cone_add(vertices=lados, radius1=r0, radius2=r1, depth=eixo.length,
                                    location=(p0 + p1) / 2)
    o = bpy.context.active_object
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(eixo.normalized())
    return aplicar(o, mat)


def mancha(centro, normal, raio, mat):
    """Mancha achatada encostada na superfície, virada para a normal."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=4, radius=raio, location=centro)
    o = bpy.context.active_object
    o.scale = (1.0, 0.8, 0.28)
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(Vector(normal).normalized())
    return aplicar(o, mat)


def girafa():
    """Girafa de borracha amarela com manchas marrons, 0,45 m, olhando para a frente
    (−Y no Blender, +Z no glTF)."""
    nova_cena('pelucia-girafa')
    amarelo = material('borracha-amarela', (1.0, 0.62, 0.1, 1), rugosidade=0.3)
    marrom = material('borracha-marrom', (0.32, 0.12, 0.03, 1), rugosidade=0.35)
    claro = material('borracha-creme', (1.0, 0.86, 0.6, 1), rugosidade=0.3)
    preto = material('olho', (0.01, 0.01, 0.02, 1), rugosidade=0.05, especular=1.0)
    brilho = material('brilho-olho', (1, 1, 1, 1), emissao=(1, 1, 1, 1), forca=1.0)

    partes = []
    # corpo deitado ao longo de Y
    cc, raios = Vector((0, 0.02, 0.2)), Vector((0.062, 0.1, 0.06))
    partes.append(esfera(1.0, cc, raios, amarelo, 22, 12))
    partes.append(esfera(0.045, (0, 0.0, 0.158), (1.0, 1.6, 0.5), claro, 16, 8))
    # pernas com cascos
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * 0.034, 0.02 + sy * 0.058
            partes.append(entre((x, y, 0.02), (x, y, 0.19), 0.019, 0.022, amarelo))
            partes.append(entre((x, y, 0.0), (x, y, 0.024), 0.021, 0.019, marrom))
    # pescoço comprido inclinado para a frente e cabeça
    base, topo = Vector((0, -0.055, 0.225)), Vector((0, -0.105, 0.42))
    partes.append(entre(base, topo, 0.036, 0.022, amarelo, lados=12))
    cab = Vector((0, -0.13, 0.44))
    partes.append(esfera(1.0, cab, (0.033, 0.048, 0.032), amarelo, 20, 12))
    partes.append(esfera(1.0, (0, -0.172, 0.432), (0.026, 0.026, 0.022), claro, 16, 10))
    for sx in (-1, 1):
        # narinas, olhos com reflexo, orelhas e ossicones
        partes.append(esfera(0.004, (sx * 0.01, -0.196, 0.437), mat=marrom, segmentos=8, aneis=6))
        partes.append(esfera(0.011, (sx * 0.026, -0.148, 0.452), (0.7, 1, 1.1), preto, 12, 8))
        partes.append(esfera(0.0035, (sx * 0.03, -0.156, 0.458), mat=brilho, segmentos=8, aneis=6))
        partes.append(esfera(1.0, (sx * 0.044, -0.115, 0.462), (0.022, 0.007, 0.011), amarelo, 12, 8,
                             rot=(0, sx * math.radians(-25), 0)))
        partes.append(entre((sx * 0.013, -0.12, 0.465), (sx * 0.017, -0.118, 0.5), 0.0055, 0.0045,
                            amarelo, lados=8))
        partes.append(esfera(0.009, (sx * 0.017, -0.118, 0.503), mat=marrom, segmentos=10, aneis=6))
    # crina e cauda com tufo
    partes.append(entre((0, -0.035, 0.255), (0, -0.088, 0.445), 0.008, 0.006, marrom, lados=6))
    partes.append(entre((0, 0.115, 0.22), (0, 0.15, 0.13), 0.005, 0.004, amarelo, lados=6))
    partes.append(esfera(0.012, (0, 0.152, 0.125), (0.8, 0.8, 1.4), marrom, 10, 6))

    # manchas no corpo: pontos na elipse, com a normal da elipse
    for az, el, r in ((20, 10, 0.022), (75, 30, 0.02), (120, 5, 0.024), (160, 35, 0.019),
                      (200, 8, 0.022), (250, 30, 0.02), (300, 5, 0.023), (340, 35, 0.018),
                      (90, -10, 0.018), (270, -10, 0.018), (0, 55, 0.017), (180, 60, 0.016)):
        a, e = math.radians(az), math.radians(el)
        d = Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)))
        ponto = cc + Vector((d.x * raios.x, d.y * raios.y, d.z * raios.z))
        normal = Vector((d.x / raios.x, d.y / raios.y, d.z / raios.z))
        partes.append(mancha(ponto, normal, r, marrom))
    # manchas no pescoço, alternando os lados
    eixo = (topo - base).normalized()
    for k, t in enumerate((0.15, 0.32, 0.5, 0.68, 0.84)):
        centro = base.lerp(topo, t)
        raio_pesc = 0.036 + (0.022 - 0.036) * t
        for lado in ((-1, 0), (1, 0.6)):
            ang = math.radians(90 * lado[0] + (30 if k % 2 else -30) + lado[1] * 20)
            d = Vector((math.sin(ang), -math.cos(ang) * 0.3, 0))
            d = (d - eixo * d.dot(eixo)).normalized()
            partes.append(mancha(centro + d * raio_pesc, d, 0.012 + 0.004 * (1 - t), marrom))

    obj = juntar('pelucia-girafa', partes)
    salvar('pelucia-girafa', obj)
    return obj


# ---------- Esfera-esponja com ponteiro ----------

def textura_esponja(nome, tam=1024):
    """Poros de esponja cinza com Voronoi + Noise, assados (bake Diffuse, só Color) num PNG."""
    cena = bpy.context.scene
    motor_antigo = cena.render.engine
    cena.render.engine = 'CYCLES'
    cena.cycles.samples = 1
    cena.cycles.use_denoising = False
    bpy.ops.mesh.primitive_plane_add(size=1)
    plano = bpy.context.active_object
    mat = bpy.data.materials.new('bake-esponja')
    mat.use_nodes = True
    plano.data.materials.append(mat)
    nos, links = mat.node_tree.nodes, mat.node_tree.links
    uv = nos.new('ShaderNodeTexCoord').outputs['UV']
    vor = nos.new('ShaderNodeTexVoronoi')
    vor.inputs['Scale'].default_value = 20.0
    vor.inputs['Randomness'].default_value = 1.0
    links.new(uv, vor.inputs['Vector'])
    vor2 = nos.new('ShaderNodeTexVoronoi')
    vor2.inputs['Scale'].default_value = 55.0
    links.new(uv, vor2.inputs['Vector'])
    ruido = nos.new('ShaderNodeTexNoise')
    ruido.inputs['Scale'].default_value = 18.0
    ruido.inputs['Detail'].default_value = 6.0
    links.new(uv, ruido.inputs['Vector'])
    # poros: perto do centro de cada célula fica escuro
    poros = nos.new('ShaderNodeMath')
    poros.operation = 'MULTIPLY'
    links.new(vor.outputs['Distance'], poros.inputs[0])
    links.new(vor2.outputs['Distance'], poros.inputs[1])
    rampa = nos.new('ShaderNodeValToRGB')
    el = rampa.color_ramp.elements
    el[0].position, el[0].color = 0.02, (0.05, 0.05, 0.055, 1)
    el[1].position, el[1].color = 0.2, (0.55, 0.55, 0.57, 1)
    links.new(poros.outputs[0], rampa.inputs[0])
    tom = nos.new('ShaderNodeValToRGB')
    t = tom.color_ramp.elements
    t[0].position, t[0].color = 0.35, (0.7, 0.7, 0.72, 1)
    t[1].position, t[1].color = 0.7, (1.0, 1.0, 1.0, 1)
    links.new(ruido.outputs['Fac'], tom.inputs[0])
    mix = nos.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.blend_type = 'MULTIPLY'
    mix.inputs[0].default_value = 1.0
    links.new(rampa.outputs[0], mix.inputs[6])
    links.new(tom.outputs[0], mix.inputs[7])
    links.new(mix.outputs[2], bsdf(mat).inputs['Base Color'])

    img = bpy.data.images.new(nome, tam, tam)
    alvo = nos.new('ShaderNodeTexImage')
    alvo.image = img
    for n in nos:
        n.select = False
    alvo.select = True
    nos.active = alvo
    bpy.ops.object.select_all(action='DESELECT')
    plano.select_set(True)
    bpy.context.view_layer.objects.active = plano
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, margin=0, use_clear=True)
    img.filepath_raw = os.path.join(TEX, nome + '.png')
    img.file_format = 'PNG'
    img.save()
    bpy.data.objects.remove(plano, do_unlink=True)
    bpy.data.materials.remove(mat)
    cena.render.engine = motor_antigo
    return img


def esfera_esponja():
    """Esfera de 0,24 m com cara de esponja cinza e um ponteiro (o vetor de estado) saindo do
    centro, inclinado como na esfera de Bloch."""
    nova_cena('esfera-esponja')
    img = textura_esponja('esponja')
    esponja = material('esponja', (1, 1, 1, 1), rugosidade=0.95, especular=0.2)
    tex = esponja.node_tree.nodes.new('ShaderNodeTexImage')
    tex.image = img
    esponja.node_tree.links.new(tex.outputs['Color'], bsdf(esponja).inputs['Base Color'])
    ponteiro = material('ponteiro-neon', (0.03, 0.9, 0.9, 1), rugosidade=0.3,
                        emissao=(0.03, 0.9, 0.9, 1), forca=2.5)
    ponta = material('ponta-magenta', (1.0, 0.15, 0.9, 1), rugosidade=0.3,
                     emissao=(1.0, 0.15, 0.9, 1), forca=2.5)

    R = 0.12
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=R, location=(0, 0, R))
    bola = bpy.context.active_object
    # superfície irregular de esponja: deslocamento pequeno por ruído
    texto = bpy.data.textures.new('irregular', type='CLOUDS')
    texto.noise_scale = 0.03
    desloc = bola.modifiers.new('irregular', 'DISPLACE')
    desloc.texture = texto
    desloc.strength = 0.008
    desloc.mid_level = 0.5
    bpy.ops.object.modifier_apply(modifier=desloc.name)
    bpy.ops.object.shade_smooth()
    bola.data.materials.append(esponja)
    # UV esférica para a textura de poros repetir sem costura visível
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.sphere_project()
    bpy.ops.object.mode_set(mode='OBJECT')

    # ponteiro: haste do centro até fora da esfera, com ponta em cone, inclinado 35°
    inclina, giro = math.radians(35), math.radians(30)
    comprimento = 0.2
    haste = cilindro(0.007, comprimento, (0, 0, comprimento / 2), ponteiro, lados=10)
    cabeca = cilindro(0.022, 0.05, (0, 0, comprimento + 0.025), ponta, lados=12, raio_topo=0.0)
    base = esfera(0.016, (0, 0, 0), mat=ponteiro, segmentos=12, aneis=8)
    # as peças foram feitas com o pé na origem; giram em volta dela e sobem até o centro da bola
    bpy.context.scene.cursor.location = (0, 0, 0)
    for o in (haste, cabeca, base):
        bpy.ops.object.select_all(action='DESELECT')
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
        o.rotation_euler = (inclina, 0, giro)
        aplicar(o, suave=False)
        o.location = (0, 0, R)
    obj = juntar('esfera-esponja', [bola, haste, cabeca, base])
    salvar('esfera-esponja', obj)
    return obj


girafa()
esfera_esponja()
