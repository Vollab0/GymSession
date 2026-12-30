# Mesures de Band 10 : calcul du jour, profil, repli sur les pas, textes dans les 6 langues
import asyncio,json,pathlib
from playwright.async_api import async_playwright
ICI=pathlib.Path(__file__).resolve().parent;U=(ICI.parent/'app/index.html').as_uri();EX=json.loads((ICI/'exemple.json').read_text());EX['lang']='fr'
P={'kg':70,'cm':175,'age':25,'sex':'h','steps':6000} # repos : 1673,75 × 1,1 = 1840 ; par les pas : 2330
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();err=[]
    def ok(n,a,e):
      print(n+':',a)
      if a!=e: err.append(f'{n} : {a} au lieu de {e}')
    async def page(d,band,w=412,h=892):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,locale='fr-FR',color_scheme='dark',timezone_id='Asia/Ho_Chi_Minh');g=await c.new_page();g.on('pageerror',lambda e:err.append(str(e)))
      await g.clock.set_fixed_time('2026-12-21T18:00:00+07:00')
      await g.add_init_script("window.B=%s;window.W=null;let S=%s;window.Android={load:()=>S,save:j=>{S=j;return true},setWidgets:j=>{W=JSON.parse(j)},setReminders(){},notifState:()=>'ok',launchType:()=>null,band:()=>B};"%(json.dumps(band if band is None else json.dumps(band)),json.dumps(json.dumps(d))))
      await g.goto(U);return g
    async def cap(g,n): await g.wait_for_timeout(700);await g.screenshot(path=str(ICI/f'sortie/b_{n}.png'))
    now=1797850800000 # 21 décembre 2026, 18 h au Vietnam
    ok('heure de référence',await (await page(EX,None)).evaluate('Date.now()'),now)
    B=lambda k,**o:{'synced':now-300000,'days':{'2026-12-20':[9100,610],'2026-12-21':[7420,k]},**o}
    M={**EX,'me':{**P,'src':'band'}}
    sport=await (await page(M,None)).evaluate("onDay(today()).reduce((a,s)=>a+burnS(s),0)");print('sport noté ce jour:',sport)
    T="JSON.stringify([dayOf(today(),%d).tot,!!dayOf(today(),%d).m,W.kc.rest])"%(sport,sport)
    async def tot(n,d,band,e): ok(n,json.loads(await (await page(d,band)).evaluate(T)),e)
    await tot('mesuré, sport compris',M,B(900),[2740,True,1840])
    await tot('bracelet sous le sport noté',M,B(5),[1840+sport,True,1840])
    await tot('Band 10 absent',M,None,[2330+sport,False,0])
    await tot('choix « mes pas »',{**EX,'me':P},B(900),[2330+sport,False,0])
    await tot('rien aujourd’hui, synchro récente',M,{'synced':now-300000,'days':{}},[1840+sport,True,1840])
    await tot('rien aujourd’hui, vieille synchro',M,{'synced':now-7*3600000,'days':{}},[2330+sport,False,1840])
    await tot('jamais rien reçu',M,{},[2330+sport,False,1840])
    ok('moins de 18 ans',await (await page({**EX,'me':{**P,'age':16,'src':'band'}},B(900))).evaluate('linked()'),False)
    # parcours : profil, choix de Band 10, journée
    g=await page({**EX,'me':P},{});await g.evaluate("go({v:'me'})");await g.tap('[data-g=src][data-v=band]');ok('invite à ouvrir Band 10','Ouvre Band 10' in await g.inner_text('#est'),True)
    await g.evaluate("B=%s;onBand()"%json.dumps(json.dumps(B(486))));ok('synchro reçue, choix gardé',(await g.inner_text('#est')).split('\n')[-1],'Dernière synchro : aujourd’hui, 17:55')
    await g.evaluate("document.querySelector('.sheet').scrollTop=9999");await cap(g,'profil');await g.tap('#ok2');ok('enregistré',await g.evaluate('db.me.src'),'band');await cap(g,'accueil');print('accueil:',(await g.inner_text('#kday')).replace('\n',' | '))
    await g.tap('#kday');await cap(g,'jour');ok('total affiché',await g.evaluate("+document.querySelector('.tot strong').firstChild.textContent.replace(/\\D/g,'')"),1840+max(486,sport))
    await g.evaluate("B=%s;onBand()"%json.dumps(json.dumps(B(700))));ok('nouvel envoi, écran ouvert',await g.evaluate("+document.querySelector('.tot strong').firstChild.textContent.replace(/\\D/g,'')"),1840+max(700,sport))
    await g.tap('.wk [data-d="2026-12-21"]');await g.tap('#wp');await cap(g,'sans_mesure');ok('jour sans mesure','Rien de Band 10' in await g.inner_text('#layer'),True)
    await g.evaluate("stack=[{v:'home'},{v:'me'}];render()");await g.tap('[data-g=src][data-v=""]');await g.tap('#ok2');ok('retour aux pas',await g.evaluate("'src' in db.me"),False)
    ok('sans Band 10, pas de choix',await (await page({**EX,'me':P},None)).evaluate("go({v:'me'});document.querySelectorAll('#dsrc').length"),0)
    for l in ('fr','en','es','de','it','pt'):
      g=await page({**M,'lang':l},B(900),360,760)
      for v in ("{v:'home'}","{v:'me'}","{v:'kcal',d:'2026-12-21'}"):
        await g.evaluate("stack=[{v:'home'}]"+('' if 'home' in v else f';stack.push({v})')+';render()')
        o=await g.evaluate("[...document.querySelectorAll('.cta,.seg button,.kc strong,.kr strong,.kr small,.eq,.tot p')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.className+':'+e.textContent)")
        if o: err.append(f'déborde {l} {v} {o}')
      if l=='de': await cap(g,'jour_de')
    print('erreurs JS:',err);await b.close()
asyncio.run(main())
