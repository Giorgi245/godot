# Every building and thing of the game. A model takes the same record as the game map and stands at x0..x1, y0..y1.
from kit import *
STONE, TUFF, TRAV = '#b9a684', '#9b8d76', '#cdbd9c'

def tiled(g, x0, x1, ridge_y, eave_y, zr, ze, along='x', m=None):
    """One roof slope with real Roman pan and cover tiles. 'along' is the ridge direction."""
    m = m or terracotta(); r = g.r; L = x1-x0; run = eave_y-ridge_y; S = math.hypot(run, zr-ze); d = Vector((0, run/S, (ze-zr)/S)); nrm = Vector((0, (zr-ze)/S*(1 if run > 0 else -1), abs(run)/S)); P = (lambda v: v) if along == 'x' else (lambda v: (v[1], v[0], v[2]))
    fl = (run < 0) != (along == 'y'); n = max(2, round(L/.27)); w = L/n; rows = max(2, round(S/.36)); h = S/rows
    q = lambda F: [f[::-1] for f in F] if fl else F
    for j in range(rows):
        for i in range(n):
            if r.random() < .006: continue
            k = .012*(r.random()-.5); o = Vector((x0+i*w, ridge_y, zr))+d*(j*h); lift = .035+k; e = .02*(r.random()-.5)
            a = o+nrm*.0; b = o+Vector((w, 0, 0)); c2 = b+d*(h+.05+e)+nrm*lift; d2 = a+d*(h+.05+e)+nrm*lift; t = nrm*.022
            g.add(m, [P(tuple(v)) for v in (a+t, b+t, c2+t, d2+t, a-t, b-t, c2-t, d2-t)], q([(0, 3, 2, 1), (3, 7, 6, 2), (0, 4, 7, 3), (1, 2, 6, 5)]), bevel=False)
        for i in range(n+1):
            o = Vector((x0+i*w, ridge_y, zr))+d*(j*h)+nrm*.03; V = []; R1, R2 = .062, .078; s = .012*(r.random()-.5)
            for t, R in ((0, R1), (h+.06, R2)):
                for a in range(7): an = math.pi*a/6; V.append(tuple(o+d*t+Vector((math.cos(an)*R+s, 0, 0))+nrm*(math.sin(an)*R+t*.05)))
            F = [(a, a+7, a+8, a+1) for a in range(6)]+[tuple(range(7, 14))]; g.add(m, [P(v) for v in V], q(F), bevel=False)
    return m
def ridge(g, a, b, m):
    a, b = Vector(a), Vector(b); n = max(2, round((b-a).length/.4))
    for i in range(n): p, q = a.lerp(b, i/n), a.lerp(b, (i+1.12)/n); g.tube(m, [tuple(p), tuple(q)], [.095, .115], 10)
def gable(g, b, z, axis, over, pitch, tri, m=None, thick=.10, thatch=False):
    x0, y0, x1, y1 = b; w, d = x1-x0, y1-y0; half = (d if axis == 'x' else w)/2; c = (y0+y1)/2 if axis == 'x' else (x0+x1)/2; zr = z+half*pitch; e = half+over; ze = zr-e*pitch
    a0, a1 = (x0, x1) if axis == 'x' else (y0, y1); wd = wood('#6b4c30', '#3f2a19')
    g.prism(tri, [(c-half, z-.02), (c+half, z-.02), (c, zr-.03)], a0+.02, a1-.02, axis)
    if thatch: return c, zr, ze
    for s in (-1, 1):
        f = (lambda t, u, v: (t, u, v)) if axis == 'x' else (lambda t, u, v: (u, t, v)); u = c+s*e; V = [f(a0-over, c, zr-.03), f(a1+over, c, zr-.03), f(a1+over, u, ze-.03), f(a0-over, u, ze-.03)]; g.poly(wd, V); 
        n = int((a1-a0+2*over)/.55)
        for i in range(n+1): t = a0-over+.05+i*(a1-a0+2*over-.1)/n; g.beam(wd, f(t, c+s*(half-.1), z+.1*pitch-.09), f(t, u-s*.02, ze-.085), .07, .09)
        tiled(g, a0-over, a1+over, c, u, zr, ze, axis, m)
    f = (lambda t: (t, c, zr+.03)) if axis == 'x' else (lambda t: (c, t, zr+.03)); ridge(g, f(a0-over), f(a1+over), m or terracotta()); return c, zr, ze

