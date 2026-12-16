"""Modela a porta neon, o pedestal do qubit e a bancada de experimentos no Blender.

Uso (na raiz do repositório):
  blender -b -P assets-fonte/scripts/modelos.py
ou enviado pelo MCP for Blender (aula 05) para o Blender aberto: cada modelo é montado
numa cena nova, sem mexer na cena que estiver aberta.

Antes, gere as texturas com assets-fonte/scripts/texturas_blender.py.
Gera os .blend em assets-fonte/blender/ (com as texturas embutidas) e exporta os .glb
para jogo/assets/models/ pelo exportador glTF do Blender.
Unidades em metros; no Blender Z é para cima e a frente do modelo é -Y
(no glTF, Y para cima e frente em +Z).
"""
import math
import os

import bmesh
import bpy
from mathutils import Vector

try:
    RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
except NameError:  # código enviado pelo MCP for Blender, sem __file__
    RAIZ = os.path.expanduser(os.path.join('~', 'Documents', 'GitHub', 'qubit-lab'))
TEX = os.path.join(RAIZ, 'assets-fonte', 'texturas')
BLEND = os.path.join(RAIZ, 'assets-fonte', 'blender')
GLB = os.path.join(RAIZ, 'jogo', 'assets', 'models')
os.makedirs(BLEND, exist_ok=True)

CIANO = (0.027, 0.89, 0.89, 1)      # #2EF2F2 em linear
MAGENTA = (1.0, 0.147, 0.89, 1)     # #FF6BF2 em linear


# ---------- Materiais ----------

def imagem(nome, cor=True):
    img = bpy.data.images.load(os.path.join(TEX, nome), check_existing=True)
    img.colorspace_settings.name = 'sRGB' if cor else 'Non-Color'
    return img


MATERIAIS = {}


def material(nome, cor=None, textura=None, emissao=None, forca=1.0, cor_emissao=None,
             rugosidade=0.55, metalico=0.3, alfa=None, dupla_face=False):
    MATERIAIS[nome] = dict(cor=cor, textura=textura, emissao=emissao, forca=forca,
                           cor_emissao=cor_emissao, rugosidade=rugosidade, metalico=metalico,
                           alfa=alfa, dupla_face=dupla_face)
    m = bpy.data.materials.new(nome)
    try:
        m.use_nodes = True
    except Exception:
        pass
    nos, links = m.node_tree.nodes, m.node_tree.links
    p = next(n for n in nos if n.type == 'BSDF_PRINCIPLED')
    p.inputs['Roughness'].default_value = rugosidade
    p.inputs['Metallic'].default_value = metalico
    if cor:
        p.inputs['Base Color'].default_value = cor
    if textura:
        t = nos.new('ShaderNodeTexImage')
        t.image = imagem(textura)
        links.new(t.outputs['Color'], p.inputs['Base Color'])
        if alfa:
            links.new(t.outputs['Alpha'], p.inputs['Alpha'])
    if emissao:
        e = nos.new('ShaderNodeTexImage')
        e.image = imagem(emissao)
        links.new(e.outputs['Color'], p.inputs['Emission Color'])
        p.inputs['Emission Strength'].default_value = forca
    elif cor_emissao:
        p.inputs['Emission Color'].default_value = cor_emissao
        p.inputs['Emission Strength'].default_value = forca
    if alfa:
        m.surface_render_method = 'BLENDED'
    m.use_backface_culling = not dupla_face
    return m


def neon(cor=CIANO, nome='neon-ciano'):
    return material(nome, cor=cor, cor_emissao=cor, forca=1.6, rugosidade=0.3, metalico=0.0)


# ---------- Geometria ----------

def ativar(obj):
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def finalizar(obj, mat, chanfro=0.0, uv=None):
    """Aplica transformações, chanfro opcional, sombreamento plano, UV em cubo e material."""
    ativar(obj)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if chanfro:
        mod = obj.modifiers.new('chanfro', 'BEVEL')
        mod.width = chanfro
        mod.segments = 1
        mod.limit_method = 'ANGLE'
        bpy.ops.object.modifier_apply(modifier=mod.name)
    for p in obj.data.polygons:
        p.use_smooth = False
    if uv:
        uv_cubo(obj, uv)
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return obj


