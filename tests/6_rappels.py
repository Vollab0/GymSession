# Séances proposées et rappels, avec un pont Android simulé
import asyncio,json,pathlib
from playwright.async_api import async_playwright
ICI=pathlib.Path(__file__).resolve().parent;U=(ICI.parent/'app/index.html').as_uri();EX=json.loads((ICI/'exemple.json').read_text())
PONT="""window.Android={load:()=>window.name||null,save:j=>{window.name=j;return true},etat:'off',vus:[],
 setWidgets:j=>{window.wd=JSON.parse(j)},setReminders:(j,c)=>{window.plan_=JSON.parse(j)},launchType(){const x=this.lance;this.lance=null;return x},notifState(){return this.etat},askNotif(){this.demande=1;setTimeout(()=>{this.etat='ok';onNotifState()},50)},testReminder(...a){this.vus.push(a)},openNotifSettings(){}}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();err=[]
    async def page(d,now='2026-12-23T16:00:00'):
      c=await b.new_context(viewport={'width':360,'height':760},has_touch=True,is_mobile=True,locale='fr-FR',color_scheme='dark');g=await c.new_page();g.on('pageerror',lambda e:err.append(str(e)))
      await g.clock.set_fixed_time(now);await g.add_init_script(PONT);await g.goto(U);await g.evaluate("d=>{window.name=JSON.stringify(d)}",d);await g.reload();return g
    async def cap(g,n): await g.wait_for_timeout(1300);await g.screenshot(path=str(ICI/f'sortie/r_{n}.png'))
    g=await page({**EX,'lang':'fr'})
    print('ordre:',await g.evaluate('order()'),'| sans réglage, aucun rappel:',await g.evaluate('plan_.length'))
    for ty in ('push','pull','legs'): print(ty,await g.evaluate("t=>suggest(t).map(x=>EX(x.ex).n+' '+line(x)+(x.up?' (+)':'')+(x.neuf?' (nouveau)':''))",ty))
    await g.tap('#more');await g.tap('#rm1');await g.tap('#onoff');await g.wait_for_selector('.nt1');await cap(g,'reglage')
    print('demande à Android:',await g.evaluate('Android.demande'));await g.tap('#ex1');print('exemple:',await g.evaluate('Android.vus[0]'))
    P=await g.evaluate('plan_');[print('  ',x['at'],x['type'],'|',x['title'],'|',x['text']) for x in P]
    async def dates(js): return await g.evaluate("js=>{eval(js);save();return plan_.slice(0,3).map(x=>x.at.slice(5))}",js)
    print('dernière séance le 21, réglage du 23, tous les 2 j:',await dates(''))
    print('réglage ancien, il est 16 h:',await dates("db.rem.since='2026-12-01'"),'| rappel à 9 h, déjà passé:',await dates("db.rem.time='09:00'"),'| tous les jours à 18 h:',await dates("db.rem.time='18:00';db.rem.every=1"))
    print('séance notée aujourd’hui:',await dates("db.sessions.push({id:'s9',d:'2026-12-23',t:'legs',x:[{ex:'squat',s:[{r:5,w:30}]}]})"),'| désactivé:',await dates('db.rem.on=false'))
    await g.evaluate("db.sessions.pop();stack=[{v:'home'}];render()")
    # notification touchée pendant une séance vide : elle est nettoyée, la proposition s'ouvre
    await g.tap('#add');await g.tap('[data-t=push]');await g.evaluate("Android.lance='pull';onLaunch()");print('après notification:',await g.inner_text('#layer h1'),'|',await g.inner_text('#layer header p'),'| séances',await g.evaluate('db.sessions.length'));await cap(g,'proposee')
    await g.tap('.sg >> nth=0');await g.tap('#take');print('ajoutée:',await g.evaluate("(s=>[s.d,s.t,s.x.length])(sorted()[0])"));await cap(g,'ajoutee');await g.evaluate('appBack()');await g.tap('#add');await cap(g,'type');await g.tap('#pro');print('depuis l’accueil:',await g.inner_text('#layer h1'))
    a=await g.inner_text('#layer h1');await g.tap('#alt');print('une autre:',await g.inner_text('#layer h1'))
    g=await page({'sessions':[],'custom':[],'lang':'fr','rem':{'on':True,'every':2,'time':'18:00','since':'2026-12-23'}});print('app vide:',[(x['at'],x['type'],x['title']) for x in await g.evaluate('plan_.slice(0,2)')],await g.evaluate("suggest('legs').length"),'exercices')
    print('Android bloque:',await g.evaluate("go({v:'rem'}),!!document.querySelector('#perm')"))
    zero=json.loads(json.dumps(EX));zero['sessions'].append({'id':'s99','d':'2026-12-22','t':'push','x':[{'ex':'dc-barre','s':[{'r':8,'w':0}]*4}]});zero['lang']='fr';g=await page(zero);print('poids à 0 ignoré:',await g.evaluate("line(suggest('push').find(x=>x.ex==='dc-barre'))"))
    for l in ('fr','en','es','de','it','pt'):
      g=await page({**EX,'lang':l,'rem':{'on':True,'every':2,'time':'18:00','since':'2026-12-01'}});await g.evaluate("Android.etat='ok'")
      for v in ("{v:'sug',t:'pull'}","{v:'rem'}","{v:'type'}"):
        await g.evaluate(f"stack=[{{v:'home'}}];go({v})")
        o=await g.evaluate("[...document.querySelectorAll('#layer .cta,#layer .rf button,#layer .pro')].filter(e=>{const r=document.createRange();r.selectNodeContents(e);return e.scrollWidth>e.clientWidth+1||new Set([...r.getClientRects()].map(q=>Math.round(q.top))).size>1}).map(e=>e.textContent)")
        if o: print('déborde',l,v,o)
    g=await page({**EX,'lang':'fr'});print('widgets:',await g.evaluate("[wd.s.length,wd.next.t,wd.next.x.length,wd.sn||wd.next.sn,wd.wn,wd.wd.join('')]"))
    for w in ('recap','recap30','kcal','add','home','legs'): await g.evaluate("w=>{Android.lance=w;onLaunch()}",w);print('  ouverture',w,'->',await g.evaluate('cur().v+" "+mode'))
    print('erreurs JS:',err);await b.close()
asyncio.run(main())
