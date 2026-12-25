# Turns rendered PNG into the small pictures kept in assets/: python3 art/webp.py art_out sh_out gr
import sys, glob, json, os, shutil; from PIL import Image, ImageEnhance
A, H, G = sys.argv[1:4]; root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
def go(f):
    k = os.path.basename(f)[:-4]; o = f'{root}/art/{k}.webp'; j = f[:-4]+'.json'
    if not os.path.exists(j) or os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(j): return 0
    Image.open(f).save(o, quality=82, alpha_quality=88, method=6); shutil.copy(j, f'{root}/art/{k}.json'); return 1
if __name__ == '__main__':
    from multiprocessing import Pool
    with Pool(2) as p: n = sum(p.map(go, glob.glob(A+'/*.png'), 4))
    for f in glob.glob(H+'/*'): shutil.copy(f, root+'/shadow/')
    for f in glob.glob(G+'/*.png'):
        if not f.endswith('_raw.png'): Image.open(f).convert('RGB').save(f'{root}/ground/{os.path.basename(f)[:-4]}.webp', quality=78, method=6)
    print(n, 'new', sum(os.path.getsize(q) for q in glob.glob(root+'/*/*'))/1e6, 'MB')
