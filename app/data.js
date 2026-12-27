const TYPES={push:'Push',pull:'Pull',legs:'Legs',cardio:'Cardio'};
// matériel : pas de la règle, saut des boutons, maximum, précision affichée
const EQ={
 haltere:{step:1,jump:2,max:80,unit:'par haltère',maj:10,start:10},
 cote:{step:1.25,jump:2.5,max:150,unit:'par côté',maj:8,start:10},
 total:{step:1,jump:5,max:300,unit:'',maj:10,start:20},
 corps:{step:1,jump:5,max:100,unit:'de lest',maj:10,start:0}};
const CAT=[];
const add=(t,g,list)=>list.trim().split('\n').forEach(l=>{const[id,n,e]=l.trim().split('|');CAT.push({id,n,e:e||'total',t,g})});
add('push','Pectoraux',`dc-barre|Développé couché barre|cote
dc-halt|Développé couché haltères|haltere
di-halt|Développé incliné haltères|haltere
di-barre|Développé incliné barre|cote
chest|Chest press machine
ecarte|Écarté haltères|haltere
ecarte-p|Écarté poulie|cote
pec-deck|Pec deck
dips|Dips|corps
pompes|Pompes|corps`);
add('push','Épaules',`elev-lat|Élévation latérale|haltere
dm-halt|Développé militaire haltères|haltere
dm-barre|Développé militaire barre|cote
push-ep|Push épaules|cote
hammer-ep|Hammer Strength épaules|cote
oiseau|Oiseau haltères|haltere
elev-lat-p|Élévation latérale poulie|cote
elev-front|Élévation frontale|haltere`);
add('push','Triceps',`tri-corde|Extension poulie corde
tri-nuque|Extension nuque haltère
barre-front|Barre au front
kickback|Kickback|haltere`);
add('pull','Dos',`bucheron|Bûcheron|haltere
rowing|Rowing
tir-hor|Tirage horizontal
tir-ver-s|Tirage vertical prise serrée
tir-ver-l|Tirage vertical prise large
row-mach|Rowing machine
tractions|Tractions|corps
pullover|Pull-over poulie
sdt|Soulevé de terre|cote`);
add('pull','Biceps',`curl-2|Curl deux bras
curl-mil|Curl militaire|haltere
curl-mart|Curl marteau|haltere
curl-inc|Curl incliné|haltere
curl-pup|Curl pupitre
curl-poul|Curl poulie`);
add('pull','Trapèzes et arrière d’épaule',`face|Face pull
shrug|Shrugs|haltere`);
add('legs','Quadriceps',`squat|Squat|cote
presse|Presse à cuisses|cote
leg-ext|Leg extension
hack|Hack squat|cote
fentes|Fentes haltères|haltere
bulgare|Squat bulgare|haltere`);
add('legs','Ischios et fessiers',`rdl|Soulevé de terre roumain|cote
leg-curl|Leg curl
hip|Hip thrust|cote
abduc|Abducteurs
adduc|Adducteurs`);
add('legs','Mollets et abdos',`mol-deb|Mollets debout
mol-ass|Mollets assis
crunch|Crunch machine
rel-jambes|Relevé de jambes|corps`);
add('cardio','Machines',`tapis|Tapis de course
velo|Vélo
rameur|Rameur
ellip|Elliptique
escalier|Escalier`);
add('cardio','Sans machine',`course|Course dehors
corde|Corde à sauter
natation|Natation`);
const S=(n,r,...w)=>Array.from({length:n},(_,i)=>({r,w:w[Math.floor(i*w.length/n)]}));
