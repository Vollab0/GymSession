// Estimation des calories. Profil : db.me = {kg, cm, age, sex:'h'|'f', steps, src}. src 'band' : activité mesurée par l'app Band 10.
// Intensités (MET) : 2024 Adult Compendium of Physical Activities. Marche et course : équations de l'ACSM, sur le plat.
// Métabolisme de base : Mifflin-St Jeor. On affiche les calories EN PLUS du repos, pour pouvoir les ajouter à la dépense du jour.
const HEAVY=['squat','hack','presse','sdt','rdl','bulgare','fentes','hip']; // grands mouvements, 5 MET ; le reste de la musculation, 3,5
const METS={velo:6,rameur:5,ellip:5,escalier:9,corde:11,natation:5.8,tapis:7,course:7};
const SET_MIN=3; // minutes par série, repos compris : l'app ne connaît pas la durée des séances
// vie courante hors sport, par nombre de pas : part du métabolisme de base (digestion, gestes, station debout), la marche s'ajoute
const LEVELS=[[2000,1.2],[4000,1.25],[6000,1.3],[8000,1.35],[10000,1.4]];
const stepsOf=m=>m.steps||[4000,8000,10000][m.act||0]; // la 2.0 n'avait que trois niveaux
const FOOT=['tapis','course'],NODIST=['escalier','corde'];
const speed=x=>x.km&&x.min?Math.round(x.km/x.min*600)/10:0;
const bmr=m=>10*m.kg+6.25*m.cm-5*m.age+(m.sex==='f'?-161:5);
function met(x){
  const e=EX(x.ex);
  if(x.min==null)return HEAVY.includes(x.ex)||/squat|presse|deadlift|souleve/.test(plain(e.n))?5:3.5;
  const v=speed(x),n=plain(e.n);
  if(v&&(FOOT.includes(x.ex)||/course|run|tapis|marche|walk|jog/.test(n))){const mm=v*1000/60,w=.1*mm,r=.2*mm,k=Math.max(0,Math.min(1,(v-6.5)/1.5));return 1+(w+(r-w)*k)/3.5}
  return METS[x.ex]||(/combat|box|aerob|zumba|hiit|danse|dance|step/.test(n)?7.3:/marche|walk/.test(n)?3.5:5.5)}
const mins=x=>x.min!=null?x.min:x.s.length*SET_MIN;
// arrondi à 5 : plus précis serait trompeur
function burn(x){const m=db.me;if(!m)return 0;return Math.max(0,Math.round((met(x)*m.kg-bmr(m)/24)*mins(x)/60/5)*5)}
const burnS=s=>s.x.reduce((a,x)=>a+burn(x),0),onDay=d=>sorted().filter(s=>s.d===d).reverse();
// marche : 0,5 kcal nette par kg et par km (ACSM), un pas valant 0,414 fois la taille
const base=(m=db.me)=>{const p=stepsOf(m),k=LEVELS.find(l=>l[0]===p)[1];return Math.round((bmr(m)*k+p*m.cm*.414/1e5*.5*m.kg)/10)*10},adult=()=>db.me.age>=18;
const big=n=>n.toLocaleString(LANGS[li][2]),kcal=n=>big(n)+' kcal';
/* Band 10 : {synced, days:{'AAAA-MM-JJ':[pas, kcal actives]}}, null si l'app n'est pas installée. Hors de db : ni exporté, ni sauvegardé. */
let band=null;
function readBand(){try{const j=N&&N.band&&N.band();band=j?{synced:0,days:{},...JSON.parse(j)}:null}catch(e){band=null}}
window.onBand=()=>{const a=JSON.stringify(band);readBand();if(JSON.stringify(band)===a)return;sync();if(['home','kcal','me'].includes(cur().v))render()};
const linked=(m=db.me)=>!!band&&!!m&&m.src==='band'&&m.age>=18;
const rest=(m=db.me)=>Math.round(bmr(m)*1.1/10)*10; // la digestion prend environ 10 %
// mesures d'un jour ; aujourd'hui sans rien, une synchro de moins de 6 h veut dire « pas encore bougé » (même règle dans Band10.java)
const measured=d=>!linked()?null:band.days[d]||(d===today()&&Date.now()-band.synced<6*36e5?[0,0]:null);
// le bracelet mesure déjà le sport : on garde le plus grand des deux, jamais la somme
function dayOf(d,sport){const m=measured(d);if(!m)return{base:base(),act:sport,tot:base()+sport};const act=Math.max(m[1],sport);return{m,base:rest(),act,tot:rest()+act}}
/* réglage par règle : − valeur + et graduations */
function dial(box,{val,min=0,unit,label,set,...o}){
  let v=val;box.innerHTML=`${label?`<h2><span>${label}</span></h2>`:''}<div class="load"><button data-j="-1">−${num(o.jump)}</button><output></output><button data-j="1">+${num(o.jump)}</button></div><div class="dr"></div>`;
  const out=()=>box.querySelector('output').innerHTML=`${num(v)}<small>${unit}</small>`,cl=n=>Math.max(min,Math.min(o.max,Math.round(n*1000)/1000));
  const at=ruler(box.querySelector('.dr'),{...o,val:v,set:n=>{v=cl(n);out();set(v)}});out();
  on(box,'[data-j]',d=>{buzz();v=cl(v+o.jump*d.j);at(v);out();set(v)});
  return n=>{v=cl(n);at(v);out()}}
