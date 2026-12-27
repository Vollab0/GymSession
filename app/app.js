'use strict';
const KEY='seances-v1',$=s=>document.querySelector(s);
// dans l'APK, les données vivent dans un fichier privé de l'app ; dans un navigateur, dans localStorage
const N=window.Android;if(N)document.documentElement.classList.add('apk');
let db;try{db=JSON.parse(N?N.load():localStorage.getItem(KEY))}catch(e){}
db=db||{sessions:[],custom:[]};
const save=()=>{try{const j=JSON.stringify(db);if(N){if(!N.save(j))throw 0}else localStorage.setItem(KEY,j)}catch(e){toast('Enregistrement impossible : stockage plein')}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=n=>String(Math.round(n*100)/100).replace('.',',');
const buzz=(n=8)=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
const ic=(p,s=24)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I={back:ic('<path d="M15 5l-7 7 7 7"/>'),close:ic('<path d="M6 6l12 12M18 6L6 18"/>'),plus:ic('<path d="M12 5v14M5 12h14"/>'),cal:ic('<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>'),more:ic('<path d="M12 5.5v.01M12 12v.01M12 18.5v.01" stroke-width="3"/>'),up:ic('<path d="M12 15V4M8 8l4-4 4 4M5 15v4h14v-4"/>'),dl:ic('<path d="M12 4v11M8 11l4 4 4-4M5 15v4h14v-4"/>'),check:ic('<path d="M6 12.5l4 4 8-9" stroke-width="3"/>',18),list:ic('<path d="M5 7h14M5 12h14M5 17h14"/>'),trash:ic('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'),down:ic('<path d="M7 10l5 5 5-5"/>',18)};
/* dates */
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const D=s=>new Date(s+'T12:00:00'),today=()=>iso(new Date());
const cap=s=>s[0].toUpperCase()+s.slice(1);
const fmt=(s,o)=>D(s).toLocaleDateString('fr-FR',o);
const ago=s=>Math.round((D(today())-D(s))/864e5);
const dayName=s=>{const n=ago(s);return n===0?'Aujourd’hui':n===1?'Hier':cap(fmt(s,{weekday:'short',day:'numeric',month:'short'}))};
const agoTxt=s=>{const n=ago(s);return n<=0?'Aujourd’hui':n===1?'Hier':n<31?`Il y a ${n} jours`:n<365?`Il y a ${Math.round(n/30.4)} mois`:'Il y a plus d’un an'};
/* données */
const all=()=>CAT.concat(db.custom),EX=id=>all().find(e=>e.id===id)||{id,n:'Exercice supprimé',e:'total',t:'push',g:''};
const sorted=()=>[...db.sessions].sort((a,b)=>b.d.localeCompare(a.d)||(b.at||0)-(a.at||0));
const get=id=>db.sessions.find(s=>s.id===id);
const last=(ex,not)=>{for(const s of sorted())if(s.id!==not){const x=s.x.find(x=>x.ex===ex);if(x)return{x,s}}};
const kg=(w,e)=>e==='corps'?(w?`+${num(w)} kg`:'poids du corps'):`${num(w)} kg`;
const ws=x=>[...new Set(x.s.map(s=>s.w))];
const reps=x=>{const r=[...new Set(x.s.map(s=>s.r))];return r.length===1?`${x.s.length} × ${r[0]}`:x.s.map(s=>s.r).join(', ')};
function vol(x){return x.min!=null?`${x.min} min`:reps(x)}
function load(x){if(x.min!=null)return x.km?`${num(x.km)} km`:'';const e=EX(x.ex).e,w=ws(x);return w.length===1?kg(w[0],e):w.map(num).join(' puis ')+' kg'}
const line=x=>[vol(x),load(x)].filter(Boolean).join(', ');
const FEEL=['','Facile','Bon poids','Dur'];
const plate=(x,n)=>`<i class="t-${EX(x.ex).t}${n?' new':''}" style="--s:${x.min!=null?Math.min(1,.4+x.min/75):Math.min(1,.28+x.s.length*.15)}"></i>`;
/* navigation */
let stack=[{v:'home'}],filter='',mode='list',calM=null,homeY=0,fresh=-1,lastSheet='',sel=null,entering=false,opened=null;
const cur=()=>stack[stack.length-1];
const go=v=>{stack.push(v);render()};
const popTo=v=>{while(stack.length>1&&cur().v!==v)stack.pop();render()};
function back(){
  if(stack.length===1){if(sel){sel=null;render();return true}if(opened){slide(opened,0);return true}return false}
  const c=stack.pop();
  if(c.v==='session'){const s=get(c.id);if(s&&!s.x.length){db.sessions=db.sessions.filter(y=>y!==s);save()}}
  render();return true}
window.appBack=back; // bouton retour Android
addEventListener('keydown',e=>e.key==='Escape'&&back());
const SHEETS={type:typeSheet,pick:pickSheet,edit:editSheet,date:dateSheet,create:createSheet,data:dataSheet,imp:impSheet};
function render(){
  const c=cur(),base=[...stack].reverse().find(v=>!SHEETS[v.v]);
  const old=$('#body');if(old&&old.dataset.v==='home')homeY=old.scrollTop;
  const y=old&&old.dataset.v===base.v?old.scrollTop:base.v==='home'?homeY:0;
  base.v==='home'?home():session(base.id);
  $('#body').scrollTop=y;
  const L=$('#layer');
  if(SHEETS[c.v]){const was=lastSheet;lastSheet=c.v;L.innerHTML=`<div class="scrim ${was?'':'in'}"><section class="sheet" role="dialog" aria-modal="true"></section></div>`;
    L.firstChild.onclick=e=>{if(e.target===L.firstChild)back()};SHEETS[c.v](L.querySelector('.sheet'),c);
    L.querySelectorAll('[data-x]').forEach(b=>b.onclick=back)}
  else{L.innerHTML='';lastSheet=''}
}
const on=(root,sel,fn)=>root.querySelectorAll(sel).forEach(b=>b.addEventListener('click',()=>fn(b.dataset,b)));
let tt;function toast(m,undo){const t=$('#toast');t.innerHTML=`<span>${m}</span>${undo?'<button>Annuler</button>':''}`;t.className='on';if(undo)t.querySelector('button').onclick=()=>{t.className='';undo()};clearTimeout(tt);tt=setTimeout(()=>t.className='',undo?5000:2200)}
/* accueil */
function home(){
  const S=sorted().filter(s=>!filter||s.t===filter);let h='';
  if(!S.length)h=`<p class="empty">${filter?`Aucune séance ${TYPES[filter]} pour l’instant.`:'Aucune séance pour l’instant. Ajoute la première avec le bouton en bas.'}</p>`;
  else if(mode==='list'){let m='';for(const s of S){const k=s.d.slice(0,7);
    if(k!==m){m=k;const n=S.filter(z=>z.d.startsWith(k)).length;h+=`<div class="month"><h2>${cap(fmt(s.d,{month:'long',year:'numeric'}))}</h2><h2>${n} séance${n>1?'s':''}</h2></div>`}
    const ck=sel&&sel.has(s.id);h+=`<div class="sw" data-id="${s.id}"><button class="del" data-del="${s.id}" tabindex="-1" aria-label="Supprimer la séance ${TYPES[s.t]} du ${fmt(s.d,{day:'numeric',month:'long'})}">${I.trash}</button><button class="row t-${s.t}" data-s="${s.id}" ${sel?`role="checkbox" aria-checked="${ck}"`:''}>${sel?`<span class="ck">${ck?I.check:''}</span>`:''}<span class="day"><b>${D(s.d).getDate()}</b><span>${fmt(s.d,{weekday:'short'}).replace('.','')}</span></span><span><strong>${TYPES[s.t]}</strong><p>${esc(s.x.map(x=>EX(x.ex).n).join(', '))}</p></span><span class="bar" style="width:${18+s.x.length*9}px">${s.x.map(x=>plate(x)).join('')}</span></button></div>`}}
  else{const seen=[...new Set([today().slice(0,7),...S.map(s=>s.d.slice(0,7))])].sort().reverse();
    for(const k of seen){const a=D(k+'-01'),off=(a.getDay()+6)%7,n=new Date(a.getFullYear(),a.getMonth()+1,0).getDate();
      const c=S.filter(s=>s.d.startsWith(k)).length;
      h+=`<div class="month"><h2>${cap(fmt(k+'-01',{month:'long',year:'numeric'}))}</h2><h2>${c?`${c} séance${c>1?'s':''}`:''}</h2></div><div class="cal">${['lu','ma','me','je','ve','sa','di'].map(x=>`<span>${x}</span>`).join('')}`;
      for(let i=1;i<=n;i++){const d=k+'-'+String(i).padStart(2,'0'),z=S.filter(z=>z.d===d),s=z[0],st=i===1?`style="grid-column:${off+1}"`:'';
        h+=`<div ${st}>${z.length>1?`<button data-day="${d}" style="background:linear-gradient(120deg,var(--${z[1].t}) 50%,var(--${s.t}) 50%)" aria-label="${z.length} séances le ${i}">${i}</button>`:s?`<button class="t-${s.t}" data-s="${s.id}" aria-label="${TYPES[s.t]} le ${i}">${i}</button>`:`<em class="${d===today()?'today':''}">${i}</em>`}</div>`}
      h+='</div>'}}
  const vis=mode==='list'?S.map(s=>s.id):[],full=sel&&vis.every(i=>sel.has(i));opened=null;
  $('#screen').innerHTML=`${sel?`<div class="top"><button class="icon" id="unsel" aria-label="Quitter la sélection">${I.close}</button><h1 class="cnt" aria-live="polite">${plu(sel.size,'séance')}</h1><button class="allb" id="all">${full?'Tout décocher':'Tout cocher'}</button></div>`:`<div class="top"><h1 style="flex:1">Séances</h1><button class="icon" id="mode" aria-label="${mode==='list'?'Voir le calendrier':'Voir la liste'}">${mode==='list'?I.cal:I.list}</button><button class="icon" id="more" aria-label="Exporter ou importer">${I.more}</button></div>`}
  <nav class="filters">${[['','Tout'],...Object.entries(TYPES)].map(([k,n])=>`<button data-f="${k}" aria-pressed="${filter===k}">${n}</button>`).join('')}</nav>
  <div class="scroll${sel?' sel':''}${entering?' enter':''}" id="body" data-v="home">${h}</div><div class="foot">${sel?`<button class="cta danger" id="delsel">Supprimer ${plu(sel.size,'séance')}</button>`:'<button class="cta" id="add">Ajouter une séance</button>'}</div>`;
  entering=false;
  on($('#screen'),'[data-s]',d=>{if(!sel)return go({v:'session',id:d.s});buzz();sel.has(d.s)?sel.delete(d.s):sel.add(d.s);if(!sel.size)sel=null;render()});
  on($('#screen'),'[data-del]',(d,b)=>collapse(b.parentNode,()=>remove([d.del])));
  // on ne garde cochées que les séances visibles : rien de caché n'est supprimé
  on($('#screen'),'[data-f]',d=>{filter=d.f;if(sel){sel=new Set([...sel].filter(i=>!filter||get(i).t===filter));if(!sel.size)sel=null}render();$('#body').scrollTop=0});
  // plusieurs séances le même jour : retour à la liste, positionnée sur ce jour
  on($('#screen'),'[data-day]',d=>{mode='list';render();const s=sorted().find(s=>s.d===d.day&&(!filter||s.t===filter));$(`[data-s="${s.id}"]`).scrollIntoView({block:'center'})});
  if(sel){$('#unsel').onclick=back;$('#delsel').onclick=()=>remove([...sel]);
    $('#all').onclick=()=>{sel=full?null:new Set(vis);render()};return}
  $('#mode').onclick=()=>{mode=mode==='list'?'cal':'list';render();$('#body').scrollTop=0};
  $('#more').onclick=()=>go({v:'data'});
  $('#add').onclick=()=>go({v:'type'})}
function remove(ids){const out=db.sessions.filter(s=>ids.includes(s.id));db.sessions=db.sessions.filter(s=>!ids.includes(s.id));sel=null;save();buzz(14);render();
  toast(plu(out.length,'séance supprimée'),()=>{db.sessions.push(...out);save();render()})}
/* gestes de l'accueil : glisser vers la gauche pour supprimer, maintenir pour sélectionner */
const REV=84;let ges=null,skip=false;
const calm=matchMedia('(prefers-reduced-motion:reduce)');
function slide(w,x){const row=w.querySelector('.row');row.style.transition=calm.matches?'none':'transform .2s cubic-bezier(.2,.9,.3,1)';row.style.transform=x?`translateX(${x}px)`:'';w.classList.toggle('open',!!x);w.querySelector('.del').tabIndex=x?0:-1;opened=x?w:opened===w?null:opened}
function collapse(w,done){if(calm.matches)return done();w.style.pointerEvents='none';w.animate([{height:w.offsetHeight+'px'},{height:0}],{duration:180,easing:'ease-out'}).onfinish=done}
(scr=>{
  const drop=()=>{if(ges){clearTimeout(ges.t);ges=null}};
  scr.addEventListener('pointerdown',e=>{
    skip=false;drop();if(!e.isPrimary||e.button)return;const w=e.target.closest('.sw');
    if(opened&&opened!==w){slide(opened,0);skip=true}
    if(!w||e.target.closest('.del'))return;
    const G=ges={w,x:e.clientX,y:e.clientY,base:opened===w?-REV:0};
    if(!sel&&!G.base&&!skip)G.t=setTimeout(()=>{ges=null;skip=true;sel=new Set([w.dataset.id]);entering=true;buzz(20);render()},450)});
  scr.addEventListener('pointermove',e=>{const G=ges;if(!G||!e.isPrimary)return;const dx=e.clientX-G.x,dy=e.clientY-G.y;
    if(!G.on){if(Math.hypot(dx,dy)<9)return;clearTimeout(G.t);if(sel||Math.abs(dy)>Math.abs(dx)){ges=null;return}
      G.on=true;skip=true;G.row=G.w.querySelector('.row');G.row.style.transition='none';G.w.classList.add('open');try{G.row.setPointerCapture(e.pointerId)}catch(_){}}
    let p=G.base+dx;p=p>0?0:p<-REV?-REV+(p+REV)*.25:p;G.p=p;G.row.style.transform=`translateX(${p}px)`});
  scr.addEventListener('pointerup',()=>{const G=ges;drop();if(!G)return;
    if(G.on){const o=G.base?G.p<-REV*.75:G.p<-REV*.4;if(o&&!G.base)buzz();slide(G.w,o?-REV:0)}else if(G.base){skip=true;slide(G.w,0)}});
  scr.addEventListener('pointercancel',()=>{const G=ges;drop();if(G&&G.on)slide(G.w,G.base)});
  scr.addEventListener('click',e=>{if(skip){skip=false;e.stopPropagation();e.preventDefault()}},true);
  scr.addEventListener('contextmenu',e=>e.preventDefault());
})($('#screen'));
function typeSheet(el){
  el.innerHTML=`<header><h1>Quelle séance ?</h1><button class="icon" data-x aria-label="Fermer">${I.close}</button></header><div class="types">${Object.entries(TYPES).map(([k,n])=>{const l=sorted().find(s=>s.t===k);return`<button class="t-${k}" data-t="${k}"><b>${n}</b><span>${l?agoTxt(l.d):'Pas encore faite'}</span></button>`}).join('')}</div>`;
  on(el,'[data-t]',d=>{buzz();create(d.t,[])})}
function create(t,x){const s={id:'s'+Date.now(),at:Date.now(),d:today(),t,x};db.sessions.push(s);save();stack=[{v:'home'},{v:'session',id:s.id}];fresh=-1;render()}
/* séance */
function session(id){
  const s=get(id),prev=sorted().find(p=>p.t===s.t&&p.id!==id&&(p.d<s.d||(p.d===s.d&&(p.at||0)<(s.at||0)))),live=ago(s.d)<=1;
  const todo=live&&prev?prev.x.filter(x=>!s.x.some(y=>y.ex===x.ex)):[];
  $('#screen').innerHTML=`<div class="top t-${s.t}"><button class="icon" id="bk" aria-label="Retour">${I.back}</button><button class="pill" id="dt">${dayName(s.d)}${I.down}</button><button class="icon" id="rm" aria-label="Supprimer la séance">${I.trash}</button></div>
  <div class="scroll t-${s.t}" id="body" data-v="session"><h1 style="padding-top:14px">${TYPES[s.t]}</h1>
  <div class="bar big" role="img" aria-label="${s.x.length} exercices">${s.x.map((x,i)=>plate(x,i===fresh)).join('')}</div>
  ${s.x.map((x,i)=>{const e=EX(x.ex),u=x.min!=null||e.e==='corps'?'':EQ[e.e].unit;return`<button class="ex t-${e.t}" data-i="${i}"><u></u><span><strong>${esc(e.n)}</strong>${x.f?`<small>${FEEL[x.f]}</small>`:''}</span><span class="v">${vol(x)}<small>${load(x)}${u?' '+u:''}</small></span></button>`}).join('')}
  ${!s.x.length&&!todo.length?'<p class="empty">Ajoute ton premier exercice : la barre se charge au fur et à mesure.</p>':''}
  ${todo.length?`<h2 class="sec">Comme la dernière fois, ${dayName(prev.d).toLowerCase()}</h2>${todo.map(x=>`<div class="again t-${EX(x.ex).t}"><button data-e="${x.ex}"><strong>${esc(EX(x.ex).n)}</strong><small>${line(x)}</small></button><button class="plus" data-q="${x.ex}" aria-label="Ajouter ${esc(EX(x.ex).n)} à l’identique">${I.plus}</button></div>`).join('')}`:''}
  ${live?'':`<button class="link" id="redo" style="margin-top:14px">Refaire cette séance aujourd’hui</button>`}</div>
  <div class="foot t-${s.t}">${live&&s.x.length?'<button class="cta quiet" id="ok">Terminer</button>':''}<button class="cta c" id="add">Ajouter un exercice</button></div>`;
  fresh=-1;const r=$('#screen');
  $('#bk').onclick=back;if($('#ok'))$('#ok').onclick=()=>{back();toast('Séance enregistrée')};
  $('#dt').onclick=()=>go({v:'date',id});$('#add').onclick=()=>go({v:'pick',id,t:s.t});
  $('#rm').onclick=()=>{db.sessions=db.sessions.filter(y=>y!==s);save();stack=[{v:'home'}];render();toast('Séance supprimée',()=>{db.sessions.push(s);save();render()})};
  if($('#redo'))$('#redo').onclick=()=>create(s.t,s.x.map(clean));
  on(r,'[data-i]',d=>go({v:'edit',id,i:+d.i,ex:s.x[d.i].ex}));
  on(r,'[data-e]',d=>go({v:'edit',id,ex:d.e}));
  on(r,'[data-q]',d=>{buzz(14);s.x.push(clean(prev.x.find(x=>x.ex===d.q)));fresh=s.x.length-1;save();render()})}
const clean=x=>{const y=JSON.parse(JSON.stringify(x));delete y.f;return y};
function dateSheet(el,c){const s=get(c.id);let h='';
  for(let i=0;i<30;i++){const d=new Date();d.setDate(d.getDate()-i);const k=iso(d);h+=`<button class="opt" data-d="${k}"><span>${i<2?dayName(k):cap(fmt(k,{weekday:'long',day:'numeric',month:'long'}))}</span>${k===s.d?'<small>Date actuelle</small>':''}</button>`}
  el.innerHTML=`<header><h1>Date de la séance</h1><button class="icon" data-x aria-label="Fermer">${I.close}</button></header><div class="scroll" style="max-height:60vh">${h}</div>`;
  on(el,'[data-d]',d=>{s.d=d.d;save();back()})}
/* choix de l'exercice */
function pickSheet(el,c){el.classList.add('full');
  const count={};db.sessions.forEach(s=>s.x.forEach(x=>count[x.ex]=(count[x.ex]||0)+1));
  const L=all().filter(e=>e.t===c.t),done=get(c.id).x.map(x=>x.ex);
  const hab=L.filter(e=>count[e.id]).sort((a,b)=>count[b.id]-count[a.id]);
  const opt=e=>{const l=last(e.id,c.id);return`<button class="opt" data-e="${e.id}"><span>${esc(e.n)}</span><small>${done.includes(e.id)?'Déjà ajouté':l?line(l.x):''}</small></button>`};
  const rest=L.filter(e=>!count[e.id]),gs=[...new Set(rest.map(e=>e.g))];
  el.innerHTML=`<header><h1>Choisis l’exercice</h1><button class="icon" data-x aria-label="Fermer">${I.close}</button></header>
  <nav class="filters" style="padding-top:4px">${Object.entries(TYPES).map(([k,n])=>`<button data-t="${k}" aria-pressed="${c.t===k}">${n}</button>`).join('')}</nav>
  <div class="scroll">${hab.length?`<h2 class="sec" style="padding-top:14px">Tes habituels</h2>${hab.map(opt).join('')}`:''}${gs.map(g=>`<h2 class="sec">${g}</h2>${rest.filter(e=>e.g===g).map(opt).join('')}`).join('')}
  <button class="link" id="mk" style="margin-top:12px">Créer un exercice</button></div>`;
  on(el,'[data-t]',d=>{c.t=d.t;render()});on(el,'[data-e]',d=>go({v:'edit',id:c.id,ex:d.e}));
  el.querySelector('#mk').onclick=()=>go({v:'create',id:c.id,t:c.t})}
function createSheet(el,c){let e='haltere';
  el.innerHTML=`<header><h1>Nouvel exercice ${TYPES[c.t]}</h1><button class="icon" data-x aria-label="Fermer">${I.close}</button></header><div class="t-${c.t}"><div style="padding:8px 20px"><input class="name" placeholder="Nom de l’exercice" aria-label="Nom de l’exercice" maxlength="40"></div>
  ${c.t==='cardio'?'':`<div class="f"><h2>Le poids se compte</h2><div class="seg txt">${[['haltere','Haltère'],['cote','Par côté'],['total','Total'],['corps','Corps']].map(([k,n])=>`<button class="k" data-k="${k}" aria-pressed="${k===e}">${n}</button>`).join('')}</div></div>`}
  <div class="foot" style="padding-top:20px"><button class="cta c">Créer l’exercice</button></div></div>`;
  const inp=el.querySelector('input');inp.focus();
  on(el,'[data-k]',d=>{e=d.k;el.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===e))});
  el.querySelector('.cta').onclick=()=>{const n=inp.value.trim();if(!n)return inp.focus();const id='c'+Date.now();db.custom.push({id,n,e,t:c.t,g:'Tes exercices'});save();stack.pop();go({v:'edit',id:c.id,ex:id})}}
