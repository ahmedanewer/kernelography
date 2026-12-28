#!/usr/bin/env python3
"""Build the site from brand.json + templates. Swap the site name in one place."""
import json, pathlib, re, html

ROOT = pathlib.Path(__file__).parent
brand = json.loads((ROOT / 'brand.json').read_text())

name = brand['name']
# Split a CamelCase or two-word name so the second half can carry the accent colour.
m = re.match(r'^([A-Z][a-z]+)([A-Z].*)$', name)
if m:
    name_html = f"{html.escape(m.group(1))}<span>{html.escape(m.group(2))}</span>"
elif ' ' in name:
    a, b = name.split(' ', 1)
    name_html = f"{html.escape(a)} <span>{html.escape(b)}</span>"
else:
    name_html = html.escape(name)

import subprocess
def js_count(expr, files):
    code = "global.window={};" + "".join(f"require('./{f}');" for f in files) + f"console.log({expr});"
    return subprocess.run(['node','-e',code], cwd=ROOT, capture_output=True, text=True).stdout.strip()

chapters = js_count('window.KS_MANIFEST.length', ['content/manifest.js'])
chapter_ids = js_count('window.KS_MANIFEST.map(c=>c.id).join(" ")', ['content/manifest.js']).split()
chapter_scripts = "\n".join('<script src="content/%s.js"></script>' % cid for cid in chapter_ids)
lessons  = js_count('window.KS_MANIFEST.reduce((a,c)=>a+c.lessons,0)', ['content/manifest.js'])
sims     = js_count('window.KS_SIM_MANIFEST.length', ['content/sims-manifest.js'])

tokens = {
    '{{CHAPTERS}}': chapters,
    '{{LESSONS}}': lessons,
    '{{SIMS}}': sims,
    '{{NAME}}': html.escape(name),
    '{{NAME_HTML}}': name_html,
    '{{TAGLINE_EN}}': html.escape(brand['tagline']['en']),
    '{{TAGLINE_AR}}': html.escape(brand['tagline']['ar']),
    '{{GITHUB}}': brand['github'],
    '{{REPO}}': brand['repo'],
    '{{AUTHOR}}': brand['author'],
    '{{AUTHOR_URL}}': brand['authorUrl'],
    '{{YEAR}}': str(brand['year']),
    '{{LICENSE}}': brand['license'],
    '{{CHAPTER_SCRIPTS}}': chapter_scripts,
}

def render(src, dst):
    s = (ROOT / src).read_text()
    for k, v in tokens.items():
        s = s.replace(k, v)
    (ROOT / dst).write_text(s)

render('index.template.html', 'index.html')
if (ROOT / 'README.template.md').exists():
    render('README.template.md', 'README.md')

(ROOT / 'assets/js/brand.js').write_text(
    'window.KS_BRAND = ' + json.dumps(brand, ensure_ascii=False, indent=2) + ';\n')
print(f'built {name} ({brand["github"]}/{brand["repo"]})')