# ---- wall furniture. face 'y' is the front-left wall (u runs along x), face 'x' the front-right wall (u runs along y)
class Face:
    def __init__(s, g, b, side): s.g, s.b, s.side = g, b, side; s.len = b[2]-b[0] if side == 'y' else b[3]-b[1]
    def box(s, m, u0, u1, z0, z1, o0, o1, bevel=True):
        x0, y0, x1, y1 = s.b
        if s.side == 'y': s.g.box(m, x0+u0, y1+o0, z0, x0+u1, y1+o1, z1, bevel)
        else: s.g.box(m, x1+o0, y0+u0, z0, x1+o1, y0+u1, z1, bevel)
    def p(s, u, o, z): x0, y0, x1, y1 = s.b; return (x0+u, y1+o, z) if s.side == 'y' else (x1+o, y0+u, z)
def door(f, u, w=.8, h=1.62, st=TRAV):
    s = ashlar(st, 1.2, .5); wd = wood('#6e4527', '#3c2413'); f.box(s, u-.15, u, 0, h+.16, -.05, .07); f.box(s, u+w, u+w+.15, 0, h+.16, -.05, .07); f.box(s, u-.22, u+w+.22, h, h+.18, -.05, .11); f.box(s, u-.2, u+w+.2, 0, .07, -.02, .22)
    f.box(dark(), u, u+w, .05, h, -.02, .012, False); n = 6
    for i in range(n): f.box(wd, u+i*w/n+.006, u+(i+1)*w/n-.006, .07, h, .0, .034)
    for z in (.32, .95, 1.42): f.box(wd, u+.02, u+w-.02, z-.05, z+.05, .03, .055)
    for z in (.32, .95, 1.42):
        for i in range(8): f.g.lathe(bronze(), *f.p(u+w*(i+.5)/8, .06, z), [(0, -.02), (.022, 0), (0, .02)], 6)
def window(f, u, z, w=.36, h=.46, shut=False, st=TRAV):
    s = ashlar(st, 1.2, .5); f.box(dark(), u, u+w, z, z+h, -.02, .006, False); wd = wood('#7a5735', '#4a3019'); f.box(s, u-.07, u+w+.07, z-.09, z, -.03, .08); f.box(s, u-.05, u+w+.05, z+h, z+h+.07, -.03, .05); f.box(s, u-.055, u, z, z+h, -.03, .035); f.box(s, u+w, u+w+.055, z, z+h, -.03, .035)
    for i in range(1, 3): f.box(iron(), u+w*i/3-.012, u+w*i/3+.012, z, z+h, .008, .028, False)
    f.box(iron(), u, u+w, z+h*.5-.012, z+h*.5+.012, .01, .03, False)
    if shut:
        for a, c in ((u-.06-w*.52, u-.06), (u+w+.06, u+w+.06+w*.52)):
            f.box(wd, a, c, z-.02, z+h+.02, .03, .06)
            for i in range(6): f.box(wd, a+.03, c-.03, z+.03+i*h/6, z+.03+i*h/6+.045, .055, .078)
def shopfront(f, u, w, h=1.55):
    s = ashlar(TRAV, .8, .34); wd = wood(); r = f.g.r; f.box(dark(), u, u+w, .02, h, -.02, .008, False); f.box(wood('#6b4c30', '#3f2a19'), u-.14, u+w+.14, h, h+.18, -.05, .12); f.box(s, u-.13, u, 0, h, -.05, .06); f.box(s, u+w, u+w+.13, 0, h, -.05, .06)
    c = w*.64; f.box(plaster('#c9b792', '#8c3a2a', 3), u+.02, u+c, 0, .64, 0, .42); f.box(ashlar('#d9cbae', .5, .4), u-.02, u+c+.04, .64, .72, -.0, .47)
    for i in range(3): x, y, z = f.p(u+.2+i*(c-.3)/2.2, .22, .72); f.g.lathe(plain('#7a4630'), x, y, z, [(.10, 0), (.11, .02), (.08, .02), (.08, .005)], 14)
    for i in range(4):
        x, y, z = f.p(u+c+.12+i*.16 if i < 2 else u+.2+i*.24, .12 if i < 2 else .1, 0 if i < 2 else 1.0)
        if i < 2 and u+c+.12+i*.16 < u+w-.05: amphora(f.g, x, y, 0, .62+.1*r.random())
    f.box(wd, u+.05, u+w-.05, .98, 1.02, .01, .16)
    for i in range(6): x, y, z = f.p(u+.14+i*(w-.28)/5, .085, 1.02); pot(f.g, x, y, z, .07+.03*r.random())
