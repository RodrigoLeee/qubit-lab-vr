"""Porta de sala do Qubit Lab VR: moldura fixa e folha que sobe e some dentro da verga.

Gera porta-sala.blend com quatro acoes:
  fechado  - estado parado, porta fechada
  abrindo  - animacao de abrir (a folha sobe e some na verga)
  aberto   - estado parado, porta aberta
  fechando - animacao de fechar (a folha desce da verga)

A linha do tempo da cena toca o ciclo completo pela NLA para visualizacao.

Uso: blender --background --python porta-sala.py
"""
import os
import bpy
import bmesh

FPS = 30
ABRIR_QUADROS = 30      # 1,0 s
FECHAR_QUADROS = 30     # 1,0 s

# Dimensoes em metros (1 unidade = 1 m), Z para cima
VAO_L = 1.4      # largura do vao
VAO_A = 2.4      # altura do vao (base da verga)
MONT_L = 0.25    # largura dos montantes
VERGA_A = 0.35   # altura da verga
MOLD_P = 0.30    # profundidade da moldura
FOLHA_P = 0.08   # espessura da folha
FAIXA_A = 0.05   # altura de cada faixa de luz da folha
FAIXAS_Z = [0.35, 0.80, 1.25, 1.70, 2.15]  # base de cada faixa, com a porta fechada

CIANO = (0.0, 1.0, 1.0, 1.0)
MAGENTA = (1.0, 0.0, 1.0, 1.0)
ESCURO = (0.012, 0.027, 0.07, 1.0)   # proximo de #030712
FOLHA_COR = (0.03, 0.05, 0.10, 1.0)


def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def material(nome, base, emissao=None, forca=0.0, metal=0.6, rug=0.35):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = base
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rug
    if emissao:
        p.inputs["Emission Color"].default_value = emissao
        p.inputs["Emission Strength"].default_value = forca
    return m


def caixa(nome, centro, tamanho, mat, origem=None):
    """Caixa com centro e tamanho dados; 'origem' desloca o ponto de pivo do objeto."""
    me = bpy.data.meshes.new(nome)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= tamanho[0]
        v.co.y *= tamanho[1]
        v.co.z *= tamanho[2]
    piv = origem if origem is not None else centro
    desloc = [centro[i] - piv[i] for i in range(3)]
    for v in bm.verts:
        v.co.x += desloc[0]
        v.co.y += desloc[1]
        v.co.z += desloc[2]
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    ob = bpy.data.objects.new(nome, me)
    ob.location = piv
    bpy.context.scene.collection.objects.link(ob)
    return ob


def juntar(nome, objs):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    objs[0].name = nome
    objs[0].data.name = nome
    return objs[0]


def suave(t):
    """Aceleracao e desaceleracao suaves (smoothstep)."""
    return t * t * (3 - 2 * t)


def construir():
    m_mold = material("moldura", ESCURO, metal=0.8, rug=0.3)
    m_neon = material("neon-ciano", CIANO, CIANO, 6.0, metal=0.0, rug=0.5)
    m_folha = material("folha", FOLHA_COR, metal=0.7, rug=0.4)
    m_faixa = material("faixa-magenta", MAGENTA, MAGENTA, 5.0, metal=0.0, rug=0.5)

    raiz = bpy.data.objects.new("porta-sala", None)
    raiz.empty_display_type = "ARROWS"
    raiz.empty_display_size = 0.4
    bpy.context.scene.collection.objects.link(raiz)

    # Moldura: dois montantes e a verga
    mx = VAO_L / 2 + MONT_L / 2
    alt_total = VAO_A + VERGA_A
    partes = [
        caixa("mont-esq", (-mx, 0, alt_total / 2), (MONT_L, MOLD_P, alt_total), m_mold),
        caixa("mont-dir", (mx, 0, alt_total / 2), (MONT_L, MOLD_P, alt_total), m_mold),
        caixa("verga", (0, 0, VAO_A + VERGA_A / 2), (VAO_L, MOLD_P, VERGA_A), m_mold),
    ]
    # Filetes de neon contornando o vao, nas duas faces
    f = 0.03
    for y in (-(MOLD_P / 2), MOLD_P / 2):
        partes += [
            caixa("n", (-(VAO_L / 2 + f / 2), y, VAO_A / 2), (f, f, VAO_A), m_neon),
            caixa("n", (VAO_L / 2 + f / 2, y, VAO_A / 2), (f, f, VAO_A), m_neon),
            caixa("n", (0, y, VAO_A + f / 2), (VAO_L + 2 * f, f, f), m_neon),
        ]
    moldura = juntar("moldura", partes)
    # Leva a origem da moldura para o chao, no centro do vao, sem mover a malha
    desloc = moldura.location.copy()
    moldura.data.transform(__import__("mathutils").Matrix.Translation(desloc))
    moldura.location = (0, 0, 0)
    moldura.parent = raiz

    # Folha: pivo no topo do vao, para encolher para cima
    folha = caixa("folha", (0, 0, VAO_A / 2), (VAO_L, FOLHA_P, VAO_A), m_folha,
                  origem=(0, 0, VAO_A))
    folha.parent = raiz

    # Faixas de luz: pivo na base de cada faixa
    faixas = []
    for i, zb in enumerate(FAIXAS_Z):
        fx = caixa(f"faixa-{i + 1}", (0, 0, zb + FAIXA_A / 2),
                   (VAO_L - 0.12, FOLHA_P + 0.01, FAIXA_A), m_faixa, origem=(0, 0, zb))
        fx.parent = raiz
        faixas.append((fx, zb))

    return folha, faixas


