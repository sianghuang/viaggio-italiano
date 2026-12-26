"""Build a portable HTML file with no network dependencies."""
from pathlib import Path
from base64 import b64encode
import sys

root = Path(__file__).resolve().parent.parent / 'dist'
page = (root / 'index.html').read_text().replace('?v=240','')
css = (root / 'style.css').read_text()
for name, mime in [('italia.webp', 'image/webp'), ('flag.svg', 'image/svg+xml')]:
    data = 'data:' + mime + ';base64,' + b64encode((root / name).read_bytes()).decode()
    css = css.replace(name, data)
    page = page.replace(name, data)
page = page.replace('<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>')
scripts = ''
for name in ['lessons.js','voice.js','app.js']:
    page = page.replace(f'<script defer src="{name}"></script>', '')
    scripts += '<script>' + (root / name).read_text() + '</script>\n'
page = page.replace('</body>', scripts + '</body>')
Path(sys.argv[1] if len(sys.argv) > 1 else 'Ciao-Italiano.html').write_text(page)