def pot(g, x, y, z, s, col=None): c = col or g.r.choice(['#a5623e', '#8a4a30', '#b98352', '#6b3a2a']); g.lathe(plain(c, .6), x, y, z, [(s*.5, 0), (s, s*.7), (s*.95, s*1.2), (s*.5, s*1.7), (s*.62, s*1.9), (s*.45, s*1.9)], 14)
def amphora(g, x, y, z, h=.8, col=None, tilt=None):
    c = plain(col or g.r.choice(['#b06a43', '#9c5836', '#c08a5c']), .75); k = h/.8; g.lathe(c, x, y, z, [(.03*k, 0), (.06*k, .06*k), (.15*k, .28*k), (.165*k, .44*k), (.11*k, .56*k), (.05*k, .61*k), (.045*k, .74*k), (.07*k, .77*k), (.065*k, .8*k), (.035*k, .8*k)], 16, tilt=tilt)
    if not tilt:
        for s in (-1, 1): g.tube(c, [(x+s*.045*k, y, z+.73*k), (x+s*.13*k, y, z+.72*k), (x+s*.14*k, y, z+.6*k), (x+s*.1*k, y, z+.54*k)], .016*k, 6)
def ivy(g, f, u, h, w=1.):
    m = leaf('#3d5a22', '#6f8a35', '#8a8a45'); r = g.r; V = []; F = []; rn = []
    st = [(u+(r.random()-.5)*w*.5, .15) for _ in range(9)]
    for a, z in st:
        while z < h*(.55+.45*r.random()):
            a += (r.random()-.5)*.14; z += .035
            for _ in range(5): leafq(V, F, f.p(max(.05, min(f.len-.05, a+(r.random()-.5)*.24)), .03+r.random()*.07, max(.03, z+(r.random()-.5)*.2)), .05+r.random()*.03, r)
    leaves(g, m, V, F)
def leafq(V, F, p, s, r):
    d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1)+.5)).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); p = Vector(p); o = len(V); V += [tuple(p-u*s*.5), tuple(p+w*s*.32), tuple(p+u*s*.6), tuple(p-w*s*.32)]; F.append((o, o+1, o+2, o+3))
def leaves(g, m, V, F):
    k = (m.name, False); q = g.p.setdefault(k, (m, [], [], [])); o = len(q[1]); q[1].extend((x, -y, z) for x, y, z in V); q[2].extend(tuple(o+i for i in f) for f in F)
    for _ in F: q[3].extend([g.r.random()]*4)

def column(g, x, y, z, h, r=.15, m=None, base=True, cap='d', red=0):
    m = m or marble(); n = 40; V = []; F = []; H = h-(.12 if base else 0)-.17; z0 = z+(.12 if base else 0)
    if base: g.box(m, x-r*1.35, y-r*1.35, z, x+r*1.35, y+r*1.35, z+.05); g.lathe(m, x, y, z+.05, [(r*1.3, 0), (r*1.36, .02), (r*1.28, .045), (r*1.1, .05), (r*1.15, .07)], 24)
    rows = [0, .3, .6, .85, 1]
    for t in rows:
        k = r*(1-.16*t*t)
        for i in range(n): a = i/n*math.tau; q = k*(1 if i % 2 else .915); V.append((x+math.cos(a)*q, y+math.sin(a)*q, z0+H*t))
    for j in range(len(rows)-1):
        for i in range(n): k = (i+1) % n; F.append((j*n+i, j*n+k, j*n+n+k, j*n+n+i))
    if red: # painted lower third
        t = red; c = plain('#8a3326', .8); g.lathe(c, x, y, z0, [(r*1.0, 0), (r*1.0, t)], 24)
    g.add(m, V, F, bevel=False); zt = z0+H; k = r*.84
    if cap == 'c':
        g.lathe(m, x, y, zt, [(k, 0), (k*1.05, .02), (k*1.0, .06), (k*1.5, .22), (k*1.55, .24)], 20)
        for i in range(16):
            a = i/16*math.tau; q = .10 if i % 2 else .18; g.tube(m, [(x+math.cos(a)*k*1.05, y+math.sin(a)*k*1.05, zt+.02), (x+math.cos(a)*k*1.3, y+math.sin(a)*k*1.3, zt+q*.8), (x+math.cos(a)*k*1.75, y+math.sin(a)*k*1.75, zt+q)], [.028, .03, .014], 6)
        g.box(m, x-r*1.4, y-r*1.4, zt+.22, x+r*1.4, y+r*1.4, zt+.28)
    else: g.lathe(m, x, y, zt, [(k, 0), (k*1.02, .02), (k*1.42, .09), (k*1.45, .1)], 24); g.box(m, x-r*1.32, y-r*1.32, zt+.1, x+r*1.32, y+r*1.32, zt+.17)
def steps(g, m, x0, x1, y1, z, n=5, d=.17):
    for i in range(n): g.box(m, x0, y1-(n-i)*d if 0 else y1-.02, 0, x1, y1+(n-i)*d, z*(i+1)/(n+1))

MODELS = {}
def model(f): MODELS[f.__name__.rstrip('_')] = f; return f

