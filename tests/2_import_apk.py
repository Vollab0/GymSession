import asyncio,pathlib,base64
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    # vrai appui sur le bouton, version navigateur
    g=await b.new_page(viewport={'width':412,'height':850},locale='fr-FR');await g.goto((pathlib.Path(__file__).resolve().parent.parent/'app/index.html').as_uri());await g.click('#more')
    async with g.expect_file_chooser(timeout=4000) as f: await g.click('#im')
    print('navigateur: sélecteur ouvert')
    for name,data in (('sauvegarde',open('exp.csv','rb').read()),('excel',open('xl.csv','rb').read()),('illisible',None)):
      c=await b.new_context(viewport={'width':412,'height':850},locale='fr-FR');g=await c.new_page();g.on('pageerror',lambda e:print('ERR',e))
      arg='null' if data is None else "'"+base64.b64encode(data).decode()+"'"
      await g.add_init_script("window.Android={load:()=>sessionStorage.f||null,save:j=>{sessionStorage.f=j;return true},exportFile(){},importFile:()=>setTimeout(()=>onImported(%s),50)}"%arg)
      await g.goto((pathlib.Path(__file__).resolve().parent.parent/'app/index.html').as_uri());await g.click('#more');await g.click('#im');await g.wait_for_selector('.info')
      t=(await g.inner_text('.sheet')).split('\n')[0];await g.click('.info + .foot .cta');print(name,'|',t,'|',await g.locator('.row').count())
      if data and name=='sauvegarde':
        await g.reload();print('après réouverture',await g.locator('.row').count());await g.click('#more');await g.click('#im');await g.wait_for_selector('.info');print((await g.inner_text('.sheet')).split('\n')[0])
    await b.close()
asyncio.run(main())
