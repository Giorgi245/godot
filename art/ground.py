# Seamless ground pictures: real stones, blades and furrows in the same sunlight. python ground.py out [name,...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import bpy, addon_utils
addon_utils.enable('cycles')
from kit import *; from models import leafq, leaves, plain; import numpy as np
S = 8.0; PX = 768
def soil(g, col, col2, amp=.02, k=1.2, mat=None): g.poly(mat or earth(col, col2, k), [(-2, -2, 0), (S+2, -2, 0), (S+2, S+2, 0), (-2, S+2, 0)])
def earth(a, b, k=1.2, d=.5):
    m = N('earth'); big = m.noise(k, 5, .6); fine = m.noise(14, 7, .7); c = m.mix(m.step(big, .35, .66), a, b); c = m.mix(m.math('MULTIPLY', m.step(fine, .42, .7), .5), c, lin(b, -.35)); return m.end(c, .97, m.math('ADD', fine, m.math('MULTIPLY', big, .8)), d, .06)
def wrap(x, y, e=.6):
    for a in (-S, 0, S):
        for b in (-S, 0, S):
            if -e < x+a < S+e and -e < y+b < S+e: yield x+a, y+b
def blades(g, n, h, m, seed, clump=0, zt=0):
    r = random.Random(seed); V = []; F = []; C = [(r.random()*S, r.random()*S, .3+r.random()*.5) for _ in range(clump)]
    for _ in range(n):
        if C: q = r.choice(C); x, y = (q[0]+r.gauss(0, q[2]*.5)) % S, (q[1]+r.gauss(0, q[2]*.5)) % S
        else: x, y = r.random()*S, r.random()*S
        a = r.random()*math.tau; l = h*(.5+.8*r.random()); dx, dy = math.cos(a), math.sin(a); w = .009+.008*r.random(); t = .5+.6*r.random(); rn = r.random()
        for X, Y in wrap(x, y): o = len(V); V += [(X-dy*w, Y+dx*w, zt), (X+dy*w, Y-dx*w, zt), (X+dx*l*t*.5+dy*w*.7, Y+dy*l*t*.5-dx*w*.7, zt+l*.6), (X+dx*l*t, Y+dy*l*t, zt+l*.85), (X+dx*l*t*.5-dy*w*.7, Y+dy*l*t*.5+dx*w*.7, zt+l*.6)]; F.append((o, o+1, o+2, o+3, o+4))
    k = (m.name, False); q = g.p.setdefault(k, (m, [], [], [])); o = len(q[1]); q[1].extend((x, -y, z) for x, y, z in V); q[2].extend(tuple(o+i for i in f) for f in F); [q[3].extend([g.r.random()]*5) for _ in F]
def cells(n, seed, relax=2):
    """Periodic Voronoi stones as shrunken polygons."""
    from mathutils import geometry; r = np.random.default_rng(seed); P = r.random((n, 2))*S
    def poly(P, i):
        p = P[i]; c = [(-3, -3), (3, -3), (3, 3), (-3, 3)]
        for j in range(len(P)):
            for a in (-S, 0, S):
                for b in (-S, 0, S):
                    if j == i and a == b == 0: continue
                    q = P[j]+(a, b)-p; d = q@q
                    if d > 16: continue
                    o = []
                    for k in range(len(c)):
                        u, v = np.array(c[k]), np.array(c[(k+1) % len(c)]); su, sv = u@q-d/2, v@q-d/2
                        if su <= 0: o.append(tuple(u))
                        if su*sv < 0: o.append(tuple(u+(v-u)*su/(su-sv)))
                    c = o
                    if len(c) < 3: return []
        return c
    for _ in range(relax): P = np.array([(P[i]+np.mean(poly(P, i), axis=0)) % S for i in range(n)])
    return [(P[i], poly(P, i)) for i in range(n)]