/* règle graduée */
function ruler(box,{step,max,maj,val,set}){
  const n=Math.round(max/step);let h='';for(let i=0;i<=n;i++)h+=i%maj?(i%(maj/2)?'<i></i>':'<i class="m"></i>'):`<i class="m"><span>${num(i*step)}</span></i>`;
  box.innerHTML=`<div class="rwrap"><div class="ruler">${h}</div></div>`;const r=box.querySelector('.ruler');let user=false,p=Math.round(val/step);
  const at=v=>{user=false;p=Math.round(v/step);r.scrollLeft=p*10};at(val);
  ['pointerdown','touchstart','wheel'].forEach(e=>r.addEventListener(e,()=>user=true,{passive:true}));
  r.addEventListener('scroll',()=>{if(!user)return;const i=Math.max(0,Math.min(n,Math.round(r.scrollLeft/10)));if(i!==p){p=i;buzz(3);set(i*step)}},{passive:true});
  return at}
/* saisie */
function editSheet(el,c){
  const s=get(c.id),e=EX(c.ex),isNew=c.i==null,l=last(c.ex,c.id),q=EQ[e.e];
  el.classList.add('t-'+e.t);
  const put=x=>{if(isNew){s.x.push(x);fresh=s.x.length-1}else s.x[c.i]=x;s.at=s.at||Date.now();save();buzz(14);popTo('session')};
  const head=sub=>`<header><div><h1>${esc(e.n)}</h1>${sub?`<p>${sub}</p>`:''}</div><button class="icon" data-x aria-label="Fermer">${I.close}</button></header>`;
  const foot=`<div class="foot" style="padding-top:18px">${isNew?'':`<button class="cta quiet" id="del" aria-label="Supprimer l’exercice">${I.trash}</button>`}<button class="cta c" id="go"></button></div>`;
  const wire=()=>{const d=el.querySelector('#del');if(d)d.onclick=()=>{const[x]=s.x.splice(c.i,1);save();popTo('session');toast('Exercice supprimé',()=>{s.x.splice(c.i,0,x);save();render()})}};
  const num2=(k,t,o)=>`<div class="f"><h2><span>${t}</span></h2><div class="load"><button data-${k}="-1">−${num(o.jump)}</button><output id="${k}"></output><button data-${k}="1">+${num(o.jump)}</button></div><div id="${k}r"></div></div>`;
  const src=isNew?l&&l.x:s.x[c.i],sub=l?`${agoTxt(l.s.d)} : ${line(l.x)}`:'';
  if(e.t==='cardio'){
    let m=src?src.min:20,k=src?src.km||0:0;const M={step:1,jump:5,max:180,maj:10},K={step:.5,jump:.5,max:60,maj:10};
    el.innerHTML=head(sub)+num2('m','Durée',M)+num2('k','Distance, si tu veux la noter',K)+foot;
    const up=()=>{el.querySelector('#m').innerHTML=`${m}<small>min</small>`;el.querySelector('#k').innerHTML=`${num(k)}<small>km</small>`;el.querySelector('#go').textContent=`${isNew?'Ajouter':'Enregistrer'} ${m} min${k?`, ${num(k)} km`:''}`};
    const am=ruler(el.querySelector('#mr'),{...M,val:m,set:v=>{m=Math.max(1,v);up()}}),ak=ruler(el.querySelector('#kr'),{...K,val:k,set:v=>{k=v;up()}});
    on(el,'[data-m]',d=>{m=Math.max(1,Math.min(180,m+5*d.m));am(m);up()});on(el,'[data-k]',d=>{k=Math.max(0,Math.min(60,k+.5*d.k));ak(k);up()});
    el.querySelector('#go').onclick=()=>put({ex:c.ex,min:m,km:k});up();wire();return}
  let sets=src?src.s.map(x=>({...x})):S(4,10,q.start),f=isNew?0:src.f||0,cursor=ws({s:sets}).length>1||new Set(sets.map(x=>x.r)).size>1?0:-1;
  const max=Math.max(...sets.map(x=>x.w)),easy=isNew&&l&&l.x.f===1;
  el.innerHTML=head(sub)+`<div class="f"><h2>Séries</h2><div class="seg" id="n">${[1,2,3,4,5,6].map(i=>`<button class="k" data-n="${i}">${i}</button>`).join('')}</div><div id="per"></div></div>
  <div class="f" style="padding-top:4px"><h2>Répétitions</h2><div class="strip">${Array.from({length:30},(_,i)=>`<button class="k" data-r="${i+1}">${i+1}</button>`).join('')}</div></div>
  <div class="f" style="padding-top:18px"><h2><span>Poids ${q.unit}</span></h2><div class="load"><button data-w="-1">−${num(q.jump)}</button><output id="w"></output><button data-w="1">+${num(q.jump)}</button></div><div id="wr"></div></div>
  ${easy?`<div class="hint"><button class="link" id="easy" style="color:var(--c)">C’était facile : passer à ${num(max+q.jump)} kg</button></div>`:''}
  <div class="f" style="padding-top:8px"><h2>Ressenti</h2><div class="seg txt">${[1,2,3].map(i=>`<button class="k" data-f="${i}">${FEEL[i]}</button>`).join('')}</div></div>`+foot;
  const A=()=>sets[Math.max(0,cursor)];
  // une valeur modifiée s'applique à la série choisie et aux suivantes
  const apply=o=>{sets.forEach((x,i)=>{if(i>=cursor)Object.assign(x,o)});up()};
  const press=(sel,k,v)=>el.querySelectorAll(sel).forEach(b=>b.setAttribute('aria-pressed',+b.dataset[k]===v));
  const at=ruler(el.querySelector('#wr'),{...q,val:A().w,set:v=>apply({w:v})});
  const strip=el.querySelector('.strip'),center=()=>strip.scrollLeft=(A().r-1)*60+47-strip.clientWidth/2;
  function up(){
    press('[data-n]','n',sets.length);press('[data-r]','r',A().r);press('[data-f]','f',f);
    el.querySelector('#w').innerHTML=`${num(A().w)}<small>kg</small>`;
    el.querySelector('#per').innerHTML=cursor<0?(sets.length>1?`<div class="hint"><button class="link" id="vary">Changer de poids en cours de route</button></div>`:''):`<div class="sets">${sets.map((x,i)=>`<button data-c="${i}" aria-pressed="${i===cursor}" aria-label="Série ${i+1}"><b>${num(x.w)} kg</b>${x.r} reps</button>`).join('')}</div><div class="hint"><button class="link" id="same">Même chose à toutes les séries</button></div>`;
    const v=el.querySelector('#vary'),sm=el.querySelector('#same');
    if(v)v.onclick=()=>{cursor=Math.floor(sets.length/2);up()};
    if(sm)sm.onclick=()=>{const a={...A()};cursor=-1;apply(a)};
    on(el.querySelector('#per'),'[data-c]',d=>{cursor=+d.c;at(A().w);center();up()});
    const x={ex:c.ex,s:sets};el.querySelector('#go').textContent=`${isNew?'Ajouter':'Enregistrer'} ${line(x)}`}
  on(el,'[data-n]',d=>{buzz();const n=+d.n;while(sets.length<n)sets.push({...sets[sets.length-1]});sets.length=n;if(cursor>=n)cursor=n-1;if(n===1)cursor=-1;at(A().w);up()});
  on(el,'[data-r]',d=>{buzz();apply({r:+d.r})});
  on(el,'[data-f]',d=>{buzz();f=f===+d.f?0:+d.f;up()});
  on(el,'[data-w]',d=>{buzz();const v=Math.max(0,Math.min(q.max,A().w+q.jump*d.w));at(v);apply({w:v})});
  if(easy)el.querySelector('#easy').onclick=()=>{sets.forEach(x=>x.w=Math.min(q.max,x.w+q.jump));at(A().w);up();el.querySelector('#easy').parentNode.remove()};
  el.querySelector('#go').onclick=()=>put({ex:c.ex,s:sets,...(f?{f}:{})});
  up();center();wire()}
