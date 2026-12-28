# Refait les images d'aperçu des widgets (sélecteur d'Android), avec des données d'exemple
import pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent
with sync_playwright() as p:
  b=p.chromium.launch()
  for th,dos,bg in (('light','drawable-nodpi','#ffffff'),('dark','drawable-night-nodpi','#1c1f25')):
    (R/'res'/dos).mkdir(exist_ok=True)
    g=b.new_page(viewport={'width':700,'height':620},color_scheme=th);g.goto((R.parent/'app/index.html').as_uri())
    for n,v,full in (('muscles',"{chest:11,df:10,tri:8,lat:9,bi:7,dr:4,trap:4,fore:3,quad:6,glut:7,ham:6,calf:3}",12),('next',"{low:4,glut:4,ham:4,lat:8,bi:6,trap:3,fore:4,quad:2}",8)):
      g.evaluate(f"document.documentElement.style.background='none';document.body.style.background='none';document.body.innerHTML=`<style>:root{{--bg:{bg}}}</style><div id=z style='display:inline-flex;gap:20px;height:400px;padding:12px'>${{figs({v},{full})}}</div>`");g.locator('#z').screenshot(path=str(R/'res'/dos/f'w_x_{n}.png'),omit_background=True)
    c={'light':('#a9afba','#f4574e','#4a8df5','#eeb51c'),'dark':('#5a606c','#ff6259','#5b9bff','#f7c331')}[th]
    r=''.join(f'<rect x="{i*140+45}" y="{190-h/2}" width="50" height="{h}" rx="14" fill="{c[k]}"/>' for i,k,h in ((0,1,310),(2,2,280),(4,3,250)))
    g.evaluate(f"document.body.innerHTML=`<svg id=z style='display:block' width=490 height=190 viewBox='0 0 980 380'><rect y=180 width=980 height=20 rx=10 fill='{c[0]}'/>{r}</svg>`");g.locator('#z').screenshot(path=str(R/'res'/dos/'w_x_week.png'),omit_background=True)
  b.close()
# en WebP : cinq fois plus léger
from PIL import Image
for f in (R/'res').glob('drawable*-nodpi/w_x_*.png'): Image.open(f).save(f.with_suffix('.webp'),quality=82,method=6);f.unlink()