/* accueil : la journée en un coup d'œil */
function dayCard(){
  if(!db.me)return db.meHide?'':`<div class="kc ask"><button class="kcb" id="kme">${I.flame}<span><strong>${t('kAsk')}</strong><small>${t('kAskS')}</small></span></button><button class="icon" id="khide" aria-label="${t('close')}">${I.close}</button></div>`;
  const sp=onDay(today()).reduce((a,s)=>a+burnS(s),0),o=dayOf(today(),sp);
  return`<button class="kc kcb" id="kday">${I.flame}<span><strong>${t(o.m?'kAct':'kSport',{k:kcal(o.act)})}</strong><small>${adult()?t(o.m?'kTotalB':'kTotalS',{k:kcal(o.tot)}):t('today')}</small></span><i>${I.next}</i></button>`}
function wireCard(){const a=$('#kday'),b=$('#kme'),h=$('#khide');if(a)a.onclick=()=>go({v:'kcal',d:today()});if(b)b.onclick=()=>go({v:'me'});if(h)h.onclick=()=>{db.meHide=true;save();render()}}
/* détail d'une journée, avec sa semaine */
function kcalSheet(el,c){
  el.classList.add('full');const d0=D(c.d),mon=addDays(c.d,-((d0.getDay()+6)%7)),W=Array.from({length:7},(_,i)=>{const d=addDays(mon,i),S=onDay(d);return{d,S,k:S.reduce((a,s)=>a+burnS(s),0)}});
  const top=Math.max(200,...W.map(w=>w.k)),day=W.find(w=>w.d===c.d),{m,base:b,act,tot}=dayOf(c.d,day.k),wk=W.reduce((a,w)=>a+w.k,0);
  const parts=S=>S.map(s=>[s.t,burnS(s)]).filter(p=>p[1]);
  el.innerHTML=`<header><div><h1>${t('kTitle')}</h1><p>${c.d===today()?t('today'):cap(fmt(c.d,{weekday:'long',day:'numeric',month:'long'}))}</p></div><button class="icon" data-x aria-label="${t('close')}">${I.close}</button></header>
  <div class="scroll"><div class="wkh"><button class="icon" id="wp" aria-label="${t('kPrev')}">${I.back}</button><span>${t('kWeek',{k:kcal(wk)})}</span><button class="icon" id="wn" aria-label="${t('kNext')}"${addDays(mon,7)>today()?' disabled':''}>${I.next}</button></div>
  <div class="wk">${W.map(w=>`<button data-d="${w.d}" aria-pressed="${w.d===c.d}"${w.d>today()?' disabled':''} aria-label="${cap(fmt(w.d,{weekday:'long',day:'numeric'}))}, ${kcal(w.k)}"><em>${w.k?big(w.k):''}</em><span>${parts(w.S).map(p=>`<i class="t-${p[0]}" style="height:${Math.max(3,p[1]/top*84)}px"></i>`).join('')}</span><b>${fmt(w.d,{weekday:'narrow'})}</b></button>`).join('')}</div>
  ${adult()?`<div class="tot"><strong>${big(tot)}<small>kcal</small></strong><p>${t(m&&c.d===today()?'kDayB':'kDay')}</p></div><div class="mix" aria-hidden="true"><i style="flex:${b}"></i>${parts(day.S).map(p=>`<i class="t-${p[0]}" style="flex:${p[1]}"></i>`).join('')}${act>day.k?`<i class="t-cardio" style="flex:${act-day.k}"></i>`:''}</div>
  <div class="ex kr"><u style="background:var(--bar)"></u><span><strong>${t(m?'kRest':'kBase')}</strong><small>${t(m?'kRestS':linked()?'kBaseN':'kBaseS')}</small></span><span class="v">${big(b)}</span></div>${m?`
  <div class="ex kr t-cardio"><u></u><span><strong>${t('kMove')}</strong><small>${day.k>m[1]?t('kMoveN',{k:kcal(m[1])}):t('kMoveS',{p:big(m[0])})}</small></span><span class="v">${big(act)}</span></div>${day.k?`<p class="rest">${t('kIn')}</p>`:''}`:''}`:''}
  ${day.S.map(s=>s.x.map(x=>`<div class="ex kr t-${s.t}"><u></u><span><strong>${esc(EX(x.ex).n)}</strong><small>${line(x)}</small></span><span class="v">${big(burn(x))}</span></div>`).join('')).join('')||(m?'':`<p class="rest">${t('kNone')}</p>`)}
  <p class="rest">${t('kNote')}</p><button class="link" id="kp">${t('kEdit')}</button></div>`;
  const y=c.y;if(y)el.querySelector('.scroll').scrollTop=y;
  const to=d=>{buzz();c.d=d>today()?today():d;render()};
  on(el,'.wk [data-d]',d=>to(d.d));el.querySelector('#wp').onclick=()=>to(addDays(c.d,-7));el.querySelector('#wn').onclick=()=>to(addDays(c.d,7));
  el.querySelector('#kp').onclick=()=>go({v:'me'})}
