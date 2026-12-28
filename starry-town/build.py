"""Run python3 build.py to create an offline HTML file and a static hosting ZIP."""
from pathlib import Path
import re
import zipfile

ROOT = Path(__file__).resolve().parent
OUT = ROOT / 'dist'
OUT.mkdir(exist_ok=True)
html = (ROOT / 'index.html').read_text(encoding='utf-8')
files = ['index.html', 'vendor/THREE-LICENSE.txt']

def inline(match):
    kind, name = match.groups()
    path = (ROOT / name).resolve()
    if ROOT not in path.parents:
        raise ValueError(name)
    files.append(name)
    content = path.read_text(encoding='utf-8')
    if kind.startswith('script'):
        content = re.sub(r'</script', lambda m: '<'+chr(92)+m[0][1:], content, flags=re.I)
        return '<script>\n'+content+'\n</script>'
    return '<style>\n'+content+'\n</style>'

single = re.sub(r'<(script defer src|link rel="stylesheet" href)="\./([^"]+)">(?:</script>)?', inline, html)
if './src/' in single or './vendor/' in single:
    raise ValueError('Unexpected local reference in index.html')
license_text = (ROOT / 'vendor/THREE-LICENSE.txt').read_text(encoding='utf-8')
(OUT / 'starry-town.html').write_text(single+'\n<!--\n'+license_text+'-->\n', encoding='utf-8')
with zipfile.ZipFile(OUT / 'website.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for name in files:
        archive.write(ROOT / name, name)
print(OUT / 'starry-town.html')
print(OUT / 'website.zip')
