# Dessine la flamme du widget Calories (contour, flamme intérieure, halo), d'après l'image choisie par le propriétaire
import pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent
DEHORS="M1067 122C1015 160 983 210 983 280C983 325 1002 350 1002 400C1002 440 980 460 950 460C918 460 902 420 904 368C850 400 817 460 817 535C817 610 850 670 885 715C930 775 1010 800 1070 800C1200 800 1300 690 1300 560C1300 480 1270 440 1225 385C1185 335 1120 285 1090 220C1075 185 1070 150 1067 122Z"
DEDANS="M1068 420C1135 450 1173 525 1173 600C1173 650 1150 680 1125 700C1080 730 1010 730 965 697C940 670 931 640 931 605C931 570 948 548 969 533C973 562 988 578 1010 578C1050 578 1080 510 1068 420Z"
VUE="736 50 512 640" # 64 x 80 dp : le bord droit et le bas sont ceux du widget
def flamme(clair=False):
  g=lambda i,a,b,oa=1,ob=1:f"<linearGradient id='{i}' gradientUnits='userSpaceOnUse' x1='0' y1='{420 if i=='d' else 122}' x2='0' y2='690'><stop offset='0' stop-color='{a}' stop-opacity='{oa}'/><stop offset='1' stop-color='{b}' stop-opacity='{ob}'/></linearGradient>"
  return f"""<defs>{g('t','#fb9a4c','#dc4c4a')}{g('f','#d98a2c','#d9504a',.3,.42)}{g('d','#ff8f30','#dd4743')}<filter id='h' x='-40%' y='-40%' width='180%' height='180%'><feGaussianBlur stdDeviation='26'/></filter><mask id='m' maskUnits='userSpaceOnUse' x='600' y='0' width='800' height='900'><rect x='600' width='800' height='900' fill='#fff'/><path d='{DEHORS}'/></mask></defs>
<g mask='url(#m)'><path d='{DEHORS}' fill='#e8402e' opacity='{.22 if clair else .45}' filter='url(#h)'/></g><path d='{DEHORS}' fill='url(#f)'/><path d='{DEDANS}' fill='#ff6a30' opacity='.2' filter='url(#h)'/><path d='{DEDANS}' fill='url(#d)'/><path d='{DEHORS}' fill='none' stroke='url(#t)' stroke-width='17' stroke-linejoin='miter'/>"""
if __name__=='__main__':
  with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':520,'height':660})
    # avant Android 12, le dessin arrondit lui-même le coin du widget
    for nuit in ('','night-'):
      for v,coin in (('',192),('-v31',0)):
        d=R/'res'/f'drawable-{nuit}nodpi{v}';d.mkdir(exist_ok=True)
        g.set_content(f"<body style='margin:0'><svg id=z style='display:block' width=384 height=480 viewBox='{VUE}'><clipPath id=c><path d='M736 50H1248V{690-coin}{f'A{coin} {coin} 0 0 1 {1248-coin} 690' if coin else ''}H736Z'/></clipPath><g clip-path='url(#c)'>{flamme(not nuit)}</g></svg>")
        g.locator('#z').screenshot(path='/tmp/f.png',omit_background=True);Image.open('/tmp/f.png').save(d/'w_flame.webp',quality=88,method=6)
    b.close()
