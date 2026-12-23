"""Piezas 3D de laboratorio y de partículas para las simulaciones (IonNom y ChromaNom, el mismo archivo en los dos).
Blender 5.x sin interfaz (pip install bpy numpy pillow):
    python3 herramientas/blender/piezas_lab.py <carpeta_salida> [pieza pieza …]
Cada pieza se modela, se renderiza con Cycles (fondo transparente, cámara ortográfica) y se recorta a su silueta.
Dos clases de pieza:
  · TEÑIBLE: material rojo puro con brillo blanco. Del render se separan dos capas: <pieza>-s.webp (sombra, gris) y
    <pieza>-b.webp (brillo, blanco con transparencia). r3d.js las tiñe en el navegador con el color exacto del sitio.
  · FIJA: <pieza>.webp con sus colores propios (vidrio, metal, llama…).
Las simulaciones siguen siendo interactivas: r3d.js dibuja estas piezas donde la simulación calcula."""
import bpy, bmesh, sys, os, math, random, tempfile
import numpy as np
from PIL import Image
from mathutils import Vector, noise

SAL = sys.argv[1]; SOLO = sys.argv[2:]
os.makedirs(SAL, exist_ok=True)
TMP = tempfile.mkdtemp()
bpy.ops.preferences.addon_enable(module='cycles')
PI = math.pi
PIEZAS = {}
def pieza(lado=256, tinte=False, inc=0, muestras=64, q=86):
    def d(f): PIEZAS[f.__name__] = (f, lado, tinte, inc, muestras, q); return f
    return d

# ── escena ──
def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.preferences.addon_enable(module='cycles')
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'
    s.render.film_transparent = True; s.cycles.use_denoising = True
    s.cycles.transparent_max_bounces = 24; s.cycles.max_bounces = 6
    s.view_settings.view_transform = 'Raw'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    def luz(pos, e, t):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = t; o = bpy.data.objects.new('l', l); o.location = pos
        o.rotation_euler = (-Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o)
    luz((-4, -5, 5), 330, 1.6); luz((5, -5, 1), 60, 4)
    return s

def liga(me, nombre='o', mat=None, suave=True):
    o = bpy.data.objects.new(nombre, me); bpy.context.scene.collection.objects.link(o)
    if mat: me.materials.append(mat)
    if suave and hasattr(me, 'polygons'):
        for p in me.polygons: p.use_smooth = True
    return o

def principled(col, rug=.35, metal=0., emis=0., alfa=1.):
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    if emis: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emis
    b.inputs['Alpha'].default_value = alfa
    return m
def hexa(h):  # sRGB → lineal
    return tuple(((int(h[i:i+2], 16) / 255 + .055) / 1.055) ** 2.4 for i in (1, 3, 5))
def tin(rug=.22): return principled((1, 0, 0), rug)
def acero(h='#aab4c0', rug=.28): return principled(hexa(h), rug, .85)
def plast(h, rug=.4): return principled(hexa(h), rug)

def vidrio(h='#5b7c96', fondo=.05, borde=.85, exp=2.6):
    """Vidrio legible sobre fondo claro y oscuro: transparente de frente y con el borde marcado, más un reflejo."""
    m = bpy.data.materials.new('v'); m.use_nodes = True; t = m.node_tree; N = t.nodes; L = t.links; N.clear()
    out = N.new('ShaderNodeOutputMaterial'); mix = N.new('ShaderNodeMixShader'); tr = N.new('ShaderNodeBsdfTransparent')
    em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (*hexa(h), 1)
    lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5
    p = N.new('ShaderNodeMath'); p.operation = 'POWER'; p.inputs[1].default_value = exp
    r = N.new('ShaderNodeMapRange'); r.inputs[3].default_value = fondo; r.inputs[4].default_value = borde
    gl = N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .08; add = N.new('ShaderNodeMixShader'); add.inputs[0].default_value = .07
    L.new(lw.outputs['Facing'], p.inputs[0]); L.new(p.outputs[0], r.inputs[0]); L.new(r.outputs[0], mix.inputs[0])
    L.new(tr.outputs[0], mix.inputs[1]); L.new(em.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], add.inputs[1]); L.new(gl.outputs[0], add.inputs[2]); L.new(add.outputs[0], out.inputs[0])
    return m