@model
def house(g, b):
    x0, y0, x1, y1, h = b['x0'], b['y0'], b['x1'], b['y1'], b['h']; w, d = x1-x0, y1-y0; seed = b.get('s', 1); r = g.r; B = (x0, y0, x1, y1); th = b.get('thatch')
    wall = ashlar('#9b8d76', .62, .3) if b.get('rough') else plaster(b['wall'], b['dado'], seed % 17); g.box(wall, x0, y0, 0, x1, y1, h, bevel=False)
    st = ashlar('#8f8674', .5, .2); g.box(st, x0-.05, y0-.05, 0, x1+.05, y1+.05, .16)
    A, C = Face(g, B, 'y'), Face(g, B, 'x')
    if th:
        wd = wood('#6b5136', '#40301f')
        for f in (A, C):
            for i in range(int(f.len/1.1)+2): u = min(f.len-.06, i*f.len/(int(f.len/1.1)+1)); f.box(wd, max(0, u-.06), u+.06, .1, h, -.02, .05)
            for z in (h*.52, h-.08): f.box(wd, 0, f.len, z-.05, z+.05, -.02, .045)
    def front(f, on):
        L = f.len
        if on:
            u = L*(.72 if b.get('shop') else .45); door(f, u)
            if b.get('shop'): shopfront(f, L*.1, L*.42)
            else: window(f, L*.16, 1.12, shut=True); window(f, L*.82, 1.12)
        else:
            u = .9
            while u < L-.6: window(f, u, 1.12, .3, .36, r.random() < .4); u += 1.9
        if b.get('two'):
            z = 2.12
            while z < h-.5:
                u = .6
                while u < L-.5: window(f, u, z, .36, .52, r.random() < .55); u += 1.25
                f.box(ashlar(TRAV, .9, .3), -.02, L+.02, z-.30, z-.22, -.02, .05); z += 1.25
            if L > 5 and h > 4: # wooden balcony
                wd = wood('#7a5735', '#4a3019'); a, e = L*.12, L*.5; z = 3.02; f.box(wd, a, e, z, z+.07, 0, .55); f.box(wd, a, e, z+.5, z+.55, .5, .55)
                for i in range(12): u = a+.03+i*(e-a-.06)/11; f.box(wd, u-.018, u+.018, z+.05, z+.5, .505, .54)
                for i in range(4): u = a+.1+i*(e-a-.2)/3; g.beam(wd, f.p(u, 0, z-.32), f.p(u, .5, z), .06)
    front(A, b.get('door') == 'y'); front(C, b.get('door') == 'x')
    if b.get('flat'):
        g.box(wall, x0, y0, h, x1, y0+.14, h+.3, False); g.box(wall, x0, y0, h, x0+.14, y1, h+.3, False); g.box(wall, x0, y1-.14, h, x1, y1, h+.3, False); g.box(wall, x1-.14, y0, h, x1, y1, h+.3, False); g.box(plain('#b59d74', .95, 0., .15, 3), x0+.1, y0+.1, h-.05, x1-.1, y1-.1, h+.04); wd = wood()
        for i in range(int(w/.7)): u = x0+.35+i*.7; g.tube(wd, [(u, y1-.05, h-.12), (u, y1+.16, h-.12)], .045, 8)
        for i in range(int(d/.7)): u = y0+.35+i*.7; g.tube(wd, [(x1-.05, u, h-.12), (x1+.16, u, h-.12)], .045, 8)
        X, Y = x0+w*.3, y0+d*.35; c = cloth(r.choice(['#b8543a', '#c9a25a', '#7a8a72']), '#e6d8b8')
        for a, e in ((0, 0), (1.5, 0), (0, 1.2), (1.5, 1.2)): g.tube(wd, [(X+a, Y+e, h), (X+a, Y+e, h+1.0)], .03, 6)
        g.poly(c, [(X-.1, Y-.1, h+1.0), (X+1.6, Y-.1, h+1.0), (X+1.6, Y+1.3, h+.96), (X-.1, Y+1.3, h+.96)])
        for i in range(4): amphora(g, x1-.45-r.random()*.3, y0+.5+i*.3, h+.04, .6)
        return
    if th: return thatched(g, B, h, b['ridge'], .86)
    gable(g, B, h, b['ridge'], .32, .42, wall)
    if r.random() < .55 and not b.get('rough'): ivy(g, A, w*(.03 if b.get('shop') else .3)+.1, h, .8 if b.get('shop') else 1.3)
    if r.random() < .45: ivy(g, C, d*(.2+.6*r.random()), h, 1.2)