const syncTxt=()=>{const x=new Date(band.synced);return dayRaw(iso(x))+', '+x.toLocaleTimeString(LANGS[li][2],{hour:'numeric',minute:'2-digit'})};
/* profil */
function meSheet(el,c){
  const m=c.m=c.m||(db.me?{...db.me}:{kg:70,cm:175,age:25,sex:'h',steps:6000});
  m.steps=stepsOf(m);delete m.act;m.src=m.src||'';
  const seg=(k,L)=>`<div class="seg txt rf" style="padding:0 20px">${L.map(([v,n])=>`<button class="k" data-g="${k}" data-v="${v}" aria-pressed="${String(m[k])===String(v)}">${n}</button>`).join('')}</div>`;
  el.innerHTML=`<header><div><h1>${t('me')}</h1><p>${t('meHelp')}</p></div><button class="icon" data-x aria-label="${t('close')}">${I.close}</button></header>
  <div class="f" id="dkg"></div><div class="f" id="dcm"></div><div class="f" id="dag"></div>
  <div class="f"><h2>${t('meSex')}</h2>${seg('sex',[['h',t('meM')],['f',t('meF')]])}</div>${band?`<div class="f" id="dsrc"><h2>${t('meSrc')}</h2>${seg('src',[['',t('srcSteps')],['band','Band 10']])}</div>`:''}<div class="f" id="dlv"><h2>${t('meAct')}</h2><div class="lv" role="radiogroup">${LEVELS.map(([p],i)=>`<button data-g="steps" data-v="${p}" role="radio" aria-checked="${m.steps===p}"><strong>${t('lv'+i)}</strong><span>${t(i===0?'stepsMax':i===4?'stepsMin':'stepsN',{p:big(p)})}</span></button>`).join('')}</div></div><p class="eq" id="est" aria-live="polite"></p>
  <div class="foot" style="padding-top:18px"><button class="cta" id="ok2">${t('saveB')}</button></div>`;
  // le total du jour est masqué avant 18 ans : le choix de la source aussi
  const est=()=>{const b=linked(m),q=el.querySelector('#dsrc');if(q)q.style.display=m.age<18?'none':'';el.querySelector('#dlv').style.display=b?'none':'';
    el.querySelector('#est').innerHTML=(b?[t('estBand',{k:kcal(rest(m))}),band.synced?t('bandAt',{d:syncTxt()}):t('bandNone')]:[m.age>=18?t('estDay',{k:kcal(base(m))}):'',t('estRun')]).filter(Boolean).join('<br>')};est();
  dial(el.querySelector('#dkg'),{label:t('meKg'),unit:'kg',val:m.kg,min:30,max:200,step:.5,jump:1,maj:10,set:v=>{m.kg=v;est()}});
  dial(el.querySelector('#dcm'),{label:t('meCm'),unit:'cm',val:m.cm,min:120,max:220,step:1,jump:1,maj:10,set:v=>{m.cm=v;est()}});
  dial(el.querySelector('#dag'),{label:t('meAge'),unit:t('years'),val:m.age,min:15,max:90,step:1,jump:1,maj:10,set:v=>{m.age=v;est()}});
  on(el,'[data-g]',(d,b)=>{buzz();m[d.g]=d.g==='steps'?+d.v:d.v;el.querySelectorAll(`[data-g="${d.g}"]`).forEach(x=>x.setAttribute(d.g==='steps'?'aria-checked':'aria-pressed',x===b));est()});
  el.querySelector('#ok2').onclick=()=>{const first=!db.me;if(!m.src)delete m.src;db.me=m;save();buzz(14);stack.pop();if(first&&cur().v==='home')go({v:'kcal',d:today()});else render()}}
