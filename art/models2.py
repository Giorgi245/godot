from models import *
from models import model
def bk(b): return b['x0'], b['y0'], b['x1'], b['y1'], b['h']
WD = lambda: wood()
def planks(g, m, x0, y0, z0, x1, y1, z1, along='x', w=.17):
    L = (y1-y0) if along == 'x' else (x1-x0); n = max(1, round(L/w))
    for i in range(n):
        a, e = i*L/n+.006, (i+1)*L/n-.006
        if along == 'x': g.box(m, x0, y0+a, z0, x1, y0+e, z1+.008*g.r.random())
        else: g.box(m, x0+a, y0, z0, x0+e, y1, z1+.008*g.r.random())
@model
def basilica(g, b):
    x0, y0, x1, y1, h = bk(b); w, d = x1-x0, y1-y0; m = marble('#ddd0b2'); st = ashlar(TRAV, .9, .3); z = h*.56; g.box(st, x0-.1, y0-.1, 0, x1+.1, y1+.1, .14); g.box(plain('#6b4634', .95), x0+.9, y0+.9, 0, x1-.9, y1-.9, h, False); g.box(st, x0+.5, y0+.5, 0, x1-.0-.5, y1-.5, .2)
    for side in ('y', 'x'):
        L = w if side == 'y' else d; n = max(3, round(L/1.9)); sp = L/n; pr = .42
        for tier, (a, e) in enumerate(((.14, z), (z+.16, h))):
            q = (sp-pr)/2; spr = e-q-.36; P = lambda u: (x0 if side == 'y' else y0)+u; A, B = ((y1-.42, y1) if side == 'y' else (x1-.417, x1+.004)); ax = 'y' if side == 'y' else 'x'
            for i in range(n):
                u = i*sp; c = P(u+sp/2)
                for s0, s1 in ((P(u), P(u+pr/2)), (P(u+sp-pr/2), P(u+sp)-(.006 if i == n-1 else 0))): g.prism(st, [(s0, a), (s1, a), (s1, e), (s0, e)], A, B, ax)
                for k in range(12):
                    t0, t1 = math.pi*k/12, math.pi*(k+1)/12; p0, p1 = (c-q*math.cos(t0), spr+q*math.sin(t0)), (c-q*math.cos(t1), spr+q*math.sin(t1)); g.prism(st, [p0, p1, (p1[0], e), (p0[0], e)], A, B, ax)
                X, Y = (P(u), y1+.05) if side == 'y' else (x1+.05, P(u))
                if i: column(g, X, Y, a, e-a, .13, m)
            if side == 'y': g.box(m, x0-.08, y1-.4, e, x1+.12, y1+.16, e+.17)
            else: g.box(m, x1-.4, y0-.08, e, x1+.16, y1+.12, e+.17)
    for i in range(int(w/1.9)): 
        X = x0+1.9*(i+.95)
        if X < x1-.6: person(g, X, y1-.62, z+.18, .55, marble('#cfc3a8'), i % 3)
    gable(g, (x0, y0, x1, y1), h+.17, 'x' if w >= d else 'y', .3, .34, st)
@model
def curia(g, b):
    x0, y0, x1, y1, h = bk(b); w, d = x1-x0, y1-y0; pl = b.get('plain'); m = marble('#ddd0b2'); wall = ashlar('#978972', .7, .34) if pl else plaster('#ddd0b4', '#8f8370', 6, .3); g.box(wall, x0, y0, 0, x1, y1, h, False); st = ashlar(TRAV, .9, .3); g.box(st, x0-.08, y0-.08, 0, x1+.08, y1+.08, .22); A, C = Face(g, (x0, y0, x1, y1), 'y'), Face(g, (x0, y0, x1, y1), 'x')
    if pl:
        door(A, w/2-.45, .9, 1.6); [window(A, u, 1.75, .3, .26) for u in (.45, w-.8)]
        for i in range(4): A.box(iron(), w/2-.45+.1+i*.22, w/2-.45+.14+i*.22, .1, 1.6, .05, .08)
    else:
        for i in range(3): g.box(st, x0+w/2-1.6+i*.1, y1, 0, x0+w/2+1.6-i*.1, y1+.7-i*.2, .1*(i+1))
        u = w/2-.6; A.box(m, u-.2, u, .3, 2.75, -.05, .12); A.box(m, u+1.2, u+1.4, .3, 2.75, -.05, .12); A.box(m, u-.35, u+1.55, 2.7, 2.95, -.05, .2); A.box(bronze(), u, u+.59, .3, 2.7, 0, .05); A.box(bronze(), u+.61, u+1.2, .3, 2.7, 0, .05)
        for a in (u+.07, u+.68):
            for z in (.45, 1.2, 1.95): A.box(verdigris(), a, a+.45, z, z+.6, .04, .08)
        for q in (.45, w/2-.35, w-1.15): window(A, q, h-1.35, .7, .75)
        A.box(m, -.06, w+.06, h-.35, h-.1, -.02, .1); C.box(m, -.06, d+.06, h-.35, h-.1, -.02, .1); [A.box(m, q, q+.3, .2, h-.35, -.02, .07) for q in (.02, w-.32)]
    q = .9
    while q < d-.8: window(C, q, h-(.95 if pl else 1.5), .34, .3 if pl else .6); q += 1.8
    gable(g, (x0, y0, x1, y1), h, 'y', .28, .42, wall)
def stand(g, b, ns):
    x0, y0, x1, y1, h = bk(b); n = 4; wd = wood('#9a7650', '#6b4a2e'); wd2 = wood('#7a5a3c', '#4d3420'); st = b.get('st'); r = g.r; s = ((y1-y0) if ns else (x1-x0))/n; m = ashlar('#bcab8a', .8, .3)
    for i in range(n):
        z = h-i*(h-.75)/(n-1)
        if st: g.box(m, *((x0, y0+i*s, 0, x1, y0+(i+1)*s, z) if ns else (x0+i*s, y0, 0, x0+(i+1)*s, y1, z)))
        elif ns:
            planks(g, wd, x0, y0+i*s, z-.05, x1, y0+(i+1)*s+.04, z, 'x', .2); planks(g, wd2, x0, y0+(i+1)*s-.05, z-.55, x1, y0+(i+1)*s, z-.05, 'y', .22); g.box(wd2, x0+.03, y0+i*s, 0, x1-.03, y0+(i+1)*s-.06, z-.06)
            planks(g, wd2, x1-.03, y0+i*s, 0, x1, y0+(i+1)*s, z-.05, 'x', .2)
        else:
            planks(g, wd, x0+i*s, y0, z-.05, x0+(i+1)*s+.04, y1, z, 'y', .2); planks(g, wd2, x0+(i+1)*s-.05, y0, z-.55, x0+(i+1)*s, y1, z-.05, 'x', .22); g.box(wd2, x0+i*s, y0+.03, 0, x0+(i+1)*s-.06, y1-.03, z-.06)
            planks(g, wd2, x0+i*s, y1-.03, 0, x0+(i+1)*s, y1, z-.05, 'y', .2)
    L = (x1-x0) if ns else (y1-y0); c = cloth('#8a2a20')
    for i in range(int(L/2.4)):
        u = .5+i*2.4
        if ns: g.box(c, x0+u, y1, .12, x0+u+1.3, y1+.03, .66, False); g.box(gold(), x0+u, y1, .10, x0+u+1.3, y1+.04, .14)
        else: g.box(c, x1, y0+u, .12, x1+.03, y0+u+1.3, .66, False); g.box(gold(), x1, y0+u, .10, x1+.04, y0+u+1.3, .14)
@model
def standN(g, b): stand(g, b, 1)
@model
def standW(g, b): stand(g, b, 0)
@model
def fence(g, b):
    x0, y0, x1, y1, h = bk(b); al = x1-x0 > y1-y0; L = (x1-x0) if al else (y1-y0); m = wood('#8a6a48', '#54391f'); n = max(1, round(L/.17))
    for i in range(n):
        u = i*L/n; q = h-.05+.07*g.r.random()
        if al: g.box(m, x0+u+.008, y0+.03, 0, x0+u+L/n-.008, y0+.09, q)
        else: g.box(m, x0+.03, y0+u+.008, 0, x0+.09, y0+u+L/n-.008, q)
    for z in (.22, .55): g.box(m, *((x0, y0+.09, z, x1, y0+.14, z+.09) if al else (x0+.09, y0, z, x0+.14, y1, z+.09)))
def fruit(g, x0, y0, x1, y1, z, cols, s=.055, n=60):
    ms = [plain(c, .45, 0., .2) for c in cols]; r = g.r
    for i in range(n): u, v = r.random(), r.random(); g.blob(ms[int(u*len(ms)) % len(ms)], x0+u*(x1-x0), y0+v*(y1-y0), z+.05*(1-abs(v-.5)*2)*1.6+r.random()*.02, s, s, s, .05, 1)