# ── formas ──
def torno(perfil, mat, n=96):
    bm = bmesh.new(); vs = [bm.verts.new((r, 0, z)) for r, z in perfil]; es = [bm.edges.new((a, b)) for a, b in zip(vs, vs[1:])]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * PI, steps=n, use_duplicate=False)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free(); return liga(me, mat=mat)
def curva(pf, k=8):
    """Perfil suave (Catmull-Rom) que pasa por los puntos dados."""
    P = [Vector(p) for p in pf]; P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; o = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for j in range(k):
            t = j / k; v = .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); o.append((max(0, v.x), v.y))
    return o + [tuple(P[-2])]
def esfera_(r, pos, mat, esc=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=40, radius=r); me = bpy.data.meshes.new('e'); bm.to_mesh(me); bm.free()
    o = liga(me, mat=mat); o.location = pos; o.scale = esc; return o
def cil(r, h, pos, mat, eje='z', bis=.03):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=72, radius1=r, radius2=r, depth=h); me = bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free()
    o = liga(me, mat=mat, suave=False); o.location = pos
    if eje == 'x': o.rotation_euler = (0, PI / 2, 0)
    if eje == 'y': o.rotation_euler = (PI / 2, 0, 0)
    bisel(o, bis); return o
def caja(dim, pos, mat, bis=.05, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=dim, verts=bm.verts); me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free()
    o = liga(me, mat=mat, suave=False); o.location = pos; o.rotation_euler = rot; bisel(o, bis); return o
def bisel(o, w):
    if w:
        m = o.modifiers.new('b', 'BEVEL'); m.width = w; m.segments = 5; m.limit_method = 'ANGLE'
        for p in o.data.polygons: p.use_smooth = True
        o.modifiers.new('n', 'WEIGHTED_NORMAL')
def tubo(pts, r, mat, tipo='BEZIER'):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 10; c.resolution_u = 24; c.use_fill_caps = True
    if tipo == 'POLY':
        s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
        for p, q in zip(s.points, pts): p.co = (*q, 1)
    else:
        s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
        for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    c.materials.append(mat); return liga(c, suave=False)
def aplicar(o):
    d = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(d)); o.modifiers.clear(); o.data = me; return o
def grumos(o, amp, esc, sem=0):
    for v in o.data.vertices:
        n = v.co.normalized(); v.co += n * amp * noise.fractal(v.co * esc + Vector((sem, sem * 2, 0)), 1., 2., 3)
def fundir(objs, voxel, suaviza=12):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.use_smooth_shade = True
    s = o.modifiers.new('s', 'SMOOTH'); s.iterations = suaviza; s.factor = .5
    mat = o.data.materials[0]; aplicar(o); o.data.materials.clear(); o.data.materials.append(mat)
    for p in o.data.polygons: p.use_smooth = True
    return o
def poligono(pts, grosor, mat, bis=.08):
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, 0, z)) for x, z in pts]); r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, grosor, 0), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); o = liga(me, mat=mat, suave=False); bisel(o, bis); return o

# ── partículas y uniones (teñibles) ──
@pieza(256, True)
def esfera(): esfera_(1, (0, 0, 0), tin(.2))
@pieza(128, True)
def vara(): cil(.5, 6, (0, 0, 0), tin(.25), 'x', 0)      # se usa solo el tramo central
@pieza(256, True)
def capsula():
    cil(1, 4, (0, 0, 0), tin(.3), 'x', 0); esfera_(1, (-2, 0, 0), tin(.3)); esfera_(1, (2, 0, 0), tin(.3))