/* saisie d'un cardio : durée, puis vitesse ou distance ; l'autre est calculée */
function cardioEdit(el,c,{src,isNew,head,mlink,foot,put,wire,toPick}){
  let{m,k,v,by}=c.keep||{m:src?src.min:20,k:src?src.km||0:0,v:src?speed(src):0,by:'v'},view=by;
  const dist=!NODIST.includes(c.ex)||k>0,top=FOOT.includes(c.ex)?25:c.ex==='natation'?8:60;
  el.innerHTML=head+mlink+`<div class="f" id="dm"></div>${dist?`<div class="f"><div class="seg txt rf" style="padding:6px 20px 14px">${[['v',t('speed')],['k',t('dist')]].map(([a,n])=>`<button class="k" data-q="${a}">${n}</button>`).join('')}</div><div id="dq"></div></div>`:''}<p class="eq" aria-live="polite"></p>`+foot;
  const other=()=>{if(by==='v')k=Math.round(v*m/60*1000)/1000;else v=Math.round(k/m*600)/10};
  const up=()=>{const x={ex:c.ex,min:m,km:k},K=burn(x);el.querySelector('.eq').innerHTML=[dist&&(k||v)?view==='v'?t('eqK',{v:num(k)+' km'}):t('eqV',{v:num(v)+' km/h'}):dist?t('eqNone'):'',db.me?t('eqC',{k:kcal(K)}):''].filter(Boolean).join('<br>');
    el.querySelector('#go').textContent=t(isNew?'addV':'saveV',{v:`${m} min${k?`, ${num(k)} km`:''}`})};
  const show=()=>{el.querySelectorAll('[data-q]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.q===view));const b=el.querySelector('#dq');if(!b)return;
    view==='v'?dial(b,{unit:'km/h',val:v,max:top,step:.1,jump:.5,maj:10,set:n=>{v=n;by='v';other();up()}}):dial(b,{unit:'km',val:k,max:100,step:.1,jump:.5,maj:10,set:n=>{k=n;by='k';other();up()}})};
  dial(el.querySelector('#dm'),{label:t('duration'),unit:'min',val:m,min:1,max:180,step:1,jump:5,maj:10,set:n=>{m=n;other();up();if(view!==by)show()}});
  on(el,'[data-q]',d=>{buzz();view=d.q;show();up()});
  el.querySelector('#go').onclick=()=>put({ex:c.ex,min:m,km:k,...(src&&!isNew&&src.f?{f:src.f}:{})});
  show();up();wire();toPick(()=>({m,k,v,by}))}
