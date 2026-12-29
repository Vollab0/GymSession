# Refait les images d'aperçu des widgets (sélecteur d'Android), avec des données d'exemple
import pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent
with sync_playwright() as p:
  b=p.chromium.launch()
  for th,dos,bg in (('light','drawable-nodpi','#ffffff'),('dark','drawable-night-nodpi','#1c1f25')):
    (R/'res'/dos).mkdir(exist_ok=True)
    g=b.new_page(viewport={'width':700,'height':620},color_scheme=th);g.goto((R.parent/'app/index.html').as_uri())
    V=("#ff4438","#3a8bff","#ffc50a") if th=='dark' else ("#f93a2e","#1f78ff","#ffb800")
    g.evaluate(f"document.documentElement.style.background='none';document.body.style.background='none';document.body.innerHTML=`<style>:root{{--bg:{bg};--push:{V[0]};--pull:{V[1]};--legs:{V[2]}}}</style><div id=z style='display:inline-flex;gap:20px;height:400px;padding:12px'>${{figs({{chest:11,df:10,tri:8,lat:9,bi:7,dr:5,trap:5,fore:4,quad:8,glut:8,ham:7,calf:4}},9)}}</div>`");g.locator('#z').screenshot(path=str(R/'res'/dos/'w_x_muscles.png'),omit_background=True)
    rows=''.join(f"<div style='display:flex;justify-content:space-between;border-top:1px solid #80808040;padding:8px 0;font-weight:560'><span style='border-left:4px solid {V[1]};padding-left:12px'>{a}</span><span style='opacity:.7'>{b_}</span></div>" for a,b_ in (('Deadlift','4 × 6, 80 kg'),('Pull-ups','4 × 8'),('Hammer curl','3 × 12, 14 kg')))
    g.evaluate("([r,c])=>{document.body.innerHTML=`<div id=z style='width:320px;background:${c[0]};color:${c[1]};border-radius:26px;padding:16px 18px 8px;font-size:15px'><div style='font-size:28px;font-weight:700;color:${c[2]};padding-bottom:10px;line-height:1'>Pull</div>${r}</div>`}",[rows,[bg,'#eceef2' if th=='dark' else '#16181d',V[1]]]);g.locator('#z').screenshot(path=str(R/'res'/dos/'w_x_next.png'),omit_background=True)
    # calories : le texte seul (mise en page), puis le widget entier (sélecteur avant Android 12)
    i,f,m,o=('#eceef2','#ff6259','#9aa0ac',.32) if th=='dark' else ('#16181d','#f4574e','#5f6571',.24)
    txt=lambda x,y:f"<g font-family='Archivo' font-weight='690' style='font-stretch:116%'><text x='{x}' y='{y}' fill='{i}' font-size='35' letter-spacing='-1.225'>2,400</text><text x='{x+1}' y='{y+17}' fill='{m}' font-size='13.4'>calories</text></g>"
    fire=f"<path opacity='{o}' fill='{f}' transform='translate(67.8 -19) scale(6.335)' d='M12 3c.6 3.4 5.5 5.6 5.5 10.6a5.5 5.5 0 0 1-11 0c0-2.2 1-3.7 2.3-5 .3 1.7 1 2.5 1.9 2.9C10.4 8.5 10.7 5.5 12 3z'/>"
    for nom,w_,h_,svg in (('w_x_kcal',107,43,txt(0,25)),('w_x_kcal2',170,80,f"<clipPath id='c'><rect width='170' height='80' rx='24'/></clipPath><g clip-path='url(#c)'><rect width='170' height='80' fill='{bg}'/>{fire}{txt(22,44)}</g>")):
      g.evaluate("h=>{document.body.innerHTML=h}",f"<svg id=z style='display:block' width='{w_*2}' height='{h_*2}' viewBox='0 0 {w_} {h_}'>{svg}</svg>");g.locator('#z').screenshot(path=str(R/'res'/dos/f'{nom}.png'),omit_background=True)
    c={'light':('#a9afba','#f4574e','#4a8df5','#eeb51c'),'dark':('#5a606c','#ff6259','#5b9bff','#f7c331')}[th]
    r=''.join(f'<rect x="{i*140+45}" y="{190-h/2}" width="50" height="{h}" rx="14" fill="{c[k]}"/>' for i,k,h in ((0,1,310),(2,2,280),(4,3,250)))
    g.evaluate(f"document.body.innerHTML=`<svg id=z style='display:block' width=490 height=190 viewBox='0 0 980 380'><rect y=180 width=980 height=20 rx=10 fill='{c[0]}'/>{r}</svg>`");g.locator('#z').screenshot(path=str(R/'res'/dos/'w_x_week.png'),omit_background=True)
  b.close()
# en WebP : cinq fois plus léger
from PIL import Image
for f in (R/'res').glob('drawable*-nodpi/w_x_*.png'): Image.open(f).save(f.with_suffix('.webp'),quality=82,method=6);f.unlink()
