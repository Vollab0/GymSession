import asyncio,pathlib
from playwright.async_api import async_playwright
SAMPLE=(pathlib.Path(__file__).parent/'exemple.json').read_text()
INIT='if(!localStorage.getItem("seances-v1"))localStorage.setItem("seances-v1",JSON.stringify('+SAMPLE+'))'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':412,'height':900},device_scale_factor=2.5,has_touch=True,is_mobile=True,color_scheme='dark',locale='fr-FR')
    g=await c.new_page();g.on('pageerror',lambda e:print('ERR',e));await g.add_init_script(INIT);await g.goto((pathlib.Path(__file__).resolve().parent.parent/'app/index.html').as_uri());k=await c.new_cdp_session(g)
    async def t(ty,x=0,y=0): await k.send('Input.dispatchTouchEvent',{'type':ty,'touchPoints':[] if ty in('touchEnd','touchCancel') else [{'x':x,'y':y}]})
    async def drag(x,y,X,Y,n=8):
      await t('touchStart',x,y)
      for i in range(1,n+1): await t('touchMove',x+(X-x)*i/n,y+(Y-y)*i/n);await g.wait_for_timeout(16)
      await t('touchEnd');await g.wait_for_timeout(350)
    async def tap(x,y): await t('touchStart',x,y);await g.wait_for_timeout(40);await t('touchEnd');await g.wait_for_timeout(350)
    async def hold(x,y): await t('touchStart',x,y);await g.wait_for_timeout(650);await t('touchEnd');await g.wait_for_timeout(350)
    N=lambda:g.locator('.row').count()
    O=lambda:g.locator('.sw.open').count()
    async def mid(i): q=await g.locator('.sw').nth(i).bounding_box();return q['y']+q['height']/2
    home=lambda:g.evaluate("stack.length")
    y=await mid(1);await drag(300,y,180,y+6);print('glissé: ouvert',await O(),'écran',await home());await g.screenshot(path='sortie/12 Glisser pour supprimer.png')
    await tap(150,await mid(3));print('appui ailleurs ferme:',await O(),await home())
    await drag(300,y,280,y);print('petit glissé:',await O(),await home())
    await drag(200,y,300,y);print('vers la droite:',await O(),await home())
    await drag(300,y,180,y);await drag(200,y,300,y);print('refermé en glissant:',await O())
    await drag(300,y,180,y);print('retour ferme:',await g.evaluate('appBack()'),await O());await g.wait_for_timeout(300)
    await drag(300,y,180,y);await tap(370,y);await g.wait_for_timeout(300);print('poubelle:',await N(),await g.inner_text('#toast'));await g.tap('#toast button');print('annulé:',await N())
    await hold(150,await mid(0));print('maintien:',await g.locator('.ck').count(),await g.inner_text('.cnt'),await home())
    await tap(150,await mid(2));await g.screenshot(path='sortie/13 Selection multiple.png');print(await g.inner_text('.cnt'),'|',await g.inner_text('#delsel'))
    await g.tap('[data-f=legs]');print('filtre legs -> sélection vide, sortie:',await g.locator('.ck').count());await g.tap('[data-f=""]')
    await hold(150,await mid(0));await tap(150,await mid(1));await g.tap('#delsel');print('supprimées, reste',await N(),await g.inner_text('#toast'));await g.tap('#toast button');print('annulé:',await N())
    await hold(150,await mid(0));await g.tap('#all');print(await g.inner_text('.cnt'));print('retour quitte:',await g.evaluate('appBack()'),await g.locator('.ck').count(),'puis',await g.evaluate('appBack()'))
    await hold(150,await mid(0));await tap(150,await mid(0));print('décocher la dernière:',await g.locator('.ck').count())
    await tap(150,await mid(0));print('appui normal ouvre:',await home());await g.evaluate('appBack()')
    # défilement vertical sans déclencher sélection
    await g.set_viewport_size({'width':412,'height':560});await drag(150,420,150,200,20);print('défilé',await g.evaluate("$('#body').scrollTop")>50,await g.locator('.ck').count(),await home())
    await hold(150,300);print('défilement conservé',await g.evaluate("$('#body').scrollTop")>50,await g.locator('.ck').count())
    await b.close()
asyncio.run(main())
