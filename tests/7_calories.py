# Calories, profil, vitesse et distance liées
import asyncio,json,pathlib
from playwright.async_api import async_playwright
ICI=pathlib.Path(__file__).resolve().parent;U=(ICI.parent/'app/index.html').as_uri();EX=json.loads((ICI/'exemple.json').read_text());EX['lang']='fr'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();err=[]
    async def page(d,w=412,h=892):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,locale='fr-FR',color_scheme='dark');g=await c.new_page();g.on('pageerror',lambda e:err.append(str(e)))
      await g.clock.set_fixed_time('2026-12-21T18:00:00');await g.goto(U);await g.evaluate("d=>localStorage.setItem('seances-v1',JSON.stringify(d))",d);await g.reload();return g
    async def cap(g,n): await g.wait_for_timeout(700);await g.screenshot(path=str(ICI/f'sortie/k_{n}.png'))
    g=await page(EX);await cap(g,'invite');print('sans profil:',await g.locator('#kme').count(),await g.evaluate('burnS(sorted()[0])'))
    await g.tap('#kme');await g.tap('#dkg [data-j="1"]');await cap(g,'profil');await g.tap('#ok2');await g.wait_for_selector('.tot');await cap(g,'jour')
    print('profil:',await g.evaluate('JSON.stringify(db.me)'),'| base',await g.evaluate('base()'))
    # contrôles à la main, 71 kg, 175 cm, 25 ans, homme : base 10*71+6,25*175-125+5 = 1683,75
    print('course 30 min à 10 km/h (attendu 340):',await g.evaluate("burn({ex:'tapis',min:30,km:5})"),'| marche 60 min à 5 km/h (170):',await g.evaluate("burn({ex:'tapis',min:60,km:5})"),'| 4 séries (35):',await g.evaluate("burn({ex:'curl-2',s:[1,1,1,1]})"),'| 5 squats (70):',await g.evaluate("burn({ex:'squat',s:[1,1,1,1,1]})"))
    print('croissant avec la vitesse:',await g.evaluate("(()=>{let a=0;for(let v=1;v<25;v+=.1){const m=met({ex:'course',min:60,km:v});if(m<a)return v;a=m}return 'oui'})()"))
    print('total = lignes:',await g.evaluate("(()=>{const v=[...document.querySelectorAll('.kr .v')].map(e=>+e.textContent.replace(/\\D/g,''));return v.reduce((a,b)=>a+b)===+document.querySelector('.tot strong').firstChild.textContent.replace(/\\D/g,'')})()"))
    await g.tap('.wk [data-d="2026-12-19"]') if await g.locator('.wk [data-d="2026-12-19"]').count() else await g.tap('#wp');await cap(g,'semaine');print('autre jour:',await g.inner_text('#layer header p'),'|',await g.inner_text('.wkh span'))
    await g.evaluate('appBack()');await cap(g,'accueil')
    await g.tap('[data-s=s7]');await cap(g,'seance');await g.tap('#ks');print('depuis la séance:',await g.inner_text('#layer header p'));await g.evaluate('appBack();appBack()')
    # vitesse <-> distance
    await g.tap('#add');await g.tap('[data-t=cardio]');await g.tap('#add');await g.tap('#layer [data-e=tapis]')
    G=lambda:g.evaluate("[document.querySelector('#dm output').textContent,document.querySelector('#dq output').textContent,document.querySelector('.eq').innerText.replace('\\n',' / '),document.querySelector('#go').textContent]")
    print('préremplie:',await G());await g.tap('#dq [data-j="1"]');print('vitesse +0,5:',await G());await g.tap('#dm [data-j="1"]');print('durée +5, vitesse gardée:',await G());await cap(g,'cardio')
    await g.tap('[data-q=k]');print('vue distance:',await G());await g.tap('#dm [data-j="-1"]');print('durée -5 dans cette vue:',await G());await g.tap('#dq [data-j="1"]');print('distance +0,5:',await G());await g.tap('#dm [data-j="1"]');print('durée +5, distance gardée:',await G())
    await g.tap('#go');print('ligne:',(await g.inner_text('.ex')).replace('\n',' | '));print('CSV aller-retour:',await g.evaluate("(()=>{const w=db.sessions.flatMap(s=>s.x).filter(x=>x.km).map(x=>x.km+'').sort().join();const c=toCSV();db.sessions=[];const r=readCSV(c);return w===r.neu.flatMap(s=>s.x).filter(x=>x.km).map(x=>x.km+'').sort().join()})()"))
    g=await page({**EX,'me':{'kg':60,'cm':165,'age':16,'sex':'f','steps':4000}});await g.tap('#kday');print('moins de 18 ans, pas de total:',await g.locator('.tot').count())
    P={'kg':85,'cm':173,'age':23,'sex':'h'}
    print('5 niveaux, 85 kg 1,73 m 23 ans (attendu 2250 2400 2550 2700 2850):',await g.evaluate("p=>LEVELS.map(l=>base({...p,steps:l[0]}))",P))
    g=await page({**EX,'me':{**P,'act':0}});print('profil de la 2.0 repris:',await g.evaluate('base()'));await g.evaluate("go({v:'me'})");print('  coché:',(await g.inner_text('.lv [aria-checked=true]')).replace('\n',' '))
    await g.locator('.lv button').nth(4).tap();await g.wait_for_timeout(200);print('  en direct:',(await g.inner_text('#est')).split('\n')[0]);await g.evaluate("document.querySelector('.sheet').scrollTop=9999");await cap(g,'niveaux');await g.tap('#ok2');print('  enregistré:',await g.evaluate('JSON.stringify(db.me)'))
    g=await page(EX);await g.tap('#khide');print('invite masquée:',await g.locator('.kc').count())
    for l in ('fr','en','es','de','it','pt'):
      g=await page({**EX,'lang':l,'me':{'kg':75,'cm':180,'age':25,'sex':'h','steps':8000}},360,760)
      for v in ("{v:'home'}","{v:'me'}","{v:'kcal',d:'2026-12-21'}","{v:'session',id:'s5'}","{v:'edit',id:'s5',i:0,ex:'tapis'}"):
        await g.evaluate("stack=[{v:'home'}]"+("" if 'home' in v else f";stack.push({{v:'session',id:'s5'}});stack.push({v})" if 'edit' in v else f";stack.push({v})")+";render()")
        o=await g.evaluate("[...document.querySelectorAll('.cta,.seg button,.lv strong,.lv span,.wkh span,.kc strong,.load output,.kcl')].filter(e=>{const r=document.createRange();r.selectNodeContents(e);const T=[...r.getClientRects()].map(q=>Math.round(q.top));return e.scrollWidth>e.clientWidth+1||(e.matches('.cta,.seg button,.lv strong,.lv span,.wkh span,.kcl')&&new Set(T).size>1)}).map(e=>e.className+':'+e.textContent)")
        if o: print('  déborde',l,v,o)
    print('erreurs JS:',err);await b.close()
asyncio.run(main())
