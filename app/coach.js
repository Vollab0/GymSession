// Séances proposées et rappels. L'interface calcule les prochains rappels à chaque enregistrement ;
// Android se contente de les afficher à l'heure dite, puis au prochain enregistrement tout est recalculé.
const KEYM={push:['chest','df','tri'],pull:['lat','bi','dr'],legs:['quad','ham','calf','abs']};
const FIRST={chest:'dc-halt',df:'dm-halt',tri:'tri-corde',lat:'tir-hor',bi:'curl-mil',dr:'face',quad:'presse',ham:'leg-curl',calf:'mol-deb',abs:'crunch'};
const addDays=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)},between=(a,b)=>Math.round((D(b)-D(a))/864e5);
const lastOf=ty=>{const s=sorted().find(s=>s.t===ty&&s.x.length);return s&&s.d};
// le type délaissé depuis le plus longtemps d'abord ; un type jamais fait passe en deuxième
function order(){const a=Object.keys(KEYM).map(k=>[k,lastOf(k)]),done=a.filter(x=>x[1]).sort((x,y)=>x[1].localeCompare(y[1])).map(x=>x[0]),never=a.filter(x=>!x[1]).map(x=>x[0]);
  return done.length?[done[0],...never,...done.slice(1)]:never}
// les exercices habituels des 4 dernières séances du type, aux dernières valeurs, plus un exercice par muscle oublié
function suggest(ty){
  const S=sorted().filter(s=>s.t===ty).slice(0,4),n={};
  S.forEach(s=>new Set(s.x.map(x=>x.ex)).forEach(id=>{if(EX(id).t===ty&&all().some(e=>e.id===id))n[id]=(n[id]||0)+1}));
  const ids=Object.keys(n).sort((a,b)=>n[b]-n[a]).slice(0,5),x=ids.map(id=>{
    const e=EX(id).e,q=EQ[e],l=last(id),f=l.x.f;let s=l.x.s.map(z=>({...z})),up=0;
    // poids jamais noté la dernière fois : on remonte à la dernière séance où il l'était
    if(e!=='corps'&&!s.some(z=>z.w))for(const p of sorted()){const y=p.x.find(y=>y.ex===id&&y.s.some(z=>z.w));if(y){s=y.s.map(z=>({...z}));break}}
    if(f===1){up=1;s.forEach(z=>{if(e==='corps'&&!z.w)z.r=Math.min(30,z.r+2);else z.w=Math.min(q.max,z.w+q.jump)})}
    return{ex:id,s,up}});
  const hit=new Set(x.flatMap(y=>{const m=musOf(y.ex);return m?[...m[0],...(m[1].includes('dr')?['dr']:[])]:[]}));
  KEYM[ty].filter(k=>!hit.has(k)).slice(0,7-x.length).forEach(k=>{const e=EX(FIRST[k]);if(!x.some(y=>y.ex===e.id))x.push({ex:e.id,s:Array.from({length:3},()=>({r:10,w:EQ[e.e].start})),neuf:1})});
  return x}
const names=x=>x.slice(0,3).map(y=>EX(y.ex).n).join(', ')+(x.length>3?'…':'');
function message(ty,day,k){
  const l=names(suggest(ty)),d=lastOf(ty);if(!d)return[t('r0t',{t:TYPES[ty]}),t('r0b',{l})];
  const i=1+k%6,n=between(d,day);return[t(`r${i}t`,{n,t:TYPES[ty]}),t(`r${i}b`,{l})]}
// rappels à venir s'il n'y a plus de séance d'ici là : tous les « every » jours après la dernière, puis on arrête
const NB=10;
function plan(){
  const r=db.rem;if(!r||!r.on)return[];
  const S=sorted().filter(s=>s.x.length&&s.d<=today()),base=S.length&&S[0].d>r.since?S[0].d:r.since,now=new Date(),hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
  const o=order(),P=[];let d=addDays(base,r.every);
  while(d<today()||(d===today()&&r.time<=hm))d=addDays(d,r.every);
  for(let i=0;i<NB;i++,d=addDays(d,r.every)){const ty=o[i%o.length],k=Math.floor(D(d)/864e5/r.every)%6,m=i===NB-1?[t('rzt'),t('rzb')]:message(ty,d,k);P.push({at:d+'T'+r.time,title:m[0],text:m[1],type:ty})}
  return P}
