"""Last step for zone 4: makes the pictures inside the finished models lighter so the folder stays under 9 MB.
blender -b -P slim.py      (run once after final builds; writes over 3d/models/z4/*.js, only files not slimmed yet)"""
import bpy, os, re, json, base64, tempfile, numpy as np
D = r'3d/models/z4'; T = tempfile.mkdtemp()
SMALL = {'z4tuft', 'z4drift', 'z4limb', 'z4shell', 'z4note', 'z4fruit', 'z4wren'}
BOSS = {'z4keeper', 'z4saint', 'z4mother'}
def redo(uri, size, q):
    f = os.path.join(T, 'a.jpg'); open(f, 'wb').write(base64.b64decode(uri.split(',', 1)[1])); im = bpy.data.images.load(f, check_existing=False); n = im.size[0]
    if n > size and n % size == 0:                                       # average, not nearest
        a = np.empty(n * n * 4, np.float32); im.pixels.foreach_get(a); k = n // size; a = a.reshape(size, k, size, k, 4).mean((1, 3)); bpy.data.images.remove(im); im = bpy.data.images.new('b', size, size); im.pixels.foreach_set(a.ravel())
    g = os.path.join(T, 'b.jpg'); im.filepath_raw = g; im.file_format = 'JPEG'; im.save(filepath=g, quality=q); bpy.data.images.remove(im); s = 'data:image/jpeg;base64,' + base64.b64encode(open(g, 'rb').read()).decode()
    return s if len(s) < len(uri) else uri
tot = 0
for fn in sorted(os.listdir(D)):
    p = os.path.join(D, fn); s = open(p).read(); m = re.match(r'(\(window\.MODELS=window\.MODELS\|\|\{\}\)\.(\w+)=)(.*);$', s, re.S); n = m[2]; o = json.loads(m[3])
    if not o.get('slim'):
        o['map'] = redo(o['map'], 256 if n in SMALL else 1024, 70)
        if 'nmap' in o: o['nmap'] = redo(o['nmap'], 512 if n in BOSS else 384 if n in ('z4gardener', 'z4ashchoir', 'z4bundle') else 128 if n in SMALL else 256, 74)
        if 'emap' in o: o['emap'] = redo(o['emap'], 512 if n in BOSS else 384 if n in ('z4gardener', 'z4ashchoir', 'z4bundle') else 128, 74)
        o['slim'] = 1; open(p, 'w').write(m[1] + json.dumps(o, separators=(',', ':')) + ';')
    print('SLIM', n, len(s) // 1024, '->', os.path.getsize(p) // 1024); tot += os.path.getsize(p)
print('TOTAL MB', round(tot / 1048576, 2))
