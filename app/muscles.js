// exercice | muscles principaux | muscles secondaires
const MUS={};`
dc-barre|chest|df tri
dc-halt|chest|df tri
di-halt|chest df|tri
di-barre|chest df|tri
chest|chest|df tri
ecarte|chest|df
ecarte-p|chest|df
pec-deck|chest|df
dips|chest tri|df
pompes|chest|df tri abs
elev-lat|df|dr trap
dm-halt|df|tri trap
dm-barre|df|tri trap
push-ep|df|tri
hammer-ep|df|tri
oiseau|dr|trap lat
elev-lat-p|df|dr trap
elev-front|df|chest
tri-corde|tri|
tri-nuque|tri|
barre-front|tri|
kickback|tri|
bucheron|lat|bi dr trap
rowing|lat|bi dr trap
tir-hor|lat|bi dr trap
tir-ver-s|lat|bi
tir-ver-l|lat|bi dr
row-mach|lat|bi dr trap
tractions|lat|bi fore
pullover|lat|chest tri
sdt|low glut ham|lat trap fore quad
curl-2|bi|fore
curl-mil|bi|fore
curl-mart|bi fore|
curl-inc|bi|fore
curl-pup|bi|fore
curl-poul|bi|fore
face|dr trap|lat
shrug|trap|fore
squat|quad glut|ham add low
presse|quad glut|ham add
leg-ext|quad|
hack|quad glut|ham
fentes|quad glut|ham add
bulgare|quad glut|ham add
rdl|ham glut|low
leg-curl|ham|calf
hip|glut|ham
abduc|glut|
adduc|add|
mol-deb|calf|
mol-ass|calf|
crunch|abs|obl
rel-jambes|abs|obl
tapis|quad ham calf|glut
velo|quad|ham glut calf
rameur|lat quad|ham bi low
ellip|quad glut|ham calf
escalier|quad glut|calf ham
course|quad ham calf|glut
corde|calf|quad fore
natation|lat df|tri chest quad`.trim().split('\n').forEach(l=>{const[id,a,b]=l.split('|');MUS[id]=[a.split(' '),b?b.split(' '):[]]});
const MT={chest:'push',df:'push',tri:'push',dr:'pull',bi:'pull',fore:'pull',trap:'pull',lat:'pull',low:'pull',abs:'legs',obl:'legs',quad:'legs',ham:'legs',glut:'legs',add:'legs',calf:'legs'};
// exercices créés par l'utilisateur : muscles devinés d'après le nom, dans l'ordre, tant qu'il ne les a pas choisis
const GUESS=[
[/leg ?curl|femoral|ischio|hamstring|beinbeug|flexora/,'ham',''],
[/leg ?ext|quadri|beinstreck|extensora/,'quad',''],
[/mollet|calf|calves|waden|gemelo|polpacc|panturr/,'calf',''],
[/adduc|aductor|adduktor|addutt|adutor/,'add',''],
[/hip thrust|fessier|glute|gluteo|gesass|abduc|abductor|abduktor|abdutt|abdutor/,'glut','ham'],
[/souleve|deadlift|peso muerto|kreuzheb|stacco|levantamento terra/,'ham glut low','lat trap'],
[/squat|presse a cuisse|leg ?press|fente|lunge|sentadilla|zancada|kniebeug|beinpress|affond|agachamento|afundo|step/,'quad glut','ham'],
[/face ?pull|oiseau|rear delt|arriere d.?epaule|posterior|reverse fly|pajaro/,'dr trap','lat'],
[/shrug|trapez|scrollat|encogimiento|encolhimento/,'trap',''],
[/triceps|trizeps|tricipit|barre au front|skull|push ?down|vers le bas/,'tri',''],
[/traction|pull.?up|chin.?up|pull ?down|tirage vertical|latzug|jalon|dominada|klimmz|trazion|puxada|barra fixa/,'lat','bi'],
[/rowing|\brow\b|tirage|bucheron|\bremo\b|rudern|remator|remada|dorsa|\bback\b/,'lat','bi dr trap'],
[/curl|biceps|bizeps|bicipit|rosca|marteau/,'bi','fore'],
[/crunch|abdo|\babs\b|gainage|plank|planche|sit.?up|addominal|plancha/,'abs','obl'],
[/oblique|oblicuo|obliqui|russian/,'obl','abs'],
[/lombaire|lower back|hyperext|lumbar|lombar/,'low','glut'],
[/avant.?bras|forearm|poignet|wrist|antebra|unterarm|avambracc/,'fore',''],
[/epaule|shoulder|militaire|militar|military|overhead|laterale?\b|lateral|frontal|schulter|hombro|spall|ombro|desenvolvimento/,'df','tri trap'],
[/couche|incline|decline|bench|chest|\bpec|poitrine|brust|bankdr|pecho|petto|peito|supino|panca|pompe|push.?up|dips|ecarte|butterfly|\bfly|developpe/,'chest','df tri']];
const sp=s=>s?s.split(' '):[];
function musOf(id){if(MUS[id])return MUS[id];const e=db.custom.find(e=>e.id===id);if(!e)return null;if(e.m)return e.m;
  if(e.t==='cardio')return null;const n=plain(e.n),g=GUESS.find(g=>g[0].test(n));return g?[sp(g[1]),sp(g[2])]:null}
// séries par muscle : 1 par série pour un muscle principal, une demie pour un secondaire ; cardio : 1 pour 10 min
function volume(list){const v={};for(const x of list){const m=musOf(x.ex);if(!m)continue;const n=x.min!=null?x.min/10:x.s.length;m[0].forEach(k=>v[k]=(v[k]||0)+n);m[1].forEach(k=>v[k]=(v[k]||0)+n/2)}return v}
// v : volume par muscle ; full : volume qui donne la couleur pleine ; neuf : muscles à faire clignoter
function fig(side,v,full,neuf){
  const B=BODY[side],d=Object.values(B).join(' ');let i=0;
  return`<svg class="fig" viewBox="${side==='front'?38:762} 84 648 1268" aria-hidden="true"><path class="sil" d="${d}"/><path class="inn" d="${d}"/><path class="nt" d="${B._}"/>${Object.keys(B).filter(k=>k!=='_').map(k=>`<path class="mu c-${MT[k]}${v[k]?' on':''}${neuf&&neuf.has(k)?' neuf':''}" data-m="${k}" d="${B[k]}"${v[k]?` style="--l:${(.38+.62*Math.min(1,v[k]/full)).toFixed(2)};--d:${i++*70}ms"`:''}/>`).join('')}</svg>`}
const figs=(v,full,neuf)=>fig('front',v,full,neuf)+fig('back',v,full,neuf);
