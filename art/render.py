# Renders the pictures: python render.py list.json out worker workers [only]
import sys, json, time, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import bpy, addon_utils
addon_utils.enable('cycles')
import kit, models2 as M
Q = 1.75
def one(key, b, out, samples=28, q=Q):
    kit.clear(); sc = kit.scene(samples); sc.render.threads_mode = 'FIXED'; sc.render.threads = 1; kit.sun(); kit.ground(); g = kit.Geo(int(b.get('s', 1))*7+3); M.MODELS[b['k']](g, b)
    X = []; Y = []
    for m, V, F, R in g.p.values():
        for x, y, z in V: X.append(kit.sx(x, -y)); Y.append(kit.sy(x, -y, z))
    L, T, W, H = min(X)-3, min(Y)-3, max(X)-min(X)+6, max(Y)-min(Y)+6; g.make(); W = round(W*q)/q; H = round(H*q)/q; kit.picture(f'{out}/{key}.png', L, T, W, H, q); json.dump([round(L, 2), round(T, 2), round(W*q), round(H*q)], open(f'{out}/{key}.json', 'w'))
if __name__ == '__main__':
    D = json.load(open(sys.argv[1]))['L']; out = sys.argv[2]; i, n = int(sys.argv[3]), int(sys.argv[4]); only = sys.argv[5] if len(sys.argv) > 5 else ''; os.makedirs(out, exist_ok=True)
    K = sorted(D, key=lambda k: -((D[k]['x1']+D[k]['y1'])*(D[k]['h']+1)))
    for j, k in enumerate(K):
        if j % n != i or os.path.exists(f'{out}/{k}.json') or only and not k.startswith(only): continue
        t = time.time()
        try: one(k, D[k], out); print(k, round(time.time()-t, 1), flush=True)
        except Exception as e: import traceback; print('FAIL', k, repr(e), traceback.format_exc()[-400:], flush=True)