def thatched(g, B, h, axis, pitch):
    x0, y0, x1, y1 = B; half = ((y1-y0) if axis == 'x' else (x1-x0))/2; wallm = plaster('#c4ad88', '#8f7a58', 2); c, zr, ze = gable(g, B, h, axis, .5, pitch, wallm, thatch=True); a0, a1 = (x0, x1) if axis == 'x' else (y0, y1); m = straw(); r = g.r; f = (lambda t, u, v: (t, u, v)) if axis == 'x' else (lambda t, u, v: (u, t, v))
    n = 22; k = 8; e = half+.5
    for s in (-1, 1):
        V = []; F = []
        for j in range(k+1):
            for i in range(n+1): t = a0-.5+(a1-a0+1)*i/n; q = j/k; bul = .12*math.sin(q*math.pi)+.04*r.random(); V.append(f(t, c+s*e*q, zr+.16-e*pitch*q+bul))
        o = len(V)
        for j in range(k):
            for i in range(n): a = j*(n+1)+i; F.append((a, a+1, a+n+2, a+n+1))
        for i in range(n+1): t = a0-.5+(a1-a0+1)*i/n; V.append(f(t, c+s*(e-.04), ze-.14-.06*r.random()))
        for i in range(n): F.append((k*(n+1)+i, k*(n+1)+i+1, o+i+1, o+i))
        if (s > 0) != (axis == 'x'): F = [q[::-1] for q in F]
        g.add(m, V, F, bevel=False)
    for t in (a0-.5, a1+.5): g.poly(m, [f(t, c-e, ze-.12), f(t, c-e, ze+.18), f(t, c, zr+.22), f(t, c+e, ze+.18), f(t, c+e, ze-.12), f(t, c, zr-.12)])
    g.tube(m, [f(a0-.55, c, zr+.18), f(a1+.55, c, zr+.18)], .16, 10); wd = wood('#6b5136', '#40301f')
    for i in range(int((a1-a0)/.7)+1): t = a0-.3+i*.75; g.beam(wd, f(t-.12, c-.4, zr-.05), f(t+.12, c+.12, zr+.45), .05); g.beam(wd, f(t-.12, c+.4, zr-.05), f(t+.12, c-.12, zr+.45), .05)
@model
def temple(g, b):
    x0, y0, x1, y1 = b['x0'], b['y0'], b['x1'], b['y1']; w, d = x1-x0, y1-y0; p = .85; H = b['h']+.2; m = marble('#ece5d4' if b.get('pure') else '#dccfb2'); st = ashlar(TRAV, .9, .28); por = 2.1; yc = y1-.9-por
    g.box(st, x0, y0, 0, x1, y1-.75, p-.02); g.box(st, x0-.08, y0-.08, 0, x1+.08, y1-.7, .16); g.box(st, x0-.06, y0-.06, p-.12, x1+.06, y1-.7, p)
    for i in range(6): z = p*(1-(i+1)/7); g.box(st, x0+1.2, y1-.8, 0, x1-1.2, y1-.75+(i+1)*.14, z+.0)
    for u in (x0, x1-1.2): g.box(st, u, y1-.8, 0, u+1.2, y1+.02, p)
    cw = plaster('#e3d4b4', '#7f2d24', 4, .4) if not b.get('pure') else ashlar('#e9e3d3', .9, .4, .5); g.box(cw, x0+.35, y0+.3, p-.02, x1-.35, yc, H, False); f = Face(g, (x0+.35, y0+.3, x1-.35, yc), 'y'); L = f.len; u = L/2-.65
    f.box(m, u-.2, u, p, p+2.1, -.05, .1); f.box(m, u+1.3, u+1.5, p, p+2.1, -.05, .1); f.box(m, u-.3, u+1.6, p+2.0, p+2.2, -.05, .16); f.box(bronze(), u, u+.64, p, p+2.0, 0, .05); f.box(bronze(), u+.66, u+1.3, p, p+2.0, 0, .05)
    for a in (u+.08, u+.74):
        for z in (.15, .8, 1.4): f.box(verdigris(), a, a+.48, p+z, p+z+.48, .04, .075)
    n = 4 if w < 8 else 6
    for i in range(n): column(g, x0+.55+(w-1.1)*i/(n-1), y1-1.0, p, H-p, .19, m, cap='c')
    column(g, x1-.55, yc+.75, p, H-p, .19, m, cap='c'); column(g, x0+.55, yc+.75, p, H-p, .19, m, cap='c')
    q = y0+.6
    while q < yc-.3: g.box(m, x1-.38, q, p, x1-.26, q+.3, H); q += 1.15
    e = (x0+.2, y0+.12, x1-.2, y1-.72); g.box(m, e[0], e[1], H, e[2], e[3], H+.2); g.box(m, e[0]-.04, e[1]-.04, H+.2, e[2]+.04, e[3]+.04, H+.42); red = plain('#96402e', .8); E = Face(g, e, 'y'); E2 = Face(g, e, 'x')
    for F_ in (E, E2):
        u = .12
        while u < F_.len-.2: F_.box(red, u, u+.17, H+.22, H+.40, .03, .06); u += .42
        u = .06
        while u < F_.len-.05: F_.box(m, u, u+.07, H+.42, H+.49, 0, .12); u += .14
    g.box(m, e[0]-.16, e[1]-.1, H+.49, e[2]+.16, e[3]+.16, H+.57); z = H+.57; c, zr, ze = gable(g, e, z, 'y', .16, .44, plain('#8f3a2b', .8))
    half = (e[2]-e[0])/2+.16
    for s in (-1, 1): g.beam(m, (c, e[3]+.1, zr+.0), (c+s*half, e[3]+.1, ze+.0), .22, .16)
    g.lathe(gold(), c, e[3]+.05, z+half*.18, [(0, -.0), (.0, .0)], 8) if 0 else None
    for i in range(24): a = i/24*math.tau; g.beam(gold(), (c, e[3]+.03, z+half*.17), (c+math.cos(a)*.26, e[3]+.03, z+half*.17+math.sin(a)*.26), .03, .02)
    for s in (-1, 1):
        for k in range(3): g.tube(gold(), [(c+s*(.5+k*.45), e[3]+.03, z+.08), (c+s*(.6+k*.45), e[3]+.05, z+.3-k*.07), (c+s*(.75+k*.45), e[3]+.03, z+.2-k*.07)], .03, 6)
    acro(g, c, e[3]+.1, zr+.1, .55); acro(g, c-half+.1, e[3]+.1, ze+.1, .4); acro(g, c+half-.1, e[3]+.1, ze+.1, .4)
