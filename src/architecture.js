import {rock,pine,dome,ring} from './shapes.js'
const stone='#d6c9ac',ivory='#fff3da',ink='#304559',wood='#a56b40',leaf='#599444'
function generator(x,z){
 let n=((x+43)*15485863^(z+39)*32452843)>>>0
 return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
}
// Draw each property in its own frame. Positive local Z points to the street.
function local(q,a){
 const angle=a.face*Math.PI/2,c=Math.round(Math.cos(angle)),s=Math.round(Math.sin(angle))
 const x=(i,j)=>a.cx+c*i+s*j,z=(i,j)=>a.cz+c*j-s*i
 const b=(i,y,j,w,h,d,color,roll=0,g)=>q.b(x(i,j),y,z(i,j),w,h,d,color,0,angle,roll,g)
 const cyl=(i,y,j,w,h,color,taper)=>q.cyl(x(i,j),y,z(i,j),w,h,color,taper)
 const shade=(i,j,w,d)=>q.shadow(x(i,j),.043,z(i,j),c?w:d,c?d:w)
 return {b,cyl,shade,w:c?a.w:a.d,d:c?a.d:a.w}
}
function sapling(p,x,z,r,rand){
 const {b,cyl,shade}=p
 const color=['#377851','#558a35','#99b940','#427c41','#a4bb3f','#ce7736'][Math.floor(rand()*6)]
 cyl(x,.22*r,z,.072*r,.43*r,'#795337')
 shade(x,z,r*.84,r*.9)
 if(rand()<.34){
  for(let j=0;j<3;j++)b(x,(.43+j*.193)*r,z,(.62-.099*j)*r,.59*r,(.6-.08*j)*r,['#165d4a','#21734a','#459653'][j],0,pine)
 }else{
  b(x,.56*r,z,.61*r,.62*r,.63*r,color,rand(),rock)
  b(x-.07*r,.778*r,z+.077*r,.42*r,.401*r,.44*r,color,rand(),rock)
  b(x+.15*r,.62*r,z-.09*r,.396*r,.5*r,.43*r,color,rand(),rock)
 }
}
function gable(b,x,y,z,w,d,color){
 for(const i of [-1,1])b(x+i*w*.25,y+.111*w,z,w*.585,.062,d,color,-i*.415)
 b(x,y+.217*w,z,.06,.055,d+.02,color)
}
function bench(b,x,z){
 for(const i of [-1,1])b(x+i*.158,.115,z,.039,.17,.105,ink)
 b(x,.187,z,.46,.034,.147,wood)
 b(x,.248,z-.071,.46,.11,.026,wood)
}
function forest(p,a,rand){
 const {w,d,b}=p
 const density=.55+.24*Math.sin(a.x*.63+a.z*.36)+.2*Math.cos(a.z*.87-a.x*.23)
 const canopies=[]
 for(let i=0;i<Math.ceil(w*d*density*2.9);i++){
  const x=(rand()-.5)*(w-.48),z=(rand()-.5)*(d-.48),r=.55+rand()*.89
  if(canopies.some(t=>Math.hypot(t.x-x,t.z-z)<(r+t.r)*.28))continue
  canopies.push({x,z,r});sapling(p,x,z,r,rand)
 }
 for(let j=0;j<w*d*.83;j++){
  const r=.09+rand()*.26
  b((rand()-.5)*(w-.37),.086,(rand()-.5)*(d-.4),r,.62*r,r*1.21,rand()<.76?'#83af3f':'#a49f87',rand(),rock)
 }
}
function house(p,rand,shop,name){
 const {w,d,b,cyl,shade}=p
 const paint=['#eac689','#f9edce','#b8ded2','#edad8c','#fbe899','#bdd1da','#f0d6c8'][Math.floor(rand()*7)]
 const roof=['#ad492f','#584c54','#ce6333','#42586a','#984037','#8b6249'][Math.floor(rand()*6)]
 const trim=['#166670','#3278ad','#d54939','#44885d','#96568d'][Math.floor(rand()*5)]
 const width=Math.min(w*.69,shop?1.65:1.04)*(.8+.2*rand())
 const depth=Math.min(d*.59,.71+.26*rand())
 const low=d<1.5,h=(low?.405:.47)+(rand()<.35?.394:0)+rand()*.08
 const x=shop?0:(rand()-.5)*(w-width)*.39,z=low?-.049:d*.5-depth*.5-.39-rand()*.17
 const front=z+depth*.5
 b(0,.014,0,w-.041,.038,d-.04,shop?'#bcb7a6':rand()>.47?'#aec775':'#98b764')
 b(0,.036,d/2-.042,w-.012,.039,.113,stone)
 b(x,.05,(front+d*.5)/2,shop?width:.184,.032,d*.5-front+.16,'#e1d5b9')
 shade(x,z,width+.46,depth+.4)
 b(x,h/2+.034,z,width,h,depth,paint)
 b(x,.093,z,width+.022,.105,depth+.019,'#98755a')
 b(x,.221,front+.006,.171,.318,.048,trim)
 b(x,.238,front+.035,.113,.185,.009,ink)
 for(const i of [-1,1]){
  for(let j=0;j<(h>.72?2:1);j++){
   const y=.304+j*.383
   b(x+i*width*.315,y,front+.01,width*.254,.217,.032,ivory)
   b(x+i*width*.315,y,front+.029,width*.201,.172,.014,'#3d6074')
   b(x+i*width*.315,y,front+.041,.016,.176,.011,ivory)
   b(x+width*.5*i,y,z,.022,.171,depth*.34,ink)
   b(x+width*.252*i,y,z-depth*.5,width*.197,.158,.022,ivory)
   b(x+width*.252*i,y,z-depth*.5-.015,width*.152,.134,.016,ink)
  }
 }
 if(shop){
  b(x,h+.056,z,width+.12,.102,depth+.115,trim)
  b(x,h+.117,z,width-.08,.05,depth-.11,'#aaa899')
  if(name.startsWith('Padaria')||name.startsWith('Armazém')){
   gable(b,x,h+.155,z,width+.138,depth+.134,name.startsWith('Padaria')?'#b25b32':'#405464')
   b(x+.28,h+.303,z-.108,.146,.383,.151,'#8d6657')
   b(x+.28,h+.501,z-.108,.19,.052,.18,stone)
  }else if(name.startsWith('Livraria')){
   for(let i=-1;i<=1;i++)b(x+i*.359,h+.155,z,.298,.051,.476,'#326087')
  }else b(x,h+.172,z-.116,.304,.118,.212,ink)
  b(x,.459,front+.069,width+.05,.071,.254,trim)
  for(let j=-4;j<=4;j++)b(x+width*j/9,.404,front+.195,width/9,.1,.039,j%2?trim:ivory)
  if(name.startsWith('Farmácia')){
   b(x,h+.26,front,.094,.331,.07,'!#3aff8d')
   b(x,h+.26,front,.304,.085,.078,'!#3aff8d')
  }else{
   b(x,h+.224,front,.605,.201,.059,trim)
   for(let i=-2;i<=2;i++)b(x+i*.092,h+.221,front+.035,.054,.044+rand()*.09,.018,ivory)
  }
  if(name.startsWith('Café')){
   for(const i of [-1,1]){
    const pos=i*w*.362
    cyl(pos,.205,d/2-.286,.04,.331,ink)
    cyl(pos,.243,d/2-.286,.297,.046,wood)
    b(pos,.55,d/2-.286,.496,.171,.496,'#ffbd41',0,dome)
    cyl(pos,.39,d/2-.286,.024,.251,ink)
   }
  }else if(name.startsWith('Floricultura')){
   for(const side of [-1,1])for(let i=0;i<3;i++){
    const pos=side*(.474+.17*i)
    cyl(pos,.137,d/2-.24,.126,.186,'#b35c3b',true)
    b(pos,.264,d/2-.24,.203,.197,.213,['#ffdf5c','#f68689','#a892ff'][i],0,rock)
   }
  }else if(name.startsWith('Oficina')){
   b(x,.246,front+.05,.87,.376,.056,'#5c7285')
   for(let i=0;i<5;i++)b(x,.135+.062*i,front+.084,.852,.017,.018,'#acc1c3')
   for(let i=0;i<3;i++)cyl(-w*.37,.097+.107*i,d/2-.281,.231,.1,ink)
  }else if(!low)bench(b,-w*.355,d/2-.251)
 }else{
  if(rand()<.72){
   gable(b,x,h+.048,z,width+.121,depth+.119,roof)
   b(x-width*.23,h+.101,z-.118,.116,.32,.132,'#aa6843')
   b(x-width*.23,h+.27,z-.118,.14,.048,.148,ivory)
  }else{
   b(x,h+.068,z,width+.082,.082,depth+.131,ivory)
   b(x,h+.121,z,width+.037,.052,depth+.073,roof)
   cyl(x+.12,h+.211,z-.12,.187,.159,'#4287b2')
  }
  if(!low&&w>1){
   b(x,.399,front+.117,width*.65,.043,.298,roof)
   for(const i of [-1,1])cyl(x+i*width*.26,.21,front+.211,.031,.355,ivory)
   if(rand()<.54){
    b(x,.246,z-depth*.61,width*.7,.43,.375,paint)
    b(x,.472,z-depth*.634,width*.797,.058,.439,roof)
   }
   sapling(p,-w*.328,-d*.32,.66+rand()*.45,rand)
   b(w*.385,.044,.059,.27,.027,d-.195,'#bbba99')
   if(rand()<.71){
    b(w*.385,.146,d*.138,.193,.151,.389,trim)
    b(w*.385,.237,d*.138,.167,.082,.228,ink)
    b(w*.385,.29,d*.138,.165,.026,.164,trim)
   }
  }
  for(const i of [-1,1])b(i*(w*.5-.044),.122,0,.067,.195,d-.17,rand()<.5?leaf:wood)
  for(const i of [-1,1])b(i*w*.317,.144,d*.5-.191,w*.198,.163,.121,leaf,0,rock)
 }
}
function landmark(p,kind,rand){
 const {b,cyl,w,d,shade}=p
 b(0,.012,0,w-.041,.044,d-.05,'#97b867')
 b(0,.036,d/2-.054,w,.04,.152,stone)
 b(0,.043,0,.37,.03,d,stone)
 b(0,.045,0,w,.032,.305,stone)
 if(kind==='park'||kind==='plaza'){
  cyl(0,.044,0,.91,.076,stone)
  if(kind==='plaza'){
   b(0,.14,0,.539,.164,.539,'#9e9b88')
   b(0,.29,0,.347,.209,.347,ivory)
   cyl(0,.664,0,.21,.66,'#4c786d',true)
   b(0,1.056,0,.29,.262,.29,'#e3ba52',.25,rock)
  }else{
   cyl(0,.12,0,.768,.106,ivory);cyl(0,.182,0,.659,.055,'#43cde5')
   cyl(0,.279,0,.1,.27,stone);cyl(0,.417,0,.38,.052,ivory)
   cyl(0,.492,0,.031,.139,'#87f0ff')
  }
  for(const i of [-1,1]){
   bench(b,i*w*.279,.29)
   for(const j of [-1,1])sapling(p,(w*.5-.356)*i,(d*.5-.325)*j,.82+rand()*.35,rand)
  }
 }else if(kind==='skate'){
  b(0,.049,0,2.7,.065,2.34,'#aababb')
  for(const i of [-1,1]){
   for(let j=0;j<8;j++){
    const u=j/7,h=.51*u*u+.04
    b(i*(.77+.071*j),.08+h*.5,-.22,.089,h,1.39,'#70899c')
    b(i*(.77+.071*j),.083+h,-.22,.111,.027,1.41,'#cfdbdf',i*Math.atan(1.95*u))
   }
   b(i*1.29,.656,-.22,.061,.051,1.509,'#f57823')
   b(i*.381,.161,.617,.042,.201,.042,ink)
  }
  b(0,.272,.617,.874,.039,.039,ink)
  b(-.21,.146,-.262,.477,.16,.298,'#f3aa32')
  bench(b,.74,1.179)
 }else if(kind==='court'){
  b(0,.047,0,2.583,.041,1.88,'#398883')
  for(const i of [-1,1]){
   b(i*1.201,.072,0,.022,.014,1.682,ivory)
   b(0,.072,i*.84,2.4,.014,.022,ivory)
   b(i*.98,.072,0,.441,.012,.543,'#da8054')
   cyl(i*1.241,.416,0,.042,.681,ink)
   b(i*1.22,.735,0,.031,.25,.412,ivory)
   b(i*1.097,.644,0,.185,.14,.185,'#ff632d',0,ring)
  }
  b(0,.072,0,.024,.019,1.68,ivory)
  cyl(0,.077,0,.506,.014,ivory);cyl(0,.086,0,.454,.014,'#398883')
  bench(b,.55,1.037)
 }else if(kind==='chapel'){
  shade(0,0,1.8,1.7)
  b(0,.476,-.185,1.194,.86,1.041,'#ffe4b9')
  gable(b,0,.91,-.185,1.31,1.12,'#9c4230')
  b(.323,.884,.224,.414,1.713,.381,ivory)
  b(.323,1.355,.426,.193,.35,.028,ink)
  b(.323,1.918,.214,.761,.566,.761,'#3f715f',0,pine)
  b(.323,2.252,.219,.039,.318,.039,ink);b(.323,2.281,.219,.222,.029,.035,ink)
  b(-.124,.326,.35,.333,.569,.076,wood)
  b(-.124,.049,.621,.34,.042,.791,stone)
  sapling(p,-.985,.381,1.078,rand)
 }else{
  const museum=kind==='museum',color=museum?'#bf724a':'#efca84'
  shade(0,-.18,2.7,1.66)
  b(0,.612,-.223,2.163,1.112,1.218,color)
  for(const side of [-1,1])for(let i=0;i<2;i++){
   const y=.369+i*.547
   for(let j=-3;j<=3;j++)b(j*.29,y,-.223+side*.62,.18,.321,.034,ink)
   for(let j=-1;j<=1;j++)b(side*1.085,y,j*.322-.223,.036,.321,.186,ink)
  }
  b(0,.621,-.223,2.23,.058,1.269,ivory)
  b(0,.099,-.223,2.25,.137,1.298,stone)
  b(0,1.193,-.167,2.329,.112,1.461,ivory)
  b(0,.601,.395,.403,1.126,.04,'#325979')
  for(let j=-2;j<=2;j++){
   cyl(j*.324,.627,.604,.126,1.076,ivory)
   cyl(j*.324,1.107,.604,.176,.088,stone)
  }
  for(let i=0;i<4;i++)b(0,.067+i*.044,.98-i*.09,1.69,.064,.18,ivory)
  b(0,1.213,.579,1.844,.126,.382,ivory)
  if(museum){
   cyl(0,1.317,-.219,1.12,.158,stone)
   b(0,1.397,-.219,1.041,.596,1.041,'#44948e',0,dome)
   cyl(0,1.996,-.219,.101,.131,'#e0b253')
  }else{
   gable(b,0,1.283,.507,1.88,.55,'#4c7979')
   b(0,1.372,.651,.925,.24,.216,ivory)
   cyl(.941,1.657,-.558,.027,1.029,ink)
   b(1.143,2.015,-.577,.122,.124,.018,'#ffdf55',.78)
   b(1.137,2.026,-.558,.378,.238,.032,'#258947')
   b(1.143,2.015,-.539,.122,.124,.018,'#ffdf55',.78)
  }
  for(const i of [-1,1])sapling(p,i*1.19,.99,.774,rand)
 }
}
export function drawProperty(q,a){
 const rand=generator(a.x,a.z),p=local(q,a)
 if(a.kind==='trees')forest(p,a,rand)
 else if(['home','house','shop'].includes(a.kind))house(p,rand,a.kind==='shop',a.name)
 else landmark(p,a.kind,rand)
}
export function farm(q){
 const {b,cyl}=q
 const fence=(x,z,n,along)=>{
  for(let i=0;i<=n;i++)b(x+(along?i*.39:0),.179,z+(along?0:i*.39),.045,.364,.045,wood)
  for(const y of [.145,.29])b(x+(along?n*.195:0),y,z+(along?0:n*.195),along?n*.39:.034,.035,along?.034:n*.39,wood)
 }
 b(-16.12,.011,0,9.076,.045,4.593,'#b6bb68')
 fence(-20.54,-2.25,23,true);fence(-20.54,2.25,13,true);fence(-14.3,2.25,7,true)
 for(const x of [-20.54,-11.58])fence(x,-2.25,11,false)
 b(-14.885,.045,1.391,.716,.029,2.589,'#d4b680')
 b(-14.433,.049,.342,3.378,.032,.677,'#d4b680')
 for(let j=0;j<3;j++){
  const x=-19.464+j*1.531
  b(x,.057,0,1.391,.051,4.018,'#96673b')
  for(let i=-4;i<=4;i++)b(x+i*.149,.153,0,.095,.153,3.864,['#d9aa38','#779d32','#bd7433'][j])
 }
 const barn=-15
 b(barn,.604,-.881,1.676,1.112,1.472,'#bc4737')
 gable(local(q,{cx:barn,cz:-.881,face:0,w:2,d:2}).b,0,1.165,0,1.911,1.622,'#62474a')
 for(let i=0;i<6;i++)b(barn,1.195+.064*i,-.881,1.65-i*.273,.072,1.45,'#bc4737')
 b(barn,1.319,-.148,.331,.25,.046,ivory)
 b(barn,1.319,-.12,.255,.176,.029,ink)
 for(const i of [-1,1]){
  b(barn+i*.205,.472,-.13,.394,.829,.05,'#713e30')
  b(barn+i*.205,.477,-.093,.042,.842,.026,ivory,0,0,i*.449)
  b(barn+i*.428,.488,-.092,.05,.931,.048,ivory)
 }
 b(barn,.957,-.106,.901,.071,.058,ivory)
 for(const x of [-13.51,-12.574]){
  cyl(x,.757,-1.154,.803,1.414,'#b0bcc2')
  b(x,1.471,-1.154,.835,.309,.835,'#ebddbe',0,0,0,dome)
  for(let j=0;j<4;j++)cyl(x,.257+.337*j,-1.154,.834,.041,ink)
 }
 const cottage=local(q,{cx:-12.971,cz:1.349,w:2.11,d:1.573,face:2})
 house(cottage,generator(99,47),false,'')
 b(-15.769,.231,.993,.299,.28,.569,'#25894b')
 b(-15.769,.467,.866,.357,.22,.266,ink)
 b(-15.769,.591,.866,.395,.059,.301,'#ffb521')
 for(const i of [-1,1])for(const j of [-1,1])b(-15.769+i*.194,.197,.99+j*.201,.271,.122,.271,'#28333a',0,0,Math.PI/2,rock)
}