// données des widgets : les 30 derniers jours, la séance proposée et les textes traduits ; Android calcule ce qui dépend du jour
const brief=y=>{const w=Math.max(...y.s.map(z=>z.w));return vol(y)+(w?`, ${num(w)} kg`:'')};
function widgetData(){
  const form=(k,v={})=>[1,2].map(n=>t(k,{...v,n}).replace(String(n),'{n}')),ty=order()[0],x=suggest(ty),last=lastOf(ty),
    [n1,nn]=form('nSessions'),[w1,wn]=form('wWeek'),[s1,sn]=form('wSince');
  return{s:db.sessions.filter(s=>s.x.length&&ago(s.d)<31).sort((a,b)=>(a.at||0)-(b.at||0)).map(s=>({d:s.d,t:s.t,n:s.x.length,v:volume(s.x),k:db.me?burnS(s):0})),
    cal:t('calWord'),kc:db.me?{base:adult()?base():0,sep:big(2400).replace(/\d/g,'').replace('\u202f','\u00a0')}:null,
    next:{t:ty,name:TYPES[ty],last:last||null,s0:last?t('wToday'):t('never'),s1,sn,x:x.slice(0,5).map(y=>[EX(y.ex).n,brief(y)])},
    mt:MT,wd:[1,2,3,4,5,6,7].map(i=>fmt('2024-01-0'+i,{weekday:'narrow'})),
    days:t('lastDays',{n:7}),days30:t('lastDays',{n:30}),n0:t('nSessions',{n:0}),n1,nn,w0:t('wWeek0'),w1,wn,worked:t('worked'),see:t('wSee'),add:t('addSession')}}
function sync(){if(N&&N.setWidgets)try{N.setWidgets(JSON.stringify(widgetData()))}catch(e){}
  if(N&&N.setReminders)try{N.setReminders(JSON.stringify(plan()),t('reminders'))}catch(e){}}
/* écran de la séance proposée */
function sugSheet(el,c){
  el.classList.add('full','t-'+c.t);c.x=c.x||suggest(c.t);c.off=c.off||{};
  const d=lastOf(c.t),n=d&&ago(d),keep=()=>c.x.filter((_,i)=>!c.off[i]);
  el.innerHTML=`<header><div><h1>${t('sugTitle',{t:TYPES[c.t]})}</h1><p>${!d?t('sugNever',{t:TYPES[c.t]}):n>0?t('sugSince',{n,t:TYPES[c.t]}):t('sugToday',{t:TYPES[c.t]})}</p></div><button class="icon" data-x aria-label="${t('close')}">${I.close}</button></header><div class="scroll"><div class="bigfig sug play"></div>
  ${c.x.map((x,i)=>`<button class="opt sg" data-i="${i}" role="checkbox"><span class="ck"></span><span>${esc(EX(x.ex).n)}<small>${line(x)}${x.up?`, <b>${t('sugUp')}</b>`:x.neuf?`, ${t('sugNew')}`:''}</small></span></button>`).join('')}</div>
  <div class="foot"><button class="cta quiet" id="alt">${t('sugOther')}</button><button class="cta c" id="take">${t('sugAdd')}</button></div>`;
  const up=()=>{el.querySelector('.sug').innerHTML=figs(volume(keep()),8);el.querySelectorAll('.sg').forEach((b,i)=>{b.setAttribute('aria-checked',!c.off[i]);b.querySelector('.ck').innerHTML=c.off[i]?'':I.check});el.querySelector('#take').disabled=!keep().length};up();
  on(el,'[data-i]',d=>{buzz();c.off[d.i]=!c.off[d.i];el.querySelector('.sug').classList.remove('play');up()});
  el.querySelector('#alt').onclick=()=>{buzz();const o=order();stack.pop();go({v:'sug',t:o[(o.indexOf(c.t)+1)%o.length]})};
  el.querySelector('#take').onclick=()=>{buzz(14);create(c.t,keep().map(x=>({ex:x.ex,s:x.s})));toast(t('sugAdded'))}}
