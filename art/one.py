import sys, json, time, os; sys.path.insert(0, os.path.dirname(__file__)); import bpy, addon_utils
addon_utils.enable('cycles')
import kit, models
def frame(b, H, pad): return kit.sx(b['x0'], b['y1'])-pad, kit.sy(b['x0'], b['y0'], H)-pad, kit.sx(b['x1'], b['y0'])-kit.sx(b['x0'], b['y1'])+2*pad, kit.sy(b['x1'], b['y1'])-kit.sy(b['x0'], b['y0'], H)+2*pad
def shot(b, path, H, pad=40, q=1.75, samples=40):
    kit.clear(); kit.scene(samples); kit.sun(); kit.ground(); g = kit.Geo(int(b.get('s', 1))*7+3); models.MODELS[b['k'].replace('-', '_')](g, b); g.make(); t = time.time(); kit.picture(path, *frame(b, H, pad), q); print(path, round(time.time()-t, 1), flush=True)
if __name__ == '__main__':
    R = json.load(open(sys.argv[1])); out = sys.argv[2]; V = R['vibianum']; B = V['b']+V['p']; ids = sys.argv[3].split(',')
    for i in ids:
        b = next(x for x in B if x.get('id') == i or x['k'] == i); shot(b, f'{out}/{i}.png', b['h']+(3.4 if i == 'temple' else 2.4))
