import asyncio,pathlib
from playwright.async_api import async_playwright
SAMPLE=(pathlib.Path(__file__).parent/'exemple.json').read_text()
INIT='if(!localStorage.getItem("seances-v1"))localStorage.setItem("seances-v1",JSON.stringify('+SAMPLE+'))'
U=(pathlib.Path(__file__).resolve().parent.parent/'app/index.html').as_uri()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    async def new(vide=False):
      c=await b.new_context(viewport={'width':412,'height':900},device_scale_factor=2.5,has_touch=True,color_scheme='dark',locale='fr-FR',accept_downloads=True)
      g=await c.new_page();g.on('pageerror',lambda e:print('ERR',e))
      if not vide: await g.add_init_script(INIT)
      await g.goto(U);return g
    async def imp(g,path,shot=None):
      await g.tap('#more');await g.set_input_files('.act input',path);await g.wait_for_selector('.info');await g.wait_for_timeout(400)
      if shot: await g.screenshot(path=shot)
      return (await g.inner_text('.sheet')).replace('\n',' | ')
    S="JSON.stringify([...db.sessions].sort((a,b)=>a.id<b.id?-1:1).map(s=>[s.id,s.d,s.t,s.x.map(x=>[EX(x.ex).n,EX(x.ex).e,EX(x.ex).t,x.s,x.min,x.km,x.f||0])]))"
    g=await new()
    # modifier une séance d'origine, en supprimer une, exercice perso piégeux, cardio
    await g.evaluate("""()=>{db.sessions=db.sessions.filter(s=>s.id!=='s2');get('s1').x[0].s[0].w=17.5;db.custom.push({id:'cX',n:'Mon "exo"; à moi',e:'cote',t:'pull',g:'Tes exercices'});
      db.sessions.push({id:'s1798300000000',at:1798300000000,d:'2026-12-26',t:'cardio',x:[{ex:'tapis',min:25,km:4.5,f:3}]},{id:'s1798300000001',at:1798300000001,d:'2026-12-26',t:'push',x:[{ex:'cX',s:[{r:10,w:1.25},{r:8,w:2.5}]},{ex:'cX',s:[{r:5,w:3}]}]});save();render()}""")
    A=await g.evaluate(S);await g.tap('#more');await g.wait_for_timeout(400);await g.screenshot(path='sortie/10 Export import.png')
    async with g.expect_download() as d: await g.tap('#ex')
    f=await d.value;print(f.suggested_filename);await f.save_as('exp.csv');print(''.join(open('exp.csv',encoding='utf-8-sig').readlines()[:4]),open('exp.csv',encoding='utf-8-sig').read()[-420:])
    g2=await new(True);print(await imp(g2,'exp.csv','sortie/11 Import.png'));await g2.tap('.info + .foot .cta');B=await g2.evaluate(S);print('ALLER-RETOUR IDENTIQUE',A==B)
    print('2e import:',await imp(g2,'exp.csv'));await g2.tap('.cta >> nth=-1')
    # Excel : windows-1252, dates JJ/MM/AAAA
    import re
    t=open('exp.csv',encoding='utf-8-sig').read();t=re.sub(r'(\d{4})-(\d\d)-(\d\d)',r'\3/\2/\1',t);open('xl.csv','w',encoding='cp1252',newline='').write(t)
    g3=await new(True);print('excel:',(await imp(g3,'xl.csv'))[:60]);await g3.tap('.info + .foot .cta');print(A==await g3.evaluate(S))
    open('main.csv','w').write('Date,Type,Exercice,Series,Repetitions,Poids_kg\n28/01/2026,legs,squat,4,10,20\n28/01/2026,Legs,<b>Machin</b>,3,12,5.5\n31/02/2026,push,Dips,3,8,0\n2026-02-01,yoga,x,1,1,1\n')
    g4=await new();print('fait main:',await imp(g4,'main.csv'));await g4.tap('.info + .foot .cta');print(await g4.locator('.row').count());await g4.tap('#toast button');print(await g4.locator('.row').count())
    print(await imp(g4,'sortie/10 Export import.png'));print('app neuve vide:',await (await new(True)).locator('.empty').count());await b.close()
asyncio.run(main())
