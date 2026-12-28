# Muscles : table complète, exercices créés devinés ou choisis, sauvegarde CSV, écrans
import asyncio,json,pathlib
from playwright.async_api import async_playwright
ICI=pathlib.Path(__file__).resolve().parent;U=(ICI.parent/'app/index.html').as_uri()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();err=[]
    c=await b.new_context(viewport={'width':360,'height':760},has_touch=True,is_mobile=True,locale='fr-FR',color_scheme='dark');g=await c.new_page();g.on('pageerror',lambda e:err.append(str(e)))
    await g.clock.set_fixed_time('2026-12-23T18:00:00');await g.goto(U)
    d=json.loads((ICI/'exemple.json').read_text());d['lang']='fr'
    await g.evaluate("d=>localStorage.setItem('seances-v1',JSON.stringify(d))",d);await g.reload()
    print('table:',await g.evaluate("[CAT.filter(e=>!MUS[e.id]).map(e=>e.id),Object.values(MUS).flat(2).filter(k=>!MT[k]),Object.keys(MT).filter(k=>!T['m_'+k]||!BODY.front[k]&&!BODY.back[k])]"))
    noms=['Curl haltères','Tirage vertical','Tirage vertical bras séparés','Triceps press','Push vers le bas','Barre triceps','Tractions assistées','Développé militaire machine','Machine pec','Truc bizarre','Leg curl debout','Gainage']
    print('devinés:',await g.evaluate("n=>{const o={};n.forEach((x,i)=>{db.custom=[{id:'z',n:x,e:'total',t:'push'}];const m=musOf('z');o[x]=m&&m[0].join('+')});db.custom=[];return o}",noms))
    print('noms du catalogue, toutes langues, sans muscle principal commun:',await g.evaluate("CAT.filter(e=>e.t!=='cardio').flatMap(e=>[e.n,...NAMES[e.id]].filter(n=>{db.custom=[{id:'z',n,e:'total',t:e.t}];const m=musOf('z');db.custom=[];return m&&!m[0].some(k=>MUS[e.id].flat().includes(k))}))"))
    async def cap(n): await g.wait_for_timeout(1500);await g.screenshot(path=str(ICI/f'sortie/m_{n}.png'))
    await g.tap('#bd');await cap('bilan');await g.tap('[data-per="30"]');await g.wait_for_function('period===30');print('30 jours:',await g.locator('.ml').count(),'muscles');print('retour vers la liste:',await g.evaluate('appBack()'),await g.evaluate('mode'),'puis',await g.evaluate('appBack()'))
    # exercice créé, inconnu : la saisie en cours survit au choix des muscles
    await g.tap('#add');await g.tap('[data-t=push]');await g.tap('#add');await g.tap('#mk');await g.fill('.name','Truc bizarre');await g.tap('#layer .cta');await g.tap('[data-n="6"]');await g.tap('[data-r="8"]');await g.tap('#mk2')
    await g.wait_for_selector('.chips');await g.tap('.chips [data-m=chest]');await g.tap('.chips [data-m=tri]');await g.tap('.chips [data-m=tri]');await g.locator('.pk .fig >> nth=0').locator('[data-m=bi]').dispatch_event('click');await cap('choix');await g.tap('#layer .cta')
    await g.wait_for_selector('#go');print('saisie conservée:',await g.inner_text('#go'),'|',await g.inner_text('#mk2'));await g.tap('#go')
    for q in ('dc-barre','dips'): await g.tap(f'[data-q={q}]')
    await cap('seance');await g.tap('#mus');await cap('detail');print('détail:',(await g.inner_text('#layer')).replace('\n',' '))
    print('CSV, muscles choisis conservés:',await g.evaluate("()=>{const a=JSON.stringify(db.custom[0].m),c=toCSV();db={sessions:[],custom:[],lang:'fr'};const r=readCSV(c);return [a===JSON.stringify(r.custom[0].m),r.bad.length,r.neu.length]}"))
    vieux="date;type;exercice;repetitions;serie\n2026-12-01;Push;Dips;8;1\n";print('CSV sans colonne muscles:',await g.evaluate("c=>readCSV(c).neu.length",vieux))
    print('erreurs JS:',err);await b.close()
asyncio.run(main())