@pieza(320, True)
def enzima():   # proteína globular con la hendidura del sitio activo a la derecha (medio ángulo 0,45 rad)
    random.seed(4); m = tin(.45); bl = [esfera_(.72, (0, 0, 0), m)]
    for k in range(26):
        a = .72 + (2 * PI - 1.44) * k / 25; bl.append(esfera_(random.uniform(.27, .36), (math.cos(a) * .7, random.uniform(-.25, .25), math.sin(a) * .7), m))
    o = fundir(bl, .045, 8)
    c = poligono([(-.05, 0), (1.6, .78), (1.6, -.78)], 4, m, 0); c.location.y = -2
    b = o.modifiers.new('b', 'BOOLEAN'); b.operation = 'DIFFERENCE'; b.object = c; b.solver = 'EXACT'
    aplicar(o); bpy.data.objects.remove(c); fundir([o], .035, 6)
@pieza(320, True)
def desnaturalizada():   # la misma proteína desplegada: una cadena sin forma definida
    random.seed(11); p = Vector((-.9, 0, .2)); pts = []
    for k in range(17):
        p = p + Vector((random.uniform(-.75, .75), random.uniform(-.2, .2), random.uniform(-.75, .75))); p = Vector((max(-1, min(1, p.x)), p.y, max(-.95, min(.95, p.z)))); pts.append(tuple(p))
    tubo(pts, .085, tin(.45))
@pieza(320, True)
def grumo():     # gota de grasa / polimerasa
    o = esfera_(1, (0, 0, 0), tin(.18)); grumos(o, .16, 1.1, 3)
@pieza(420, True)
def ribo_mayor():
    o = esfera_(1, (0, 0, 0), tin(.55), (1.15, .8, 1)); bpy.context.view_layer.update(); grumos(o, .2, 1.2, 7)
    c = caja((4, 4, 2), (0, 0, -1.25), tin(), 0); b = o.modifiers.new('b', 'BOOLEAN'); b.operation = 'DIFFERENCE'; b.object = c; aplicar(o); bpy.data.objects.remove(c); fundir([o], .05, 14)
@pieza(420, True)
def ribo_menor():
    o = esfera_(1, (0, 0, 0), tin(.55), (1.3, .7, .46)); bpy.context.view_layer.update(); grumos(o, .16, 1.2, 21); fundir([o], .05, 6)
@pieza(200, True)
def arnt(): poligono([(-.8, 0), (.8, 0), (.8, .55), (.5, 1.0), (.42, 1.9), (-.42, 1.9), (-.5, 1.0), (-.8, .55)], .5, tin(.4), .14)
@pieza(160, True)
def gota(): torno(curva([(0, 1.5), (.08, 1.3), (.24, .95), (.47, .5), (.6, .1), (.58, -.2), (.4, -.48), (0, -.6)]), tin(.12))
@pieza(300, True)
def barra(): caja((1, .3, 6), (0, 0, 0), tin(.3), .07)     # electrodo de metal
@pieza(200, True)
def placa(): caja((6, .8, .5), (0, 0, 0), tin(.35), .1)

# ── vidrio ──
def vaso_(r, h, pico=True):
    g = vidrio(); torno([(0, 0), (r * .86, 0), (r * .96, h * .015), (r, h * .06), (r, h * .96), (r * 1.05, h), (r * 1.05, h * 1.008), (r * .985, h * .975)], g)
@pieza(420, inc=7)
def vaso_alto(): vaso_(1, 2.7)
@pieza(420, inc=7)
def vaso(): vaso_(1, 2.02)
@pieza(520, inc=7)
def vaso_ancho(): vaso_(1, 1.2)
@pieza(420, inc=6)
def matraz(): torno([(0, 0), (.93, 0), (1, .06), (.98, .16), (.3, 1.62), (.28, 1.75), (.28, 2.35), (.34, 2.4), (.34, 2.44), (.27, 2.4)], vidrio())
@pieza(560, inc=3)
def bureta():
    torno([(.16, 0), (.16, 6), (.19, 6.03), (.15, 6.03)], vidrio(borde=.95, fondo=.08)); torno([(.16, 0), (.07, -.25), (.05, -.6), (.05, -.62), (.03, -1.25)], vidrio(borde=1, fondo=.25))
    cil(.11, .34, (0, 0, -.42), plast('#e2e8f0'), 'x'); caja((.1, .16, .42), (.24, 0, -.42), plast('#0f766e'), .04)
