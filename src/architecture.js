import * as T from 'three'
import {cropStress} from './systems.js'
import {pasture,trees} from './pasture.js'
import {cowshed} from './stable.js'
import {farmland,farmLot} from './land.js'
import {batch} from './models.js'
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
 const trunk=(i,j)=>i==null?q.trunk?.():q.trunk?.(x(i,j),z(i,j))
 return {b,cyl,shade,trunk,w:c?a.w:a.d,d:c?a.d:a.w}
}
function sapling(p,x,z,r,rand,fruit=false){
 const {b,cyl,shade}=p
 p.trunk(x,z)
 const color=['#377851','#558a35','#99b940','#427c41','#a4bb3f','#ce7736'][Math.floor(rand()*6)]
 cyl(x,.22*r,z,.072*r,.43*r,'#795337')
 shade(x,z,r*.84,r*.9)
 if(rand()<.34&&!fruit){
  for(let j=0;j<3;j++)b(x,(.43+j*.193)*r,z,(.62-.099*j)*r,.59*r,(.6-.08*j)*r,['#165d4a','#21734a','#459653'][j],0,pine)
 }else{
  b(x,.56*r,z,.61*r,.62*r,.63*r,color,rand(),rock)
  b(x-.07*r,.778*r,z+.077*r,.42*r,.401*r,.44*r,color,rand(),rock)
  b(x+.15*r,.62*r,z-.09*r,.396*r,.5*r,.43*r,color,rand(),rock)
 }
 p.trunk()
}
function gable(b,x,y,z,w,d,color){
 for(const i of [-1,1])b(x+i*w*.25,y+.111*w,z,w*.585,.062,d,color,-i*.415)
 b(x,y+.217*w,z,.06,.055,d+.02,color)
}
function bench(b,x,z){
 for(const i of [-1,1])b(x+i*.118,.081,z,.027,.094,.076,ink)
 b(x,.117,z,.308,.022,.098,wood)
 b(x,.157,z-.045,.308,.076,.019,wood)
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
function parkedCar(b,x,z,paint){
 b(x,.144,z,.198,.086,.486,paint)
 b(x,.185,z-.018,.175,.075,.293,ink)
 b(x,.228,z-.028,.168,.019,.216,paint)
 for(const side of [-1,1]){
  for(const axle of [-1,1])b(x+side*.092,.111,z+axle*.15,.026,.085,.088,'#242638')
  b(x+side*.062,.145,z+.245,.046,.026,.012,ivory)
  b(x+side*.062,.144,z-.245,.052,.025,.012,'#dd5438')
 }
}
function backyard(p,rand,shop,trim){
 const {w,d,b,cyl}=p
 const back=-d*.5+.764,kind=Math.floor(rand()*3)
 if(shop){
  // Deliveries and customer parking share an entrance on the street side.
  b(0,.048,-d*.184,w-.36,.033,d*.514,'#818681')
  b(w*.37,.048,d*.246,.663,.034,d*.48,'#818681')
  for(let i=-3;i<=3;i++){
   b(.43*i,.07,back,.024,.013,.75,ivory)
   if(i===3||rand()<.42)continue
   const x=i*.43+.211
   parkedCar(b,x,back,i%2?ivory:trim)
  }
  for(const i of [-1,1])sapling(p,i*(w/2-.489),back,.85+rand()*.48,rand)
  b(0,.124,-d/2+.066,w-.1,.209,.118,leaf)
 }else{
  b(0,.131,-d/2+.062,w-.12,.209,.101,leaf)
  b(w*.385,.266,back,.739,.442,.927,'#e1c399')
  b(w*.385,.505,back,.79,.056,.986,'#795245')
  b(w*.385,.235,back+.47,.54,.362,.034,'#634f47')
  sapling(p,-w*.365,d*.011,.93+rand()*.55,rand)
  if(kind===0){
   b(-.15,.064,back,1.4,.078,.944,ivory)
   b(-.15,.109,back,1.243,.021,.806,'#44bcd9')
   b(-.35,.124,back,.268,.016,.24,'#ffca5c',0,ring)
   for(let i=0;i<2;i++)b(.763,.12,back+(i-.5)*.376,.391,.082,.17,ivory)
  }else if(kind===1){
   for(let i=0;i<3;i++){
    b(-.068,.093,back-.399+i*.362,1.454,.104,.258,'#93623a')
    for(let j=0;j<6;j++)b(-.67+j*.236,.207,back-.399+i*.362,.209,.193,.229,i===1?'#578430':'#99b946',rand(),rock)
   }
  }else{
   for(const i of [-1,1])sapling(p,i*.591,back+rand()*.375,1.11+rand()*.41,rand)
   bench(b,-.374,-.093)
  }
 }
}
function house(p,rand,shop,name){
 const {w,d,b,cyl,shade}=p
 const paint=['#eac689','#f9edce','#b8ded2','#edad8c','#fbe899','#bdd1da','#f0d6c8'][Math.floor(rand()*7)]
 const roof=['#ad492f','#584c54','#ce6333','#42586a','#984037','#8b6249'][Math.floor(rand()*6)]
 const trim=['#166670','#3278ad','#d54939','#44885d','#96568d'][Math.floor(rand()*5)]
 const width=Math.min(w*.69,shop?2.31:1.58)*(.8+.2*rand())
 const depth=Math.min(d*.59,.98+.35*rand())
 const low=d<1.5,h=(low?.36:shop?.48:.411)+(rand()<.35?.36:0)+rand()*.044
 const x=shop?0:(rand()-.5)*(w-width)*.31,z=low?-.049:d*.5-depth*.5-.664-rand()*.321
 const front=z+depth*.5
 b(0,.014,0,w-.041,.038,d-.04,shop?'#bcb7a6':rand()>.47?'#aec775':'#98b764')
 b(0,.036,d/2-.042,w-.012,.039,.113,stone)
 b(x,.05,(front+d*.5)/2,shop?width:.184,.032,d*.5-front+.16,'#e1d5b9')
 shade(x,z,width+.46,depth+.4)
 if(!low)backyard(p,rand,shop,trim)
 b(x,h/2+.034,z,width,h,depth,paint)
 b(x,.093,z,width+.022,.105,depth+.019,'#98755a')
 b(x,.185,front+.006,.151,.27,.042,trim)
 b(x,.221,front+.031,.095,.139,.009,ink)
 for(const i of [-1,1]){
  for(let j=0;j<(h>.72?2:1);j++){
   const y=.246+j*.354
   b(x+i*width*.315,y,front+.01,width*.254,.177,.032,ivory)
   b(x+i*width*.315,y,front+.029,width*.201,.139,.014,'#3d6074')
   b(x+i*width*.315,y,front+.041,.016,.141,.011,ivory)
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
    cyl(pos,.113,d/2-.286,.025,.124,ink)
    cyl(pos,.164,d/2-.286,.225,.028,wood)
    b(pos,.392,d/2-.286,.423,.127,.423,'#ffbd41',0,dome)
    cyl(pos,.28,d/2-.286,.017,.228,ink)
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
   b(x,.355,front+.117,width*.65,.043,.298,roof)
   for(const i of [-1,1])cyl(x+i*width*.26,.19,front+.211,.031,.32,ivory)
   if(rand()<.54){
    b(x,.246,z-depth*.61,width*.7,.43,.375,paint)
    b(x,.472,z-depth*.634,width*.797,.058,.439,roof)
   }
   sapling(p,-w*.328,-d*.32,.66+rand()*.45,rand)
   b(w*.385,.044,.059,.48,.027,d-.195,'#bbba99')
   if(rand()<.71)parkedCar(b,w*.385,d*.138,trim)
  }
  for(const i of [-1,1])b(i*(w*.5-.044),.122,0,.067,.195,d-.17,rand()<.5?leaf:wood)
  for(const i of [-1,1])b(i*w*.262,.144,d*.5-.191,w*.117,.163,.121,leaf,0,rock)
 }
}
function landmark(p,kind,rand){
 const {b,cyl,w,d,shade}=p
 b(0,.012,0,w-.041,.044,d-.05,'#97b867')
 b(0,.036,d/2-.054,w,.04,.152,stone)
 b(0,.043,0,.37,.03,d,stone)
 b(0,.045,0,w,.032,.305,stone)
 if(w>=4&&d>=4)for(const side of [-1,1]){
  const edge=side*(w*.5-.41)
  for(const z of [-d*.251,d*.26])sapling(p,edge,z,1.06+rand()*.42,rand)
  b(side*w*.28,.151,-d*.5+.201,w*.399,.238,.218,leaf)
  bench(b,side*w*.283,d*.5-.37)
 }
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
  b(-.124,.238,.35,.296,.387,.076,wood)
  b(-.124,.238,.392,.014,.379,.014,ink)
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
// Local coordinates let us scale a whole deed around its own centre.
export function propertyModel(a,preview=false){
 const q=batch()
 if(preview){
  q.b(0,-.109,0,a.w,.18,a.d,'#936546')
  q.b(0,-.026,0,a.w,.05,a.d,'#88b955')
 }
 q.at(-a.cx,0,-a.cz)
 drawProperty(q,a)
 const item=q.done()
 if(!preview)item.position.set(a.cx,0,a.cz)
 return item
}
export function farm(world,models){
 const root=new T.Group(),scene=new T.Group(),q=batch()
 root.position.set(farmLot.cx,0,farmLot.cz)
 scene.position.copy(root.position).negate()
 root.add(scene)
 world.add(root)
 models.set(farmLot.k,root)
 const plots=[]
 const {b,cyl}=q,rand=generator(27,63)
 const left=farmland.x-.39,right=left+farmland.w-.22,top=farmland.z-.39,bottom=top+farmland.d-.22
 const fence=(x,z,len,along)=>{
  const n=Math.ceil(len/.53)
  for(let i=0;i<=n;i++)b(x+(along?len*i/n:0),.119,z+(along?0:len*i/n),.041,.234,.041,wood)
  for(const y of [.095,.191])b(x+(along?len/2:0),y,z+(along?0:len/2),along?len:.036,.038,along?.036:len,wood)
 }
 b((left+right)/2,.003,(top+bottom)/2,right-left,.023,bottom-top,'#afb957')
 fence(left,top,right-left,true);fence(left,bottom,-2-left,true);fence(-.59,bottom,right+.59,true)
 for(const x of [left,right])fence(x,top,bottom-top,false)
 // Entrance, barnyard and the service lane between the fields.
 b(-1.3,.026,-6.524,1.124,.023,4.27,'#d1ad78')
 b(-.616,.027,-8.16,4.958,.023,3.508,'#c29964')
 b(2.22,.027,-11.27,.678,.024,13.164,'#caa268')
 b(2.59,.026,-10.25,20.18,.023,.574,'#d6b17a')
 b(.44,.032,-4.884,3.48,.027,.38,'#dec28b')
 for(const i of [-1,1]){
  b(-1.3+i*.717,.231,-4.66,.115,.462,.115,'#70452c')
  b(-1.3+i*.717,.478,-4.66,.145,.071,.145,ivory)
 }
 function field(x,z,w,d,c,light,along=false){
  const rows=batch(),n=Math.floor((along?d:w)/.19),len=((along?w:d)-.14)/6
  b(x,.034,z,w,.045,d,'#915835')
  const stalks=[]
  for(let i=0;i<n;i++)for(let j=0;j<6;j++){
   const across=((i+.5)/n-.5)*(along?d:w),offset=((j+.5)/6-.5)*((along?w:d)-.14)
   const h=.094+rand()*.124
   rows.b(x+(along?offset:across),.059+h/2,z+(along?across:offset),along?len:.13,h,along?.13:len,i%5?c:light)
   stalks.push({h,loss:.38*rand()+.24*Math.sin(i*.6+j*.84),dry:new T.Color(rand()<.68?'#c19359':'#f0c97d')})
  }
  const patch=rows.done(),mesh=patch.children[0]
  patch.name='Lavoura '+plots.length
  scene.add(patch)
  const colors=mesh.instanceColor.array.slice(),tint=new T.Color()
  let last=-1
  plots.push(stress=>{
   stress=Math.round(stress*48)/48
   if(stress===last)return
   last=stress
   const m=mesh.instanceMatrix.array
   stalks.forEach(({h,loss,dry},i)=>{
    const fade=T.MathUtils.smoothstep(stress*1.54-loss,0,1)
    const size=h*(1-.87*fade)
    m[i*16+5]=size;m[i*16+13]=.059+size/2
    m[i*16+(along?0:10)]=len*(1-.6*fade)
    mesh.setColorAt(i,tint.fromArray(colors,3*i).lerp(dry,fade))
   })
   mesh.instanceColor.needsUpdate=mesh.instanceMatrix.needsUpdate=true
  })
 }
 field(-4.974,-14.24,4.13,6.95,'#daa53c','#f0c855')
 field(-.521,-14.24,4.1,6.95,'#669638','#91b543',true)
 field(5.368,-14.24,5.19,6.95,'#bf732f','#e1a441')
 field(10.621,-14.24,4.665,6.95,'#85a838','#acbe59')
 field(-5.084,-7.319,3.766,4.7,'#79962c','#aac740')
 field(5.135,-7.319,4.744,4.7,'#e0b241','#fbda77',true)
 // Pasture, fruit trees, a trough and small piebald cattle.
 fence(7.876,-9.72,5.43,true)
 fence(7.876,-9.72,5.05,false)
 b(10.542,.028,-7.261,5.15,.022,4.73,'#90b346')
 const yard=local(q,{cx:0,cz:0,w:21,d:14,face:0})
 for(const [x,z] of [...trees,[-2.76,-5.31],[1.598,-5.58],[-6.85,-9.71]]){
  sapling(yard,x,z,1.15+rand()*.42,rand,x>8)
 }
 b(8.46,.088,-6.97,.28,.106,.795,'#7d6445')
 b(8.46,.144,-6.97,.21,.015,.734,'#6bbdce')
 const herd=pasture(generator),call=cowshed(q,scene)
 const cows=herd(0,0).map((a,i)=>{
  const cow=new T.Group(),neck=new T.Group(),torso=batch(),head=batch(),legs=[]
  cow.name='Vaca '+i;neck.name='Cabeça'
  cow.scale.setScalar(.49)
  const shadow=batch()
  shadow.shadow(0,.039,0,.764,.434)
  cow.add(shadow.done())
  torso.round(0,.282,0,.421,.214,.217,ivory)
  torso.b(-.062,.31,0,.173,.154,.221,'#463832')
  torso.b(-.226,.226,0,.026,.214,.027,ink,0,0,-.13)
  head.round(.079,.008,0,.183,.166,.169,'#483732')
  head.round(.163,-.046,0,.074,.087,.142,'#f3b28d')
  for(const sign of [-1,1]){
   head.b(.106,.023,.084*sign,.029,.03,.013,ivory)
   head.b(.019,.081,.09*sign,.082,.03,.084,'#332935',sign*.44)
   head.b(.206,-.031,.027*sign,.013,.022,.019,'#8d615a')
   for(const j of [-1,1]){
    const leg=batch()
    leg.b(0,-.096,0,.052,.177,.051,ivory)
    leg.b(0,-.183,0,.056,.038,.055,ink)
    const part=leg.done()
    part.position.set(j*.131,.239,sign*.072)
    cow.add(part);legs.push(part)
   }
  }
  neck.position.set(.172,.3,0);neck.add(head.done())
  const body=torso.done()
  cow.add(body,neck);cow.traverse(m=>m.castShadow=false);scene.add(cow)
  return t=>{
   const {x,z,yaw,walk,stride,graze,rest}=a
   const breath=Math.cos(t*(1.6+i*.06)+i*3)
   const lift=walk*.009*Math.cos(2*stride)+breath*.004-rest*.129
   cow.position.set(x,.022+.02*rest,z)
   cow.rotation.y=yaw
   body.position.y=lift
   body.rotation.x=walk*.035*Math.sin(stride)
   neck.position.y=.3+lift-.024*graze
   neck.rotation.z=-.075-graze*(.99+.113*Math.cos(t*3+i))-.31*rest+.049*breath
   neck.rotation.y=.13*Math.cos(t*1.4+i)+rest*(i%2?-1:1)*1.3
   legs.forEach((leg,j)=>{
    leg.position.y=.239+lift
    leg.rotation.z=(j===0||j===3?1:-1)*.356*walk*Math.sin(stride)+(j%2?1:-1)*rest*1.39
   })
  }
 })
 // A farmhouse faces the gravel driveway. The barn and silos sit behind it.
 house(local(q,{cx:.536,cz:-5.638,w:2.156,d:1.494,face:0}),generator(99,47),false,'')
 q.at(13.61,0,-7.32,1)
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
 q.at()
 for(const [x,z] of [[-2.68,-8.65],[-2.72,-8.046],[-2.21,-8.105]]){
  b(x,.208,z,.44,.33,.355,'#e2aa43')
  for(const i of [-1,1])b(x+i*.127,.216,z,.038,.332,.362,'#fff5bf')
 }
 const tractor=-2.432
 b(tractor,.249,-6.911,.336,.287,.657,'#26924b')
 b(tractor,.449,-7.059,.336,.24,.32,ink)
 b(tractor,.602,-7.059,.411,.065,.42,'#ffb521')
 for(const i of [-1,1])for(const j of [-1,1]){
  const r=j<0?.364:.249
  b(tractor+i*.199,.05+r/2,-6.911+j*.225,r,.111,r,'#253543',0,0,Math.PI/2,rock)
  b(tractor+i*.216,.05+r/2,-6.911+j*.225,.087,r*.61,r*.61,'#ffd965')
 }
 scene.add(q.done())
 const update=(s,t)=>{
  root.visible=!s.land.plots[farmLot.k]
  if(!root.visible){update.herd=[];update.farmer=null;return}
  cropStress(s).forEach((stress,i)=>plots[i](stress))
  update.herd=herd(s.time,t)
  update.farmer=call(s.time)
  for(const cow of cows)cow(t)
 }
 return update
}