@model
def stall(g, b):
    x0, y0, x1, y1, h = bk(b); wd = wood(); c = cloth(b.get('c', '#a33c2c'), '#e6d9b8', .28); w = x1-x0; q = b.get('g')
    for x in (x0+.06, x1-.06):
        g.tube(wd, [(x, y0+.06, 0), (x, y0+.06, h+.35)], .04, 8); g.tube(wd, [(x, y1+.25, 0), (x, y1+.25, h-.12)], .035, 8)
    n = 16; V = []; F = []
    for j in range(7):
        for i in range(n+1): v = j/6; V.append((x0-.14+(w+.28)*i/n, y0-.12+(y1-y0+.55)*v, h+.42-.55*v-.10*math.sin(v*math.pi)*(1+.3*math.cos(i/n*math.tau*2))))
    for i in range(n+1): V.append((x0-.14+(w+.28)*i/n, y1+.45, h-.13-.16-(.05 if i % 2 else 0)))
    for j in range(7):
        for i in range(n): a = j*(n+1)+i; F.append((a, a+1, a+n+2, a+n+1))
    g.add(c, V, [f[::-1] for f in F], bevel=False); planks(g, wd, x0, y0+.1, .62, x1, y1, .67, 'x'); planks(g, wd, x0+.02, y1-.05, 0, x1-.02, y1, .62, 'y', .2); planks(g, wd, x1-.05, y0+.1, 0, x1, y1, .62, 'x', .2); r = g.r
    if q == 'food':
        for i, cs in enumerate((['#a8301f', '#c24a2a'], ['#5a2440', '#40203a'], ['#c9a23c', '#d8b04a'], ['#6b7a35', '#8a963f'])): a = x0+.06+i*w/4.1; g.box(wd, a, y0+.16, .67, a+w/4.6, y1-.06, .74); fruit(g, a+.05, y0+.22, a+w/4.6-.05, y1-.12, .77, cs, .05, 46)
    elif q == 'cloth':
        for i in range(9): a = x0+.12+i*(w-.3)/9; k = cloth(r.choice(['#8a2a20', '#c79a4b', '#3f5f6b', '#6b4a7a', '#dccba4', '#5f6f45'])); g.tube(k, [(a, y0+.2, .75), (a, y1-.06, .75)], .085, 10); g.tube(k, [(a+.08, y0+.25, .9), (a+.08, y1-.12, .9)], .075, 10) if i % 2 else None
        for i in range(4): k = cloth(r.choice(['#9a3426', '#d2a452', '#e0d2b0'])); a = x0+.2+i*.5; g.box(k, a, y0+.07, .95, a+.36, y0+.09, h+.2, False)
    else:
        for i in range(12): pot(g, x0+.15+(i % 6)*(w-.3)/5, y0+.3+(i//6)*.34, .67, .09+.05*r.random())
        for i in range(3): amphora(g, x1+.12, y0+.2+i*.26, 0, .75)
@model
def fountain(g, b):
    x0, y0, x1, y1, h = bk(b); st = ashlar(TRAV, .7, .3); t = .17; z = .52
    g.box(st, x0-.12, y0-.12, 0, x1+.12, y1+.12, .08)
    for a in ((x0, y0, x1, y0+t), (x0, y1-t, x1, y1), (x0, y0+t, x0+t, y1-t), (x1-t, y0+t, x1, y1-t)): g.box(st, a[0], a[1], .08, a[2], a[3], z)
    g.box(water('#2f6462'), x0+t, y0+t, .1, x1-t, y1-t, z-.11, False); cx = (x0+x1)/2; g.box(st, cx-.26, y0-.02, .08, cx+.26, y0+.42, h); g.box(st, cx-.32, y0-.06, h-.08, cx+.32, y0+.47, h+.02); br = bronze(); g.lathe(br, cx, y0+.44, h*.72, [(0, -.12), (.1, -.09), (.13, 0), (.1, .09), (0, .13)], 14); P = [(cx, y0+.5+.10*k, h*.68-.028*k*k) for k in range(5)]; g.tube(plain('#cfe0dc', .1), P, [.03, .028, .026, .024, .03], 8)
@model
def vexil(g, b):
    x, y, h = b['x0']+.12, b['y0']+.12, b['h']; wd = wood('#6b4a2c', '#3e2a1b'); g.lathe(ashlar(TRAV), x, y, 0, [(.16, 0), (.15, .08), (.06, .1)], 12); g.tube(wd, [(x, y, 0), (x, y, h)], .026, 8); d = (.7071, -.7071); q = lambda u, z, o=0: (x+d[0]*u+.7*o, y+d[1]*u+.7*o, z); g.tube(bronze(), [q(-.36, h-.3), q(.36, h-.3)], .022, 8); c = cloth('#93271d'); V = []; F = []; n = 14
    for j in range(9):
        for i in range(n+1): u = i/n; v = j/8; V.append(q(-.31+.62*u, h-.31-.86*v-(.03 if j == 8 and i % 2 else 0), .06+.05*math.sin(u*9+v*2)*(.3+v)))
    for j in range(8):
        for i in range(n): a = j*(n+1)+i; F.append((a, a+1, a+n+2, a+n+1))
    g.add(c, V, F, bevel=False); go = gold()
    for a, e in ((-.25, -.2), (.2, .25)): g.poly(go, [q(a, h-.4, .12), q(e, h-.4, .12), q(e, h-1.05, .13), q(a, h-1.05, .13)])
    for z in (h-.42, h-1.05): g.poly(go, [q(-.25, z, .125), q(.25, z, .125), q(.25, z-.045, .125), q(-.25, z-.045, .125)])
    for i in range(16): a = i/16*math.tau; g.beam(go, q(math.cos(a)*.13, h-.73+math.sin(a)*.13, .135), q(math.cos(a+.4)*.13, h-.73+math.sin(a+.4)*.13, .135), .03)
    eagle(g, x, y, h, .34)
def eagle(g, x, y, z, s):
    go = gold(); d = Vector((.7071, -.7071, 0)); q = lambda u, k, o=0: tuple(Vector((x, y, z))+d*u*s+Vector((.7*o*s, .7*o*s, k*s))); g.blob(go, *q(0, .3), .16*s, .16*s, .34*s, .05, 2); g.blob(go, *q(.04, .74), .12*s, .12*s, .13*s, .05, 2); g.tube(go, [q(.1, .74), q(.26, .68)], [.05*s, .01*s], 6)
    for i in (-1, 1):
        for k in range(6): a = .5+k*.17; g.tube(go, [q(i*.1, .45), q(i*(.35+.06*k), .72+.10*(3-k)), q(i*(.8-.05*k), .95-.17*k)], [.05*s, .06*s, .02*s], 6)
@model
def hcol(g, b):
    x0, y0, x1, y1, h = bk(b); st = ashlar(TRAV, .9, .4, .7); x, y = (x0+x1)/2, (y0+y1)/2; g.box(st, x0, y0, 0, x1, y1, .16); g.box(st, x0+.1, y0+.1, .16, x1-.1, y1-.1, .85); g.box(st, x0+.04, y0+.04, .78, x1-.04, y1-.04, .88); column(g, x, y, .88, h-.88, .2, marble('#d6c9ac'), cap='c'); person(g, x, y, h+.02, .62, gold(), 1); 
@model
def brazier(g, b):
    x, y, h = b['x0']+.2, b['y0']+.2, b['h']; br = bronze()
    for k in range(3): a = k*2.094+.5; g.tube(br, [(x+math.cos(a)*.2, y+math.sin(a)*.2, 0), (x+math.cos(a)*.1, y+math.sin(a)*.1, h*.5), (x+math.cos(a)*.17, y+math.sin(a)*.17, h*.8)], .022, 6)
    g.lathe(br, x, y, h*.72, [(.05, 0), (.17, .06), (.22, .16), (.24, .17), (.2, .15), (.05, .1)], 18); m = N('coal'); n = m.noise(14, 3, .6); m.end('#1a0f0b', .9); m.put(m.b.inputs['Emission Color'], m.mix(m.step(n, .4, .7), '#5a1204', '#ff9a3c')); m.b.inputs['Emission Strength'].default_value = 2.4
    for i in range(16): g.blob(m.m, x+(g.r.random()-.5)*.26, y+(g.r.random()-.5)*.26, h*.86, .05, .05, .04, .2, 1)
@model
def ruin(g, b):
    x0, y0, x1, y1, h = bk(b); r = g.r; st = ashlar('#b5a588', .6, .3, 1.4); m = marble('#d0c3a6', 1.5); w = x1-x0; g.box(st, x0, y0, 0, x1, y1, .13); n = max(2, int(w/.6))
    for i in range(n): q = h*(.35+.65*abs(math.sin(i*1.7+b.get('s', 1)))); g.box(st, x0+i*w/n, y0, .13, x0+(i+1)*w/n-.01, y0+.32, max(.3, round(q/.3)*.3+.1*r.random()))
    for i in range(3):
        x, y = x0+.35+i*(w-.7)/2, y1-.4; q = h*(.4+.6*r.random()) if i != 1 else .4; g.lathe(m, x, y, .13, [(.2, 0), (.2, .06), (.155, .08), (.15, q-.05), (.13+.03*r.random(), q)], 20)
    g.tube(m, [(x0+w*.35, y1+.15, .15), (x0+w*.35+.95, y1+.35, .15)], .15, 18)
    for i in range(12): s = .08+.13*r.random(); g.blob(st, x0+r.random()*w, y0+.3+r.random()*(y1-y0), s*.6, s, s, s*.8, .3, 1)
    V = []; F = []
    for i in range(500): leafq(V, F, (x0+r.random()*w, y0+r.random()*(y1-y0+.2), .12+r.random()*.16), .07, r)
    leaves(g, leaf('#4f6428', '#83904a'), V, F); f = Face(g, (x0, y0, x1, y0+.32), 'y'); ivy(g, f, w*.4, h*.6, 1.)
@model
def altar(g, b):
    x0, y0, x1, y1, h = bk(b); m = marble('#d8ccb0'); g.box(m, x0-.06, y0-.06, 0, x1+.06, y1+.06, .12); g.box(m, x0+.05, y0+.05, .12, x1-.05, y1-.05, h-.14); g.box(m, x0-.03, y0-.03, h-.15, x1+.03, y1+.03, h-.03)
    for x in (x0+.02, x1-.02): g.tube(m, [(x, y0, h), (x, y1, h)], .06, 10)
    y = y1-.03; n = 9; lf = leaf('#4d6a2c', '#7a8a3c'); V = []; F = []
    for i in range(160): t = g.r.random(); leafq(V, F, (x0+.1+t*(x1-x0-.2), y+.03, h*.62-.13*math.sin(t*math.pi)+.03*g.r.random()), .05, g.r)
    leaves(g, lf, V, F); g.lathe(bronze(), (x0+x1)/2, (y0+y1)/2, h, [(.05, 0), (.13, .05), (.14, .06), (.03, .03)], 14)
@model
def anvil(g, b):
    x, y = b['x0']+.25, b['y0']+.2; g.lathe(wood(), x, y, 0, [(.2, 0), (.21, .1), (.19, .38)], 14); i = iron(); g.box(i, x-.09, y-.07, .38, x+.09, y+.07, .48); g.box(i, x-.22, y-.09, .48, x+.16, y+.09, .6); g.tube(i, [(x+.14, y, .55), (x+.38, y, .57)], [.07, .01], 8); g.beam(wood(), (x-.1, y-.2, .63), (x+.05, y+.12, .63), .03); g.box(i, x-.0, y+.06, .6, x+.1, y+.18, .68)
@model
def forge(g, b):
    x0, y0, x1, y1, h = bk(b); st = ashlar('#8d7a62', .4, .2, 1.3); g.box(st, x0, y0, 0, x1, y1, .62); g.box(st, x0, y0, .62, x1, y0+.22, h+.5); g.box(st, x0, y0+.2, .62, x0+.16, y1, h+.1); m = N('fire'); n = m.noise(12, 3, .6); m.end('#1a0f0b'); m.put(m.b.inputs['Emission Color'], m.mix(m.step(n, .35, .65), '#7a1a04', '#ffb04a')); m.b.inputs['Emission Strength'].default_value = 3.5
    for i in range(22): g.blob(m.m, x0+.25+g.r.random()*.45, y0+.32+g.r.random()*.4, .66, .06, .06, .05, .2, 1)
@model
def table(g, b):
    x0, y0, x1, y1, h = bk(b); wd = wood(); planks(g, wd, x0, y0, h-.06, x1, y1, h, 'x'); [g.box(wd, x, y, 0, x+.07, y+.07, h-.06) for x in (x0+.08, x1-.15) for y in (y0+.05, y1-.12)]; g.box(wd, x0+.1, y0+.08, h-.14, x1-.1, y0+.12, h-.06)
    if x1-x0 > .9: pot(g, x0+.35, y0+.25, h, .06); g.lathe(plain('#b9743f'), x0+.75, y0+.36, h, [(.1, 0), (.12, .02), (.1, .015)], 14); g.lathe(plain('#8a4a30'), x0+1.1, y0+.22, h, [(.03, 0), (.045, .07), (.035, .07)], 10); g.blob(plain('#b98a4a'), x0+.75, y0+.36, h+.03, .07, .06, .04, .1, 2)
@model
def bench(g, b):
    x0, y0, x1, y1, h = bk(b)
    if b.get('st'): g.box(marble('#d9ccae'), x0, y0, 0, x1, y1, h-.06); g.box(marble('#e6dbc0'), x0-.02, y0-.02, h-.07, x1+.02, y1+.03, h); return
    wd = wood(); planks(g, wd, x0, y0, h-.05, x1, y1, h, 'x'); [g.box(wd, x, y0+.04, 0, x+.06, y1-.04, h-.05) for x in (x0+.12, x1-.18)]
@model
def amph(g, b):
    x0, y0, x1, y1, h = bk(b); r = g.r
    for u, v, s in ((.2, .2, 1), (.75, .15, .92), (.42, .7, .95), (.95, .72, .8)): amphora(g, x0+u*(x1-x0), y0+v*(y1-y0), 0, (h+.12)*s)
@model
def crate(g, b):
    x0, y0, x1, y1, h = bk(b); wd = wood('#9a7650', '#5f422a')
    def one(a, c, z, w, d, q): planks(g, wd, a+.02, c+d-.03, z+.02, a+w-.02, c+d, z+q-.02, 'y', .14); planks(g, wd, a+w-.03, c+.02, z+.02, a+w, c+d-.02, z+q-.02, 'x', .14); planks(g, wd, a, c, z+q-.03, a+w, c+d, z+q, 'x', .14); [g.box(wd, X, Y, z, X+.06, Y+.06, z+q) for X, Y in ((a, c+d-.05), (a+w-.05, c+d-.05), (a+w-.05, c))]; [g.box(wd, a, c+d-.01, Z, a+w+.01, c+d+.012, Z+.06) for Z in (z, z+q-.06)]; [g.box(wd, a+w-.01, c, Z, a+w+.012, c+d+.01, Z+.06) for Z in (z, z+q-.06)]
    one(x0, y0, 0, x1-x0, y1-y0, h); one(x0+.12, y0+.05, h, .36, .34, .3)
@model
def cart(g, b):
    x0, y0, x1, y1, h = bk(b); wd = wood(); planks(g, wd, x0, y0+.1, .5, x1, y1-.1, .56, 'x'); [planks(g, wd, x0, y, .56, x1, y+.05, .86, 'x', .05) for y in (y0+.08, y1-.13)]; g.box(wd, x0, y0+.1, .56, x0+.05, y1-.1, .86); [g.box(wd, x0+u, y1-.1, .5, x0+u+.06, y1-.05, .9) for u in (.02, .95, x1-x0-.1)]; [g.beam(wd, (x1-.1, y, .52), (x1+.85, y+(.12 if y < (y0+y1)/2 else -.12), .38), .06) for y in (y0+.25, y1-.25)]
    for y in (y0-.02, y1+.02):
        cx = x0+.95; n = 22
        for i in range(n): a, e = i/n*math.tau, (i+1)/n*math.tau; g.beam(wd, (cx+math.cos(a)*.44, y, .45+math.sin(a)*.44), (cx+math.cos(e)*.44, y, .45+math.sin(e)*.44), .07, .07, (0, 1, 0))
        for i in range(8): a = i/8*math.tau; g.beam(wd, (cx, y, .45), (cx+math.cos(a)*.42, y, .45+math.sin(a)*.42), .04)
        g.tube(iron(), [(cx, y-.08, .45), (cx, y+.08, .45)], .08, 10)
    for i in range(7): g.blob(cloth('#c7b083'), x0+.25+(i % 4)*.42, y0+.3+(i//4)*.32, .72+.0*i, .22, .17, .17, .12, 2)
@model
def tent(g, b):
    x0, y0, x1, y1, h = bk(b); mil, big = b.get('mil'), b.get('big'); c = cloth('#c9b48a' if not big else '#b9543c', None if not big else '#d9c69a', .6); wd = wood(); w, d = x1-x0, y1-y0; al = w >= d; s = .45*h if mil else .12; L, D = (w, d) if al else (d, w); P = (lambda u, v, z: (x0+u, y0+v, z)) if al else (lambda u, v, z: (x0+v, y0+u, z)); n = 14; rows = [(0, 0), (.0, s), (.25, s+(h-s)*.42), (.5, h), (.75, s+(h-s)*.42), (1, s), (1, 0)]; V = []; F = []
    for j, (v, z) in enumerate(rows):
        for i in range(n+1): u = i/n; sag = .05*h*math.sin(u*math.pi*3)**2*(1 if 0 < j < 6 else 0); V.append(P(u*L, v*D, max(0, z-sag)))
    for j in range(6):
        for i in range(n): a = j*(n+1)+i; F.append((a, a+1, a+n+2, a+n+1))
    F = F if al else [f[::-1] for f in F]; g.add(c, V, F, bevel=False)
    for u in (.01, L-.01): g.poly(c, [P(u, v*D, z) for v, z in rows])
    f0 = P(L+.01, D*.5, 0); q = lambda v, z, o=.02: P(L+o, D*v, z); g.poly(dark(), [q(.4, 0), q(.6, 0), q(.5, h*.72)]); g.poly(c, [q(.4, 0, .03), q(.5, h*.74, .03), q(.33, .02, .16)]); g.poly(c, [q(.6, 0, .03), q(.5, h*.74, .03), q(.67, .02, .16)])
    for u in (0, L): g.tube(wd, [P(u, D*.5, 0), P(u, D*.5, h+.16)], .035, 8)
    for i in range(4):
        u = L*(i+.5)/4
        for v, k in ((0, -.35), (1, .35)): g.tube(plain('#a89468'), [P(u, v*D, max(s, .1)), P(u, v*D+k, 0)], .008, 5); g.tube(wd, [P(u, v*D+k, 0), P(u, v*D+k*1.05, .12)], .018, 5)
    if big: eagle(g, *P(L, D*.5, h+.1), .4)
@model
def fire(g, b):
    x, y = b['x0']+.3, b['y0']+.3; r = g.r; m = N('emb'); n = m.noise(12, 3, .6); m.end('#120a08', .95); m.put(m.b.inputs['Emission Color'], m.mix(m.step(n, .5, .7), '#1a0402', '#ff8a2c')); m.b.inputs['Emission Strength'].default_value = 1.6
    for i in range(11): a = i/11*math.tau; g.blob(rockm(), x+math.cos(a)*.3, y+math.sin(a)*.3, .05, .09, .09, .08, .25, 1)
    for i in range(7): a = i*.9; g.tube(m.m, [(x+math.cos(a)*.25, y+math.sin(a)*.25, .04), (x-math.cos(a)*.05, y-math.sin(a)*.05, .2)], .035, 7)
@model
def chest(g, b):
    x0, y0, x1, y1, h = bk(b); wd = wood('#7a5230', '#432a17'); i = bronze(); g.box(wd, x0, y0, 0, x1, y1, h*.65); g.prism(wd, [(y0, h*.65), (y1, h*.65), (y1-.03, h*.88), ((y0+y1)/2, h), (y0+.03, h*.88)], x0, x1, 'x'); [g.box(i, x-.02, y0-.012, 0, x+.02, y1+.012, h*.68) for x in (x0+.1, x1-.1)]; g.box(i, (x0+x1)/2-.05, y1, h*.5, (x0+x1)/2+.05, y1+.02, h*.7)
@model
def dummy(g, b):
    x, y = b['x0']+.15, b['y0']+.15; wd = wood(); g.tube(wd, [(x, y, 0), (x, y, 1.45)], .05, 8); d = (.7071, -.7071); g.tube(wd, [(x-d[0]*.38, y-d[1]*.38, 1.08), (x+d[0]*.38, y+d[1]*.38, 1.08)], .035, 8); st = straw(); g.blob(st, x, y, .95, .17, .17, .32, .1, 3); g.blob(st, x, y, 1.43, .11, .11, .13, .1, 2); g.tube(plain('#6b5030'), [(x-.0, y, .8), (x, y, .84)], .175, 14); s = Vector((x+d[0]*.42+.1, y+d[1]*.42+.1, .95)); g.lathe(cloth('#8a3024'), s.x, s.y, s.z, [(0, 0), (.22, .0), (.22, .02), (0, .05)], 16, tilt=(math.radians(90), 0))
@model
def parapet(g, b):
    x0, y0, x1, y1, h = bk(b); st = ashlar('#b3a284', .8, .3); g.box(st, x0, y0, 0, x1, y1, h-.1); g.box(st, x0-.03, y0-.03, h-.1, x1+.03, y1+.03, h)
@model
def tomb(g, b):
    x0, y0, x1, y1, h = bk(b); st = ashlar(TRAV, .6, .3, 1.2); m = marble('#d8ccb0', 1.3); g.box(st, x0-.1, y0-.1, 0, x1+.1, y1+.1, .15); g.box(st, x0, y0, .15, x1, y1, h*.62); g.box(m, x0-.05, y0-.05, h*.62, x1+.05, y1+.05, h*.7); g.prism(m, [(x0-.05, h*.7), (x1+.05, h*.7), ((x0+x1)/2, h)], y0-.05, y1+.05, 'y'); f = Face(g, (x0, y0, x1, y1), 'y'); w = x1-x0; f.box(m, w*.2, w*.8, h*.3, h*.55, -.02, .03); [f.box(plain('#6b2a1f'), w*.26, w*.74, h*.5-k*.09, h*.5-k*.09+.035, .02, .034, False) for k in range(3)]; ivy(g, Face(g, (x0, y0, x1, y1), 'x'), .4, h*.6, .7)
@model
def rostra(g, b):
    x0, y0, x1, y1, h = bk(b); st = ashlar(TRAV, .9, .32); m = marble('#ddd0b2'); w = x1-x0; g.box(st, x0-.06, y0, 0, x1+.06, y1+.08, .12); g.box(st, x0, y0, .12, x1, y1, h-.1); g.box(m, x0-.08, y0, h-.12, x1+.08, y1+.1, h); br = bronze()
    for i in range(5):
        x = x0+.7+i*(w-1.4)/4; g.tube(br, [(x, y1, .55), (x, y1+.2, .5), (x, y1+.5, .36)], [.16, .13, .05], 8); [g.box(br, x-.03, y1+.05, z, x+.03, y1+.5-.05*k, z+.05) for k, z in enumerate((.3, .42, .54))]
    for i in range(3): g.box(st, x0-.25*(3-i), y0+.2, 0, x0, y1-.2, h*(i+1)/4)
    for i in range(9): x = x0+.08+i*(w-.16)/8; g.box(m, x-.03, y0+.02, h, x+.03, y0+.1, h+.45)
    g.box(m, x0, y0, h+.42, x1, y0+.12, h+.5)
@model
def palis(g, b):
    x0, y0, x1, y1, h = bk(b); al = x1-x0 > y1-y0; L = (x1-x0) if al else (y1-y0); wd = wood('#8f6f4a', '#4f3822'); r = g.r; step = .42 if b.get('low') else .15; n = int(L/step)
    for i in range(n+1):
        u = i*L/n; q = h-.12+.24*r.random(); x, y = (x0+u, y1-.08) if al else (x1-.08, y0+u); t = .02*(r.random()-.5); g.lathe(wd, x, y, 0, [(.072, 0), (.07, q-.16), (.005, q+.02)], 7)
    rail = (lambda z: g.tube(wd, [(x0, y1+.0, z), (x1, y1+.0, z)], .035, 6)) if al else (lambda z: g.tube(wd, [(x1+.0, y0, z), (x1+.0, y1, z)], .035, 6)); [rail(z) for z in ((.35, .75) if b.get('low') else (.5, h*.72))]
@model
def tower(g, b):
    x0, y0, x1, y1, h = bk(b); wd = wood('#8a6a46', '#4f3822'); z = h*.62; P = [(x0+.12, y0+.12), (x1-.12, y0+.12), (x0+.12, y1-.12), (x1-.12, y1-.12)]; [g.tube(wd, [(x, y, 0), (x, y, h+.3)], .08, 8) for x, y in P]
    for a, e in ((P[2], P[3]), (P[3], P[1])):
        for q in range(2): z0, z1 = .15+q*z/2, (q+1)*z/2; g.beam(wd, (*a, z0), (*e, z1), .07); g.beam(wd, (*a, z1), (*e, z0), .07); g.beam(wd, (*a, z1), (*e, z1), .08)
    planks(g, wd, x0-.15, y0-.15, z, x1+.15, y1+.15, z+.1, 'x', .2); planks(g, wd, x0-.15, y1+.1, z+.1, x1+.15, y1+.15, z+.82, 'y', .18); planks(g, wd, x1+.1, y0-.15, z+.1, x1+.15, y1+.15, z+.82, 'x', .18); gable(g, (x0-.1, y0-.1, x1+.1, y1+.1), h+.3, 'x', .2, .5, wd, terracotta('#7d6248', '#5a432e')); X = x0+.35; [g.tube(wd, [(X+k*.35, y1+.75, 0), (X+k*.35, y1+.16, z+.3)], .03, 6) for k in (0, 1)]; [g.tube(wd, [(X, y1+.75-.6*i/9, z*i/9), (X+.35, y1+.75-.6*i/9, z*i/9)], .022, 6) for i in range(1, 9)]
@model
def aquila(g, b):
    x, y, h = b['x0']+.2, b['y0']+.2, b['h']; wd = wood('#6b4a2c', '#3e2a1b'); go = gold(); g.lathe(ashlar(TRAV), x, y, 0, [(.2, 0), (.19, .14), (.06, .16)], 12); g.tube(wd, [(x, y, 0), (x, y, h)], .03, 8)
    for i in range(4): g.lathe(go, x+.03, y+.03, h-.95-i*.3, [(0, -.11), (.11, -.06), (.13, 0), (.11, .06), (0, .11)], 16, tilt=None)
    d = (.7071, -.7071); g.beam(go, (x-d[0]*.25, y-d[1]*.25, h-.55), (x+d[0]*.25, y+d[1]*.25, h-.55), .05, .2); eagle(g, x, y, h, .5)
def hull(g, x0, y0, x1, y1, H, m, rise=1.4, deck=True, N_=26):
    cx = (x0+x1)/2; w, d = x1-x0, y1-y0; rim = lambda t: (math.sin(min(1, max(0, t))*math.pi)**.5*w/2+.03, y0+t*d, H+abs((t-.5)*2)**3*rise); V = []; F = []; J = 7
    for s in (1, -1):
        o = len(V)
        for i in range(N_+1):
            k, y, z = rim(i/N_)
            for j in range(J+1): q = j/J; V.append((cx+s*k*(1-.42*(1-q)**1.8), y, -.15+(z+.15)*q))
        for i in range(N_):
            for j in range(J): a = o+i*(J+1)+j; f = (a, a+J+1, a+J+2, a+1); F.append(f if s > 0 else f[::-1])
    g.add(m, V, F, bevel=False); wd = wood('#6b4a30', '#3f2a19')
    for s in (1, -1):
        for off, q in ((0, 1), (-.22, .985), (-.42, .96)): g.tube(wd, [(cx+s*(rim(i/N_)[0]*q+.02), rim(i/N_)[1], rim(i/N_)[2]+off) for i in range(N_+1)], .05 if off == 0 else .03, 6)
    if deck:
        for i in range(2, N_-2): k0, y, _ = rim(i/N_); k1 = rim((i+1)/N_)[0]; k = min(k0, k1)*.93; g.box(wood('#9c7850', '#6b4c2f'), cx-k, y+.006, H*.66, cx+k, y+d/N_-.006, H*.72)
    return cx, rim
@model
def ship(g, b):
    x0, y0, x1, y1, h = bk(b); sm = b.get('small'); H = .6 if sm else 1.; w, d = x1-x0, y1-y0; m = wood('#7a5636', '#4a3019', .5); cx, rim = hull(g, x0, y0, x1, y1, H, m, .7 if sm else 1.5); wd = wood('#6b4a30', '#3f2a19'); r = g.r
    k = rim(1); g.tube(wd, [(cx, y1-.2, k[2]-.3), (cx, y1+.25, k[2]+.35), (cx, y1+.1, k[2]+.8)], [.12, .09, .03], 8); k = rim(0); g.tube(wd, [(cx, y0+.2, k[2]-.3), (cx, y0-.3, k[2]+.5), (cx, y0+.15, k[2]+1.1), (cx, y0+.45, k[2]+1.0)], [.12, .1, .07, .02], 8)
    for s in (-1, 1): g.lathe(plain('#efe3c4'), cx+s*.2, y1-.42, rim(.965)[2]*.7, [(0, -.02), (.12, 0), (.12, .02), (0, .03)], 14, tilt=(math.radians(90), 0))
    if not sm:
        g.box(wd, cx-w*.27, y0+d*.10, H*.72, cx+w*.27, y0+d*.24, H*1.55); planks(g, wood(), cx-w*.31, y0+d*.09, H*1.55, cx+w*.31, y0+d*.25, H*1.62, 'x')
        for i in range(8): amphora(g, cx-.35+(i % 3)*.34, y0+d*.32+(i//3)*.36, H*.72, .72)
        for i in range(5): g.blob(cloth('#c7b083'), cx-.4+(i % 3)*.4, y0+d*.68+(i//3)*.4, H*.72+.16, .24, .2, .18, .12, 2)
    my = y0+d*.52; hm = 2.2 if sm else h*1.9; g.tube(wd, [(cx, my, H*.6), (cx, my, hm+.25)], [.06, .04] if sm else [.11, .07], 10); g.tube(wd, [(cx-w*.62, my, hm*.93), (cx+w*.62, my, hm*.93)], [.045, .045], 8); sl = cloth('#d8c8a2'); n = 12
    for i in range(n): u = -w*.58+(i+.5)*w*1.16/n; g.blob(sl, cx+u, my+.04, hm*.93-.14-.04*math.sin(i*1.7)**2, w*.6/n*1.35, .12, .14, .1, 2)
    for t in (.06, .94): g.tube(plain('#8a7650'), [(cx, my, hm), (cx, y0+t*d, rim(t)[2])], .012, 5)
    for s in (-1, 1):
        for q in (-.5, .5): g.tube(plain('#8a7650'), [(cx, my, hm*.97), (cx+s*rim(.52+q*.12)[0], my+q, H)], .012, 5)
@model
def boat(g, b):
    x0, y0, x1, y1, h = bk(b); G2 = Geo(3); cx, cy = (x0+x1)/2, (y0+y1)/2; L = x1-x0; w = y1-y0; hull(G2, -w/2, -L/2, w/2, L/2, .34, wood('#5f7a7a', '#3a4a48', .5), .32); wd = wood(); [G2.box(wd, -w*.42, u, .3, w*.42, u+.16, .35) for u in (-.5, .1, .6)]; G2.beam(wd, (-.1, -L*.45, .4), (.25, L*.4, .42), .05)
    for m, V, F, R in G2.p.values(): g.p[(m.name, 'b'+str(len(g.p)))] = (m, [(cx-y, -(cy+x), z) for x, y, z in V], F, R)
@model
def nets(g, b):
    x0, y0, x1, y1, h = bk(b); wd = wood(); n = 4; rp = plain('#8a7650'); [g.tube(wd, [(x0+.2+i*.66, y0+.4, 0), (x0+.2+i*.66, y0+.4, .95)], .035, 6) for i in range(n)]; g.tube(wd, [(x0+.1, y0+.4, .9), (x0+2.3, y0+.4, .9)], .025, 6)
    for i in range(26): x = x0+.2+i*.078; g.tube(rp, [(x, y0+.4, .9), (x+.05, y0+.55, .5), (x+.1, y0+.85, .06)], .007, 4); g.tube(rp, [(x+.16, y0+.4, .9), (x+.05, y0+.55, .5), (x-.05, y0+.85, .06)], .007, 4)
    for i in range(6): g.lathe(plain('#a5623e'), x0+.3+i*.36, y0+1.0, 0, [(.05, 0), (.07, .05), (.05, .1)], 10)
@model
def crane(g, b):
    x0, y0, x1, y1, h = bk(b); wd = wood('#7a5a3a', '#432e1b'); g.box(wd, x0, y0, 0, x1, y1, .22); T = (x0+1.05, y0-.1, h); [g.beam(wd, (x0+.4, y, .2), T, .13) for y in (y0+.08, y1-.08)]; g.beam(wd, (x0-.3, y0+.4, .05), (T[0], T[1], T[2]-.1), .05); c = (x0+.45, y0+.4, .85)
    for y in (-.3, .3):
        n = 16
        for i in range(n): a, e = i/n*math.tau, (i+1)/n*math.tau; g.beam(wd, (c[0]+math.cos(a)*.42, c[1]+y, c[2]+math.sin(a)*.42), (c[0]+math.cos(e)*.42, c[1]+y, c[2]+math.sin(e)*.42), .06)
        for i in range(6): a = i/6*math.tau; g.beam(wd, (c[0], c[1]+y, c[2]), (c[0]+math.cos(a)*.42, c[1]+y, c[2]+math.sin(a)*.42), .035)
    g.tube(wd, [(c[0], c[1]-.36, c[2]), (c[0], c[1]+.36, c[2])], .09, 10); rp = plain('#b39a6a'); g.tube(rp, [(c[0], c[1], c[2]+.1), T, (T[0]+.05, T[1], 1.5)], .014, 6); g.lathe(iron(), T[0], T[1], T[2]-.1, [(.1, 0), (.1, .1)], 12); g.box(ashlar(TRAV), T[0]-.25, T[1]-.2, 1.05, T[0]+.35, T[1]+.2, 1.5)
@model
def sacks(g, b):
    x0, y0, x1, y1, h = bk(b); r = g.r
    for u, v, z in ((.2, .2, 0), (.7, .15, 0), (1.15, .3, 0), (.3, .6, 0), (.85, .65, 0), (.5, .35, .3), (.95, .4, .3)): c = cloth(r.choice(['#cdb68a', '#bda377', '#d6c49a'])); g.blob(c, x0+u, y0+v, z+.17, .24, .2, .2, .12, 3, None, True); g.blob(c, x0+u, y0+v, z+.4, .07, .07, .08, .2, 2)
@model
def bales(g, b):
    x0, y0, x1, y1, h = bk(b); rp = plain('#6b5030')
    for i, (u, v, z) in enumerate(((0, 0, 0), (.62, 0, 0), (1.22, .02, 0), (.3, .04, .46), (.9, .04, .46))): c = cloth(['#b9a072', '#8a5a40', '#a8905f', '#7a7458', '#c0a878'][i]); g.box(c, x0+u, y0+v, z, x0+u+.56, y0+v+.8, z+.44); [g.box(rp, x0+u+q, y0+v-.01, z-.01, x0+u+q+.025, y0+v+.812, z+.452) for q in (.13, .4)]
@model
def rock(g, b):
    x0, y0, x1, y1, h = bk(b); r = g.r; w, d = x1-x0, y1-y0; g.blob(rockm(), (x0+x1)/2, (y0+y1)/2, h*.3, w*.55, d*.55, h*.75, .34, 4, b.get('s', 1), True); [g.blob(rockm(), x0+r.random()*w, y0+r.random()*d, h*.1, w*.28, d*.28, h*.3, .34, 3, i, True) for i in range(3)]; V = []; F = []; [leafq(V, F, (x0+r.random()*w, y1-.1+r.random()*.3, r.random()*.14), .07, r) for _ in range(160)]; leaves(g, leaf('#56672c', '#8f9550'), V, F)
@model
def well(g, b):
    x, y = b['x0']+.65, b['y0']+.65; st = ashlar('#a99a80', .4, .2); g.lathe(st, x, y, 0, [(.62, 0), (.62, .6), (.66, .62), (.66, .7), (.46, .7), (.46, .1)], 28, bevel=True); g.lathe(water('#1c3436'), x, y, .3, [(.47, 0), (.47, .01)], 24); wd = wood(); [g.tube(wd, [(x+s*.55*.7071, y-s*.55*.7071, .6), (x+s*.55*.7071, y-s*.55*.7071, 1.6)], .05, 8) for s in (-1, 1)]; g.tube(wd, [(x-.45, y+.45, 1.55), (x+.45, y-.45, 1.55)], .06, 10); g.tube(plain('#b39a6a'), [(x, y, 1.52), (x, y, .95)], .014, 6); g.lathe(wd, x, y, .72, [(.09, 0), (.12, .22), (.1, .22)], 12)
@model
def hay(g, b):
    x0, y0, x1, y1, h = bk(b); s = straw('#d0ad5c', '#8a6c32'); w = (x1-x0+y1-y0)/4; g.lathe(s, (x0+x1)/2, (y0+y1)/2, 0, [(w*1.0, 0), (w*1.08, h*.25), (w*.95, h*.6), (w*.55, h*.92), (0, h*1.08)], 22); r = g.r; V = []; F = []
    for i in range(1500):
        a = r.random()*math.tau; t = r.random(); q = w*(1.06-.55*t**2.2); p = Vector(((x0+x1)/2+math.cos(a)*q, (y0+y1)/2+math.sin(a)*q, t*h)); e = Vector((math.cos(a)*.08+r.gauss(0, .04), math.sin(a)*.08+r.gauss(0, .04), -.09)); u = Vector((-math.sin(a), math.cos(a), 0))*.008; o = len(V); V += [tuple(p-u), tuple(p+u), tuple(p+e+u), tuple(p+e-u)]; F.append((o, o+1, o+2, o+3))
    leaves(g, s, V, F)
@model
def vines(g, b):
    x0, y0, x1, y1, h = bk(b); wd = wood('#7a5a3a', '#432e1b'); y = y0+.2; r = g.r; w = x1-x0; [g.tube(wd, [(x0+i*w/5, y, 0), (x0+i*w/5, y, h+.12)], .028, 6) for i in range(6)]; [g.tube(plain('#8a7650'), [(x0, y, z), (x1, y, z)], .008, 4) for z in (h*.55, h*.9)]; [g.tube(bark(), [(x0+.4+i*.8, y, 0), (x0+.35+i*.8, y+.03, h*.4), (x0+.6+i*.8, y, h*.8)], [.035, .026, .015], 6) for i in range(5)]; V = []; F = []
    for _ in range(2600): u = r.random()*w; leafq(V, F, (x0+u, y+r.gauss(0, .10), .2+(h-.05)*r.random()**.7*(.9+.15*math.sin(u*4))), .085, r)
    leaves(g, leaf('#4a6428', '#7f9440', '#b0903c'), V, F); m = plain('#3a1c3f', .4)
    for i in range(16): u, v = x0+.2+r.random()*(w-.4), y+.10+r.random()*.05; z = .32+r.random()*.3; [g.blob(m, u+r.gauss(0, .025), v+r.gauss(0, .02), z-k*.018, .024, .024, .024, .02, 1) for k in range(8)]
@model
def milestone(g, b):
    x, y, h = b['x0']+.25, b['y0']+.25, b['h']; st = ashlar(TRAV, 3, 3, 1.3); g.box(st, x-.25, y-.25, 0, x+.25, y+.25, .2); g.lathe(st, x, y, .2, [(.2, 0), (.185, h-.24), (.17, h-.2)], 24); [g.lathe(plain('#6b2a1f'), x+.06, y+.06, z, [(.137, 0), (.137, .03)], 24) for z in (h*.5, h*.6, h*.7)]
@model
def rampart(g, b):
    x0, y0, x1, y1, h = bk(b); st = ashlar('#a99a80', .8, .32); g.box(st, x0, y0, 0, x1, y1, h); g.box(st, x0-.0, y0-.05, h-.12, x1, y1+.05, h); u = .1
    while u < x1-x0-.3: g.box(st, x0+u, y1-.28, h, x0+u+.6, y1, h+.52); g.box(st, x0+u, y0, h, x0+u+.6, y0+.2, h+.4); u += 1.05
@model
def sgate(g, b):
    x0, y0, x1, y1, h = bk(b); st = ashlar('#b09f82', .8, .32); w = x1-x0; c = (x0+x1)/2; R = (w-1.9)/2; sp = 1.5; g.box(st, x0, y0, 0, c-R, y1, h); g.box(st, c+R, y0, 0, x1, y1, h); N_ = 14
    for k in range(N_): t0, t1 = math.pi*k/N_, math.pi*(k+1)/N_; p, q = (c-R*math.cos(t0), sp+R*math.sin(t0)), (c-R*math.cos(t1), sp+R*math.sin(t1)); g.prism(st, [p, q, (q[0], h), (p[0], h)], y0, y1, 'y')
    u = .1
    while u < w-.3: g.box(st, x0+u, y1-.28, h, x0+u+.6, y1, h+.52); u += 1.05
    wd = wood('#6e4527', '#3c2413')
    if b.get('open'): planks(g, wd, c-R, y1-.2, 0, c-R+.08, y1+.9, 2.2, 'x', .2); g.beam(wd, (c+R-.5, y1+.1, 0), (c+.2, y1+.8, .3), .1); g.beam(wd, (c-.2, y1+.3, .05), (c+R, y1+1., .05), .12)
    else:
        planks(g, wd, c-R, y1-.4, 0, c+R, y1-.32, sp+R*.75, 'y', .2)
        for z in (.4, 1.2, 1.9): g.box(iron(), c-R, y1-.33, z, c+R, y1-.29, z+.1)
@model
def ladder(g, b):
    x0, y0, x1, y1, h = bk(b); wd = wood(); a, e = (y0, y1) if b.get('up') else (y1, y0); [g.tube(wd, [(x, a, 0), (x, a+(e-a)*1.04, h*1.04)], .035, 7) for x in (x0+.08, x1-.08)]; [g.tube(wd, [(x0+.08, a+(e-a)*i/10, h*i/10), (x1-.08, a+(e-a)*i/10, h*i/10)], .024, 6) for i in range(1, 10)]
@model
def mast(g, b):
    x, y, h = b['x0']+.17, b['y0']+.17, b['h']; wd = wood('#7a5a3a', '#432e1b'); g.tube(wd, [(x, y, 0), (x, y, h)], [.15, .09], 12); g.tube(wd, [(x-1.9, y+1.9, h*.86), (x+1.9, y-1.9, h*.86)], .07, 8); s = cloth('#dccca6', '#a03a2a', .6); V = []; F = []; n = 14
    for j in range(9):
        for i in range(n+1): u, v = i/n*2-1, j/8; bl = .55*math.sin(v*math.pi*.9+.2)*(1-.3*u*u); V.append((x+1.8*u+bl*.7, y-1.8*u+bl*.7, h*.86-v*h*.5))
    for j in range(8):
        for i in range(n): a = j*(n+1)+i; F.append((a, a+1, a+n+2, a+n+1))
    g.add(s, V, F, bevel=False); [g.tube(plain('#8a7650'), [(x, y, h*.95), (x+a, y+e, .3)], .015, 5) for a, e in ((-3, -3.6), (3, -3.6), (-3, 3.6), (3, 3.6))]
@model
def rail(g, b):
    x0, y0, x1, y1, h = bk(b); wd = wood('#7a5636', '#4a3019'); g.box(wd, x0, y0, h-.09, x1, y1, h); g.box(wd, x0, y0+.04, 0, x1, y1-.04, .22); u = .1
    while u < x1-x0: g.box(wd, x0+u-.03, y0+.05, .2, x0+u+.03, y1-.05, h-.08); u += .4
@model
def stoa(g, b):
    x0, y0, x1, y1, h = bk(b); w = x1-x0; p = .36; st = ashlar('#d3c8b0', .9, .3, .6); m = marble('#e6dfcc', .6); g.box(st, x0-.12, y0-.1, 0, x1+.12, y1+.12, .18); g.box(st, x0, y0, .18, x1, y1, p); wy = y1-1.7; g.box(plaster('#d9bd8c', '#6f2a24', 3, .2), x0+.2, y0+.2, p, x1-.1, wy, h, False); f = Face(g, (x0+.2, y0+.2, x1-.1, wy), 'y')
    for i in range(int(w/2.6)):
        u = .5+i*2.6; f.box(gold(), u-.04, u+2.04, p+.95, p+1.85, -.02, .02); f.box(plain(['#8b3a2c', '#38566b', '#8f7434'][i % 3]), u, u+2, p+1., p+1.8, 0, .03, False)
        for j in range(5): q = u+.25+j*.37; c = plain(['#e5cfa2', '#c98a5e', '#f0e2bf'][j % 3]); X, Y, Z = f.p(q, .035, p+1.32); g.blob(c, X, Y, Z, .07, .012, .2, .1, 1); g.blob(c, X, Y, Z+.27, .05, .012, .05, .05, 1); g.beam(c, (X+.05, Y+.01, Z-.2), (X+.15, Y+.01, Z+.42), .015)
    n = max(4, round(w/1.35)); [column(g, x0+.35+(w-.7)*i/(n-1), y1-.35, p, h-p, .14, m) for i in range(n)]; [column(g, x1-.35, y1-.35-k*.9, p, h-p, .14, m) for k in (1,)]; e = (x0+.05, y0+.1, x1-.05, y1-.05); g.box(m, *e[:2], h, *e[2:], h+.42); E, E2 = Face(g, e, 'y'), Face(g, e, 'x'); bl = plain('#3e5f78')
    for F_ in (E, E2):
        u = .2
        while u < F_.len-.3: F_.box(bl, u, u+.18, h+.12, h+.34, 0, .03); u += .42
    gable(g, e, h+.42, 'x', .2, .36, m)
@model
def obelisk(g, b):
    x0, y0, x1, y1, h = bk(b); m = plain('#b58a6c', .55, 0., .15, 14); x, y = (x0+x1)/2, (y0+y1)/2; a = (x1-x0)/2-.18; g.box(ashlar('#c59c78', .9, .5), x0, y0, 0, x1, y1, .5); T = a*.62; H = h-.55; V = [(x+i*a, y+j*a, .5) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]+[(x+i*T, y+j*T, H) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; g.add(m, V, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); go = gold(); V = V[4:]+[(x, y, h)]; g.add(go, V, [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)]); dk = plain('#6b4632'); r = g.r; z = .85
    while z < H-.2:
        k = a-(a-T)*(z-.5)/(H-.5)+.004; q = r.randrange(5)
        for face in (0, 1):
            B = lambda u0, u1, z0, z1: g.box(dk, *((x+u0, y+k-.01, z+z0, x+u1, y+k+.006, z+z1) if face == 0 else (x+k-.01, y+u0, z+z0, x+k+.006, y+u1, z+z1)), False)
            if q == 0: B(-.1, .1, .02, .05); B(-.1, .1, .1, .13)
            elif q == 1: B(-.02, .02, 0, .2); B(-.1, .1, .1, .13)
            elif q == 2: B(-.12, -.08, 0, .18); B(.08, .12, 0, .18); B(-.12, .12, .15, .18)
            elif q == 3: B(-.07, .07, .02, .15)
            else: B(-.13, .13, 0, .03); B(-.03, .03, .05, .18)
        z += .29
@model
def sphinx(g, b):
    x0, y0, x1, y1, h = bk(b); m = plain('#c4a272', .85, 0., .16, 5, .5); cx = (x0+x1)/2; z = .45; g.box(ashlar('#b99a72', .8, .4), x0, y0, 0, x1, y1, z); g.blob(m, cx, y0+.75, z+.38, .46, .62, .45, .05, 3); g.blob(m, cx, y0+1.35, z+.44, .38, .7, .42, .05, 3); g.blob(m, cx, y1-.95, z+.58, .38, .34, .5, .04, 3)
    for s in (-1, 1): g.tube(m, [(cx+s*.3, y1-1.0, z+.2), (cx+s*.3, y1-.12, z+.12)], [.17, .13], 10); g.blob(m, cx+s*.42, y0+.6, z+.24, .16, .45, .26, .05, 2)
    hy = y1-.85; g.blob(m, cx, hy+.05, z+1.22, .2, .22, .28, .02, 3); nm = cloth('#c9a86a', '#3f5a78', .07)
    V = []; F = []; n = 16; rows = [(.18, 1.58), (.3, 1.45), (.36, 1.2), (.44, .85), (.4, .7)]
    for k, q in rows:
        for i in range(n+1): a = -math.pi*.12-(math.pi*.76)*i/n; a = math.pi*(.75+1.5*i/n); V.append((cx+math.cos(a+math.pi/2+math.pi*.0)*k, hy+math.sin(a+math.pi/2)*k*.8, z+q))
    for j in range(len(rows)-1):
        for i in range(n): a = j*(n+1)+i; F.append((a, a+1, a+n+2, a+n+1))
    g.add(nm, V, F, bevel=False); dk = plain('#5a3c24'); [g.box(dk, cx+s*.085-.035, hy+.25, z+1.26, cx+s*.085+.035, hy+.275, z+1.285) for s in (-1, 1)]; g.box(dk, cx-.06, hy+.24, z+1.09, cx+.06, hy+.265, z+1.105); g.tube(m, [(cx, hy+.24, z+1.26), (cx, hy+.3, z+1.17)], [.018, .035], 6)
@model
def pharos(g, b):
    x0, y0, x1, y1, h = bk(b); st = ashlar('#d8ccb0', .7, .34, .7); st2 = ashlar('#b7a78a', .9, .4); cx, cy = (x0+x1)/2, (y0+y1)/2; g.box(st2, x0, y0, 0, x1, y1, .9); g.box(st2, x0-.08, y0-.08, .8, x1+.08, y1+.08, .95); a = (x0+.5, y0+.5, x1-.5, y1-.5); H = h*.55; V = [(a[0], a[1], .9), (a[2], a[1], .9), (a[2], a[3], .9), (a[0], a[3], .9)]; k = .18; V += [(a[0]+k, a[1]+k, H), (a[2]-k, a[1]+k, H), (a[2]-k, a[3]-k, H), (a[0]+k, a[3]-k, H)]; g.add(st, V, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)]); q = (a[0]+k-.14, a[1]+k-.14, a[2]-k+.14, a[3]-k+.14); g.box(st, q[0], q[1], H, q[2], q[3], H+.2)
    for i in range(5):
        for u, v in (((q[2]-q[0])*i/4.6, 0), ((q[2]-q[0])*i/4.6, 1)): g.box(st, q[0]+u, (q[3]-.2 if v else q[1]), H+.2, q[0]+u+.3, (q[3] if v else q[1]+.2), H+.5); g.box(st, (q[2]-.2 if v else q[0]), q[1]+u, H+.2, (q[2] if v else q[0]+.2), q[1]+u+.3, H+.5)
    f, f2 = Face(g, a, 'y'), Face(g, a, 'x'); z = 1.5
    while z < H-.6: [F_.box(dark(), u, u+.22, z, z+.4, -.12, .004-.05*(z/H), False) or F_.box(st2, u-.05, u+.27, z-.07, z, -.12, .03) for F_ in (f, f2) for u in (.6, 1.4, 2.2)]; z += .95
    door(f, 1.1, .8, 1.5); g.lathe(st, cx, cy, H+.2, [(1.12, 0), (.95, h*.25-.2), (1.05, h*.25-.15), (1.05, h*.25)], 8, bevel=True); z = H+.2+h*.25; g.lathe(st, cx, cy, z, [(.62, 0), (.55, h*.10), (.66, h*.11), (.66, h*.12)], 24); z += h*.12
    for i in range(8): t = i/8*math.tau; g.tube(marble(), [(cx+math.cos(t)*.52, cy+math.sin(t)*.52, z), (cx+math.cos(t)*.52, cy+math.sin(t)*.52, z+.7)], .05, 8)
    m = N('beacon'); m.end('#ff8a2c'); m.put(m.b.inputs['Emission Color'], '#ff9a3c'); m.b.inputs['Emission Strength'].default_value = 5; [g.blob(m.m, cx+g.r.gauss(0, .1), cy+g.r.gauss(0, .1), z+.2+.1*i, .2-.03*i, .2-.03*i, .16, .3, 2) for i in range(4)]; g.lathe(bronze(), cx, cy, z+.7, [(.66, 0), (.6, .1), (.3, .32), (0, .4)], 20); person(g, cx, cy, z+1.05, .6, gold(), 1)
@model
def idol(g, b):
    x, y, h = (b['x0']+b['x1'])/2, (b['y0']+b['y1'])/2, b['h']; wd = wood('#7f6242', '#46301d'); g.lathe(wd, x, y, 0, [(.17, 0), (.16, h*.5), (.17, h*.62), (.12, h*.68), (.15, h*.78), (.15, h*.92), (.07, h)], 14); dk = dark(); q = lambda u, o, z: (x+.7071*(u+o), y+.7071*(-u+o), z); [g.blob(dk, *q(s*.055, .13, h*.87), .025, .025, .02, .05, 1) for s in (-1, 1)]; g.tube(wd, [q(0, .14, h*.88), q(0, .19, h*.82)], [.015, .03], 6); g.blob(dk, *q(0, .14, h*.78), .05, .05, .018, .05, 1); [g.tube(wd, [q(s*.15, .05, h*.6), q(s*.08, .16, h*.47)], .035, 6) for s in (-1, 1)]; g.lathe(gold(), x, y, h*.67, [(.135, 0), (.145, .03), (.135, .06)], 18); g.blob(plain('#8a2f24'), x, y, h*.1, .2, .2, .05, .3, 2)
# ---- rooms
FR = [('#a88a5c', '#6e2a20', '#8c6a3a'), ('#e2d3b0', '#8a2f24', '#c9a45a'), ('#cbb288', '#7c4a2a', '#8d6b41'), ('#97291f', '#2b1714', '#d2a452'), ('#d9ccae', '#7b1f2a', '#cfae6c'), ('#6f6455', '#4e453a', '#5a5044')]
@model
def iwall(g, b):
    x0, y0, x1, y1, h = bk(b); k = b.get('wall', 0); side = b['ax']; a, d, c = FR[k]
    if k == 5: g.box(ashlar('#7d715f', .6, .3, 1.6), x0, y0, 0, x1, y1, h); return
    m = plaster(a, d, k+1, .55); g.box(m, x0, y0, 0, x1, y1, h, False); f = Face(g, (x0, y0, x1, y1), side); L = f.len; cc = plain(c, .8); dd = plain(d, .85); f.box(dd, 0, L, 0, .62, 0, .012, False); f.box(cc, 0, L, .62, .67, 0, .035); f.box(dd, 0, L, h-.36, h, 0, .012, False); f.box(cc, 0, L, h-.42, h-.36, 0, .04); g.box(wood('#5a4029', '#33221a'), x0-.02, y0-.02, h, x1+.02, y1+.02, h+.08); n = max(2, round(L/1.7)); q = L/n; r = g.r
    for i in range(n):
        u = i*q+.14; W = q-.28; H = h-1.35; pc = plain(['#7d241b', '#2b1a16', '#b98f45', '#3f5a52'][(i+k) % 4] if k in (1, 3, 4) else c, .8, 0., .22, 3.); [f.box(cc, u0, u1, z0, z1, .008, .024) for u0, u1, z0, z1 in ((u, u+W, .82, .85), (u, u+W, .82+H-.03, .82+H), (u, u+.03, .82, .82+H), (u+W-.03, u+W, .82, .82+H))]
        if k in (1, 3, 4) and i % 2:
            f.box(pc, u+.12, u+W-.12, .94, .70+H, .004, .012, False); X, Y, Z = f.p(u+W/2, .02, .9+H*.42); s = plain('#e3cfa0', .8); g.blob(s, X, Y, Z, .06 if side == 'y' else .012, .012 if side == 'y' else .06, .19, .1, 2); g.blob(s, X, Y, Z+.26, .045 if side == 'y' else .012, .012 if side == 'y' else .045, .05, .05, 2)
            for e in (-1, 1): p0, p1, p2 = f.p(u+W/2+e*.05, .025, .9+H*.42+.12), f.p(u+W/2+e*.17, .025, .9+H*.42+.05), f.p(u+W/2+e*.2, .025, .9+H*.42+.22); g.tube(s, [p0, p1, p2], [.02, .016, .01], 5)
        elif k in (0, 2) and i % 2: X, Y, Z = f.p(u+W/2, .01, 1.5); g.tube(wood(), [f.p(u+.2, .06, 1.75), f.p(u+W-.2, .06, 1.75)], .025, 6); [amphora(g, *f.p(u+.3+j*.25, .1, 1.3), .4) for j in range(int((W-.5)/.25))]
@model
def counter(g, b):
    x0, y0, x1, y1, h = bk(b); g.box(plaster('#cdbb98', '#8d2a21', 5, .5), x0, y0, 0, x1, y1, h-.08, False); g.box(marble('#d8ccb0'), x0-.05, y0-.03, h-.09, x1+.05, y1+.06, h); [g.lathe(plain('#7a4630'), x0+.45+i*(x1-x0-.9)/3, y0+.4, h, [(.17, 0), (.18, .02), (.13, .02), (.12, .004)], 18) for i in range(4)]; [pot(g, x0+.8+i*1.05, y0+.2, h, .07) for i in range(3)]; g.blob(plain('#b98a4a'), x1-.25, y1-.2, h+.05, .13, .1, .07, .1, 2)
@model
def shelf(g, b):
    x0, y0, x1, y1, h = bk(b); wd = wood(); r = g.r; [g.box(wd, x, y0, 0, x+.05, y1, h) for x in (x0, x1-.05)]
    for z in (.1, .75, 1.4):
        planks(g, wd, x0, y0, z, x1, y1, z+.05, 'x'); u = .2
        while u < x1-x0-.15:
            if r.random() < .5: amphora(g, x0+u, y1-.17, z+.05, .5)
            else: pot(g, x0+u, y1-.17, z+.05, .085+.03*r.random(), r.choice(['#a5623e', '#cdbd98', '#5f7a6a', '#8a4a30']))
            u += .26+r.random()*.1
@model
def dais(g, b): x0, y0, x1, y1, h = bk(b); g.box(marble(), x0, y0, 0, x1, y1, h*.3); g.box(marble(), x0+.2, y0, h*.3, x1-.2, y1-.15, h*.5); c = plain('#8d2a21'); [g.tube(gold(), [(cx-.25, y, h*.5), (cx+.25, y, h*.5+.38)], .025, 6) or g.tube(gold(), [(cx+.25, y, h*.5), (cx-.25, y, h*.5+.38)], .025, 6) for cx in (x0+.8, x1-.8) for y in (y0+.2, y1-.35)]; [g.box(cloth('#8d2a21'), cx-.32, y0+.15, h*.5+.38, cx+.32, y1-.3, h*.5+.44) for cx in (x0+.8, x1-.8)]
@model
def hearth(g, b):
    x0, y0, x1, y1, h = bk(b); st = ashlar('#93836c', .45, .2, 1.3); w = x1-x0; g.box(st, x0, y0, 0, x1, y1, .55); g.box(st, x0, y0, .55, x0+.18, y0+.6, h+.3); g.box(st, x1-.18, y0, .55, x1, y0+.6, h+.3); g.box(st, x0, y0, .55, x1, y0+.12, h+.6); g.box(st, x0-.05, y0, h+.25, x1+.05, y0+.65, h+.42); m = N('fire2'); n = m.noise(9, 3, .6); m.end('#1a0f0b'); m.put(m.b.inputs['Emission Color'], m.mix(m.step(n, .35, .65), '#7a1a04', '#ffb04a')); m.b.inputs['Emission Strength'].default_value = 3; [g.blob(m.m, x0+w/2+g.r.gauss(0, .17), y0+.36+g.r.gauss(0, .08), .59, .07, .07, .05, .2, 1) for _ in range(24)]; [g.tube(bark('#3a2a1c'), [(x0+w*.3+i*.1, y0+.3, .62), (x0+w*.7-i*.08, y0+.42+.03*i, .66+.04*i)], .035, 7) for i in range(3)]; g.lathe(iron(), x0+w/2, y0+.42, .78, [(.08, 0), (.17, .07), (.18, .2), (.15, .24), (.12, .23)], 16)
@model
def lampst(g, b):
    x, y, h = b['x0']+.15, b['y0']+.15, b['h']; br = bronze(); [g.tube(br, [(x+math.cos(a)*.15, y+math.sin(a)*.15, 0), (x, y, .14)], .015, 6) for a in (0, 2.1, 4.2)]; g.tube(br, [(x, y, .1), (x, y, h)], .018, 8); g.lathe(br, x, y, h, [(.03, 0), (.12, .02), (.12, .035)], 14); g.lathe(br, x, y, h+.03, [(.05, 0), (.08, .03), (.04, .07)], 12); m = N('lf'); m.end('#ffd98a'); m.put(m.b.inputs['Emission Color'], '#ffc060'); m.b.inputs['Emission Strength'].default_value = 8; g.lathe(m.m, x+.09, y+.0, h+.07, [(.012, 0), (.022, .03), (0, .1)], 8)
@model
def icol(g, b): x0, y0, x1, y1, h = bk(b); column(g, (x0+x1)/2, (y0+y1)/2, 0, h, .2, marble('#ddd0b4'), cap='c', red=h*.33)
@model
def cult(g, b):
    x0, y0, x1, y1, h = bk(b); m = marble('#e0d4ba'); x, y = (x0+x1)/2, (y0+y1)/2; g.box(m, x0, y0, 0, x1, y1, .8); g.box(m, x0-.06, y0-.06, .72, x1+.06, y1+.06, .84); go = gold(); s = (h-.84)/1.75; person(g, x, y+.1, .84, s, marble('#e8dcc4'), 2)
    for i in range(20): a = i/20*math.tau; g.beam(go, (x+math.cos(a)*.26*.7, y-math.cos(a)*.26*.7, .84+1.66*s+math.sin(a)*.26), (x+math.cos(a)*.42*.7, y-math.cos(a)*.42*.7, .84+1.66*s+math.sin(a)*.42), .02)
def couchlike(g, b, frame, cl):
    x0, y0, x1, y1, h = bk(b); wd = wood(frame, '#4a2f1a'); [g.lathe(wd, x, y, 0, [(.04, 0), (.06, .08), (.035, .16), (.06, .26), (.05, h*.55)], 10) for x in (x0+.08, x1-.08) for y in (y0+.08, y1-.08)]; g.box(wd, x0, y0, h*.45, x1, y1, h*.62); g.box(cloth('#d8c8a4'), x0+.04, y0+.04, h*.62, x1-.04, y1-.04, h*.85); c = cloth(cl, None); al = x1-x0 > y1-y0
    if al: g.box(c, x0+.5, y0+.02, h*.6, x1-.02, y1+.03, h*.92); g.blob(cloth('#e0d2b2'), x0+.27, (y0+y1)/2, h*.95, .2, (y1-y0)*.38, .12, .06, 3); g.tube(wd, [(x0+.02, y0+.05, h*.9), (x0+.02, y1-.05, h*.9)], .05, 8)
    else: g.box(c, x0+.02, y0+.5, h*.6, x1+.03, y1-.02, h*.92); g.blob(cloth('#e0d2b2'), (x0+x1)/2, y0+.27, h*.95, (x1-x0)*.38, .2, .12, .06, 3); g.tube(wd, [(x0+.05, y0+.02, h*.9), (x1-.05, y0+.02, h*.9)], .05, 8)
@model
def bed(g, b): couchlike(g, b, '#8a6440', '#7b3a2e')
@model
def couch(g, b): couchlike(g, b, '#a8783c', '#6b2f4c')
@model
def straw_(g, b):
    x0, y0, x1, y1, h = bk(b); r = g.r; V = []; F = []
    for _ in range(2400): p = Vector((x0+r.random()*(x1-x0), y0+r.random()*(y1-y0), .02+r.random()*.14)); e = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, .2))).normalized()*.13; u = Vector((-e.y, e.x, 0)).normalized()*.009; o = len(V); V += [tuple(p-u), tuple(p+u), tuple(p+e+u), tuple(p+e-u)]; F.append((o, o+1, o+2, o+3))
    leaves(g, straw('#c9aa63', '#8a7038'), V, F)
@model
def larar(g, b):
    x0, y0, x1, y1, h = bk(b); d = y1-y0; m = marble('#ddd0b4'); g.box(plaster('#d2c19c', '#7f2d24', 2, .4), x0, y0, 0, x1, y1, .9, False); g.box(m, x0-.03, y0-.03, .86, x1+.05, y1+.03, .94); g.box(m, x0, y0, .94, x0+.12, y1, h-.3); g.box(plain('#8d2a21'), x0+.1, y0+.08, .94, x0+.13, y1-.08, h-.34, False); [column(g, x1-.1, y, .94, h-1.24, .05, m) for y in (y0+.09, y1-.09)]; g.box(m, x0, y0-.02, h-.31, x1+.03, y1+.02, h-.24); g.prism(m, [(y0-.03, h-.24), (y1+.03, h-.24), ((y0+y1)/2, h)], x0, x1+.03, 'x'); [person(g, x0+.28, y0+d*q, .94, .3, bronze(), v) for q, v in ((.32, 0), (.68, 1))]; g.lathe(plain('#a5623e'), x1-.12, (y0+y1)/2, .94, [(.05, 0), (.06, .03), (.02, .04)], 10)
@model
def pool(g, b):
    x0, y0, x1, y1, h = bk(b); m = marble('#ddd2b8'); t = .24; [g.box(m, *a[:2], 0, *a[2:], h) for a in ((x0, y0, x1, y0+t), (x0, y1-t, x1, y1), (x0, y0+t, x0+t, y1-t), (x1-t, y0+t, x1, y1-t))]; g.box(water('#2f6a6c'), x0+t, y0+t, .01, x1-t, y1-t, h*.55, False); r = g.r; [g.lathe(leaf('#4d6a2c', '#7a8a3c'), x0+.5+r.random()*(x1-x0-1), y0+.5+r.random()*(y1-y0-1), h*.57, [(.13, 0), (.13, .008)], 14) for _ in range(6)]
@model
def bars(g, b):
    x0, y0, x1, y1, h = bk(b); x = x0+.1; i = iron(); y = y0
    while y <= y1+.01: g.tube(i, [(x, y, 0), (x, y, h)], .028, 8); y += .2
    [g.box(i, x-.03, y0, z, x+.03, y1, z+.07) for z in (.25, 1.15, h-.07)]; [g.box(i, x-.06, y, 0, x+.06, y+.1, h+.04) for y in (y0, y1-.1)]
# ---- trees
def tree(g, k, v):
    r = g.r; V = []; F = []
    def puff(x, y, z, a, b_, n, s, shell=.55):
        for _ in range(n):
            d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized(); q = (shell+(1-shell)*r.random())**.6; leafq(V, F, (x+d.x*a*q, y+d.y*a*q, z+d.z*b_*q), s*(.7+.6*r.random()), r)
    B = bark('#6b543c') if k != 'olive' else bark('#7d7260')
    if k == 'cypress':
        H = 3.3+.35*v; g.tube(B, [(0, 0, 0), (0, 0, .7)], [.09, .07], 8); n = 9000
        for _ in range(n): t = r.random()**.85; w = .43*math.sin(min(1, t*1.25+.12)*math.pi*.5)*(1-t**2.6)**.8+.02; a = r.random()*math.tau; q = w*(.6+.4*r.random())*(1+.16*math.sin(a*4+t*9)); leafq(V, F, (math.cos(a)*q, math.sin(a)*q, .3+t*(H-.3)), .075, r)
        L = leaf('#2f4a22', '#567034', '#7a7a40')
    elif k == 'fir':
        H = 3.3+.3*v; g.tube(B, [(0, 0, 0), (0, 0, H*.95)], [.10, .02], 8)
        for j in range(13):
            t = j/12; z = .55+t*(H-.65); R_ = (1-t)*.95+.06
            for i in range(int(12-5*t)):
                a = i/int(12-5*t)*math.tau+j*.7+r.random()*.3; e = R_*(.85+.3*r.random())
                for q in range(110): u = r.random()**.7; leafq(V, F, (math.cos(a)*e*u+r.gauss(0, .05), math.sin(a)*e*u+r.gauss(0, .05), z-.32*u*u*R_+r.gauss(0, .03)), .07, r)
        L = leaf('#2c4a30', '#4c6b40', '#6b7a48')
    elif k == 'pine':
        H = 2.75+.3*v; l = .25*(v-1); g.tube(B, [(0, 0, 0), (l*.3, 0, 1), (l*.6, .05, H*.72)], [.12, .09, .07], 9); bs = [(0, 0, 0)]+[(math.cos(i*1.05+v)*.62, math.sin(i*1.05+v)*.62, -.1+.12*r.random()) for i in range(6)]
        for x, y, z in bs: g.tube(B, [(l*.6, .05, H*.68), (l*.6+x*.6, y*.6, H*.82+z), (l*.6+x, y, H*.92+z)], [.05, .035, .015], 6); puff(l*.6+x, y, H+z, .5, .2, 1500, .075)
        L = leaf('#35552a', '#64803c', '#8a8a48')
    elif k == 'olive':
        H = 1.7+.2*v; bs = [(math.cos(i*1.26+v)*.45, math.sin(i*1.26+v)*.45, .15*r.random()) for i in range(5)]+[(0, 0, .25)]; g.tube(B, [(0, 0, 0), (.08, -.05, .35), (-.04, .05, .75)], [.17, .12, .10], 9)
        for x, y, z in bs: g.tube(B, [(-.04, .05, .7), (x*.5, y*.5, H*.65), (x, y, H*.85+z)], [.07, .04, .015], 6); puff(x, y, H*.88+z, .42, .32, 1100, .07)
        L = leaf('#5f7050', '#93a07c', '#b9bf9c')
    elif k == 'oak':
        H = 2.3+.25*v; g.tube(B, [(0, 0, 0), (.05, .03, .5), (0, 0, 1.1)], [.2, .14, .12], 10); bs = [(math.cos(i*.9+v)*.62*(.7+.4*r.random()), math.sin(i*.9+v)*.62*(.7+.4*r.random()), -.25+.4*r.random()) for i in range(7)]+[(0, 0, .5), (.2, -.2, .35), (-.2, .2, .3)]
        for x, y, z in bs: g.tube(B, [(0, 0, 1.0), (x*.5, y*.5, H*.65), (x, y, H*.8+z)], [.08, .045, .015], 6); puff(x, y, H*.84+z, .5, .4, 1250, .085)
        L = leaf('#3f5a26', '#77883a', '#b0933c')
    elif k == 'palm':
        H = 2.9+.35*v; l = .3*(v-1); P = [(l*t*t, .1*math.sin(t*3), H*t) for t in [i/8 for i in range(9)]]; g.tube(bark('#8a6f4c'), P, [.13]+[.095]*7+[.11], 10); [g.lathe(bark('#8a6f4c'), P[0][0]+l*t*t, .1*math.sin(t*3), H*t, [(.125, 0), (.10, .06)], 10) for t in [i/22 for i in range(1, 22)]]
        for i in range(19):
            a = i/19*math.tau+r.random()*.2; up = .55*r.random()-.1; Q = []
            for q in range(9): t = q/8; Q.append(Vector((l+math.cos(a)*1.25*t, .02+math.sin(a)*1.25*t, H+.1+up*t*1.4-1.25*t*t*(.75+.2*r.random()*0))))
            g.tube(leaf('#6b7a35', '#8a9444'), [tuple(p) for p in Q], [.02]*8+[.004], 5)
            for q in range(1, 40):
                t = q/40*8; j = int(t); p = Q[j].lerp(Q[min(8, j+1)], t-j); d = (Q[min(8, j+1)]-Q[j]).normalized(); sd = d.cross(Vector((0, 0, 1))).normalized(); ln = .34*math.sin(min(1, q/40+.15)*math.pi)**.6
                for s in (-1, 1): e = (sd*s*.8+d*.6-Vector((0, 0, .45))).normalized()*ln; o = len(V); u = d*.016; V += [tuple(p-u), tuple(p+u), tuple(p+e+u*.2), tuple(p+e-u*.2)]; F.append((o, o+1, o+2, o+3))
        [g.blob(plain('#8a4a1c'), l+r.gauss(0, .1), r.gauss(0, .1), H-.12-r.random()*.15, .045, .045, .05, .05, 1) for _ in range(26)]; L = leaf('#4f6a2c', '#8a9c48', '#b8a04c')
    else:
        [puff(r.gauss(0, .16), r.gauss(0, .16), .28+.1*r.random(), .33, .27, 700, .07) for _ in range(4)]; L = leaf('#44602a', '#7d8c40', '#b0a050')
        if v == 1: m = plain('#c04a3a', .6); [g.blob(m, r.gauss(0, .24), r.gauss(0, .24), .3+.25*r.random(), .03, .03, .03, .05, 1) for _ in range(26)]
    leaves(g, L, V, F)
TREES = ('oak', 'pine', 'olive', 'cypress', 'fir', 'palm', 'bush')
@model
def tree_(g, b): tree(g, b['t'], b['v'])
MODELS['tree'] = MODELS['tree']