/* export et import CSV : une ligne par série, pour rester lisible dans Excel ou Google Sheets */
const COLS=['seance','date','type','exercice','categorie','poids_compte','serie','repetitions','poids_kg','duree_min','distance_km','ressenti'];
const EQN={haltere:'par haltère',cote:'par côté',total:'total',corps:'poids du corps'};
const plain=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’`]/g,"'").trim().toLowerCase();
const plu=(n,w)=>`${n} ${w.split(' ').map(x=>n>1?x+'s':x).join(' ')}`;
function toCSV(){
  const q=v=>{v=String(v==null?'':v);return/[;"\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v},R=[COLS];
  sorted().reverse().forEach(s=>s.x.forEach(x=>{const e=EX(x.ex),a=[s.id,s.d,TYPES[s.t],e.n,TYPES[e.t]],f=FEEL[x.f||0];
    if(x.min!=null)R.push([...a,'','','','',x.min,x.km?num(x.km):'',f]);
    else x.s.forEach((z,i)=>R.push([...a,EQN[e.e],i+1,z.r,num(z.w),'','',f]))}));
  return'\ufeff'+R.map(l=>l.map(q).join(';')).join('\r\n')+'\r\n'}
function parseCSV(t){
  t=t.replace(/^\ufeff/,'').replace(/^sep=.\r?\n/i,'');const h=t.split(/\r?\n/)[0],sep=[';','\t',','].sort((a,b)=>h.split(b).length-h.split(a).length)[0];
  const R=[];let l=[],c='',Q=false;
  for(let i=0;i<t.length;i++){const k=t[i];
    if(Q){if(k==='"'){if(t[i+1]==='"'){c+='"';i++}else Q=false}else c+=k}
    else if(k==='"'&&!c)Q=true;else if(k===sep){l.push(c);c=''}
    else if(k==='\n'){l.push(c);R.push(l);l=[];c=''}else if(k!=='\r')c+=k}
  if(c||l.length){l.push(c);R.push(l)}
  return R.filter(l=>l.some(v=>v.trim()))}
const sig=s=>JSON.stringify([s.d,s.t,s.x.map(x=>x.min!=null?[x.ex,x.min,x.km||0]:[x.ex,x.s.map(z=>[z.r,z.w])])]);
function readCSV(t){
  const R=parseCSV(t),H=(R.shift()||[]).map(h=>plain(h).replace(/\s+/g,'_')),ix=n=>H.indexOf(n);
  if(['date','type','exercice'].some(n=>ix(n)<0))return{err:'Ce fichier n’a pas les colonnes attendues : il faut au moins date, type et exercice sur la première ligne.'};
  const n=v=>{v=String(v||'').replace(/\s/g,'').replace(',','.');return/^\d+(\.\d+)?$/.test(v)?+v:null},key=(o,v)=>Object.keys(o).find(k=>plain(o[k])===plain(v)||k===plain(v));
  const seen=new Map(),custom=[],bad=[];
  R.forEach((l,i)=>{const g=c=>(ix(c)<0?'':l[ix(c)]||'').trim(),no=m=>bad.push(`Ligne ${i+2} : ${m}`);
    let d=g('date').split(/[ T]/)[0],m=d.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);if(m)d=`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;
    if(!/^\d{4}-\d\d-\d\d$/.test(d)||isNaN(D(d))||iso(D(d))!==d)return no('date illisible');
    const t=key(TYPES,g('type'));if(!t)return no('type inconnu');
    const nm=g('exercice').slice(0,60);if(!nm)return no('exercice manquant');
    const min=n(g('duree_min')),r=n(g('repetitions')),w=n(g('poids_kg')),ct=key(TYPES,g('categorie'))||t;
    let e=all().concat(custom).find(e=>plain(e.n)===plain(nm)&&e.t===ct)||all().concat(custom).find(e=>plain(e.n)===plain(nm));
    const cardio=e?e.t==='cardio':ct==='cardio';
    if(cardio?!min:!r)return no(cardio?'durée manquante':'répétitions manquantes');
    if(!cardio&&g('poids_kg')&&w==null)return no('poids illisible');
    if(!e){e={id:'c'+Date.now()+'-'+custom.length,n:nm,e:key(EQN,g('poids_compte'))||'total',t:ct,g:'Tes exercices'};custom.push(e)}
    const k=(g('seance')||'')+'|'+d+'|'+t;let s=seen.get(k);
    if(!s){const own=/^s\d+(-\d+)?$/.test(g('seance')),id=own?g('seance'):`s${Date.now()}-${seen.size}`,ts=+(id.match(/^s(\d{12,})/)||[])[1]||0;s={id,d,t,x:[]};if(ts)s.at=ts;seen.set(k,s)}
    const f=Math.max(0,FEEL.findIndex(v=>v&&plain(v)===plain(g('ressenti')))),F=f?{f}:{};
    if(cardio){s.x.push({ex:e.id,min:Math.round(min),km:n(g('distance_km'))||0,...F});return}
    const no_=n(g('serie')),rep=Math.max(1,Math.min(20,n(g('series'))||1)),set=()=>Array.from({length:rep},()=>({r:Math.round(r),w:w||0}));
    let x=s.x[s.x.length-1];
    if(x&&x.ex===e.id&&no_!=null&&no_>s.lastNo)x.s.push(...set());else s.x.push({ex:e.id,s:set(),...F});
    s.lastNo=no_==null?1e9:no_});
  const list=[...seen.values()];list.forEach(s=>delete s.lastNo);
  const base=db.sessions;
  const ids=new Set(base.map(s=>s.id)),sg=new Set(base.map(sig)),neu=[];
  list.forEach(s=>{const k=sig(s);if(ids.has(s.id)||sg.has(k))return;ids.add(s.id);sg.add(k);neu.push(s)});
  const used=new Set(neu.flatMap(s=>s.x.map(x=>x.ex)));
  return{neu,custom:custom.filter(c=>used.has(c.id)),dup:list.length-neu.length,bad}}