@pieza(420, inc=6)
def tubo_ensayo():
    pf = [(math.sin(a) * .5, .5 - math.cos(a) * .5) for a in [i * PI / 2 / 14 for i in range(15)]]
    torno(pf + [(.5, 4.1), (.57, 4.16), (.57, 4.22), (.48, 4.18)], vidrio(borde=.95))
@pieza(520)
def puente():
    p = [(-1.8, 0, -1.7), (-1.8, 0, -.5), (-1.74, 0, -.24), (-1.56, 0, -.06), (-1.3, 0, 0), (1.3, 0, 0), (1.56, 0, -.06), (1.74, 0, -.24), (1.8, 0, -.5), (1.8, 0, -1.7)]
    tubo(p, .13, plast('#fde68a', .5), 'POLY'); tubo(p, .2, vidrio('#7a6a3a', .1, .95), 'POLY')
    for x in (-1.8, 1.8): cil(.2, .16, (x, 0, -1.72), plast('#f8fafc'), 'z', .04)
@pieza(520)
def cilindro():   # cilindro acostado y abierto a la derecha
    o = torno([(0, 0), (.95, 0), (1, .04), (1, 3.1), (1.03, 3.12), (1.03, 3.2), (.98, 3.2)], vidrio(fondo=.03, exp=3.4)); o.rotation_euler = (0, PI / 2, 0)
    cil(1.04, .09, (.0, 0, 0), acero('#94a3b8'), 'x', .03)
@pieza(300)
def embolo():
    cil(1, .17, (0, 0, 0), acero('#8493a6', .25), 'x', .04); cil(1.01, .05, (0, 0, 0), plast('#1e293b', .6), 'x', .01)
@pieza(420, inc=4)
def tubo_crt():   # tubo de rayos catódicos (cuello a la izquierda, pantalla a la derecha)
    o = torno([(0, 0), (.42, 0), (.44, .04), (.44, 1.95), (1.0, 3.2), (1.85, 7.35), (1.86, 7.6), (1.82, 7.72), (0, 7.8)], vidrio('#8fb4d1', .05, .95, 2.8)); o.rotation_euler = (0, PI / 2, 0)

# ── aparatos ──
@pieza(260)
def voltimetro():
    cil(1, .4, (0, 0, 0), plast('#334155'), 'y', .1); cil(.85, .1, (0, -.21, 0), plast('#f8fafc', .5), 'y', .02)
    for x in (-.35, .35): cil(.09, .18, (x, -.05, -1.02), acero())
@pieza(420)
def marco():      # reactor / cámara: marco de acero con cuatro tornillos (9 porciones)
    a = acero('#9fb0c2', .3); W = 3; t = .2
    for z in (-1, 1): caja((2 * W * .5 + 2 * t, .4, t), (0, 0, z * (W * .5 + t / 2)), a, .05)
    for x in (-1, 1): caja((t, .4, W + .06), (x * (W * .5 + t / 2), 0, 0), a, .05)
    for x in (-1, 1):
        for z in (-1, 1): cil(.065, .1, (x * (W * .5 + .1), -.22, z * (W * .5 + .1)), acero('#5b6b7d'), 'y', .02)
@pieza(420)
def torre():      # columna de destilación en corte
    a = acero('#a7b4c3', .3)
    for x in (-1, 1): caja((.14, .8, 7.6), (x * 1.07, 0, 0), a, .05)
    for z, s in ((3.8, 1), (-3.8, -1)):
        o = esfera_(1.14, (0, .1, z), a, (1, .5, .34)); 
    for x in (-1, 1):
        for z in (-2.6, 0, 2.6): caja((.26, .9, .12), (x * 1.1, 0, z), acero('#6b7b8d'), .03)
@pieza(260, inc=5)
def horno():
    caja((2, 1.4, 1.9), (0, 0, 0), plast('#8f2d1f', .7), .12); caja((1.25, .1, .75), (0, -.68, -.38), plast('#1c1210', .6), .05)
    for k in range(5): 
        o = torno(curva([(0, .62), (.05, .5), (.14, .25), (.16, .08), (.1, 0), (0, 0)]), principled(hexa('#ff9a2e' if k % 2 else '#ffd24a'), .5, 0, 1.1)); o.location = (-.42 + k * .21, -.75, -.72); o.scale = (1, .5, .8 if k % 2 else 1.05)
    cil(.17, .8, (.6, .2, 1.25), acero('#7c8a99'))