def stones(g, n, seed, m, gap, h, tilt=.02, bev=.03, relax=1):
    r = random.Random(seed)
    for p, c in cells(n, seed, relax):
        if len(c) < 3: continue
        c = [np.array(q) for q in c]; k = []; L = len(c)
        for i in range(L): # soften corners
            a, b, d = c[i-1], c[i], c[(i+1) % L]; k += [b+(a-b)*.09, b+(d-b)*.09]
        R = [q*(1-gap/max(.12, np.linalg.norm(q))) for q in k]; z = h*(.75+.5*r.random()); tx, ty = r.gauss(0, tilt), r.gauss(0, tilt); rn = r.random()
        for X, Y in wrap(p[0], p[1], 1.2):
            V = []; n_ = len(R)
            for t, s in ((0, 1.0), (.62, 1.), (.9, .95), (1., .84)): V += [(X+q[0]*s, Y+q[1]*s, t*z+q[0]*tx+q[1]*ty) for q in R]
            F = [(j*n_+i, j*n_+(i+1) % n_, j*n_+n_+(i+1) % n_, j*n_+n_+i) for j in range(3) for i in range(n_)]+[tuple(3*n_+i for i in range(n_))]; g.add(m, V, F, rn, False)
def stonem(a, b, c=None, k=9.):
    m = N('st'); at = m.n.new('ShaderNodeAttribute'); at.attribute_name = 'rnd'; r = at.outputs['Fac']; n = m.noise(k, 7, .7); big = m.noise(1.7, 5, .6); col = m.mix(r, a, b)
    if c: col = m.mix(m.step(m.math('FRACT', m.math('MULTIPLY', r, 7.3)), .72, .8), col, c)
    col = m.mix(m.math('MULTIPLY', m.step(n, .42, .72), .45), col, lin(b, -.45)); col = m.mix(m.math('MULTIPLY', m.step(big, .5, .72), .35), col, '#7d7458'); return m.end(col, .82, n, .6, .035)
def pebbles(g, n, s, m, seed):
    r = random.Random(seed)
    for _ in range(n):
        x, y = r.random()*S, r.random()*S; q = s*(.4+r.random()**2*1.6); a, b = q*(.8+.4*r.random()), q*(.8+.4*r.random()); st = g.r.getstate()
        for X, Y in wrap(x, y): g.r.setstate(st); g.blob(m, X, Y, q*.2, a, b, q*.6, .18, 2)
T = {}
def tx(f): T[f.__name__] = f; return f
@tx
def grass(g): soil(g, '#6d6338', '#55502c'); blades(g, 42000, .17, leaf('#4f6a26', '#7f9238', '#b5a558'), 1); blades(g, 15000, .26, leaf('#5d7a2c', '#93a044', '#c4b468'), 2, 46); pebbles(g, 40, .035, rockm(), 5)
@tx
def dirt(g): soil(g, '#a98a62', '#8c6e4a', mat=earth('#ae9068', '#8f714d', 1., .7)); pebbles(g, 420, .034, stonem('#a8987c', '#857459'), 3); blades(g, 2600, .13, leaf('#6d7a36', '#a09a50', '#c4b06a'), 4, 26)
@tx
def sand(g):
    m = N('sand'); f = m.noise(30, 5, .75); big = m.noise(1.3, 5, .6); rp = m.math('SINE', m.math('ADD', m.math('MULTIPLY', m.xyz[1], 2*math.pi*8/S*2.), m.math('MULTIPLY', big, 9.))); c = m.mix(m.step(big, .35, .65), '#d9bd8b', '#c4a472'); c = m.mix(m.math('MULTIPLY', m.step(f, .45, .7), .35), c, '#9c7f52'); m.end(c, .97, m.math('ADD', f, m.math('MULTIPLY', rp, .28)), .5, .05); soil(g, '', '', mat=m.m); pebbles(g, 110, .022, stonem('#b8a27c', '#8f7c5c'), 6)
