# Refait docs/screenshots/widgets.png : rendu des quatre widgets avec des données d'exemple.
# À relancer si les widgets changent, après android/apercus.py et android/flamme.py
import base64,pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent;A=R/'android/res'
b64=lambda p:base64.b64encode(p.read_bytes()).decode()
img=lambda n:f"data:image/webp;base64,{b64(A/n)}"
rows=''.join(f"<div class=r><u></u><span>{a}</span><i>{b}</i></div>" for a,b in (('Deadlift','4 × 6, 80 kg'),('Pull-ups','4 × 8'),('Hammer curl','3 × 12, 14 kg')))
day=267/7;bars=''.join(f'<rect x="{(k+.5)*day-6}" y="{15-h/2}" width="12" height="{h}" rx="3.5" fill="{c}"/>' for k,h,c in ((0,30,'#ff4d42'),(2,27,'#3fa9ff'),(4,24,'#ffc02b')))
html=f"""<style>
@font-face{{font-family:C;src:url(data:font/ttf;base64,{b64(A/'font/chiffres.ttf')})}}@font-face{{font-family:M;src:url(data:font/ttf;base64,{b64(A/'font/mot.ttf')})}}
*{{box-sizing:border-box}}body{{margin:0;font-family:Roboto,'Liberation Sans',Arial,sans-serif;color:#eceef2}}
#z{{width:max-content;padding:28px;display:grid;grid-template-columns:179px 349px;gap:14px;background:linear-gradient(140deg,#8d9aa3,#6b6455 45%,#a8754a 75%,#5d6a70)}}.c{{display:grid;gap:14px;align-content:start}}
.w{{position:relative;border-radius:24px;overflow:hidden}}.g{{background:#262624d9}}.g::after{{content:'';position:absolute;inset:0;border-radius:24px;border:1px solid #ffffff4d}}
.mus{{height:203px;padding:12px 8px 8px}}.p{{position:relative;width:144px;height:36px;border-radius:18px;margin:0 auto 7px;display:flex;background:#ffffff1f}}.p u{{position:absolute;left:4px;top:4px;width:64px;height:28px;border-radius:14px;background:#ffffff33;border:1px solid #ffffff40}}.p span{{position:relative;width:72px;text-align:center;line-height:36px;font-size:13px;font-weight:500}}.p u~span~span{{color:#d0cfcb;font-weight:400}}.mus img{{display:block;width:163px;height:140px;object-fit:contain}}
.cal{{height:95px}}.cal img{{position:absolute;right:0;bottom:0;height:95px}}.cal svg{{position:absolute;left:22px;top:8px;width:101px;height:79px}}
.next{{height:190px;padding:14px 18px 8px;display:flex;flex-direction:column}}.hd{{display:flex;justify-content:space-between;align-items:center;padding-bottom:10px}}.hd img{{display:block;height:28px;margin-bottom:2px}}.hd small{{font-size:13px;color:#d0cfcb}}.go{{width:44px;height:44px;border-radius:50%;background:#3fa9ff4d;border:2px solid #3fa9ff;display:grid;place-items:center}}
.r{{flex:1;display:flex;align-items:center;border-top:1px solid #ffffff1f;font-size:15px;font-weight:500}}.r u{{width:4px;height:20px;border-radius:2px;background:#3fa9ff;margin-right:12px}}.r i{{margin-left:auto;font-style:normal;font-size:14px;color:#d0cfcb;font-weight:400}}
.week{{height:108px;padding:10px 12px;display:flex;align-items:center;gap:10px}}.tt{{display:flex;align-items:baseline;gap:7px;padding:0 6px 8px;font-size:15px;line-height:19px;font-weight:500;color:#d0cfcb}}.tt img{{height:19px}}.week svg{{display:block}}.d{{display:flex;padding-top:5px;font-size:13px;color:#d0cfcb}}.d span{{flex:1;text-align:center;border-radius:11px;padding:2px 0;border:1px solid transparent}}.d span:nth-child(6){{background:#ffffff33;border-color:#ffffff40}}.pl{{width:48px;height:48px;border-radius:50%;background:#ffffff33;border:1px solid #ffffff40;display:grid;place-items:center}}
</style><div id=z>
<div class=c><div class="w g mus"><div class=p><u></u><span>7 days</span><span>30 days</span></div><img src="{img('drawable-night-nodpi/w_x_muscles.webp')}"></div>
<div class="w g cal"><img src="{img('drawable-night-nodpi-v31/w_flame.webp')}"><svg viewBox="0 0 343 155"><text y="88" font-family="C" font-size="120" fill="#fff">2,655</text><text y="150" font-family="M" font-size="47" fill="#d0cfcb">calories</text></svg></div></div>
<div class=c><div class="w g next"><div class=hd><div><img src="{img('drawable-night-nodpi/w_x_pull.webp')}"><small>6 days since the last one</small></div><div class=go><svg width=22 height=22 viewBox="0 0 24 24" fill=none stroke=#eceef2 stroke-width=2.4 stroke-linecap=round stroke-linejoin=round><path d="M5 12h14M13 6l6 6-6 6"/></svg></div></div>{rows}</div>
<div class="w g week"><div style="flex:1"><div class=tt><img src="{img('drawable-night-nodpi/w_x_num.webp')}">sessions this week</div><svg width=267 height=30><rect y=12.5 width=267 height=5 rx=2.5 fill=#fff opacity=.25 />{bars}</svg><div class=d>{''.join(f'<span>{x}</span>' for x in 'MTWTFSS')}</div></div><div class=pl><svg width=22 height=22 viewBox="0 0 24 24" stroke=#eceef2 stroke-width=2.2 stroke-linecap=round><path d="M12 5v14M5 12h14"/></svg></div></div></div></div>"""
with sync_playwright() as p:
  b=p.chromium.launch();g=b.new_page(viewport={'width':700,'height':420},device_scale_factor=2);g.set_content(html);g.wait_for_timeout(300)
  g.locator('#z').screenshot(path=str(R/'docs/screenshots/widgets.png'));b.close()