window.onExported=ok=>{if(ok)popTo('home');toast(ok?'Séances exportées':'Export impossible : choisis un autre dossier')};
function doExport(){const name=`seances-${today()}.csv`,t=toCSV();
  if(N)return N.exportFile(name,t);
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);window.onExported(true)}
function dataSheet(el){const n=db.sessions.length;
  el.innerHTML=`<header><h1>Tes données</h1><button class="icon" data-x aria-label="Fermer">${I.close}</button></header><div style="padding:4px 20px var(--safe-b)">
  ${n?`<button class="act" id="ex">${I.up}<span><strong>Exporter mes séances</strong><small>${plu(n,'séance')} dans un fichier CSV</small></span></button>`:''}
  ${N?'<button class="act" id="im">':'<label class="act" id="im">'}${I.dl}<span><strong>Importer des séances</strong><small>Depuis un fichier CSV, sans effacer les tiennes</small></span>${N?'</button>':'<input type="file" aria-label="Importer un fichier CSV"></label>'}</div>`;
  if(n)el.querySelector('#ex').onclick=doExport;
  if(N)el.querySelector('#im').onclick=()=>N.importFile();
  else{const f=el.querySelector('input');f.onchange=async()=>{if(f.files[0])showImport(await f.files[0].arrayBuffer().catch(()=>null))}}}