// appelé quand on touche une notification ou un widget
window.onSuggest=ty=>{
  if(ty==='kcal'){sel=null;while(stack.length>1)back();if(mode==='body')mode='list';render();return go(db.me?{v:'kcal',d:today()}:{v:'me'})}
  if(ty==='recap'||ty==='recap30'||ty==='add'||ty==='home'){if(ty!=='add'&&ty!=='home')period=ty==='recap30'?30:7;sel=null;while(stack.length>1)back();mode=ty.startsWith('recap')?'body':mode==='body'?'list':mode;return ty==='add'?go({v:'type'}):render()}
  if(!KEYM[ty])return;sel=null;while(stack.length>1)back();if(mode==='body')mode='list';go({v:'sug',t:ty})};
/* réglage des rappels */
function remSheet(el){
  const r=db.rem=db.rem||{on:false,every:2,time:'18:00',since:today()},off=r.on&&N.notifState()!=='ok',P=plan(),nx=P[0];
  el.innerHTML=`<header><div><h1>${t('reminders')}</h1><p>${t('remHelp')}</p></div><button class="icon" data-x aria-label="${t('close')}">${I.close}</button></header><div class="scroll">
  <button class="opt sw1" id="onoff" role="switch" aria-checked="${r.on}"><span>${t('remOn')}</span><i></i></button>
  ${off?`<button class="warn" id="perm">${t('remBlocked')}</button>`:''}
  ${r.on?`<h2 class="sec">${t('remEvery')}</h2><div class="seg txt rf">${[1,2,3,4].map(n=>`<button class="k" data-e="${n}" aria-pressed="${r.every===n}">${t('nDays',{n})}</button>`).join('')}</div>
  <h2 class="sec">${t('remTime')}</h2><div class="strip rh">${Array.from({length:34},(_,i)=>{const h=String(6+(i>>1)).padStart(2,'0')+(i%2?':30':':00');return`<button class="k" data-h="${h}" aria-pressed="${r.time===h}">${h}</button>`}).join('')}</div>
  ${nx&&!off?`<h2 class="sec">${t('remNext',{d:dayTo(nx.at.slice(0,10)),h:r.time})}</h2><div class="nt1"><b>${esc(nx.title)}</b><p>${esc(nx.text)}</p></div><button class="link" id="ex1">${t('remTest')}</button>`:''}`:''}</div>`;
  const st=el.querySelector('.rh');if(st)st.scrollLeft=((+r.time.slice(0,2)-6)*2+(r.time.endsWith('30')?1:0))*78-st.clientWidth/2+56;
  const re=()=>{save();const y=el.querySelector('.scroll').scrollTop;render();const b=$('#layer .scroll');if(b)b.scrollTop=y};
  el.querySelector('#onoff').onclick=()=>{buzz();if(r.on){r.on=false;re()}else{r.on=true;r.since=today();re();N.askNotif()}};
  on(el,'[data-e]',d=>{buzz();r.every=+d.e;re()});on(el,'[data-h]',d=>{buzz();r.time=d.h;re()});
  const p=el.querySelector('#perm');if(p)p.onclick=()=>N.openNotifSettings();
  const x=el.querySelector('#ex1');if(x)x.onclick=()=>{const m=message(nx.type,nx.at.slice(0,10),Math.floor(Math.random()*6));N.testReminder(m[0],m[1],nx.type,t('reminders'))}}
const dayTo=s=>{const n=-ago(s);return n===0?t('today').toLowerCase():n===1?t('tomorrow'):fmt(s,{weekday:'long',day:'numeric',month:'short'})};
// réponse à la demande d'autorisation, ou retour des réglages d'Android
window.onNotifState=()=>{if(cur().v==='rem')render()};
