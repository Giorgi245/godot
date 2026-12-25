# Models and materials of the ancient world, built by code and rendered with a real sun (Blender, Cycles).
# Game space: x right-down, y left-down, z up. Blender space: (x, -y, z).
import bpy, math, random
from mathutils import Vector, Matrix
HX, HY, ZS = 48.0, 24.0, 58.8
SUN = (-.50, .60, .86)            # direction towards the sun in game space

def lin(h, k=0):
    if not isinstance(h, str): return (*h[:3], 1)
    v = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    v = [min(1, max(0, c*(1+k))) for c in v]
    return (*[c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4 for c in v], 1)

# ---------------------------------------------------------------- materials
class N:
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.n = s.t.nodes
        s.b = next(n for n in s.n if n.type == 'BSDF_PRINCIPLED'); s.b.inputs['Roughness'].default_value = .85
        c = s.n.new('ShaderNodeTexCoord'); s.co = c.outputs['Object']; s.xyz = s.sep(s.co)
        g = s.n.new('ShaderNodeNewGeometry'); s.nor = s.sep(g.outputs['Normal'])
    def put(s, sock, v):
        if hasattr(v, 'links'): s.t.links.new(v, sock)
        elif isinstance(v, str): sock.default_value = lin(v)
        elif sock.type == 'RGBA' and not hasattr(v, '__len__'): sock.default_value = (v, v, v, 1)
        else: sock.default_value = v
    def sep(s, v):
        n = s.n.new('ShaderNodeSeparateXYZ'); s.t.links.new(v, n.inputs[0]); return n.outputs
    def xy(s, x, y, z=0.):
        n = s.n.new('ShaderNodeCombineXYZ'); [s.put(n.inputs[i], v) for i, v in enumerate((x, y, z))]; return n.outputs[0]
    def scale(s, v, k):
        n = s.n.new('ShaderNodeVectorMath'); n.operation = 'MULTIPLY'; s.put(n.inputs[0], v); n.inputs[1].default_value = k if hasattr(k, '__len__') else (k, k, k); return n.outputs[0]
    def noise(s, k=1., detail=5., rough=.6, v=None, dist=0.):
        n = s.n.new('ShaderNodeTexNoise'); s.put(n.inputs['Vector'], v or s.co); n.inputs['Scale'].default_value = k; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough; n.inputs['Distortion'].default_value = dist; return n.outputs[0]
    def voro(s, k=1., v=None, feature='F1', rnd=1., out=0):
        n = s.n.new('ShaderNodeTexVoronoi'); n.feature = feature; s.put(n.inputs['Vector'], v or s.co); n.inputs['Scale'].default_value = k; n.inputs['Randomness'].default_value = rnd; return n.outputs[out]
    def math(s, op, a, b=0., c=0.):
        n = s.n.new('ShaderNodeMath'); n.operation = op; [s.put(n.inputs[i], v) for i, v in enumerate((a, b, c))]; return n.outputs[0]
    def step(s, v, a, b):
        n = s.n.new('ShaderNodeMapRange'); s.put(n.inputs[0], v); n.inputs[1].default_value = a; n.inputs[2].default_value = b; n.clamp = True; return n.outputs[0]
    def mix(s, f, a, b, mode='MIX'):
        n = s.n.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = mode; s.put(n.inputs[0], f); s.put(n.inputs[6], a); s.put(n.inputs[7], b); return n.outputs[2]
    def bump(s, h, k=.5, d=.05):
        n = s.n.new('ShaderNodeBump'); n.inputs['Strength'].default_value = k; n.inputs['Distance'].default_value = d; s.put(n.inputs['Height'], h); return n.outputs[0]
    def end(s, col, rough=.85, bump=None, k=.5, d=.05, metal=0., **o):
        s.put(s.b.inputs['Base Color'], col); s.put(s.b.inputs['Roughness'], rough); s.b.inputs['Metallic'].default_value = metal
        if bump is not None: s.t.links.new(s.bump(bump, k, d), s.b.inputs['Normal'])
        for a, v in o.items(): s.put(s.b.inputs[a.replace('_', ' ')], v)
        return s.m
    # wall coordinate that runs along any upright face
    def wall(s):
        up = s.step(s.nor[2], .7, .72); a = s.xy(s.math('SUBTRACT', s.xyz[0], s.xyz[1]), s.xyz[2], 0.); n = s.n.new('ShaderNodeMix'); n.data_type = 'VECTOR'; s.put(n.inputs[0], up); s.put(n.inputs[4], a); s.put(n.inputs[5], s.xy(s.xyz[0], s.xyz[1], 0.)); return n.outputs[1]

