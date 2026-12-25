# The exact shadow every object throws on the ground: python shadow.py list.json out
# All faces are slid along the sunbeams onto the ground and filled; nothing has to be rendered.
import sys, json, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, models2 as M; from PIL import Image, ImageDraw, ImageFilter
SX, SY, Q, A = .581, -.698, 16, 3
def one(k, b, out):
    g = kit.Geo(int(b.get('s', 1))*7+3); M.MODELS[b['k']](g, b); P = []; X = []; Y = []
    for m, V, F, R in g.p.values():
        U = [(x+SX*max(z, 0), -y+SY*max(z, 0)) for x, y, z in V]; X += [u[0] for u in U]; Y += [u[1] for u in U]; P += [[U[i] for i in f] for f in F]
    x0, y0, x1, y1 = min(X)-.4, min(Y)-.4, max(X)+.4, max(Y)+.4; w, h = int((x1-x0)*Q)+1, int((y1-y0)*Q)+1; im = Image.new('L', (w*A, h*A)); d = ImageDraw.Draw(im); s = Q*A
    for p in P:
        if len(p) > 2: d.polygon([((x-x0)*s, (y-y0)*s) for x, y in p], fill=255)
    im = im.resize((w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(.9)); z = Image.new('L', (w, h), 0); Image.merge('LA', (z, im)).save(f'{out}/{k}.webp', quality=60, method=6); return [round(x0, 2), round(y0, 2), w, h]
if __name__ == '__main__':
    D = json.load(open(sys.argv[1]))['L']; out = sys.argv[2]; os.makedirs(out, exist_ok=True); J = {}
    for k in D:
        try: kit.clear(); J[k] = one(k, D[k], out)
        except Exception as e: print('FAIL', k, repr(e))
    json.dump(J, open(f'{out}/shadow.json', 'w')); print(len(J))