@pieza(420)
def tanque():     # tanque acostado; el contenido se dibuja detrás
    torno_ = torno([(0, -2.3), (.5, -2.26), (.86, -2.12), (1, -1.9), (1, 1.9), (.86, 2.12), (.5, 2.26), (0, 2.3)], vidrio('#52667a', .06, .95, 2.2)); torno_.rotation_euler = (0, PI / 2, 0)
    for x in (-1.6, 1.6): cil(1.03, .1, (x, 0, 0), acero('#7c8a99'), 'x', .02)
@pieza(240, muestras=96)
def llama():
    def cap(esc, h, y, e):
        o = torno(curva([(0, 2.2), (.06, 1.95), (.2, 1.5), (.42, .95), (.52, .5), (.42, .14), (.2, 0), (0, -.02)]), None); o.scale = (esc, .3, esc * 1.02); o.location = (0, y, 0)
        m = bpy.data.materials.new('f'); m.use_nodes = True; t = m.node_tree; N = t.nodes; L = t.links; N.clear(); ou = N.new('ShaderNodeOutputMaterial'); mx = N.new('ShaderNodeMixShader'); tr = N.new('ShaderNodeBsdfTransparent'); em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (*hexa(h), 1)
        lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; r = N.new('ShaderNodeMapRange'); r.inputs[3].default_value = e; r.inputs[4].default_value = 0
        L.new(lw.outputs['Facing'], r.inputs[0]); L.new(r.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], ou.inputs[0]); o.data.materials.clear(); o.data.materials.append(m)
    cap(1, '#f97316', 0, .8); cap(.72, '#fbbf24', -.4, .95); cap(.42, '#fef3c7', -.8, 1)
@pieza(300)
def llama_azul():
    llama()
    cols = ['#2563eb', '#60a5fa', '#dbeafe']
    for m, h in zip([o.data.materials[0] for o in bpy.context.scene.objects if o.type == 'MESH'], cols):
        for n in m.node_tree.nodes:
            if n.type == 'EMISSION': n.inputs[0].default_value = (*hexa(h), 1)
@pieza(260, inc=6)
def mechero():
    torno([(0, 0), (.8, 0), (.82, .08), (.7, .2), (.25, .3), (.2, .34)], acero('#5f6f80')); cil(.17, 1.7, (0, 0, 1.15), acero('#b8a26a', .25)); cil(.23, .3, (0, 0, .62), acero('#8a7a4e'))
    cil(.08, .9, (.6, 0, .42), plast('#b45309', .6), 'x')
@pieza(300, inc=6)
def tripode():
    a = acero('#7b8a9b', .35)
    for x, y in ((-1, 0), (1, 0), (.1, .8)): tubo([(x * 1.15, y, 0), (x * .92, y * .8, 2.6)], .05, a, 'POLY')
    torno([(.9, 2.6), (1.02, 2.6), (1.02, 2.7), (.9, 2.7), (.9, 2.6)], a)
@pieza(260, True, inc=6)
def crisol(): torno([(0, 0), (.62, 0), (.68, .06), (1, 1.05), (1.03, 1.1), (.97, 1.12), (.93, 1.05), (.6, .2), (0, .16)], tin(.5))
def bombillo_(on):
    torno(curva([(.3, 0), (.32, .2), (.5, .55), (.72, .95), (.76, 1.35), (.62, 1.75), (.34, 1.98), (0, 2.05)]), principled(hexa('#ffe14d'), .3, 0, .55, .93) if on else vidrio('#7d8ea0', .12, .9, 2.))
    for k in range(4): cil(.31 - .012 * k, .1, (0, 0, -.06 - k * .12), acero('#9aa7b5'))
    cil(.14, .12, (0, 0, -.52), plast('#1e293b'))
    if not on:
        a = acero('#64748b'); tubo([(-.14, 0, 0), (-.2, 0, .9), (-.1, 0, 1.15), (0, 0, .98), (.1, 0, 1.15), (.2, 0, .9), (.14, 0, 0)], .022, a)