_M = {}
def cached(f):
    def g(*a):
        k = (f.__name__,)+a
        if k not in _M: _M[k] = f(*a)
        return _M[k]
    return g
def clear():
    _M.clear()
    for d in (bpy.data.objects, bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.curves):
        for x in list(d): d.remove(x)

@cached
def plaster(col, dado, seed=0, age=1.):
    m = N('plaster'); v = m.xy(m.math('ADD', m.xyz[0], seed*3.7), m.xyz[1], m.xyz[2]); z = m.xyz[2]
    big = m.noise(.8, 4, .6, v); fine = m.noise(9, 6, .7, v)
    c = m.mix(m.step(big, .35, .68), lin(col, .10), lin(col, -.20)); c = m.mix(m.math('MULTIPLY', m.step(fine, .42, .7), .35), c, lin(col, -.38))
    edge = m.math('ADD', z, m.math('MULTIPLY', m.math('SUBTRACT', m.noise(3, 3, .6, v), .5), .10))
    band = m.step(edge, .84, .80); d = m.mix(m.step(fine, .4, .7), lin(dado, .12), lin(dado, -.35)); d = m.mix(m.step(big, .5, .72), d, lin(col, -.1)); c = m.mix(band, c, d)
    line = m.math('MULTIPLY', m.step(z, .84, .85), m.step(z, .90, .89)); c = m.mix(m.math('MULTIPLY', line, .7), c, lin('#ead9b4'))
    # plaster lost to age shows the rubble core
    w = m.wall(); low = m.step(z, 1.5, .1); dm = m.math('ADD', m.noise(1.15, 5, .62, v), m.math('MULTIPLY', low, .13)); lost = m.step(dm, .655-.03*age, .675-.03*age)
    cell = m.voro(6.5, w, 'DISTANCE_TO_EDGE'); cid = m.sep(m.voro(6.5, w, 'F1', 1., 1))[0]; stone = m.mix(cid, '#b09a78', '#75644c'); stone = m.mix(m.step(cell, .06, .02), stone, '#5a4c3c')
    c = m.mix(lost, c, stone); rim = m.math('MULTIPLY', m.step(dm, .625-.03*age, .655-.03*age), m.math('SUBTRACT', 1., lost)); c = m.mix(m.math('MULTIPLY', rim, .5), c, '#e9dcc0')
    # rain streaks and splashed earth
    st = m.noise(1., 4, .6, m.scale(v, (5, 5, .35))); c = m.mix(m.math('MULTIPLY', m.step(st, .52, .72), .42), c, '#4e3d2c'); c = m.mix(m.math('MULTIPLY', m.step(z, .5, .0), .55), c, '#4d3f2c')
    crack = m.step(m.math('ABSOLUTE', m.math('SUBTRACT', m.noise(1.7, 7, .66, v, .6), .5)), .006, .002); c = m.mix(m.math('MULTIPLY', crack, .6), c, '#3c2c20')
    h = m.math('SUBTRACT', m.math('MULTIPLY', fine, .25), m.math('MULTIPLY', lost, m.math('SUBTRACT', 1.3, m.step(cell, 0., .12))))
    return m.end(c, .92, h, .7, .05)

@cached
def ashlar(col, w=.8, hh=.34, age=1., bright=0.):
    m = N('ashlar'); v = m.wall(); n = m.n.new('ShaderNodeTexBrick'); m.put(n.inputs['Vector'], v); n.offset = .5
    for k, q in (('Scale', 1.), ('Mortar Size', .012), ('Mortar Smooth', .4), ('Bias', 0.), ('Brick Width', w), ('Row Height', hh)): n.inputs[k].default_value = q
    n.inputs['Color1'].default_value = lin(col, .13+bright); n.inputs['Color2'].default_value = lin(col, -.14+bright); n.inputs['Mortar'].default_value = lin(col, -.55)
    fine = m.noise(11, 7, .7); big = m.noise(1.3, 4, .6); pit = m.noise(1., 5, .7, m.scale(m.co, (7, 7, 26)))
    c = m.mix(m.math('MULTIPLY', m.step(fine, .4, .75), .4), n.outputs[0], lin(col, -.4)); c = m.mix(m.math('MULTIPLY', m.step(big, .5, .75), .4*age), c, '#7b7158')
    c = m.mix(m.math('MULTIPLY', m.step(pit, .62, .7), .5), c, lin(col, -.5)); st = m.noise(1., 4, .6, m.scale(m.co, (5, 5, .3))); c = m.mix(m.math('MULTIPLY', m.step(st, .52, .75), .5*age), c, '#4b4032')
    up = m.step(m.nor[2], .7, .95); c = m.mix(m.math('MULTIPLY', m.math('MULTIPLY', up, m.step(big, .5, .62)), .35*age), c, '#6b7040')
    h = m.math('ADD', m.math('MULTIPLY', n.outputs[1], -1.2), m.math('MULTIPLY', fine, .35)); h = m.math('SUBTRACT', h, m.step(pit, .62, .72)); return m.end(c, .88, h, .6, .035)