def pose(folha, faixas, d):
    """Posiciona a folha com a base erguida em 'd' metros, recortando o que passa da verga."""
    def escala(sz):
        # Altura zero ainda deixa as faces de cima e de baixo visiveis; zera tudo
        return (1, 1, sz) if sz > 1e-4 else (0, 0, 0)

    folha.scale = escala(max(0.0, (VAO_A - d) / VAO_A))
    for fx, zb in faixas:
        base = zb + d
        vis_base = min(base, VAO_A)
        vis_topo = min(base + FAIXA_A, VAO_A)
        fx.location = (0, 0, vis_base)
        fx.scale = escala(max(0.0, (vis_topo - vis_base) / FAIXA_A))


def gravar_acao(nome, objs, folha, faixas, deslocamentos):
    acao = bpy.data.actions.new(nome)
    acao.use_fake_user = True
    for o in objs:
        o.animation_data_create()
        o.animation_data.action = acao
    for q, d in enumerate(deslocamentos):
        pose(folha, faixas, d)
        for o in objs:
            o.keyframe_insert("location", frame=q + 1)
            o.keyframe_insert("scale", frame=q + 1)
    for o in objs:
        o.animation_data.action = None
    return acao


def main():
    limpar()
    cena = bpy.context.scene
    cena.render.fps = FPS
    folha, faixas = construir()
    objs = [folha] + [fx for fx, _ in faixas]

    acoes = {
        "fechado": [0.0, 0.0],
        "abrindo": [VAO_A * suave(i / ABRIR_QUADROS) for i in range(ABRIR_QUADROS + 1)],
        "aberto": [VAO_A, VAO_A],
        "fechando": [VAO_A * (1 - suave(i / FECHAR_QUADROS)) for i in range(FECHAR_QUADROS + 1)],
    }
    gravadas = {n: gravar_acao(n, objs, folha, faixas, d) for n, d in acoes.items()}

    # Ciclo de demonstracao na NLA: fechado -> abrindo -> aberto -> fechando
    sequencia = [("fechado", 15), ("abrindo", None), ("aberto", 20), ("fechando", None)]
    for o in objs:
        trilha = o.animation_data.nla_tracks.new()
        trilha.name = "ciclo-demo"
        inicio = 1
        for nome, dur in sequencia:
            acao = gravadas[nome]
            strip = trilha.strips.new(nome, inicio, acao)
            slot = next((s for s in acao.slots if s.identifier.endswith(o.name)), None)
            if slot is not None:
                strip.action_slot = slot
            if dur is not None:
                strip.action_frame_end = strip.action_frame_start + 1
                strip.scale = dur
            inicio = int(strip.frame_end) + 1
            # marcador na timeline
        fim = inicio - 1
    inicio = 1
    for nome, _ in sequencia:
        st = objs[0].animation_data.nla_tracks[0].strips[nome]
        cena.timeline_markers.new(nome, frame=int(st.frame_start))
    cena.frame_start = 1
    cena.frame_end = fim
    pose(folha, faixas, 0.0)
    cena.frame_set(1)

    # Camera, luz e fundo para visualizar
    bpy.ops.object.camera_add(location=(3.2, -4.6, 1.9), rotation=(1.43, 0, 0.6))
    cena.camera = bpy.context.object
    mundo = bpy.data.worlds.new("noite")
    mundo.use_nodes = True
    mundo.node_tree.nodes["Background"].inputs[0].default_value = (0.005, 0.008, 0.02, 1)
    cena.world = mundo
    bpy.ops.object.light_add(type="AREA", location=(2, -3, 4))
    bpy.context.object.data.energy = 300
    bpy.ops.mesh.primitive_plane_add(size=8)
    chao = bpy.context.object
    chao.name = "chao-referencia"
    chao.data.materials.append(material("chao", (0.01, 0.015, 0.03, 1), metal=0.2, rug=0.6))

    saida = os.path.join(os.path.dirname(os.path.abspath(__file__)), "porta-sala.blend")
    bpy.ops.wm.save_as_mainfile(filepath=saida)
    print("SALVO", saida)


main()