def acro(g, x, y, z, s):
    m = plain('#b86a45', .7)
    for i in range(7): a = (i-3)*.42; g.tube(m, [(x, y, z), (x+math.sin(a)*s*.4, y, z+math.cos(a)*s*.6), (x+math.sin(a*1.25)*s*.75, y, z+math.cos(a)*s*.95)], [.05*s*2, .05*s*2, .02], 6)
@model
def porch(g, b):
    x0, y0, x1, y1, h = b['x0'], b['y0'], b['x1'], b['y1'], b['h']; al = b['ax'] == 'y'; L = (x1-x0) if al else (y1-y0); n = max(2, round(L/1.5)+1); P = (lambda u, o, z: (x0+u, y0+o, z)) if al else (lambda u, o, z: (x0+o, y0+u, z)); D = (y1-y0) if al else (x1-x0); wd = wood('#6b4c30', '#3f2a19'); zt = h+.62; st = ashlar(TRAV, .9, .3)
    g.box(st, x0, y0, 0, x1, y1, .06)
    for i in range(n): x, y, z = P(.2+(L-.4)*i/(n-1), D-.22, .06); column(g, x, y, z, h-.18, .11, marble('#e8dbbf'), red=.62)
    g.beam(wd, P(.05, D-.22, h-.05), P(L-.05, D-.22, h-.05), .15, .16)
    for i in range(int(L/.45)+1): u = .08+i*(L-.16)/int(L/.45); g.beam(wd, P(u, 0, zt-.12), P(u, D+.12, h-.0), .07, .09)
    g.poly(wd, [P(-.1, 0, zt-.05), P(L+.1, 0, zt-.05), P(L+.1, D+.2, h+.03), P(-.1, D+.2, h+.03)])
    if al: tiled(g, x0-.1, x1+.1, y0, y1+.22, zt, h+.06, 'x')
    else: tiled(g, y0-.1, y1+.1, x0, x1+.22, zt, h+.06, 'y')
@model
def colon(g, b):
    x0, y0, x1, y1, h = b['x0'], b['y0'], b['x1'], b['y1'], b['h']; d = y1-y0; n = max(4, round(d/1.35)+1); st = ashlar(TRAV, .9, .3); m = marble('#e0d3b6'); g.box(st, x0-.06, y0-.06, 0, x1+.06, y1+.06, .09)
    for x in (x0+.24, x1-.24):
        for i in range(n): column(g, x, y0+.24+(d-.48)*i/(n-1), .09, h-.09, .14, m)
    for x in (x0+.24, x1-.24): g.box(m, x-.17, y0+.05, h, x+.17, y1-.05, h+.26)
    g.box(m, x0+.05, y0+.05, h, x1-.05, y0+.4, h+.26); g.box(m, x0+.05, y1-.4, h, x1-.05, y1-.05, h+.26); gable(g, (x0+.05, y0+.05, x1-.05, y1-.05), h+.26, 'y', .14, .42, m)