@cached
def marble(col='#e6dcc6', age=1.):
    m = N('marble'); big = m.noise(1.6, 5, .6); ve = m.step(m.math('ABSOLUTE', m.math('SUBTRACT', m.noise(1.4, 6, .6, None, 1.2), .5)), .03, 0.); fine = m.noise(14, 5, .7)
    c = m.mix(m.step(big, .4, .7), lin(col, .06), lin(col, -.16)); c = m.mix(m.math('MULTIPLY', ve, .22), c, '#8d8474'); st = m.noise(1., 4, .6, m.scale(m.co, (7, 7, .4))); c = m.mix(m.math('MULTIPLY', m.step(st, .5, .75), .45*age), c, '#75654c')
    return m.end(c, .5, fine, .25, .02)

@cached
def terracotta(a='#ad6442', b='#884a34'):
    m = N('tiles'); g = m.n.new('ShaderNodeAttribute'); g.attribute_name = 'rnd'; r = g.outputs['Fac']; fine = m.noise(16, 5, .7); big = m.noise(.9, 4, .65); mid = m.noise(4, 5, .7)
    c = m.mix(r, a, b); c = m.mix(m.math('MULTIPLY', m.step(r, .88, .93), .5), c, '#cf9468'); c = m.mix(m.math('MULTIPLY', m.step(r, .09, .05), .6), c, '#6b4a3a'); c = m.mix(m.math('MULTIPLY', m.step(fine, .45, .75), .4), c, '#5b2f22')
    c = m.mix(m.math('MULTIPLY', m.step(mid, .58, .72), .6), c, '#7c7650'); c = m.mix(m.math('MULTIPLY', m.step(big, .5, .72), .38), c, '#4e3a2e'); return m.end(c, .9, fine, .4, .02)

@cached
def wood(a='#9c734a', b='#66462b', k=1.):
    m = N('wood'); g = m.n.new('ShaderNodeAttribute'); g.attribute_name = 'rnd'; r = g.outputs['Fac']
    gr = m.noise(1., 6, .65, m.scale(m.co, (22*k, 22*k, 22*k)), .4); big = m.noise(2.5, 4, .6); c = m.mix(m.step(gr, .35, .7), a, b); c = m.mix(m.math('MULTIPLY', r, .5), c, lin(b, -.2)); c = m.mix(m.math('MULTIPLY', m.step(big, .45, .75), .35), c, '#6f675a'); return m.end(c, .82, gr, .5, .02)

@cached
def plain(col, rough=.8, metal=0., var=.18, k=8., bump=.25):
    m = N('plain'); n = m.noise(k, 5, .65); return m.end(m.mix(m.step(n, .3, .7), lin(col, var), lin(col, -var)), rough, n, bump, .02, metal)
def bronze(): return plain('#9a7434', .38, .85, .3)
def verdigris(): return plain('#4f7464', .6, .35, .35, 9.)
def gold(): return plain('#c99b45', .34, .9, .2)
def iron(): return plain('#4a4745', .5, .8, .25)
def dark(): return plain('#17100c', .95, 0., .1)

@cached
def cloth(a, b=None, w=.32):
    m = N('cloth'); n = m.noise(5, 4, .6); c = m.mix(m.step(n, .3, .7), lin(a, .08), lin(a, -.2))
    if b:
        q = m.math('FRACT', m.math('DIVIDE', m.xyz[0], w*2)); s = m.step(q, .49, .51); c = m.mix(s, c, m.mix(m.step(n, .3, .7), lin(b, .05), lin(b, -.18)))
    wv = m.noise(60, 2, .5); m.end(c, .95, wv, .2, .01); return m.m

