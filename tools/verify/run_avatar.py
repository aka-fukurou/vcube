"""Run only the Avatar checks against a running DSM.

    python3 tools/verify/run_avatar.py http://localhost:4173/

Same setup as verify_dsm.py (Python Playwright; set CHROME to use a preinstalled Chromium).
"""
import json, os, re, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import avatar_checks

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
EXP = json.loads(subprocess.check_output(['node', str(HERE / 'expected.mjs')], text=True))
COMBOS = [('vcube', 'light'), ('vcube', 'dark'), ('custom', 'light'), ('custom', 'dark')]
LABEL = {'vcube': 'VCube', 'custom': 'Custom', 'light': 'Light', 'dark': 'Dark'}
SHOTS = Path(os.environ.get('SHOTS_DIR', '/tmp'))
results, fails = [], []

def check(name, ok, detail=''):
    results.append((name, ok, detail))
    if not ok: fails.append((name, detail))

def to_hex(rgb):
    m = re.match(r'rgba?\((\d+),\s*(\d+),\s*(\d+)', rgb)
    return '#' + ''.join(f'{int(x):02X}' for x in m.groups()) if m else rgb

def set_theme(page, brand, appearance):
    page.locator('header label', has_text=LABEL[brand]).click()
    page.locator('header label', has_text=LABEL[appearance]).click()
    page.wait_for_timeout(300)

with sync_playwright() as p:
    browser = p.chromium.launch(**({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}), args=['--no-sandbox'])
    page = browser.new_context(viewport={'width': 1440, 'height': 900}).new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto(BASE); page.wait_for_load_state('networkidle')
    avatar_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser)
    check('no console or page errors', not [e for e in errors if 'no-such-image' not in e and 'Failed to load resource' not in e], str(errors[:3]))
    browser.close()

print(f'{len(results) - len(fails)}/{len(results)} checks passed')
for n, d in fails: print('FAIL', n, '::', d)
sys.exit(1 if fails else 0)
