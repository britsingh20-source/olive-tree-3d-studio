"""Copy site mode into the files of the Claude artifact, where Claude itself answers (dist/site/brain.js).
Usage: python3 scripts/build-claude-site.py OUTDIR"""
import pathlib, re, shutil, sys
out = pathlib.Path(sys.argv[1]); shutil.rmtree(out, ignore_errors=True); (out/'vendor').mkdir(parents=True)
src = pathlib.Path(__file__).parent.parent/'dist'
for f in (src/'site').iterdir():
    if f.name == 'sw.js': continue
    s = re.sub(r'\?v=s\d+', '', f.read_text()).replace('../vendor/', './vendor/')
    if f.name == 'index.html':
        s = re.sub(r'<title>.*?</title>', '<title>Site designer</title><meta name="claude:search" content="Interior site designer with a live camera. Point the phone at a wall, say the unit you want, and Claude looks at the picture, answers, suggests options and builds the room in 3D with the sizes you give.">', s)
    (out/f.name).write_text(s)
for n in ('three.module.js', 'three.core.js', 'OrbitControls.js'): shutil.copy(src/'vendor'/n, out/'vendor'/n)
print(*sorted(p.relative_to(out).as_posix() for p in out.rglob('*') if p.is_file()))