@tx
def field(g):
    e = earth('#7c5c3c', '#5d4229', 2., .9); n = 256; V = []; F = []; r = random.Random(3); from mathutils import noise as nz
    for j in range(n+1):
        for i in range(41): x, y = -1+i*(S+2)/40, -1+j*(S+2)/n; V.append((x, y, .10*math.sin(y*math.tau/.8)+.03*nz.noise(Vector((x*2.1, y*5, 1)))))
    for j in range(n):
        for i in range(40): a = j*41+i; F.append((a, a+1, a+42, a+41))
    g.add(e, V, F, bevel=False); lf = leaf('#5f7d2f', '#93a548', '#c0ac5c'); V2 = []; F2 = []
    for row in range(10):
        for i in range(34):
            x, y = (i+.3*r.random())*S/34, (row+.25)*.8
            for X, Y in wrap(x, y, .3):
                for _ in range(26): leafq(V2, F2, (X+r.gauss(0, .045), Y+r.gauss(0, .045), .12+r.random()*.13), .07, r)
    leaves(g, lf, V2, F2); pebbles(g, 80, .03, rockm(), 8)
@tx
def rock(g):
    e = rockm('#958d7c', '#6e6657'); n = 180; V = []; F = []; from mathutils import noise as nz
    def f(x, y): return .16*nz.fractal(Vector((x*.9, y*.9, 0)), 1., 2., 6)
    for j in range(n+1):
        for i in range(n+1): x, y = -1+i*(S+2)/n, -1+j*(S+2)/n; V.append((x, y, f(x, y)))
    for j in range(n):
        for i in range(n): a = j*(n+1)+i; F.append((a, a+1, a+n+2, a+n+1))
    g.add(e, V, F, bevel=False); pebbles(g, 90, .06, stonem('#a19885', '#78705f'), 9); blades(g, 5000, .13, leaf('#5a6a2c', '#8f9248'), 6, 30, .0)
@tx
def road(g): soil(g, '#6d6250', '#57503c'); stones(g, 96, 11, stonem('#8d8a84', '#67655f', '#a09a8c', 7.), .022, .10, .025); blades(g, 5200, .08, leaf('#5a6b2e', '#8a9048'), 12)
@tx
def street(g): soil(g, '#857656', '#6b5f45'); stones(g, 165, 23, stonem('#b3a283', '#8d7f66', '#c4b598', 8.), .014, .09, .02); blades(g, 3800, .07, leaf('#65743a', '#949652'), 13)
@tx
def flag(g):
    soil(g, '#7d6f52', '#655a42'); m = stonem('#d6c6a2', '#b6a583', '#c8b088', 6.); r = random.Random(4); rows = 10; h = S/rows
    for j in range(rows):
        x = r.random()*1.2; o = x; W = []
        while sum(W) < S-1.9: W.append(.95+r.random()*.75)
        W.append(S-sum(W))
        for w in W:
            z = .08+.02*r.random(); rn = r.random(); q = .012
            for X, Y in wrap(x % S, j*h, 1.9): g.box(m, X+q, Y+q, 0, X+w-q, Y+h-q, z, True, rn)
            x += w
    blades(g, 3000, .07, leaf('#66753a', '#98994f'), 14)
@tx
def wood_(g):
    soil(g, '#2a1a10', '#1c110a'); m = wood('#94693f', '#5c3f27', 1.); r = random.Random(5); n = 24; h = S/n
    for j in range(n):
        x = r.random()*2.6
        for i in range(3):
            w = S/3+(0 if i < 2 else 0); rn = r.random(); z = .05+.012*r.random()
            for X, Y in wrap(x % S, j*h, 2.7): g.box(m, X+.006, Y+.008, 0, X+w-.006, Y+h-.008, z, True, rn); [g.lathe(iron(), X+a, Y+h*b, z, [(.014, 0), (.012, .006)], 6) for a in (.07, w-.07) for b in (.25, .75)]
            x += w
