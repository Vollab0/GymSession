// Convertit les tracés de app/body.js en images vectorielles Android pour les widgets.
// À relancer si body.js change : node android/corps.mjs
import fs from 'fs';
const R=new URL('..',import.meta.url).pathname,B=new Function(fs.readFileSync(R+'app/body.js','utf8')+';return BODY')();
// Android n'accepte pas les drapeaux d'arc collés (« 0 01.24 ») : on sépare chaque nombre
const arcs=d=>d.replace(/a([^a-zA-Z]*)/g,(_,a)=>{const o=[],n=/^[\s,]*([-+]?(?:\d+\.?\d*|\.\d+))/,f=/^[\s,]*([01])/;
  while(a.trim()){const m=a.match([3,4].includes(o.length%7)?f:n);if(!m)throw Error('arc : '+a);o.push(m[1]);a=a.slice(m[0].length)}
  if(o.length%7)throw Error('arc incomplet');return'a'+o.join(' ')});
for(const s in B)for(const k in B[s])B[s][k]=arcs(B[s][k]);
// une marge de 22,5 autour du corps (648 x 1268) laisse la place au contour
const file=(name,x,paths)=>fs.writeFileSync(`${R}android/res/drawable/corps_${name}.xml`,`<?xml version="1.0" encoding="utf-8"?>
<!-- généré par corps.mjs ; tracés © 2022 ELABBASSI Hicham, licence MIT -->
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="173dp" android:height="328dp" android:viewportWidth="693" android:viewportHeight="1313"><group android:translateX="${22.5-x}" android:translateY="-61.5">
${paths}
</group></vector>
`);
for(const s of ['front','back']){
  const x=s==='front'?38:762,d=Object.values(B[s]).join(' '),line=w=>`<path android:strokeColor="#fff" android:strokeWidth="${w}" android:strokeLineJoin="round" android:pathData="${d}"/>`;
  file(s+'_contour',x,line(37));file(s+'_fond',x,line(26).replace('<path','<path android:fillColor="#fff"'));
  for(const k in B[s])file(`${s}_${k==='_'?'neutre':k}`,x,`<path android:fillColor="#fff" android:pathData="${B[s][k]}"/>`);
}