@model
def aqueduct(g, b):
    x0, y0, x1, y1, h, n = b['x0'], b['y0'], b['x1'], b['y1'], b['h'], b['n']; m = ashlar('#b9a078', .62, .26); L = (x1-x0)/n; pr = L*.17; sp = L-2*pr; spring = h*.62-sp/2+.3; N_ = 16
    for i in range(n):
        a = x0+i*L; c = a+L/2; R = sp/2; g.box(m, a, y0, 0, a+pr, y1, spring); g.box(m, a+L-pr, y0, 0, a+L, y1, spring); g.box(m, a-.06, y0-.08, spring-.12, a+pr+.06, y1+.08, spring); g.box(m, a+L-pr-.06, y0-.08, spring-.12, a+L+.06, y1+.08, spring)
        top = h-.55; P = [(a, spring)]+[(c-R*math.cos(math.pi*k/N_), spring+R*math.sin(math.pi*k/N_)) for k in range(N_+1)]+[(a+L, spring), (a+L, top), (a, top)]; half = N_//2
        for k in range(N_): p, q = P[1+k], P[2+k]; g.prism(m, [(p[0], p[1]), (q[0], q[1]), (q[0], top), (p[0], top)], y0+.02, y1-.02, 'y')
        g.prism(m, [(a, spring), (a+pr, spring), (a+pr, top), (a, top)], y0+.02, y1-.02, 'y'); g.prism(m, [(a+L-pr, spring), (a+L, spring), (a+L, top), (a+L-pr, top)], y0+.02, y1-.02, 'y'); v = ashlar('#d0b98e', .3, .3)
        for k in range(13):
            t0, t1 = math.pi*k/13+.012, math.pi*(k+1)/13-.012; q = lambda t, r_: (c-r_*math.cos(t), spring+r_*math.sin(t)); g.prism(v, [q(t0, R-.02), q(t1, R-.02), q(t1, R+.3), q(t0, R+.3)], y0-.05, y1+.05, 'y')
    g.box(m, x0, y0-.08, h-.55, x1, y1+.08, h-.45); g.box(m, x0, y0, h-.45, x1, y0+.24, h); g.box(m, x0, y1-.24, h-.45, x1, y1, h); g.box(water(), x0, y0+.2, h-.45, x1, y1-.2, h-.14, False); r = g.r; V = []; F = []; lf = leaf('#4a6326', '#7c8a3c')
    for _ in range(5*n):
        a = x0+r.random()*(x1-x0); z = h-.05
        while z > h-.3-r.random()*1.1: z -= .05; [leafq(V, F, (a+(r.random()-.5)*.2, y1+.05+r.random()*.06, z+r.random()*.1), .07, r) for _ in range(3)]
    leaves(g, lf, V, F)
@model
def gate(g, b):
    x0, y0, x1, y1, h = b['x0'], b['y0'], b['x1'], b['y1'], b['h']; m = ashlar('#b3a07c', .7, .32); d = y1-y0; c = (y0+y1)/2; R = d*.29; sp = h*.42; N_ = 18; a, e = c-R, c+R; g.box(m, x0, y0, 0, x1, a, sp); g.box(m, x0, e, 0, x1, y1, sp); top = h-.6
    for k in range(N_): t0, t1 = math.pi*k/N_, math.pi*(k+1)/N_; p, q = (c-R*math.cos(t0), sp+R*math.sin(t0)), (c-R*math.cos(t1), sp+R*math.sin(t1)); g.prism(m, [p, q, (q[0], top), (p[0], top)], x0, x1, 'x')
    g.box(m, x0, y0, sp, x1, a, top); g.box(m, x0, e, sp, x1, y1, top); v = ashlar('#d6c39a', .3, .3)
    for k in range(17): t0, t1 = math.pi*k/17+.01, math.pi*(k+1)/17-.01; q = lambda t, r_: (c-r_*math.cos(t), sp+r_*math.sin(t)); g.prism(v, [q(t0, R-.02), q(t1, R-.02), q(t1, R+.32), q(t0, R+.32)], x0-.06, x1+.06, 'x')
    g.box(v, x0-.1, y0-.1, top, x1+.1, y1+.1, top+.14)
    for s in (y0, y1-.7): g.box(m, x0-.12, s-.12 if s == y0 else s, 0, x1+.12, s+.7 if s == y0 else s+.82, h-.1)
    n = 7
    for i in range(n):
        y = y0+.1+i*(d-.5)/(n-1)
        for x in (x0, x1-.28): g.box(m, x, y, top+.14, x+.28, y+.42, top+.62)
    f = Face(g, (x0, y0, x1, y1), 'x')
    for s in (-1, 1): g.lathe(bronze(), x1+.1, c+s*(R+.6), sp+.5, [(0, 0)]+[(.24, .0), (.24, .06), (.0, .08)], 18, tilt=(0, math.pi/2))
@model
def cwall(g, b):
    x0, y0, x1, y1, h = b['x0'], b['y0'], b['x1'], b['y1'], b['h']; m = ashlar('#a99878', .6, .3); al = x1-x0 > y1-y0; g.box(m, x0, y0, 0, x1, y1, h); g.box(m, x0-.05, y0-.05, 0, x1+.05, y1+.05, .25); g.box(m, x0-.06, y0-.06, h-.1, x1+.06, y1+.06, h); L = (x1-x0) if al else (y1-y0); n = max(2, round(L/.8))
    for i in range(n):
        u = i*L/n+.08
        if g.r.random() < .1: continue
        if al: g.box(m, x0+u, y1-.26, h, x0+u+.45, y1, h+.42)
        else: g.box(m, x1-.26, y0+u, h, x1, y0+u+.45, h+.42)