@pieza(240)
def bombillo_off(): bombillo_(0)
@pieza(240)
def bombillo_on(): bombillo_(1)
@pieza(240, inc=5)
def pila():
    cil(.55, 1.9, (0, 0, 0), plast('#1f2937')); cil(.555, .62, (0, 0, .65), plast('#d97706')); cil(.18, .16, (0, 0, 1.02), acero('#cbd5e1'))
@pieza(340)
def martillo():
    cil(.13, 3.4, (-1.7, 0, 0), plast('#a8672a', .5), 'x', .05); a = acero('#75859a', .22); caja((.62, .62, 1.0), (.1, 0, 0), a, .08); cil(.36, .3, (.1, 0, -.62), a); cil(.27, .4, (.1, 0, .62), a)
@pieza(240, inc=8)
def pesa(): torno([(0, 0), (.95, 0), (1, .05), (1, .8), (.95, .86), (.3, .9), (.18, 1.0), (.18, 1.15), (.34, 1.28), (.34, 1.42), (.2, 1.52), (0, 1.54)], acero('#8d7a3f', .25))
@pieza(420)
def tela():      # franja de tejido
    a, b = plast('#c4b5fd', .8), plast('#a996f3', .8); n = 26
    for k in range(n):
        for f in range(5): esfera_(.13, (k * .2 + (f % 2) * .1, 0, -f * .15), a if (k + f) % 2 else b, (1.05, .7, .8))
@pieza(180)
def sol(): esfera_(1, (0, 0, 0), principled(hexa('#fdd835'), .6, 0, .75))

# ── muestras del laboratorio de enlace ──
@pieza(260, inc=22)
def m_cubos():
    random.seed(2); m = principled((.88, .91, .95), .18)
    for x, z, y, s, r in ((-.75, 0, 0, .72, .3), (.25, 0, -.2, .82, -.35), (1.05, 0, .1, .55, .6), (-.2, .74, .1, .58, .9), (-1.25, 0, -.4, .42, 1.1), (.75, 0, -.75, .4, .2)): caja((s, s, s), (x, y, z + s / 2), m, .035, (0, 0, r))
@pieza(260, inc=22)
def m_azucar():
    random.seed(5); m = principled((.93, .92, .88), .15)
    for k in range(95):
        r = random.random() ** .6 * 1.25; a = random.random() * 6.3; s = random.uniform(.15, .25); caja((s, s * .7, s * 1.2), (math.cos(a) * r, math.sin(a) * r * .7, max(0, (1.2 - r) * .62 * random.random()) + s / 2), m, .02, (random.random() * 3, random.random() * 3, random.random() * 3))
@pieza(260, inc=22)
def m_granulos():
    random.seed(8); m = principled((.9, .91, .93), .55)
    for k in range(46):
        r = random.random() ** .6 * 1.2; a = random.random() * 6.3; s = random.uniform(.17, .27); esfera_(s, (math.cos(a) * r, math.sin(a) * r * .7, max(0, (1.1 - r) * .7 * random.random()) + s), m, (1, .9, .85))
@pieza(260, inc=14)
def m_alambre():
    pts = [(-1.1 + k * .0185 + .0, math.cos(k * .32) * .62, .7 + math.sin(k * .32) * .62) for k in range(118)]; tubo([(-1.5, .6, .1)] + pts + [(1.5, .6, .15)], .075, acero('#c8642c', .22), 'POLY')
@pieza(260, inc=30)
def m_lamina():
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=90, y_segments=70, size=1.2)
    for v in bm.verts: v.co.z = .22 * abs(noise.noise(v.co * 1.9)) + .13 * abs(noise.noise(v.co * 4.3 + Vector((3, 1, 0)))); v.co.x *= 1.15 + .06 * noise.noise(v.co * 3); v.co.y *= .8
    me = bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); liga(me, mat=acero('#c9d1da', .25), suave=False)
