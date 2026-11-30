"""Orbitales para la explicación de la hibridación del carbono (Blender 4.x, sin interfaz).
Uso:  blender -b -P herramientas/blender/hibridacion.py -- hib3d-datos.js
Cada orbital es una superficie de revolución sobre el eje +z calculada con la función angular real:
   s: 1 ·· p: √3·cosθ ·· sp^n: (1 + √(3n)·cosθ)/√(1+n)   (n = 1, 2, 3 para sp, sp², sp³)
Se dibuja r = L·(|f(θ)|/|f(0)|)³ (la forma «de lóbulo» de los libros: angosta en el núcleo y redondeada en la punta). Cada fase (+/−) es una parte distinta.
También se exportan el huso del enlace σ y el lóbulo de una nube π. Malla densa sin subdivisión (liviana para el celular)."""
import bpy, bmesh, math, json, base64, struct, sys
SALIDA = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else 'hib3d-datos.js'
ORB = {}

def fun(tipo, th):
    c = math.cos(th)
    if tipo == 's': return 1.0
    if tipo == 'p': return math.sqrt(3) * c
    n = {'sp': 1, 'sp2': 2, 'sp3': 3}[tipo]
    return (1 + math.sqrt(3 * n) * c) / math.sqrt(1 + n)

def raiz_nodo(tipo):
    if tipo == 'p': return math.pi / 2
    n = {'sp': 1, 'sp2': 2, 'sp3': 3}[tipo]
    return math.acos(-1 / math.sqrt(3 * n))

def region(tipo, L, positiva, N=44, M=36):
    """Superficie de revolución de una fase. Devuelve (V, F)."""
    f0 = abs(fun(tipo, 0)); th0 = raiz_nodo(tipo)
    a, b = (0.0, th0) if positiva else (th0, math.pi)
    bm = bmesh.new(); filas = []
    for i in range(N + 1):
        th = a + (b - a) * i / N
        r = L * (abs(fun(tipo, th)) / f0) ** 3
        fila = []
        for j in range(M):
            ph = 2 * math.pi * j / M
            fila.append(bm.verts.new((r * math.sin(th) * math.cos(ph), r * math.sin(th) * math.sin(ph), r * math.cos(th))))
        filas.append(fila)
    for i in range(N):
        for j in range(M):
            bm.faces.new((filas[i][j], filas[i][(j + 1) % M], filas[i + 1][(j + 1) % M], filas[i + 1][j]))
    return bm

def a_malla(bm, sub=0):
    me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('o', me); bpy.context.collection.objects.link(o)
    if sub:
        m = o.modifiers.new('s', 'SUBSURF'); m.levels = sub
    dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg)
    me2 = bpy.data.meshes.new_from_object(ev)
    b2 = bmesh.new(); b2.from_mesh(me2); bmesh.ops.triangulate(b2, faces=b2.faces[:])
    V = [tuple(v.co) for v in b2.verts]; F = [tuple(v.index for v in f.verts) for f in b2.faces]; b2.free()
    return V, F

def guardar(id_, partes):
    out = []
    for nombre, (V, F), fase in partes:
        pos = bytearray()
        for v in V:
            for k in range(3): pos += struct.pack('<h', max(-32767, min(32767, int(round(v[k] * 10000)))))
        idx = bytearray()
        for f in F:
            for i in f: idx += struct.pack('<H', i)
        out.append({'n': nombre, 'f': fase, 'p': base64.b64encode(bytes(pos)).decode(), 'i': base64.b64encode(bytes(idx)).decode()})
        print(id_, nombre, len(V), 'verts')
    ORB[id_] = out

# Orbitales: lóbulo largo L; fase + (azul) y fase − (rojo)
for tipo, L in (('p', 1.7), ('sp3', 2.0), ('sp2', 2.0), ('sp', 2.0)):
    pos = a_malla(region(tipo, L, True))
    neg = a_malla(region(tipo, L, False))
    if tipo == 'p':
        # el p completo: lóbulo + (hacia +z) y lóbulo − (hacia −z, ya está del lado correcto por θ∈[π/2,π])
        guardar('p', [('Lóbulo con fase +', pos, 1), ('Lóbulo con fase −', neg, -1)])
    else:
        guardar(tipo, [('Lóbulo grande (fase +)', pos, 1), ('Lóbulo pequeño de atrás (fase −)', neg, -1)])

# orbital s: esfera de radio 1
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=1.0)
guardar('s', [('Orbital s', a_malla(bm, 0), 1)])

# huso del enlace σ (solapamiento frontal): elipsoide alargado sobre el eje z, de longitud 1 (se escala en JS)
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=0.5)
for v in bm.verts:
    v.co.z *= 1.0; v.co.x *= 0.62; v.co.y *= 0.62
guardar('sigma', [('Solapamiento σ', a_malla(bm, 0), 1)])

# lóbulo de nube π (una cara): elipsoide achatado que se escala en JS
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=0.5)
for v in bm.verts:
    v.co.x *= 1.0; v.co.y *= 0.9; v.co.z *= 0.75
guardar('pi', [('Lóbulo de la nube π', a_malla(bm, 0), 1)])

with open(SALIDA, 'w', encoding='utf-8') as f:
    f.write('/* GENERADO por herramientas/blender/hibridacion.py (Blender): no editar a mano.\n   Orbitales s, p, sp, sp², sp³ (función angular real), huso σ y lóbulo π. int16 ÷ 10000, eje +z, base64. */\n')
    f.write('window.HIB3D_DATOS=' + json.dumps(ORB, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('OK', SALIDA)