@cached
def leaf(a, b, c='#b8a85a'):
    m = N('leaf'); o = m.n.new('ShaderNodeAttribute'); o.attribute_name = 'rnd'; r = o.outputs['Fac']; col = m.mix(r, a, b); col = m.mix(m.step(r, .93, .96), col, c); m.end(col, .6)
    t = m.n.new('ShaderNodeBsdfTranslucent'); m.put(t.inputs[0], m.mix(.4, col, '#c8c85a')); x = m.n.new('ShaderNodeMixShader'); x.inputs[0].default_value = .38; o2 = next(n for n in m.n if n.type == 'OUTPUT_MATERIAL')
    m.t.links.new(m.b.outputs[0], x.inputs[1]); m.t.links.new(t.outputs[0], x.inputs[2]); m.t.links.new(x.outputs[0], o2.inputs[0]); return m.m

@cached
def water(col='#2c5a58'):
    m = N('water'); n = m.noise(4, 3, .5); return m.end(lin(col), .06, n, .25, .04)
@cached
def bark(col='#6b543c'):
    m = N('bark'); n = m.noise(1., 6, .7, m.scale(m.co, (16, 16, 4))); return m.end(m.mix(m.step(n, .35, .65), lin(col, .2), lin(col, -.5)), .95, n, 1., .05)
@cached
def straw(a='#b89a58', b='#7d6536'):
    m = N('straw'); n = m.noise(1., 6, .7, m.scale(m.co, (26, 26, 5))); big = m.noise(1.8, 4, .6); c = m.mix(m.step(n, .3, .7), a, b); return m.end(m.mix(m.math('MULTIPLY', m.step(big, .5, .7), .5), c, '#6a6448'), .95, n, .9, .05)
@cached
def rockm(a='#938b7b', b='#625b4e'):
    m = N('rock'); n = m.noise(3, 8, .7); big = m.noise(1., 5, .6); up = m.step(m.nor[2], .55, .85); c = m.mix(m.step(n, .35, .65), a, b); c = m.mix(m.math('MULTIPLY', up, m.step(big, .44, .56)), c, '#66703c'); return m.end(c, .95, n, .9, .10)

# ---------------------------------------------------------------- geometry
class Geo:
    """Collects geometry per material, then becomes one object with softened edges."""
    def __init__(s, seed=1): s.p = {}; s.r = random.Random(seed)
    def add(s, m, V, F, rnd=None, bevel=True):
        k = (m.name, bevel); q = s.p.setdefault(k, (m, [], [], [])); o = len(q[1]); q[1].extend((x, -y, z) for x, y, z in V); q[2].extend(tuple(o+i for i in reversed(f)) for f in F); q[3].extend([s.r.random() if rnd is None else rnd]*len(V))
    def box(s, m, x0, y0, z0, x1, y1, z1, bevel=True, rnd=None):
        e = .001+.004*s.r.random(); x0 -= e; y0 -= e; x1 += e; y1 += e; z1 += e   # faces never coincide
        s.add(m, [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)], rnd, bevel)
    def beam(s, m, a, b, w, h=None, up=(0, 0, 1)):
        a, b, u = Vector(a), Vector(b), Vector(up); d = (b-a).normalized(); sd = d.cross(u); sd = sd.normalized() if sd.length > 1e-3 else Vector((1, 0, 0)); u = sd.cross(d); h = h or w; V = [p+sd*w/2*i+u*h/2*j for p in (a, b) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        s.add(m, V, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)])
    def lathe(s, m, x, y, z, prof, n=20, sq=1., bevel=False, rnd=None, tilt=None):
        V = []; F = []
        for r, h in prof:
            for i in range(n):
                a = i/n*math.tau; V.append((r*math.cos(a), r*math.sin(a)*sq, h))
        if tilt: M = Matrix.Rotation(tilt[0], 3, 'X') @ Matrix.Rotation(tilt[1], 3, 'Y'); V = [tuple(M @ Vector(v)) for v in V]
        V = [(x+a, y+b, z+c) for a, b, c in V]
        for j in range(len(prof)-1):
            for i in range(n): k = (i+1) % n; F.append((j*n+i, j*n+k, j*n+n+k, j*n+n+i))
        F += [tuple(range(n))[::-1], tuple((len(prof)-1)*n+i for i in range(n))]; s.add(m, V, F, rnd, bevel)
    def tube(s, m, P, R, n=8, rnd=None):
        V = []; F = []; P = [Vector(p) for p in P]; pr = None
        for i, p in enumerate(P):
            d = (P[min(i+1, len(P)-1)]-P[max(i-1, 0)]).normalized(); u = d.cross(Vector((0, 0, 1)) if abs(d.z) < .95 else Vector((1, 0, 0))).normalized()
            if pr and u.dot(pr) < 0: u = -u
            pr = u; w = d.cross(u); r = R[i] if hasattr(R, '__len__') else R
            for k in range(n): a = k/n*math.tau; V.append(tuple(p+(u*math.cos(a)+w*math.sin(a))*r))
        for j in range(len(P)-1):
            for i in range(n): k = (i+1) % n; F.append((j*n+i, j*n+n+i, j*n+n+k, j*n+k))
        F += [tuple(range(n)), tuple((len(P)-1)*n+i for i in range(n))[::-1]]; s.add(m, V, F, rnd, False)
    def poly(s, m, V, bevel=False, two=True): s.add(m, V, [tuple(range(len(V)))], None, bevel)
    def prism(s, m, P, a, b, axis):
        """Extrudes an outline (u,z) along x or y."""
        f = (lambda u, z, t: (t, u, z)) if axis == 'x' else (lambda u, z, t: (u, t, z)); n = len(P); V = [f(u, z, a) for u, z in P]+[f(u, z, b) for u, z in P]; F = [(i, (i+1) % n, (i+1) % n+n, i+n) for i in range(n)]+[tuple(range(n))[::-1], tuple(range(n, 2*n))]
        A = sum(P[i][0]*P[(i+1) % n][1]-P[(i+1) % n][0]*P[i][1] for i in range(n)); fl = (A > 0) != (axis == 'x')
        if fl: F = [q[::-1] for q in F]
        s.add(m, V, F)
    def blob(s, m, x, y, z, rx, ry, rz, rough=.2, sub=3, seed=None, flat=False):
        import bmesh; from mathutils import noise; b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=sub, radius=1); o = Vector((s.r.random()*99, s.r.random()*99, seed or 0)); V = []
        for v in b.verts: q = 1+rough*2*noise.fractal(v.co*1.3+o, 1., 2., 4); c = v.co*q; V.append((x+c.x*rx, y+c.y*ry, max(z+c.z*rz, 0) if flat else z+c.z*rz))
        b.verts.index_update(); F = [tuple(v.index for v in f.verts)[::-1] for f in b.faces]; b.free(); s.add(m, V, F, None, False)
    def make(s, smooth=35, bevel=.012, name='g'):
        O = []
        for (nm, bv), (m, V, F, R) in s.p.items():
            me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.materials.append(m); at = me.attributes.new('rnd', 'FLOAT', 'POINT'); at.data.foreach_set('value', R)
            me.update(); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(smooth)); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); O.append(o)
            if bv and bevel: q = o.modifiers.new('b', 'BEVEL'); q.width = bevel; q.segments = 2; q.limit_method = 'ANGLE'; q.angle_limit = math.radians(40); q.harden_normals = False
        return O