@tx
def marble_(g):
    soil(g, '#5a5040', '#4a4234'); A, B = marble('#dcd0b4', .15), marble('#a99a7c', .15); C = marble('#7f4a3a', .1)
    for i in range(9):
        for j in range(9):
            for u, v in ((i-1, j-1),): g.box(A if (u+v) % 2 else B, u+.006, v+.006, 0, u+.994, v+.994, .05); g.beam(C, (u+.0, v-.11, .045), (u+.0, v+.11, .045), .155, .02) if 0 else None
    for i in range(10):
        for j in range(10): x, y = i-1, j-1; g.add(C, [(x-.13, y, .057), (x, y-.13, .057), (x+.13, y, .057), (x, y+.13, .057)], [(0, 1, 2, 3)], None, False)
@tx
def mosaic(g):
    soil(g, '#5c5242', '#4c4438'); r = random.Random(6); t = S/88; cols = [stonem(a, b, None, 14.) for a, b in (('#ddd0b2', '#c4b594'), ('#4a4038', '#332c28'), ('#9a4030', '#7c3024'), ('#bf9b52', '#a07f40'))]
    for i in range(-2, 90):
        for j in range(-2, 90):
            x, y = (i % 88+.5)*t, (j % 88+.5)*t; q = 1.0; a, b = abs(x % q-q/2), abs(y % q-q/2); e = a+b; k = 1 if .35 < e < .44 or e < .1 else 2 if .2 < e < .29 else 3 if a > .44 or b > .44 else 0; rr = random.Random(i % 88*97+j % 88); s = .006; g.add(cols[k], [(i*t+s, j*t+s, .02), ((i+1)*t-s, j*t+s, .02), ((i+1)*t-s, (j+1)*t-s, .02), (i*t+s, (j+1)*t-s, .02)], [(0, 1, 2, 3)], rr.random(), False)
@tx
def water_(g):
    m = N('sea'); n = m.noise(1.1, 5, .55, m.scale(m.co, (1, 1.8, 1)), .4); n2 = m.noise(5, 4, .6, m.scale(m.co, (1, 1.7, 1))); c = m.mix(m.step(n, .3, .7), '#2d6464', '#1d484e'); m.end(c, .16, m.math('ADD', n, m.math('MULTIPLY', n2, .35)), .8, .22); soil(g, '', '', mat=m.m)
if __name__ == '__main__':
    from PIL import Image; out = sys.argv[1]; os.makedirs(out, exist_ok=True); only = sys.argv[2].split(',') if len(sys.argv) > 2 else list(T)
    for k in only:
        clear(); sc = scene(36); sc.render.threads_mode = 'FIXED'; sc.render.threads = 1; sun(); g = Geo(7); T[k](g); g.make(bevel=.016); cd = bpy.data.cameras.new('c'); cd.type = 'ORTHO'; pad = .5; cd.ortho_scale = S+2*pad; co = bpy.data.objects.new('c', cd); bpy.context.collection.objects.link(co); co.location = (S/2, -S/2, 20); sc.camera = co; sc.render.film_transparent = False; P = round(PX*pad/S); sc.render.resolution_x = sc.render.resolution_y = PX+2*P; sc.render.filepath = f'{out}/{k}_raw.png'; bpy.ops.render.render(write_still=True)
        a = np.asarray(Image.open(f'{out}/{k}_raw.png').convert('RGB')).astype(np.float32)
        for ax in (0, 1): # feather the overlap so that the edges meet
            b = np.moveaxis(a, ax, 0); w = np.linspace(0, 1, 2*P)[:, None, None]; c = b[P:P+PX].copy(); hd = b[P:2*P]; w1 = (.5+.5*np.linspace(0, 1, P))[:, None, None]; c[:P] = hd*w1+b[P+PX:PX+2*P]*(1-w1); w2 = (1-.5*np.linspace(0, 1, P))[:, None, None]; c[-P:] = b[PX:PX+P]*w2+b[:P]*(1-w2); a = np.moveaxis(c, 0, ax)
        Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(f'{out}/{k}.png'); print(k, flush=True)
