# Refait les images d'aperçu des widgets (sélecteur d'Android), avec des données d'exemple
import pathlib
from playwright.sync_api import sync_playwright
from flamme import VUE,flamme
R=pathlib.Path(__file__).resolve().parent
with sync_playwright() as p:
  b=p.chromium.launch()
  for th,dos,bg in (('light','drawable-nodpi','#ffffff'),('dark','drawable-night-nodpi','#1c1f25')):
    (R/'res'/dos).mkdir(exist_ok=True)
    g=b.new_page(viewport={'width':700,'height':620},color_scheme=th);g.goto((R.parent/'app/index.html').as_uri())
    V=("#fa4b43","#43a2f5","#f4ae24") if th=='dark' else ("#f93a2e","#1f78ff","#ffb800")
    g.evaluate("document.documentElement.style.background='none';document.body.style.background='none'")
    # mêmes couleurs, contours et halos que Widgets.draw
    g.evaluate("""([V,dark])=>{const vol={chest:11,df:9,tri:8,trap:7,dr:6,quad:9,glut:9,ham:8,calf:6},T={push:V[0],pull:V[1],legs:V[2]},grey=dark?'#4b4a48':'#e3e4e7',C={push:'',pull:'',legs:''};let o='';
      ['front','back'].forEach((s,n)=>{const B=BODY[s],x=n*693-(n?762:38),d=Object.values(B).join(' '),G=h=>`<g transform="translate(${x} -84)">${h}</g>`;
        o+=G(`<path d="${d}" fill="none" stroke="${dark?'#b5b3ae':'#8d929c'}" stroke-width="30" stroke-linejoin="round"/><path d="${d}" fill="${dark?'#1b1b1a':'#fff'}" stroke="${dark?'#1b1b1a':'#fff'}" stroke-width="23" stroke-linejoin="round"/>`);
        for(const k in B)vol[k]?C[MT[k]]+=G(`<path d="${B[k]}" fill="${T[MT[k]]}" fill-opacity="${.6+.4*vol[k]/11}"/>`):o+=G(`<path d="${B[k]}" fill="${grey}"/>`)});
      const L=Object.keys(C);document.body.innerHTML=`<svg id=z style="display:block" width=422 height=400 viewBox="-22.5 -22.5 1386 1313"><filter id=h x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=22 /></filter>${o}${L.map(k=>`<g filter="url(#h)" opacity="${dark?.9:.45}">${C[k]}</g>`).join('')}${L.map(k=>C[k]).join('')}</svg>`}""",[V,th=='dark']);g.locator('#z').screenshot(path=str(R/'res'/dos/'w_x_muscles.png'),omit_background=True)
    rows=''.join(f"<div style='display:flex;justify-content:space-between;border-top:1px solid #80808040;padding:8px 0;font-weight:560'><span style='border-left:4px solid {V[1]};padding-left:12px'>{a}</span><span style='opacity:.7'>{b_}</span></div>" for a,b_ in (('Deadlift','4 × 6, 80 kg'),('Pull-ups','4 × 8'),('Hammer curl','3 × 12, 14 kg')))
    g.evaluate("([r,c])=>{document.body.innerHTML=`<div id=z style='width:320px;background:${c[0]};color:${c[1]};border-radius:26px;padding:16px 18px 8px;font-size:15px'><div style='font-size:28px;font-weight:700;color:${c[2]};padding-bottom:10px;line-height:1'>Pull</div>${r}</div>`}",[rows,[bg,'#eceef2' if th=='dark' else '#16181d',V[1]]]);g.locator('#z').screenshot(path=str(R/'res'/dos/'w_x_next.png'),omit_background=True)
    # calories : le texte seul (mise en page), puis le widget entier (sélecteur avant Android 12)
    i,m,v,l=('#fff','#a3a29f','#262624','#ffffff4d') if th=='dark' else ('#16181d','#5f6571','#fff','#00000024')
    txt=lambda x,y:f"<g font-family='Archivo' style='font-stretch:104%'><text x='{x}' y='{y}' fill='{i}' font-size='38.6' font-weight='720'>2,400</text><text x='{x}' y='{y+19.6}' fill='{m}' font-size='15.1' font-weight='600'>calories</text></g>"
    for nom,w_,h_,svg in (('w_x_kcal',101,49,txt(0,28)),('w_x_kcal2',179,95,f"<clipPath id='c'><rect width='179' height='95' rx='24'/></clipPath><g clip-path='url(#c)'><rect width='179' height='95' fill='{v}'/><svg x='103' width='76' height='95' viewBox='{VUE}'>{flamme(th=='light')}</svg>{txt(22,52)}</g><rect x='.5' y='.5' width='178' height='94' rx='23.5' fill='none' stroke='{l}'/>")):
      g.evaluate("h=>{document.body.innerHTML=h}",f"<svg id=z style='display:block' width='{w_*2}' height='{h_*2}' viewBox='0 0 {w_} {h_}'>{svg}</svg>");g.locator('#z').screenshot(path=str(R/'res'/dos/f'{nom}.png'),omit_background=True)
    c={'light':('#a9afba','#f4574e','#4a8df5','#eeb51c'),'dark':('#5a606c','#ff6259','#5b9bff','#f7c331')}[th]
    r=''.join(f'<rect x="{i*140+45}" y="{190-h/2}" width="50" height="{h}" rx="14" fill="{c[k]}"/>' for i,k,h in ((0,1,310),(2,2,280),(4,3,250)))
    g.evaluate(f"document.body.innerHTML=`<svg id=z style='display:block' width=490 height=190 viewBox='0 0 980 380'><rect y=180 width=980 height=20 rx=10 fill='{c[0]}'/>{r}</svg>`");g.locator('#z').screenshot(path=str(R/'res'/dos/'w_x_week.png'),omit_background=True)
  b.close()
# en WebP : cinq fois plus léger
from PIL import Image
for f in (R/'res').glob('drawable*-nodpi/w_x_*.png'): Image.open(f).save(f.with_suffix('.webp'),quality=82,method=6);f.unlink()