@pieza(240, inc=10)
def m_cera():
    torno([(0, 0), (.6, 0), (.62, .05), (.62, 1.7), (.58, 1.76), (.4, 1.7), (0, 1.66)], principled((.9, .87, .78), .45)); tubo([(0, 0, 1.6), (.02, 0, 1.85), (.08, 0, 2.02)], .035, plast('#292524', .9))
@pieza(260, inc=8)
def m_cuarzo():
    m = principled((.86, .9, .96), .08, 0, .12, .82)
    for x, y, h, r, t in ((0, 0, 2.1, .42, 0), (-.55, .1, 1.3, .28, .28), (.55, .1, 1.5, .3, -.25), (.25, -.3, .9, .22, -.12)):
        o = torno([(0, 0), (r, 0), (r, h * .74), (0, h)], m, 6)
        for p in o.data.polygons: p.use_smooth = False
        o.location = (x, y, 0); o.rotation_euler = (0, -t, .3)
@pieza(220, inc=20)
def m_hielo(): caja((1.2, 1.2, 1.2), (0, 0, .6), principled((.62, .83, .95), .1, 0, .12, .72), .14, (0, 0, .5))

# ── render y capas ──
def a_srgb(x): x = np.clip(x, 0, 1); return np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)
def render(nombre):
    f, lado, tinte, inc, mu, q = PIEZAS[nombre]; s = limpia(); f(); s.cycles.samples = mu
    bpy.context.view_layer.update(); d = bpy.context.evaluated_depsgraph_get(); e = math.radians(inc)
    ax, az = Vector((1, 0, 0)), Vector((0, math.sin(e), math.cos(e))); xs, zs = [], []
    for o in s.objects:
        if o.type in ('MESH', 'CURVE'):
            ev = o.evaluated_get(d); me = ev.to_mesh()
            for v in me.vertices: w = ev.matrix_world @ v.co; xs.append(w.dot(ax)); zs.append(w.dot(az))
    x0, x1, z0, z1 = min(xs), max(xs), min(zs), max(zs); m = .02 * max(x1 - x0, z1 - z0); W, H = x1 - x0 + 2 * m, z1 - z0 + 2 * m
    k = lado / max(W, H); s.render.resolution_x = max(8, round(W * k)); s.render.resolution_y = max(8, round(H * k)); s.render.resolution_percentage = 100
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(W, H); o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o
    o.location = ax * ((x0 + x1) / 2) + az * ((z0 + z1) / 2) + Vector((0, -math.cos(e), math.sin(e))) * 30; o.rotation_euler = (PI / 2 - e, 0, 0)
    s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_mode = 'RGBA'; ruta = os.path.join(TMP, nombre + '.exr'); s.render.filepath = ruta
    bpy.ops.render.render(write_still=True); im = bpy.data.images.load(ruta); w, h = im.size
    a = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[::-1]; al = a[..., 3]; ok = al > .02
    fil, col = np.where(ok.any(1))[0], np.where(ok.any(0))[0]; a = a[fil[0]:fil[-1] + 1, col[0]:col[-1] + 1]; al = np.clip(a[..., 3], 0, 1)
    rgb = a[..., :3] / np.maximum(al, 1e-3)[..., None]
    def guarda(c, alfa, suf=''):
        z = np.dstack([a_srgb(c) if suf != '-b' else c, alfa]); Image.fromarray((np.clip(z, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(os.path.join(SAL, nombre + suf + '.webp'), quality=q, method=6, alpha_quality=92)
    if tinte:
        br = np.clip(rgb[..., 1], 0, None); so = np.clip(rgb[..., 0] - br, 0, None); base = np.percentile(br[al > .9], 40); br = np.clip((br - base) * 1.15, 0, 1)
        ref = np.percentile(so[al > .9], 90); so = np.clip(so / ref, 0, 1) ** .85
        guarda(np.dstack([so] * 3), al, '-s'); guarda(np.ones(so.shape + (3,)), np.clip(br, 0, .95) ** .8 * al, '-b')
    else: guarda(rgb, al)
    print('PIEZA', nombre, a.shape[1], 'x', a.shape[0], flush=True)

for n in (SOLO or PIEZAS): render(n)