# ---------------------------------------------------------------- scene and picture
def scene(samples=48):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.diffuse_bounces = 3; c.transparent_max_bounces = 12; c.caustics_reflective = c.caustics_refractive = False
    sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0; sc.view_settings.gamma = 1
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.use_persistent_data = False
    w = bpy.data.worlds.get('W') or bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.52, .66, .95, 1); bg.inputs[1].default_value = .62; return sc
def sun(k=4.4, soft=1.6):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = k; l.angle = math.radians(soft); l.color = (1, .87, .68); o = bpy.data.objects.new('sun', l); bpy.context.collection.objects.link(o); d = Vector((SUN[0], -SUN[1], SUN[2])); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return o
def ground(col='#a08c66', cam=False, size=60):
    g = Geo(); g.poly(plain(col, 1., 0., .05), [(-size, -size, 0), (size, -size, 0), (size, size, 0), (-size, size, 0)], two=False); o = g.make(name='ground')[0]; o.visible_camera = cam; return o
def picture(path, L, T, W, H, q):
    """Orthographic picture of the rectangle (L,T,W,H) of the game's flat screen space."""
    sc = bpy.context.scene; cd = bpy.data.cameras.new('c'); cd.type = 'ORTHO'; s = 48/math.cos(math.pi/4); cd.ortho_scale = max(W, H)/s; co = bpy.data.objects.new('c', cd); bpy.context.collection.objects.link(co); sc.camera = co
    X, Y = L+W/2, T+H/2; gx, gy = (X/HX+Y/HY)/2, (Y/HY-X/HX)/2; D = Vector((1, -1, math.sqrt(2)*math.tan(math.radians(30)))).normalized(); co.location = Vector((gx, -gy, 0))+D*80; co.rotation_euler = D.to_track_quat('Z', 'Y').to_euler(); cd.clip_end = 400
    sc.render.resolution_x = round(W*q); sc.render.resolution_y = round(H*q); sc.render.resolution_percentage = 100; sc.render.filepath = path; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(co)
sx = lambda x, y: (x-y)*HX
sy = lambda x, y, z=0: (x+y)*HY-z*ZS