@model
def statue(g, b):
    x0, y0, x1, y1, h = b['x0'], b['y0'], b['x1'], b['y1'], b['h']; v = b.get('v', 0); st = ashlar(TRAV, .9, .4, .7); p = h*.36; g.box(st, x0, y0, 0, x1, y1, .12); g.box(st, x0+.08, y0+.08, .12, x1-.08, y1-.08, p-.08); g.box(st, x0+.02, y0+.02, p-.1, x1-.02, y1-.02, p)
    m = verdigris() if v == 2 else marble('#cfc3a8'); person(g, (x0+x1)/2, (y0+y1)/2, p, (h-p)/1.75, m, v)
def person(g, x, y, z, s, m, v=0, trim=None):
    """A draped standing figure of stone or bronze, facing the viewer."""
    f = Vector((.7071, .7071, 0)); r = Vector((.7071, -.7071, 0)); o = Vector((x, y, z)); q = lambda a, b_, c: tuple(o+(r*a+f*b_)*s+Vector((0, 0, c*s))); g.lathe(m, x, y, z, [(.26*s, 0), (.26*s, .05*s), (.24*s, .06*s)], 18)
    V = []; F = []; n = 44; rows = [(.06, .19, .15), (.3, .17, .135), (.6, .165, .13), (.9, .165, .125), (1.05, .15, .11), (1.25, .185, .12), (1.38, .19, .115), (1.45, .11, .09), (1.5, .06, .06)]
    for j, (h, a, b_) in enumerate(rows):
        for i in range(n):
            t = i/n*math.tau; fo = 1+(.09 if h < 1 else .035)*math.sin(t*13+h*3+v)*(1-h*.35)+.03*math.sin(t*5+h*7); V.append(q(math.cos(t)*a*fo, math.sin(t)*b_*fo, h))
    for j in range(len(rows)-1):
        for i in range(n): k = (i+1) % n; F.append((j*n+i, j*n+k, j*n+n+k, j*n+n+i))
    g.add(m, V, F, bevel=False); g.tube(m, [q(0, .0, 1.46), q(0, .01, 1.58)], .055*s, 10); g.lathe(m, *q(0, .02, 1.64), [(0, -.13*s), (.06*s, -.11*s), (.088*s, -.02*s), (.09*s, .05*s), (.06*s, .11*s), (0, .13*s)], 14)
    g.blob(m, *q(0, -.01, 1.69), .1*s, .1*s, .085*s, .25, 2); g.tube(m, [q(0, .1, 1.62), q(0, .125, 1.6)], [.012*s, .018*s], 6)
    for k in range(5): a = -.9+k*.2; g.tube(m, [q(-.17+k*.02, .02, 1.42), q(-.03+k*.045, .135, 1.15-k*.05), q(.14, .1, .92-k*.06), q(.17, .0, .82-k*.07)], .024*s, 6)
    if v == 0: g.tube(m, [q(-.18, 0, 1.38), q(-.3, .08, 1.18), q(-.36, .22, 1.32)], [.055*s, .045*s, .032*s], 8); g.tube(m, [q(.18, 0, 1.38), q(.24, .05, 1.12), q(.15, .15, 1.0)], [.055*s, .045*s, .035*s], 8); g.tube(m, [q(.15, .16, .9), q(.15, .16, 1.12)], .03*s, 8)
    elif v == 1: g.tube(m, [q(-.18, 0, 1.38), q(-.36, .05, 1.5), q(-.4, .12, 1.78)], [.055*s, .045*s, .03*s], 8); g.tube(m, [q(.18, 0, 1.38), q(.25, .02, 1.1), q(.23, .12, .92)], [.055*s, .045*s, .035*s], 8)
    else: g.tube(m, [q(-.18, 0, 1.38), q(-.36, .02, 1.3), q(-.38, .1, 1.5)], [.055*s, .045*s, .035*s], 8); g.tube(m, [q(-.38, .1, .06), q(-.38, .1, 2.05)], .018*s, 8); g.tube(m, [q(-.38, .1, 2.05), q(-.38, .1, 2.2)], [.04*s, .002], 6); g.tube(m, [q(.18, 0, 1.38), q(.26, .03, 1.12), q(.22, .12, .95)], [.055*s, .045*s, .035*s], 8); g.lathe(m, *q(0, .0, 1.72), [(.115*s, 0), (.11*s, .06*s), (.05*s, .11*s), (0, .12*s)], 14)