def uv_cubo(obj, tamanho):
    """Projeção em cubo: cada face usa o par de eixos perpendicular à sua normal."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    camada = bm.loops.layers.uv.verify()
    origem = obj.location
    for f in bm.faces:
        n = f.normal
        eixo = max(range(3), key=lambda i: abs(n[i]))
        for loop in f.loops:
            c = loop.vert.co + origem
            if eixo == 0:
                u, v = c.y, c.z
            elif eixo == 1:
                u, v = c.x, c.z
            else:
                u, v = c.x, c.y
            loop[camada].uv = (u / tamanho, v / tamanho)
    bm.to_mesh(obj.data)
    bm.free()
    # mesmo nome em todas as peças: ao juntar, nomes diferentes virariam mapas UV separados
    # e parte do modelo ficaria sem textura no .glb
    obj.data.uv_layers[0].name = 'UVMap'


def caixa(tam, pos, mat, rot=(0, 0, 0), chanfro=0.0, uv=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos, rotation=rot)
    obj = bpy.context.active_object
    obj.scale = tam
    return finalizar(obj, mat, chanfro, uv)


def prisma(lados, r1, r2, altura, z, mat, giro=0.0, chanfro=0.0, uv=None):
    """Prisma ou tronco de pirâmide de base poligonal, com a base em z."""
    bpy.ops.mesh.primitive_cone_add(vertices=lados, radius1=r1, radius2=r2, depth=altura,
                                    location=(0, 0, z + altura / 2), rotation=(0, 0, giro))
    return finalizar(bpy.context.active_object, mat, chanfro, uv)


def anel_poligonal(lados, raio, z, espessura, mat, giro=0.0):
    """Anel de luz com lados retos, feito de barras finas."""
    partes = []
    for i in range(lados):
        a0 = giro + 2 * math.pi * i / lados
        a1 = giro + 2 * math.pi * (i + 1) / lados
        p0 = Vector((raio * math.cos(a0), raio * math.sin(a0), z))
        p1 = Vector((raio * math.cos(a1), raio * math.sin(a1), z))
        meio = (p0 + p1) / 2
        comp = (p1 - p0).length + espessura
        ang = math.atan2(p1.y - p0.y, p1.x - p0.x)
        partes.append(caixa((comp, espessura, espessura), meio, mat, rot=(0, 0, ang)))
    return partes


def placa(larg, alt, pos, mat, rot=(math.pi / 2, 0, 0)):
    """Plano com UV de 0 a 1 (para texturas que não repetem)."""
    bpy.ops.mesh.primitive_plane_add(size=1, location=pos, rotation=rot)
    obj = bpy.context.active_object
    obj.scale = (larg, alt, 1)
    return finalizar(obj, mat)


def perfil_extrudado(pontos_yz, x0, largura, mat, chanfro=0.0, uv=None):
    """Extruda um polígono do plano YZ ao longo de X (pernas da bancada)."""
    malha = bpy.data.meshes.new('perfil')
    obj = bpy.data.objects.new('perfil', malha)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    verts = [bm.verts.new((x0, y, z)) for y, z in pontos_yz]
    face = bm.faces.new(verts)
    ext = bmesh.ops.extrude_face_region(bm, geom=[face])
    novos = [g for g in ext['geom'] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=novos, vec=(largura, 0, 0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(malha)
    bm.free()
    return finalizar(obj, mat, chanfro, uv)


def extrudar(pontos, plano, inicio, espessura, mat, chanfro=0.0, uv=None):
    """Extruda um polígono 2D. plano 'XZ' (pontos x, z; ao longo de Y),
    'YZ' (y, z; ao longo de X) ou 'XY' (x, y; ao longo de Z)."""
    def p3(a, b, c):
        return {'XZ': (a, c, b), 'YZ': (c, a, b), 'XY': (a, b, c)}[plano]
    eixo = {'XZ': (0, 1, 0), 'YZ': (1, 0, 0), 'XY': (0, 0, 1)}[plano]
    malha = bpy.data.meshes.new('peca')
    obj = bpy.data.objects.new('peca', malha)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    face = bm.faces.new([bm.verts.new(p3(a, b, inicio)) for a, b in pontos])
    ext = bmesh.ops.extrude_face_region(bm, geom=[face])
    novos = [g for g in ext['geom'] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=novos, vec=Vector(eixo) * espessura)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(malha)
    bm.free()
    return finalizar(obj, mat, chanfro, uv)


def barra(p0, p1, mat, e=0.025):
    """Filete de seção quadrada entre dois pontos."""
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    rot = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_euler()
    return caixa((e, e, d.length + e), (p0 + p1) / 2, mat, rot=rot)


def contorno(pontos, mat, e=0.025, fechado=False):
    pts = list(pontos) + ([pontos[0]] if fechado else [])
    return [barra(a, b, mat, e) for a, b in zip(pts, pts[1:])]


def girar_z(obj, angulo):
    obj.rotation_euler = (0, 0, angulo)
    ativar(obj)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    return obj


def plano_poligono(pontos_xz, y, mat):
    """Face plana no plano XZ, com UV pelos limites do polígono (campo da porta)."""
    malha = bpy.data.meshes.new('campo')
    obj = bpy.data.objects.new('campo', malha)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    face = bm.faces.new([bm.verts.new((x, y, z)) for x, z in pontos_xz])
    camada = bm.loops.layers.uv.verify()
    xs = [x for x, _ in pontos_xz]
    zs = [z for _, z in pontos_xz]
    for loop in face.loops:
        c = loop.vert.co
        loop[camada].uv = ((c.x - min(xs)) / (max(xs) - min(xs)), (c.z - min(zs)) / (max(zs) - min(zs)))
    bm.to_mesh(malha)
    bm.free()
    return finalizar(obj, mat)


def juntar(nome, objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    obj = bpy.context.active_object
    obj.name = nome
    obj.data.name = nome
    return obj


def exportar(nome, partes=None, depois=None):
    """Junta as peças em nós (menos chamadas de desenho), salva o .blend e exporta o .glb.

    partes: lista de (nome do nó, objetos, pivô em coordenadas do Blender). Sem partes,
    o modelo inteiro vira um nó só, com o pivô no chão.
    """
    if partes is None:
        partes = [(nome, [o for o in bpy.context.scene.objects if o.type == 'MESH'], (0, 0, 0))]
    nos = []
    for n, objs, pivo in partes:
        obj = juntar(n, objs)
        bpy.context.scene.cursor.location = pivo
        ativar(obj)
        bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
        nos.append(obj)
    bpy.context.scene.cursor.location = (0, 0, 0)
    if depois:
        depois({o.name: o for o in nos})
    tri = sum(len(p.vertices) - 2 for o in nos for p in o.data.polygons)
    print(f'[modelo] {nome}: {len(nos)} nós, {tri} triângulos')

    caminho = os.path.join(BLEND, nome + '.blend')
    if bpy.app.background:
        bpy.ops.file.pack_all()  # texturas dentro do .blend
        bpy.ops.wm.save_as_mainfile(filepath=caminho)
    else:
        # Blender aberto (MCP): grava só a cena deste modelo, sem trocar o arquivo aberto
        for img in bpy.data.images:
            if img.filepath and not img.packed_file:
                img.pack()
        cena = bpy.context.scene
        cena.use_fake_user = True
        bpy.data.libraries.write(caminho, {cena}, fake_user=True)
    bpy.ops.object.select_all(action='SELECT')
    try:
        os.makedirs(GLB, exist_ok=True)
        bpy.ops.export_scene.gltf(filepath=os.path.join(GLB, nome + '.glb'), export_format='GLB',
                                  use_selection=True, use_active_scene=True, export_yup=True, export_apply=True,
                                  export_animations=True, export_animation_mode='ACTIONS')
        print(f'[glb] {nome}.glb exportado')
    except RuntimeError as erro:
        print(f'[glb] {nome}.glb NAO exportado: {str(erro).splitlines()[-1]}')
        if os.path.isdir(GLB) and not os.listdir(GLB):
            os.removedirs(GLB)


def novo_arquivo(nome):
    """Sem interface: arquivo vazio. No Blender aberto (MCP): uma cena nova para o modelo."""
    if bpy.app.background:
        bpy.ops.wm.read_homefile(use_empty=True, use_factory_startup=True)
    else:
        antiga = bpy.data.scenes.get(nome)
        cena = bpy.data.scenes.new(nome + '-novo')
        bpy.context.window.scene = cena
        if antiga:  # refaz o modelo: troca a cena da versão anterior
            for obj in list(antiga.objects):
                bpy.data.objects.remove(obj, do_unlink=True)
            bpy.data.scenes.remove(antiga)
        cena.name = nome
    bpy.context.scene.unit_settings.system = 'METRIC'


# Estilo: futurista e facetado. Low-poly com sombreamento plano, ângulos de 45° e
# hexágonos, peças que parecem flutuar e filetes de luz nas arestas.

# ---------- Porta neon ----------

def porta():
    """Portal facetado: vão com cantos de cima cortados em 45°, batentes inclinados e
    coroa trapezoidal para a placa. A folha sobe para dentro da verga (actions 'Abrir'
    e 'Fechar'), como em porta-sala.blend.

    Nós do .glb: 'moldura' (fixa), 'folha' (pivô no topo do vão) e 'campo'.
    """
    novo_arquivo('porta-neon')
    metal = material('metal-painel', textura='metal-painel.png', emissao='metal-painel-emissao.png',
                     forca=1.2, rugosidade=0.45, metalico=0.6)
    chapa = material('folha', textura='metal-painel.png', rugosidade=0.4, metalico=0.7)
    luz = neon()
    rosa = neon(MAGENTA, 'neon-magenta')
    energia = material('campo-porta', textura='campo-porta.png', emissao='campo-porta.png', forca=1.0,
                       alfa=True, dupla_face=True, metalico=0.0)

    A = 2.4                     # altura do vão (topo, onde a folha se recolhe)
    prof = 0.3
    vao = [(-0.7, 0), (0.7, 0), (0.7, 2.05), (0.35, A), (-0.35, A), (-0.7, 2.05)]

    def novos(antes):
        return [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.name not in antes]

    # moldura: batentes inclinados, verga, coroa e soleira
    antes = {o.name for o in bpy.context.scene.objects}
    esquerda = [(-1.05, 0), (-0.7, 0), (-0.7, 2.05), (-0.35, A), (-0.35, 2.72), (-0.6, 2.72), (-0.92, 2.35)]
    direita = [(-x, z) for x, z in reversed(esquerda)]
    for lado in (esquerda, direita):
        extrudar(lado, 'XZ', -prof / 2, prof, metal, chanfro=0.02, uv=1.0)
    extrudar([(-0.35, A), (0.35, A), (0.35, 2.72), (-0.35, 2.72)], 'XZ', -prof / 2, prof, metal,
             chanfro=0.02, uv=1.0)
    coroa = [(-0.6, 2.72), (0.6, 2.72), (0.42, 2.98), (-0.42, 2.98)]
    extrudar(coroa, 'XZ', -0.09, 0.18, metal, chanfro=0.015, uv=1.0)
    extrudar([(-1.2, -0.28), (1.2, -0.28), (1.2, 0.28), (-1.2, 0.28)], 'XY', 0, 0.03, metal,
             chanfro=0.008, uv=1.0)

    # filetes: contorno do vão nas duas faces, arestas de fora, coroa e soleira
    e = 0.028
    borda_vao = [(-0.7, 0.03), (-0.7, 2.05), (-0.35, A), (0.35, A), (0.7, 2.05), (0.7, 0.03)]
    for y in (-prof / 2, prof / 2):
        contorno([(x, y, z) for x, z in borda_vao], luz, e)
    for s in (-1, 1):
        contorno([(s * 1.05, -prof / 2, 0.03), (s * 0.92, -prof / 2, 2.35), (s * 0.6, -prof / 2, 2.72)], luz, e)
    contorno([(x, -0.09, z) for x, z in coroa], luz, 0.022, fechado=True)
    barra((-1.2, -0.28, 0.03), (1.2, -0.28, 0.03), luz, 0.022)
    # detalhes magenta nos batentes
    for s in (-1, 1):
        barra((s * 0.88, -prof / 2 - 0.005, 0.5), (s * 0.85, -prof / 2 - 0.005, 1.1), rosa, 0.03)
    moldura = novos(antes)

    # folha: mesmo contorno do vão, faixas magenta e um chevron no topo
    antes = {o.name for o in bpy.context.scene.objects}
    extrudar(vao, 'XZ', -0.04, 0.08, chapa, chanfro=0.008, uv=1.4)
    for zb in (0.35, 0.8, 1.25, 1.7):
        caixa((1.28, 0.09, 0.05), (0, 0, zb + 0.025), rosa)
    for y in (-0.045, 0.045):
        contorno([(-0.45, y, 1.98), (0, y, 2.22), (0.45, y, 1.98)], rosa, 0.035)
    folha = novos(antes)

    # campo de energia no formato do vão
    antes = {o.name for o in bpy.context.scene.objects}
    plano_poligono(vao, 0, energia)
    campo = novos(antes)

    def animar(nos):
        """Actions 'Abrir' e 'Fechar' na folha (aula 05: keyframes e nome da action).

        A folha encolhe em Z a partir da origem, no topo do vão, e some dentro da verga.
        No A-Frame: animation-mixer="clip: Abrir; loop: once; clampWhenFinished: true".
        """
        f = nos['folha']
        cena = bpy.context.scene
        cena.render.fps = 30
        for nome_acao, de, para in (('Abrir', 1.0, 0.001), ('Fechar', 0.001, 1.0)):
            f.animation_data_clear()
            f.scale = (1, 1, de)
            f.keyframe_insert('scale', frame=1)
            f.scale = (1, 1, para)
            f.keyframe_insert('scale', frame=24)
            acao = f.animation_data.action
            acao.name = nome_acao
            acao.use_fake_user = True  # guardada no .blend sem ficar ativa
            f.animation_data.action = None
        f.scale = (1, 1, 1)
        cena.frame_start, cena.frame_end = 1, 24

    exportar('porta-neon', [('moldura', moldura, (0, 0, 0)),
                            ('folha', folha, (0, 0, A)),
                            ('campo', campo, (0, 0, 0))], depois=animar)


# ---------- Pedestal do qubit ----------

def pedestal():
    """Pedestal hexagonal com 0,91 m: base, estágio flutuante, núcleo com três aletas,
    halo de luz segmentado e berço invertido. O qubit flutua 10 cm acima do topo."""
    novo_arquivo('pedestal-qubit')
    metal = material('metal-painel', textura='metal-painel.png', emissao='metal-painel-emissao.png',
                     forca=1.0, rugosidade=0.4, metalico=0.7)
    luz = neon()
    rosa = neon(MAGENTA, 'neon-magenta')
    seis = math.pi / 6

    # base hexagonal e estágio que flutua 3 cm acima dela
    prisma(6, 0.32, 0.26, 0.07, 0.0, metal, chanfro=0.01, uv=0.6)
    anel_poligonal(6, 0.265, 0.07, 0.014, luz)
    anel_poligonal(6, 0.17, 0.085, 0.012, rosa, giro=seis)
    prisma(6, 0.2, 0.15, 0.1, 0.1, metal, giro=seis, chanfro=0.008, uv=0.6)

    # núcleo hexagonal afinando para cima
    z0, z1, r0, r1 = 0.2, 0.74, 0.11, 0.085
    prisma(6, r0, r1, z1 - z0, z0, metal, uv=0.6)

    # três aletas e o filete de luz na borda de cada uma
    perfil = [(0.07, 0.14), (0.24, 0.2), (0.27, 0.3), (0.17, 0.66), (0.07, 0.76)]
    borda = [(0.245, 0.2), (0.275, 0.3), (0.175, 0.66)]
    for k in range(3):
        ang = math.radians(30 + 120 * k)
        aleta = extrudar(perfil, 'YZ', -0.015, 0.03, metal, chanfro=0.006, uv=0.6)
        girar_z(aleta, ang - math.pi / 2)
        pts = [(r * math.cos(ang), r * math.sin(ang), z) for r, z in borda]
        contorno(pts, luz, 0.014)

    # filetes no núcleo, entre as aletas
    inclina = math.atan((r0 - r1) / (z1 - z0))
    for k in range(3):
        a = math.radians(90 + 120 * k)
        ap = (r0 + r1) / 2 * math.cos(seis) + 0.004
        caixa((0.008, 0.02, z1 - z0 - 0.1), (ap * math.cos(a), ap * math.sin(a), (z0 + z1) / 2),
              luz, rot=(0, -inclina, a))

    # halo segmentado flutuando em volta das aletas
    for k in range(6):  # hexágono com aberturas nos cantos, por onde passam as aletas
        v0 = Vector((0.31 * math.cos(math.radians(60 * k + 30)), 0.31 * math.sin(math.radians(60 * k + 30)), 0.48))
        v1 = Vector((0.31 * math.cos(math.radians(60 * k + 90)), 0.31 * math.sin(math.radians(60 * k + 90)), 0.48))
        barra(v0.lerp(v1, 0.1), v0.lerp(v1, 0.9), luz, 0.014)

    # berço invertido, prato do topo e o anel onde o qubit se apoia
    prisma(6, 0.1, 0.22, 0.12, z1, metal, giro=seis, chanfro=0.008, uv=0.6)
    prisma(6, 0.24, 0.24, 0.035, 0.86, metal, chanfro=0.008, uv=0.6)
    anel_poligonal(6, 0.245, 0.895, 0.014, luz)
    anel_poligonal(6, 0.14, 0.9, 0.012, luz, giro=seis)
    anel_poligonal(6, 0.225, 0.8, 0.012, rosa, giro=seis)
    exportar('pedestal-qubit')


# ---------- Bancada de experimentos ----------

def bancada():
    """Bancada de 3,4 × 0,7 m com tampo facetado, tampo inferior recuado com luz magenta,
    pernas em lâmina e console inclinado com o painel de circuito."""
    novo_arquivo('bancada-experimentos')
    metal = material('metal-painel', textura='metal-painel.png', emissao='metal-painel-emissao.png',
                     forca=1.0, rugosidade=0.45, metalico=0.6)
    circuito = material('circuito', textura='circuito.png', emissao='circuito-emissao.png',
                        forca=1.3, rugosidade=0.5, metalico=0.2)
    luz = neon()
    rosa = neon(MAGENTA, 'neon-magenta')

    H = 0.8
    tampo = [(-1.55, -0.35), (1.55, -0.35), (1.7, -0.2), (1.7, 0.35), (-1.7, 0.35), (-1.7, -0.2)]
    extrudar(tampo, 'XY', H - 0.06, 0.06, metal, chanfro=0.01, uv=1.0)
    recuo = [(x * 0.96, y * 0.86) for x, y in tampo]
    extrudar(recuo, 'XY', H - 0.1, 0.04, metal, uv=1.0)
    contorno([(x, y, H - 0.095) for x, y in recuo], rosa, 0.016, fechado=True)
    contorno([(x, y, H) for x, y in tampo], luz, 0.02, fechado=True)

    # pernas em lâmina, com filete na aresta da frente
    perna = [(-0.32, H - 0.1), (0.3, H - 0.1), (0.22, 0.08), (0.12, 0.0), (-0.08, 0.0), (-0.18, 0.08)]
    for s in (-1, 1):
        x = s * 1.45
        extrudar(perna, 'YZ', x - 0.04, 0.08, metal, chanfro=0.008, uv=1.0)
        barra((x, -0.185, 0.08), (x, -0.325, H - 0.1), luz, 0.02)

    # console inclinado com o painel de circuito, e travessa perto do chão
    inclinacao = math.radians(70)
    caixa((3.0, 0.04, 0.3), (0, -0.25, 0.56), metal, rot=(inclinacao - math.pi / 2, 0, 0), uv=1.0)
    placa(2.9, 0.26, (0, -0.272, 0.564), circuito, rot=(inclinacao, 0, 0))
    caixa((2.9, 0.06, 0.06), (0, 0.08, 0.14), metal, chanfro=0.01, uv=1.0)
    barra((-1.45, 0.045, 0.14), (1.45, 0.045, 0.14), luz, 0.018)
    exportar('bancada-experimentos')


porta()
pedestal()
bancada()
