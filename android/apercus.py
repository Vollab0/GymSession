# Refait les images d'aperçu des widgets (sélecteur d'Android), avec des données d'exemple
import pathlib
from playwright.sync_api import sync_playwright
from flamme import VUE,flamme
R=pathlib.Path(__file__).resolve().parent
with sync_playwright() as p:
  b=p.chromium.launch()
  for th,dos in (('light','drawable-nodpi'),('dark','drawable-night-nodpi')):
    (R/'res'/dos).mkdir(exist_ok=True)
    g=b.new_page(viewport={'width':700,'height':620},color_scheme=th);g.goto((R.parent/'app/index.html').as_uri())
    V=("#ff4d42","#3fa9ff","#ffc02b") if th=='dark' else ("#f2382d","#1f86f5","#ffb000")
    g.evaluate("document.documentElement.style.background='none';document.body.style.background='none'")
    # mêmes couleurs et contours que Widgets.draw
    g.evaluate("""([V,dark])=>{const on=['chest','df','tri','trap','dr','quad','glut','ham','calf'],T={push:V[0],pull:V[1],legs:V[2]},grey=dark?'#5e5c59':'#cdcfd4',C={push:'',pull:'',legs:''},r=dark?'#b9b7b2':'#70757f',f=dark?'#2b2a28':'#fff';let o='';
      ['front','back'].forEach((s,n)=>{const B=BODY[s],x=n*708.75-(n?762:38),d=Object.values(B).join(' '),G=h=>`<g transform="translate(${x} -84)" stroke-linejoin="round">${h}</g>`;
        o+=G(`<path d="${d}" fill="none" stroke="${r}" stroke-width="37"/><path d="${d}" fill="${f}" stroke="${f}" stroke-width="26"/>`);
        for(const k in B)on.includes(k)?C[MT[k]]+=G(`<path d="${B[k]}" fill="${T[MT[k]]}" stroke="${T[MT[k]]}" stroke-width="5"/>`):o+=G(`<path d="${B[k]}" fill="${grey}"/>`)});
      document.body.innerHTML=`<svg id=z style="display:block" width=427 height=400 viewBox="-22.5 -22.5 1401.75 1314">${o}${Object.values(C).join('')}</svg>`}""",[V,th=='dark']);g.locator('#z').screenshot(path=str(R/'res'/dos/'w_x_muscles.png'),omit_background=True)
    # titre et nombre dans la police de l'app, puis « séance proposée » entière (sélecteur avant Android 12)
    ink,mute,verre,bord,trait=('#eceef2','#d0cfcb','#262624','#ffffff4d','#ffffff1f') if th=='dark' else ('#16181d','#3f444d','#fff','#00000024','#00000014')
    mot=lambda t,co,w_,h_:f"<svg id=z style='display:block' width='{w_}' height='{h_}'><text y='83' font-family='Archivo' font-weight='720' style='font-stretch:104%' font-size='120' fill='{co}'>{t}</text></svg>"
    for nom,t,co,w_,h_ in (('w_x_pull','Pull',V[1],240,113),('w_x_num','3','#fff' if th=='dark' else ink,76,85)):
      g.evaluate("h=>{document.body.innerHTML=h}",mot(t,co,w_,h_));g.locator('#z').screenshot(path=str(R/'res'/dos/f'{nom}.png'),omit_background=True)
    rows=''.join(f"<div style='display:flex;justify-content:space-between;border-top:1px solid {trait};padding:8px 0;font-weight:560'><span style='border-left:4px solid {V[1]};padding-left:12px'>{a}</span><span style='color:{mute}'>{b_}</span></div>" for a,b_ in (('Deadlift','4 × 6, 80 kg'),('Pull-ups','4 × 8'),('Hammer curl','3 × 12, 14 kg')))
    g.evaluate("h=>{document.body.innerHTML=h}",f"<div id=z style='box-sizing:border-box;width:320px;background:{verre};color:{ink};border:1px solid {bord};border-radius:24px;padding:16px 18px 8px;font-size:15px'><div style='font-size:30px;font-weight:720;font-stretch:104%;color:{V[1]};padding-bottom:12px;line-height:1'>Pull</div>{rows}</div>");g.locator('#z').screenshot(path=str(R/'res'/dos/'w_x_next.png'),omit_background=True)
    # calories : le texte seul (mise en page), puis le widget entier (sélecteur avant Android 12)
    i,m,v,l=('#fff','#d0cfcb','#262624','#ffffff4d') if th=='dark' else ('#16181d','#3f444d','#fff','#00000024')
    txt=lambda x,y:f"<g font-family='Archivo' style='font-stretch:104%'><text x='{x}' y='{y}' fill='{i}' font-size='38.6' font-weight='720'>2,400</text><text x='{x}' y='{y+19.6}' fill='{m}' font-size='15.1' font-weight='600'>calories</text></g>"
    for nom,w_,h_,svg in (('w_x_kcal',101,49,txt(0,28)),('w_x_kcal2',179,95,f"<clipPath id='c'><rect width='179' height='95' rx='24'/></clipPath><g clip-path='url(#c)'><rect width='179' height='95' fill='{v}'/><svg x='103' width='76' height='95' viewBox='{VUE}'>{flamme(th=='light')}</svg>{txt(22,52)}</g><rect x='.5' y='.5' width='178' height='94' rx='23.5' fill='none' stroke='{l}'/>")):
      g.evaluate("h=>{document.body.innerHTML=h}",f"<svg id=z style='display:block' width='{w_*2}' height='{h_*2}' viewBox='0 0 {w_} {h_}'>{svg}</svg>");g.locator('#z').screenshot(path=str(R/'res'/dos/f'{nom}.png'),omit_background=True)
    c=('#ffffff' if th=='dark' else '#000000',*V)
    r=''.join(f'<rect x="{i*140+45}" y="{190-h/2}" width="50" height="{h}" rx="14" fill="{c[k]}"/>' for i,k,h in ((0,1,310),(2,2,280),(4,3,250)))
    g.evaluate(f"document.body.innerHTML=`<svg id=z style='display:block' width=490 height=190 viewBox='0 0 980 380'><rect y=180 width=980 height=20 rx=10 fill='{c[0]}' opacity='{.25 if th=='dark' else .18}'/>{r}</svg>`");g.locator('#z').screenshot(path=str(R/'res'/dos/'w_x_week.png'),omit_background=True)
  b.close()
# en WebP : cinq fois plus léger
from PIL import Image
for f in (R/'res').glob('drawable*-nodpi/w_x_*.png'): Image.open(f).save(f.with_suffix('.webp'),quality=82,method=6);f.unlink()
