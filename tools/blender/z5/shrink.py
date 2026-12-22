"""Smaller pictures for the web, from the full ones kept in tools/shots/z5/full. blender -b -P shrink.py -- name ...
Color pictures of creatures 896, of still things 384 (pillar, crucible, smith 448); dents and glow half of that or 256 at least."""
import bpy, sys, os, re, json, base64, shutil
R = ''; OUT = R + '3d/models/z5/'; FULL = R + 'tools/shots/z5/full/'; os.makedirs(FULL, exist_ok=True)
BIG = {'z5king': 896, 'z5warden': 896, 'z5bellows': 896, 'z5penitent': 832, 'z5chained': 768, 'z5hand': 448, 'z5pillar': 448, 'z5crucible': 448, 'z5smith': 448}
Q = {'map': 76, 'nmap': 64, 'emap': 66}; tmp = FULL + 'tmp'
for n in sys.argv[sys.argv.index('--') + 1:]:
    src = FULL + n + '.js'
    if '/*s*/' not in open(OUT + n + '.js').read(5): shutil.copy(OUT + n + '.js', src)
    s = open(src).read()
    for k in Q:
        m = re.search('"' + k + r'":"data:image/jpeg;base64,([^"]+)"', s)
        if not m: continue
        open(tmp + '.jpg', 'wb').write(base64.b64decode(m[1])); im = bpy.data.images.load(tmp + '.jpg', check_existing=False); w = im.size[0]
        t = BIG.get(n, 384); t = t if k == 'map' else max(256, t // 2); t = min(t, w)
        if t < w: im.scale(t, t)
        im.file_format = 'JPEG'; im.filepath_raw = tmp + '2.jpg'; im.save(filepath=tmp + '2.jpg', quality=Q[k]); d = base64.b64encode(open(tmp + '2.jpg', 'rb').read()).decode()
        if len(d) < len(m[1]): s = s.replace(m[1], d)
    open(OUT + n + '.js', 'w').write('/*s*/' + s); print('SHRUNK', n, len(s) // 1024, 'KB')
