# Traductions complètes, CSV échangeable entre langues, réglage conservé, textes qui tiennent à l'écran
import asyncio,json,pathlib
from playwright.async_api import async_playwright
ICI=pathlib.Path(__file__).resolve().parent
U=(ICI.parent/'app/index.html').as_uri();EX=(ICI/'exemple.json').read_text()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();err=[]
    async def page(loc='fr-FR',data=None,w=360):
      c=await b.new_context(viewport={'width':w,'height':800},locale=loc,color_scheme='dark',has_touch=True,is_mobile=True);g=await c.new_page();g.on('pageerror',lambda e:err.append(str(e)))
      await g.goto(U)
      # pas de add_init_script ici : en file://, il voit parfois un localStorage vide au rechargement et écraserait les données
      if data: await g.evaluate("d=>{localStorage.setItem('seances-v1',JSON.stringify(d))}",json.loads(data));await g.reload()
      return g
    g=await page()
    print('problèmes de traduction:',await g.evaluate("""()=>{const P=[],ph=s=>[...new Set(s.match(/\\{\\w+\\}/g)||[])].sort().join();
      for(const k in T){if(T[k].length!==LANGS.length||T[k].some(x=>!x))P.push(k);T[k].forEach((x,i)=>x.split('§').forEach(y=>{if(ph(y)!==ph(T[k][0].split('§')[0]))P.push(k+' '+LANGS[i][0])}))}
      CAT.forEach(e=>{if((NAMES[e.id]||[]).length!==LANGS.length-1)P.push(e.id);if(!GROUPS[e.g])P.push(e.g)});Object.keys(NAMES).forEach(k=>{if(!CAT.some(e=>e.id===k))P.push('inconnu '+k)});
      LANGS.forEach((L,i)=>{const s=new Set();CAT.forEach(e=>{const n=plain(exIn(e,i));if(s.has(n))P.push('doublon '+L[0]+' '+n);s.add(n)})});return P}"""))
    print('CSV de chaque langue relu dans chaque autre:',await g.evaluate("""()=>{let bad=[];const full=()=>({sessions:CAT.map((e,i)=>({id:'s'+(1000+i),d:'2026-01-0'+(1+i%9),t:e.t,x:[e.t==='cardio'?{ex:e.id,min:20,km:2.5,f:1+i%3}:{ex:e.id,s:[{r:8,w:12.5},{r:6,w:15}],f:1+i%3}]})),custom:[{id:'cx',n:'Mon exo',e:'cote',t:'pull',g:'Tes exercices'}]});
      const S=a=>JSON.stringify([...a].sort((x,y)=>x.id<y.id?-1:1).map(s=>[s.id,s.d,s.t,s.x]));
      for(const A of LANGS)for(const B of LANGS){db=full();setLang(A[0]);const want=S(db.sessions),c=toCSV();db={sessions:[],custom:[]};setLang(B[0]);const r=readCSV(c);if(r.err||r.bad.length||r.custom.length||S(r.neu)!==want)bad.push(A[0]+'>'+B[0])}return bad.length?bad:'ok'}"""))
    for loc,att in (('fr-FR','fr'),('de-AT','de'),('pt-PT','pt'),('ja-JP','en')):
      g=await page(loc);assert await g.evaluate('lang')==att,loc
    g=await page('en-US',EX);print('ancienne installation, téléphone en anglais:',await g.evaluate('lang'),await g.evaluate('db.sessions.length'),'séances')
    ok=0
    for i in range(20):
      g=await page('en-US',EX);await g.tap('#more');await g.tap('#lg');await g.tap('[data-l=es]');await g.wait_for_function("lang==='es'");await g.reload()
      ok+=await g.inner_text('h1')=='Sesiones' and await g.evaluate('db.sessions.length')==7
    print('langue et séances conservées après réouverture:',ok,'/ 20')
    for l in ('fr','en','es','de','it','pt'):
      g=await page('fr-FR',EX);await g.evaluate(f"db.lang='{l}';setLang('{l}');render()")
      async def cap(n):
        await g.wait_for_timeout(350);await g.screenshot(path=str(ICI/f'sortie/{l}_{n}.png'))
        o=await g.evaluate("[...document.querySelectorAll('.cta,.seg button,.load button,.sets button,.pill,.top h1,.allb,.filters')].filter(e=>e.scrollWidth>e.clientWidth+1||(e.matches('.cta,.seg button,.top h1,.allb')&&(()=>{const r=document.createRange();r.selectNodeContents(e);return new Set([...r.getClientRects()].map(q=>Math.round(q.top))).size>1})())).map(e=>e.className+': '+e.textContent.slice(0,40))")
        if o: print('  déborde ou passe à la ligne',l,n,o)
      await cap('1accueil');await g.evaluate("sel=new Set(['s6','s4']);render()");await cap('2selection');await g.evaluate("sel=null;render()")
      await g.tap('#add');await g.tap('[data-t=push]');await g.tap('[data-q=dc-barre]');await cap('3seance');await g.tap('#add');await cap('4choix')
      await g.tap('#layer [data-e=di-halt]');await g.tap('#vary');await g.tap('[data-w="1"]');await cap('5saisie');await g.evaluate('appBack();appBack();appBack()')
      await g.tap('#more');await cap('6reglages');await g.tap('#lg');await cap('7langue')
    print('erreurs JS:',err);await b.close()
asyncio.run(main())
