"""Run only the density / responsive / touch checks against a running DSM.

    python3 tools/verify/run_density.py http://localhost:4173/
"""
import json, os, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent))
import density_checks

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
HERE = Path(__file__).resolve().parent
EXP = json.loads(subprocess.check_output(['node', str(HERE / 'expected.mjs')], text=True))
SHOTS = Path(os.environ.get('SHOTS_DIR', '/tmp'))
results, fails = [], []

def check(name, ok, detail=''):
    results.append((name, ok, detail))
    if not ok: fails.append((name, detail))

with sync_playwright() as p:
    browser = p.chromium.launch(**({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}), args=['--no-sandbox'])
    ctx = browser.new_context(viewport={'width': 1440, 'height': 1000})
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    density_checks.run(page, BASE, EXP, check, browser, SHOTS)
    check('no page errors', not errors, str(errors[:3]))
    browser.close()

for n, ok, d in results: print('PASS' if ok else 'FAIL', n, '' if ok else ':: ' + d)
print(f'{len(results) - len(fails)}/{len(results)} checks passed')
sys.exit(1 if fails else 0)
