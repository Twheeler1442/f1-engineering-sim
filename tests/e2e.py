"""Headless click-through of the built page.

Usage:  ./build.sh vendor/three-r128/ test.html && python3 tests/e2e.py [path/to/test.html]
Needs:  pip install playwright, and Chrome or Chromium (set CHROME=/path/to/chrome).
Fails (exit 1) on any uncaught page error. Screenshots go to tests/out/.
"""
import asyncio, os, sys, time, pathlib
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / 'test.html'
OUT = ROOT / 'tests' / 'out'; OUT.mkdir(exist_ok=True)
CHROME = os.environ.get('CHROME')
T0 = time.time()
def log(*a): print(f'[{time.time() - T0:5.1f}]', *a, flush=True)

async def wait_enabled(pg, sel, secs=90):
    for _ in range(secs):
        await pg.wait_for_timeout(1000)
        if await pg.evaluate(f"(() => {{ const b = document.querySelector('{sel}'); return !!b && !b.disabled; }})()"): return True
    return False

async def main():
    errs = []
    async with async_playwright() as p:
        kw = {'args': ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']}
        if CHROME: kw['executable_path'] = CHROME
        b = await p.chromium.launch(**kw)
        pg = await b.new_page(viewport={'width': 1400, 'height': 860})
        pg.on('pageerror', lambda e: errs.append(f'PAGEERR {e}'))
        await pg.add_init_script('localStorage.clear()')
        await pg.goto(PAGE.as_uri()); await pg.wait_for_timeout(4000); log('loaded')
        await pg.screenshot(path=str(OUT / 'garage.png'))
        for tab in ['build', 'setup', 'tires', 'track', 'lab', 'livery', 'rules', 'archive', 'garage']:
            await pg.click(f'#nav button[data-tab={tab}]'); await pg.wait_for_timeout(300)
        log('all tabs open')
        await pg.click('#nav button[data-tab=build]'); await pg.wait_for_timeout(300)
        for k, v in [('nose', 'high'), ('pods', 'zeropod'), ('cover', 'tall'), ('rim', 'lattice')]:
            await pg.select_option(f'select[data-style={k}]', v); await pg.wait_for_timeout(300)
        await pg.select_option('select[data-build=pu]', 'v12'); await pg.wait_for_timeout(400)
        if await pg.locator('[data-act=mixEra]').count(): await pg.click('[data-act=mixEra]')
        log('styling, V12 and era mixing applied')
        await pg.click('#nav button[data-tab=track]'); await pg.wait_for_timeout(300)
        await pg.select_option('#trkSel', 'mc-1929'); await pg.wait_for_timeout(500)
        await pg.click('[data-run=lap]'); await pg.wait_for_timeout(1500)
        await pg.click('[data-act=optTS]'); log('optimizer finished' if await wait_enabled(pg, '[data-act=optTS]') else 'optimizer TIMEOUT')
        await pg.screenshot(path=str(OUT / 'track.png'))
        await pg.click('#nav button[data-tab=tires]'); await pg.wait_for_timeout(300)
        await pg.click('[data-act=tireCmp]'); log('compound comparison finished' if await wait_enabled(pg, '[data-act=tireCmp]') else 'compound comparison TIMEOUT')
        await pg.screenshot(path=str(OUT / 'tires.png'))
        await pg.click('#nav button[data-tab=garage]'); await pg.wait_for_timeout(300)
        await pg.click('[data-act=hideui]'); await pg.wait_for_timeout(500)
        await pg.screenshot(path=str(OUT / 'clean.png')); await pg.click('#uiShow'); log('hide and show controls')
        await pg.close()
        pg = await b.new_page(viewport={'width': 390, 'height': 844})
        pg.on('pageerror', lambda e: errs.append(f'phone PAGEERR {e}'))
        await pg.goto(PAGE.as_uri()); await pg.wait_for_timeout(3500); await pg.screenshot(path=str(OUT / 'phone.png')); log('phone layout')
        await b.close()
    print('\n'.join(errs) if errs else 'no page errors')
    sys.exit(1 if errs else 0)

asyncio.run(main())
