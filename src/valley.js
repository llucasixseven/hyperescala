import {homes} from './district.js'
import {sceneryVisibility} from './visibility.js'
import {terrain,stream,height} from './terrain.js'
import {shrub,pine,rock,silo,dome,pipe} from './shapes.js'
import {batch} from './models.js'
import {townscape} from './townscape.js'
import {traffic} from './traffic.js'
export function valley(scene){
 let seed=2302
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const choose=a=>a[Math.floor(rand()*a.length)]
 const p=batch(),{b,cyl}=p,road='#58606a',steel='#425367',edge='#c3c5b1',paint='#fbf2c8',dark='#344356',stones=['#889590','#a0a99d','#748584']
 const river=stream,trees=batch()
 const {riverMesh,glints,guideMesh,turf}=terrain(scene,p,rand)
 const city=townscape(scene,p)
 // Historic square at the end of town, and farm plots on the far bank.
 p.round(21.65,.008,0,3.66,.07,3.95,'#c6b791')
 p.round(21.47,.518,-.41,1.43,1,1.933,'#ffeac2')
 for(const i of [-1,1]){
  b(21.47+i*.382,1.16,-.41,.877,.101,2.051,'#b44b31',0,0,-.46*i)
  for(let j=0;j<4;j++)p.round(21.47+i*.713,.628,-1.06+j*.411,.051,.446,.131,'#2a525c')
 }
 p.round(21.46,.954,.497,.611,1.887,.604,'#fff5cf')
 for(const y of [.942,1.772])b(21.46,y,.497,.685,.076,.677,'#d69344')
 p.round(21.46,.388,.809,.336,.691,.042,'#704430')
 p.round(21.46,1.451,.809,.298,.392,.042,dark)
 b(21.46,2.12,.497,.946,.623,.946,'#9d3927',0,.77,0,pine)
 b(21.46,2.5,.497,.047,.38,.047,dark)
 b(21.46,2.55,.497,.226,.046,.047,dark)
 for(const x of [20.48,22.86])for(const z of [-1.42,.03,1.37]){
  cyl(x,.351,z,.109,.633,'#7e4e32')
  b(x,.836,z,.633,.708,.615,'#71993a',.23,x,.39,rock)
 }
 for(let j=0;j<3;j++){
  const x=-12.15+1.58*j
  p.round(x,.009,0,1.466,.056,4.18,'#a87941')
  for(let i=-3;i<=3;i++){
   const color=['#e7b73f','#8ead3c','#cf9731'][j]
   p.round(x+i*.194,.135,0,.136,.203,3.98,color)
  }
 }
 function bush(x,y,z,r){
 const c=choose(['#619a28','#559642','#81a731','#377b42'])
 trees.at()
 trees.shadow(x,y+.01,z,r*1.6,r*1.45)
 trees.b(x,y+r*.22,z,r,r*.79,r*.83,c,0,rand()*5,0,rock)
 trees.b(x+r*.4,y+r*.14,z+.04,r*.61,r*.62,r*.67,'#92be43',0,rand(),0,shrub)
 }
 function tree(x,y,z,s=1){
 const {b,at,shadow}=trees
 at(x,y,z,s)
 shadow(0,.016,0,.91,.79)
 b(0,.204,0,.076,.438,.076,'#654231',0,0,.04,silo)
 const a=rand()*6.28
 if(rand()<.49){
 const c=choose([['#185c4a','#207857','#329250'],['#0b4847','#166459','#258058'],['#277044','#468935','#75a43b']])
 for(let i=0;i<3;i++){
 const d=.534-i*.093
 b(0,.374+i*.179,0,d,.446-i*.026,d,c[i],.03,a+i*.7,.037,pine)
 }
 }else{
 const c=choose([['#568630','#86b737','#b2d651'],['#297442','#50a03e','#86c73d'],['#cf6428','#f79e2d','#ffc64a'],['#357c45','#5da43d','#9fca39'],['#227049','#3a9450','#78b451']])
 b(0,.454,0,.55,.52,.502,c[0],.3,a,0,rock)
 for(let j=0;j<3;j++){
 const ang=a+2.1*j
 b(.135*Math.cos(ang),.476+j*.049,.135*Math.sin(ang),.411,.388,.397,c[1],.35,ang,.1,rock)
 }
 b(-.048,.666,0,.39,.341,.365,c[2],.2,a,.31,rock)
 }
 }
 function house(x,z,plot=p,negotiable=false){
 const {b}=plot
 const wall=choose(['#fff8db','#ebcb9d','#b4d4d2','#ffca81','#f4ebe2'])
 const roof=choose(['#ac4934','#325065','#d85830','#436375','#bb4b28'])
 const h=choose([.363,.398,.595,.62]),w=choose([.59,.636,.675])
 const trim='#fff0c7',brick='#88563e'
 plot.shadow(x,.006,z,1.34,1.22)
 plot.round(x,.012,z,.924,.045,.857,'#abc085')
 plot.round(x,h*.5+.058,z,w,h,.553,wall)
 b(x,.081,z,w+.01,.074,.564,brick)
 for(let i of [-1,1]){
 const l=w*.25+.023
 b(x+i*l,h+.14,z,w*.5+.105,.052,.689,roof,0,0,-i*.51)
 for(let a=-2;a<=2;a++)
 b(x+i*l,h+.163,z+a*.129,w*.5+.101,.015,.011,roof,0,0,-i*.51)
 for(let f=0;f<(h>.5?2:1);f++){
 const y=.23+f*.245
 const wx=x+i*.192,wz=z+i*.139
 b(wx,y,z+.276,.135,.158,.023,trim)
 b(wx,y,z+.292,.105,.123,.012,dark)
 b(wx,y,z+.3,.013,.128,.012,trim)
 b(wx,y-.075,z+.299,.16,.025,.05,trim)
 b(x-w*.5,y,wz,.03,.163,.123,trim)
 b(x-w*.5-.019,y,wz,.014,.131,.098,dark)
 }
 }
 b(x,h+.068,z,w*.653,.152,.531,wall)
 b(x,h+.156,z,.172,.088,.522,wall)
 b(x,h+.233,z,.046,.697,.046,roof,Math.PI/2,0,0,silo)
 b(x-.182,h+.208,z-.112,.085,.23,.092,brick);b(x-.182,h+.33,z-.112,.105,.036,.109,trim)
 b(x,.176,z+.285,.128,.246,.034,brick)
 b(x,.089,z+.356,.181,.064,.119,'#dbd2b7')
 b(x,.324,z+.335,.228,.041,.114,roof,.26)
 if(rand()<.37){
 for(let j=-3;j<=3;j++)b(x+j*.078,.326,z+.344,.078,.054,.161,j%2?trim:'#df4328',.28)
 }
 if(negotiable){
 for(const side of [-1,1]){
 b(x+side*.32,.129,z+.337,.195,.197,.172,side<0?'#699d27':'#8bbb34',0,.13,0,rock)
 }
 return
 }
 bush(x-.322,.042,z+.349,.159)
 bush(x+.327,.042,z+.321,.201)
 if(rand()<.7)tree(x+.404,.01,z-.167,.54+rand()*.25)
 }
 function street(pos,vertical=false){
 const line=(x,y,z,a,h,d,c)=>vertical?b(z,y+.004,x,d,h,a,c):b(x,y,z,a,h,d,c)
 line(0,-.014,pos,66,.065,.777,edge)
 line(0,.022,pos,66,.018,.594,road)
 for(let i=-65;i<=65;i++)line(i*.49,.034,pos,.235,.008,.024,paint)
 for(let i of [-1,1])line(0,.034,pos+i*.263,66,.008,.013,paint)
 if(vertical)return
 let mid=river(pos)
 for(const j of [-1,1]){
 line(mid,-.071,pos+j*.363,2.823,.164,.084,dark)
 line(mid,.141,pos+j*.363,2.823,.034,.044,'#ffeece')
 for(let n=-5;n<=5;n++)line(mid+n*.274,.088,pos+j*.363,.042,.153,.046,dark)
 }
 }
 const roads=[-10,-6,-2.945,2.945,9],avenues=[3.945,7,13]
 for(const z of roads)street(z)
 for(const x of avenues)street(x,true)
 for(const z of roads)for(const x of avenues){
 b(x,.039,z,.79,.018,.79,road)
 for(let j=-2;j<=2;j++)b(x+.477,.052,z+j*.099,.149,.008,.049,paint)
 b(x-.347,.233,z+.354,.036,.405,.037,dark)
 b(x-.347,.443,z+.354,.064,.18,.068,dark)
 }
 for(let j=-8;j<=8;j++){
 const x=j*1.46,z=j%2?3.296:-3.296
 const front=z<0?1:-1
 cyl(x,.236,z,.021,.451,dark);cyl(x,.081,z,.056,.123,dark)
 pipe(p,[[x,.45,z],[x,.495,z+front*.04],[x,.497,z+front*.122]],.019,dark)
 p.round(x,.487,z+front*.116,.056,.028,.095,steel)
 b(x,.469,z+front*.116,.05,.009,.088,'!#fff1bb')
 }
 // Individual groups let a sold home leave the scene without removing its neighbors.
 const parcels=homes.map(h=>{
 const {x,z}=h,plot=batch(),pad=batch(),green=batch()
 house(x,z,plot,true)
 pad.round(x,.014,z,.935,.06,.907,'#ccae76')
 for(const dx of [-1,1])for(const dz of [-1,1]){
 pad.cyl(x+dx*.413,.119,z+dz*.39,.04,.18,'#f99017')
 pad.cyl(x+dx*.413,.169,z+dz*.39,.045,.035,'#fff5dd')
 }
 pad.b(x,.068,z,.71,.025,.61,'#987c59')
 for(const i of [-1,1]){
 green.b(x+i*.402,.059,z,.04,.028,.853,'!#ceff45')
 green.b(x,.059,z+i*.402,.852,.028,.04,'!#ceff45')
 }
 green.b(x,.09,z,.42,.026,.089,'!#ceff45')
 green.b(x,.09,z,.089,.026,.42,'!#ceff45')
 const roof=plot.done(),lot=pad.done(),ready=green.done()
 lot.visible=ready.visible=false;scene.add(roof,lot,ready)
 return {...h,obj:roof,lot,ready}
 })
 for(let i=-21;i<35;i++)for(let j=-29;j<29;j++){
 const x=i*.91+.42,z=j*.91+.42
 if(Math.abs(x-river(z))<1.28||Math.abs(z-4.04)<.78||roads.some(a=>Math.abs(z-a)<.75)||avenues.some(a=>Math.abs(x-a)<.75))continue
 if(x>-3.98&&x<20.1&&z>-16&&z<15)continue
 if(Math.abs(z)<2.65&&(x>19&&x<24.17||x<-7&&x>-14.24))continue
 const a=x+rand()*.316-.158,q=z+rand()*.316-.158
 const y=height(a,q)
 if(rand()<.72)tree(a,y-.018,q,.68+rand()*.96)
 else if(rand()<.53)b(a,y+.051,q,.35,.31,.48,choose(stones),.3,rand()*5,.31,rock)
 else bush(a,y,q,.38)
 }
 for(let z=-2.38;z<2.46;z+=.317){
 const x=river(z)+.93
 if(x<-3.99&&rand()<.62)tree(x+rand()*.36,0,z,.69+rand()*.39)
 else if(x<-3.69)bush(x+.083,0,z,.29)
 }
 for(let j=0;j<80;j++){
 const x=rand()*9-4.5
 if(Math.abs(x-3.945)>.49&&Math.abs(x-river(3.48))>1.02)bush(x,0,3.457+rand()*.103,.095+rand()*.213)
 }

 for(let j=-3;j<=3;j++){
 for(let z of [3.48])if(rand()<.64)tree(j+.26,0,z,.48+rand()*.32)
 }
 b(0,-.025,4.04,66,.129,.515,'#786b5e')
 for(let i=-192;i<192;i++)b(i*.17,.047,4.04,.064,.042,.444,'#583d30')
 for(let j of [-1,1])b(0,.081,4.04+j*.138,66,.041,.024,'#a4a6a3')
 for(const x of avenues){
  b(x,.07,4.04,.645,.044,.64,road)
  for(const d of [-1,1])b(x,.091,4.04+d*.138,.655,.014,.033,steel)
 }
 const train=batch()
 for(let j=0;j<6;j++){
 const x=-j*.903,c=['#f4b129','#28749c','#de6035','#e8b52a','#247686','#c74929'][j]
 train.b(x,.197,4.04,.882,.098,.398,dark)
 if(j===2||j===4){
 train.b(x,.419,4.04,.369,.741,.369,'#eee9cd',0,0,Math.PI/2,silo)
 for(const sign of [-1,1]){
 train.b(x+sign*.355,.419,4.04,.117,.367,.367,'#b2c1c7',0,0,0,dome)
 train.b(x+sign*.204,.419,4.04,.379,.039,.379,c,0,0,Math.PI/2,silo)
 }
 train.cyl(x,.619,4.04,.115,.052,dark)
 }else train.round(x,.393,4.04,.819,.325,.403,c)
 if(!j){
 train.b(x+.16,.539,4.04,.335,.164,.421,dark)
 train.b(x+.16,.646,4.04,.386,.059,.452,'#ffaf20')
 train.b(x-.194,.562,4.04,.284,.046,.298,road)
 }else if(j!==2&&j!==4)for(let k=-3;k<=3;k++)train.b(x+k*.099,.389,4.04,.022,.295,.423,c)
 for(let k of [-1,1])for(const dx of [-.066,.066])train.b(x+k*.285+dx,.153,4.04,.137,.424,.137,dark,Math.PI/2,0,0,silo)
 train.shadow(x,.091,4.04,1.33,.678)
 }
 const cars=[]
 for(let i=0;i<32;i++){
 const a=batch(),c=choose(['#ff5924','#fff6d7','#1f80c3','#ffbc27','#a53543']),truck=i%5===0
 a.round(0,.128,0,.338,.087,.17,c)
 a.round(-.02,.174,0,.232,.102,.154,dark)
 a.round(-.023,.221,0,.155,.024,.145,c)
 if(truck)a.round(-.114,.222,0,.307,.206,.194,'#e6e8de')
 for(let j of [-1,1]){
 a.b(j*.107,.085,0,.081,.181,.081,'#152132',Math.PI/2,0,0,silo)
 a.b(j*.107,.085,0,.043,.185,.043,'#9aa6af',Math.PI/2,0,0,silo)
 a.b(.169,.136,j*.046,.008,.026,.03,'!#fff7ac')
 }
 a.b(-.028,.175,0,.025,.072,.158,c)
 a.shadow(0,.055,0,.544,.31)
 const car=a.done();car.traverse(o=>o.castShadow=false);cars.push(car);scene.add(car)
 }
 const land=p.done(),forest=trees.done(),rail=train.done()
 rail.traverse(o=>o.castShadow=false);scene.add(land,forest,rail)
 const updateVisibility=sceneryVisibility([land,forest,turf,glints])
 const commute=traffic(scene,rail,cars,roads,avenues)
 const animate=(time,s,buildMode,camera,shadows)=>{
 updateVisibility(camera,shadows)
 guideMesh.visible=buildMode
 city(s,camera,shadows)
 commute(time,camera)
 riverMesh.position.y=glints.position.y=-(100-s.river)*.00458
 glints.position.z=Math.sin(time*1.37)*.074
 riverMesh.visible=glints.visible=s.river>0
 forest.scale.y=.78+s.planet*.0022
 }
 animate.parcels=parcels
 animate.sync=s=>{
 for(const h of parcels){
 const a=s.lots[h.id],empty=a.sold&&!s.tiles[h.key]
 h.obj.visible=!a.sold;h.lot.visible=empty;h.ready.visible=empty&&a.progress>=1
 }
 }
 return animate
}
