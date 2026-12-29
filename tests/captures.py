# Refait les captures du README à partir de exemple.json
import asyncio,pathlib
from playwright.async_api import async_playwright
ICI=pathlib.Path(__file__).resolve().parent
INIT='if(!localStorage.getItem("seances-v1"))localStorage.setItem("seances-v1",JSON.stringify('+(ICI/'exemple.json').read_text().replace('{','{"lang":"en","me":{"kg":75,"cm":180,"age":28,"sex":"h","steps":6000},',1)+'))'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    async def page(theme):
      c=await b.new_context(viewport={'width':412,'height':892},device_scale_factor=2,has_touch=True,is_mobile=True,color_scheme=theme,locale='fr-FR')
      g=await c.new_page();await g.add_init_script(INIT);await g.clock.set_fixed_time('2026-12-23T18:00:00');await g.goto((ICI.parent/'app/index.html').as_uri());return g
    async def cap(g,n):
      await g.wait_for_timeout(600);await g.screenshot(path=str(ICI.parent/f'docs/screenshots/{n}.png'))
    g=await page('dark');await cap(g,'home')
    await g.tap('#bd');await g.wait_for_timeout(1500);await cap(g,'muscles');await g.tap('#bd')
    await g.tap('#add');await cap(g,'session-type');await g.tap('[data-t=push]');await g.tap('[data-q=dc-barre]');await cap(g,'repeat-last')
    await g.tap('#add');await g.tap('#layer [data-e=di-halt]');await cap(g,'log-exercise');await g.tap('#go')
    await g.tap('[data-q=elev-lat]');await g.tap('#mus');await g.wait_for_timeout(1500);await cap(g,'session-muscles');await g.evaluate('appBack()')
    await g.evaluate("appBack()");await g.tap('#mode');await cap(g,'calendar');await g.tap('#mode')
    await g.evaluate("go({v:'kcal',d:'2026-12-17'})");await cap(g,'calories');await g.evaluate('appBack()')
    await g.evaluate("onSuggest('legs')");await g.wait_for_timeout(1500);await cap(g,'suggested');await g.evaluate('appBack()')
    await g.evaluate("sel=new Set(['s6','s4']);render()");await cap(g,'select')
    await g.evaluate("sel=null;stack=[{v:'home'},{v:'lang'}];render()");await cap(g,'languages')
    await cap(await page('light'),'home-light');await b.close()
asyncio.run(main())