function showImport(b){let r;
  try{if(!b)throw 0;let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){t=new TextDecoder('windows-1252').decode(b)}r=readCSV(t)}
  catch(e){r={err:'Impossible de lire ce fichier. Choisis un fichier CSV.'}}
  popTo('home');go({v:'imp',r})}
// appelé par l'APK avec le contenu du fichier en base64, ou null s'il est illisible
window.onImported=b=>showImport(b==null?null:Uint8Array.from(atob(b),c=>c.charCodeAt(0)));
function impSheet(el,{r}){
  const n=r.neu?r.neu.length:0,ty=n?Object.keys(TYPES).map(k=>[k,r.neu.filter(s=>s.t===k).length]).filter(x=>x[1]):[],ds=n?r.neu.map(s=>s.d).sort():[],o={day:'numeric',month:'short',year:'numeric'};
  el.innerHTML=`<header><h1>${r.err?'Fichier non reconnu':n?plu(n,'séance')+' à importer':r.dup&&!r.bad.length?'Tout est déjà dans l’app':'Rien à importer'}</h1><button class="icon" data-x aria-label="Fermer">${I.close}</button></header><div class="info">
  ${r.err?`<p>${r.err}</p>`:''}${n?`<p>${ds[0]===ds[n-1]?`Le ${fmt(ds[0],o)}`:`Du ${fmt(ds[0],o)} au ${fmt(ds[n-1],o)}`}</p><div class="tally">${ty.map(([k,c])=>`<span class="t-${k}"><i></i>${c} ${TYPES[k]}</span>`).join('')}</div>`:''}
  ${r.custom&&r.custom.length?`<p>${plu(r.custom.length,'nouvel exercice').replace('nouvels','nouveaux')} : ${esc(r.custom.map(c=>c.n).join(', '))}</p>`:''}
  ${r.dup?`<p>${plu(r.dup,'séance')} déjà dans l’app, ${r.dup>1?'gardées telles quelles':'gardée telle quelle'}</p>`:''}
  ${r.bad&&r.bad.length?`<p>${plu(r.bad.length,'ligne ignorée')}. ${esc(r.bad.slice(0,3).join('. '))}${r.bad.length>3?'…':''}</p>`:''}</div>
  <div class="foot"><button class="cta">${n?`Importer ${plu(n,'séance')}`:'Fermer'}</button></div>`;
  el.querySelector('.cta').onclick=()=>{if(!n)return back();
    const old=JSON.stringify(db);db.custom.push(...r.custom);db.sessions=db.sessions.concat(r.neu);save();filter='';stack=[{v:'home'}];render();
    toast(plu(n,'séance importée'),()=>{db=JSON.parse(old);save();render()})}}
render();
