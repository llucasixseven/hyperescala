import {suspension,approach} from './bridge.js'
import {waterfront} from './waterfront.js'
import {streetLife,fishingPier} from './residents.js'
import {propertyModel,farm} from './architecture.js'
import {districts,bounds,roads,avenues,roadStart,roadEnd,avenueEnd,railZ,park,depotX,depotLength} from './land.js'
import {homes} from './district.js'
import {sceneryVisibility,distantLots} from './visibility.js'
import {terrain,height} from './terrain.js'
import {stream,halfWidth,byRiver,waterY,bridgeX,bridgeZ,bridgeHalf,approachLength,quayX,quayZ} from './river.js'
import {atPicnic,riverside} from './bathers.js'
import {grove,uplandGround} from './uplands.js'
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
 const swim=riverside(scene,p,rand),port=waterfront(scene,p)
 const models=new Map(),city=townscape(scene,p,models)
 // Municipal water tower on the eastern outskirts.
 p.at(84.1,0,0)
 p.round(0,.009,0,2.06,.063,2.06,'#c4bea6')
 for(const i of [-1,1])for(const j of [-1,1]){
  b(i*.43,.79,j*.43,.086,1.58,.086,steel)
  b(i*.43,.85,0,.042,1.45,.052,steel,j*.63)
 }
 cyl(0,1.61,0,1.69,.144,steel)
 cyl(0,2.04,0,1.575,.814,'#fcf4d6')
 cyl(0,2.08,0,1.6,.219,'#23a6c4')
 b(0,2.57,0,1.78,.32,1.78,'#467384',0,0,0,pine)
 p.at()
 const fields=farm(p,scene),walk=streetLife(scene),fish=fishingPier(scene)
 // A gravel entrance connects the initial buildings to the farm road.
 // Its surface sits below the placement grid, so all 160 spaces remain usable.
 b(0,-.004,-1.819,.52,.019,3.649,'#c3b99d')
 b(-.579,-.002,-1,.967,.019,.457,'#c3b99d')
 for(const side of [-1,1]){
  b(.14*side,.006,-2.037,.066,.005,3.002,'#ac9f82')
  b(.383*side,.033,-3.558,.108,.074,.162,'#e8e1c7')
  b(.383*side,.136,-3.558,.058,.172,.079,steel)
  b(.383*side,.231,-3.558,.069,.061,.085,'!#f5efc6')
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
 function street(pos,vertical=false){
 const line=(x,y,z,a,h,d,c)=>vertical?b(z,y+.004,x,d,h,a,c):b(x,y,z,a,h,d,c)
 const start=vertical?roads[0]:roadStart(pos),end=vertical?avenueEnd(pos):roadEnd(pos)
 function asphalt(from,to){
  const mid=(from+to)/2
  line(mid,-.014,pos,to-from,.065,.777,edge)
  line(mid,.022,pos,to-from,.018,.594,road)
  for(let i=from+.23;i<to;i+=.49)line(i,.034,pos,.235,.008,.024,paint)
  for(let i of [-1,1])line(mid,.034,pos+i*.263,to-from,.008,.013,paint)
 }
 if(!vertical&&pos===bridgeZ){
  asphalt(start,bridgeX-bridgeHalf-approachLength)
  approach(p,-1,road,edge,paint)
  suspension(p)
  approach(p,1,road,edge,paint)
  asphalt(bridgeX+bridgeHalf+approachLength,end)
  return
 }
 asphalt(start,end)
 // The local streets end on the east bank. The station has a turning
 // circle and two short waterfront streets close the southern blocks.
 if(!vertical&&pos===7){
  cyl(start,.016,pos,1.17,.025,edge)
  cyl(start,.033,pos,1.06,.018,road)
  cyl(start,.048,pos,.49,.034,paint)
  cyl(start,.072,pos,.41,.05,'#84aa49')
  cyl(start,.147,pos,.166,.126,steel)
  cyl(start,.31,pos,.042,.27,steel)
  p.b(start,.48,pos,.124,.125,.124,'!#ffe8ae',0,0,0,shrub)
 }
 }
 for(const z of [15,31]){
  const end=z===15?21:41,x=roadStart(z),mid=(z+end)/2
  b(x,-.014,mid,.777,.065,end-z,edge)
  b(x,.025,mid,.594,.018,end-z,road)
  for(let i=z+.44;i<end-.2;i+=.49)b(x,.034,i,.024,.008,.235,paint)
  for(const j of [z,end]){
   cyl(x,.016,j,.777,.02,edge)
   cyl(x,.035,j,.607,.017,road)
  }
 }
 for(const z of roads)street(z)
 for(const x of avenues)street(x,true)
 for(const z of roads)for(const x of avenues){
 b(x,.039,z,.79,.018,.79,road)
 for(let j=-2;j<=2;j++)b(x+.477,.052,z+j*.099,.149,.008,.049,paint)
 b(x-.347,.233,z+.354,.036,.405,.037,dark)
 b(x-.347,.443,z+.354,.064,.18,.068,dark)
 }
 for(let j=0;j<32;j++){
 const x=16+j*1.37,z=j%2?7.35:-4.35
 if(avenues.some(v=>Math.abs(x-v)<.6))continue
 const front=z<0?1:-1
 cyl(x,.236,z,.021,.451,dark);cyl(x,.081,z,.056,.123,dark)
 pipe(p,[[x,.45,z],[x,.495,z+front*.04],[x,.497,z+front*.122]],.019,dark)
 p.round(x,.487,z+front*.116,.056,.028,.095,steel)
 b(x,.469,z+front*.116,.05,.009,.088,'!#fff1bb')
 }
 // Individual groups let a sold home leave the scene without removing its neighbors.
 const parcels=homes.map(h=>{
 const {x,z}=h,pad=batch(),green=batch()
 const property=districts[h.key]
 pad.b(property.cx,.002,property.cz,property.w-.09,.024,property.d-.09,'#c6bb8f')
 for(const k of property.cells){
  const cell=districts[k]
  pad.b(cell.x-.49,.018,cell.z,.012,.006,.96,'#ebd9ae')
  pad.b(cell.x,.018,cell.z-.49,.96,.006,.012,'#ebd9ae')
 }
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
 const roof=propertyModel(property),lot=pad.done(),ready=green.done()
 models.set(property.k,roof)
 lot.visible=ready.visible=false;scene.add(lot,ready)
 return {...h,obj:roof,lot,ready}
 })

 // Woodland clearings follow patches of land, independent of the parcel grid.
 const trunks=new Map(),canopy=batch(),plant=grove(canopy,rand)
 for(let i=0;i<23700;i++){
  const a=rand()*168-59,q=rand()*132-66
  if(q< -38&&a> -30)continue
  if(Math.abs(q-quayZ)<2.58&&a>quayX-1&&a< -7.5)continue
  if(a>bounds.left-.88&&a<bounds.right+.88&&q>roads[0]-.9&&q<bounds.south+.96)continue
  if(q<roads[0]&&a>10&&a<40||Math.abs(q)<2.84&&a>81&&a<86.75)continue
  if(a>-8.94&&a<-7.36&&q>=6.3&&q<=41.56)continue
  if(byRiver(a,q)||atPicnic(a,q)||Math.abs(q-railZ)<.824||roads.some(z=>a>=roadStart(z)&&a<roadEnd(z)&&Math.abs(q-z)<.74)||q>=roads[0]&&avenues.some(x=>q<avenueEnd(x)&&Math.abs(a-x)<.72))continue
  const thick=.64+.29*Math.sin(a*.59+q*.173)+.264*Math.cos(q*.811-a*.42)
  if(rand()>thick)continue
  const cell=Math.floor(a)+'/'+Math.floor(q)
  if(trunks.has(cell)&&Math.hypot(a-trunks.get(cell).a,q-trunks.get(cell).q)<.513)continue
  trunks.set(cell,{a,q})
  const y=height(a,q)
  if(rand()<.74)tree(a,y-.018,q,.54+rand()*1.153)
  else if(rand()<.24)b(a,y+.051,q,.35,.31,.48,choose(stones),.3,rand()*5,.31,rock)
  else bush(a,y,q,.19+rand()*.28)
 }
 // Plant on the actual upper meadow. Keep the riverbed and the bluff clear.
 function uplandTree(x,z,cluster){
  if(byRiver(x,z)||z> -38)return
  const localX=x-park.x,localZ=z-park.z
  if(localZ> -5.58&&Math.abs(localX)<15)return
  const top=uplandGround(localX,localZ)
  if(top==null)return
  const y=Math.max(height(x,z),top)
  const density=.54+.26*Math.sin(.46*x+.32*z)+.225*Math.cos(z*.65-x*.19)+.13*Math.sin(z*1.17+.23*x)
  if(!cluster&&rand()>density)return
  const r=.5+rand()**1.36*(cluster?1.24:1.29)
  if(rand()<.86)plant(x,y-.058,z,r)
  else canopy.b(x,y+.073,z,r*.42,r*.32,r*.48,rand()<.7?'#80ae49':'#9a936f',0,rand()*6,.19,rock)
 }
 for(let i=0;i<11900;i++)uplandTree(rand()*133-31,-38-rand()*50,false)
 for(let i=0;i<138;i++){
  const x=park.x+rand()*49-24,z=park.z-7-rand()*24
  const spread=1.2+rand()*2.38
  for(let j=0;j<17;j++){
   const a=rand()*Math.PI*2,r=spread*Math.sqrt(rand())
   uplandTree(x+r*Math.cos(a),z+.72*r*Math.sin(a),true)
  }
 }
 for(const z0 of [-14,-9.2,-1.8,2.7,6.4,12.7]){
  for(let i=0;i<6;i++){
   const z=z0+rand()*1.57-.79,x=river(z)+halfWidth(z)+.14+rand()*.32
   const y=height(x,z)
   if(!i||i===3&&Math.abs(z-z0)>.48)tree(x,y,z,.61+rand()*.62)
   else bush(x,y,z,.13+rand()*.29)
  }
 }
 for(let j=0;j<80;j++){
 const x=rand()*20-7
 if(x>depotX+depotLength+.2)bush(x,0,7.457+rand()*.103,.095+rand()*.213)
 }

 for(let j=-3;j<=3;j++){
 if(j>=-1&&rand()<.64)tree(j+.26,0,7.48,.48+rand()*.32)
 }
 // A covered terminus fits the whole train before it departs east.
 const mid=depotX+depotLength/2,length=142-depotX
 b(depotX+length/2,-.025,railZ,length,.129,.515,'#786b5e')
 for(let i=Math.ceil(depotX/.17);i<833;i++)b(i*.17,.047,railZ,.064,.042,.444,'#583d30')
 for(const j of [-1,1]){
  b(depotX+length/2,.081,railZ+j*.138,length,.041,.024,'#a4a6a3')
  b(mid,.406,railZ+j*.364,depotLength,.816,.062,'#a8573d')
  b(mid,.814,railZ+j*.213,depotLength+.08,.063,.475,steel,j*.28)
  for(let i=0;i<10;i++){
   const x=depotX+.316+i*.618
   b(x,.482,railZ+j*.399,.429,.235,.027,'#a8d7d8')
   b(x,.482,railZ+j*.416,.03,.235,.018,dark)
   b(x-.269,.4,railZ+j*.401,.06,.8,.048,'#f4cf99')
  }
 }
 b(depotX,.403,railZ,.08,.821,.78,'#964e39')
 b(mid,.886,railZ,depotLength+.114,.049,.07,'#aabfbd')
 for(const x of avenues){
  b(x,.07,railZ,.645,.044,.64,road)
  for(const d of [-1,1])b(x,.091,railZ+d*.138,.655,.014,.033,steel)
 }
 const train=batch()
 for(let j=0;j<6;j++){
 const x=-j*.903,c=['#f4b129','#28749c','#de6035','#e8b52a','#247686','#c74929'][j]
 train.b(x,.197,railZ,.882,.098,.398,dark)
 if(j===2||j===4){
 train.b(x,.419,railZ,.369,.741,.369,'#eee9cd',0,0,Math.PI/2,silo)
 for(const sign of [-1,1]){
 train.b(x+sign*.355,.419,railZ,.117,.367,.367,'#b2c1c7',0,0,0,dome)
 train.b(x+sign*.204,.419,railZ,.379,.039,.379,c,0,0,Math.PI/2,silo)
 }
 train.cyl(x,.619,railZ,.115,.052,dark)
 }else train.round(x,.393,railZ,.819,.325,.403,c)
 if(!j){
 train.b(x+.16,.539,railZ,.335,.164,.421,dark)
 train.b(x+.16,.646,railZ,.386,.059,.452,'#ffaf20')
 train.b(x-.194,.562,railZ,.284,.046,.298,road)
 }else if(j!==2&&j!==4)for(let k=-3;k<=3;k++)train.b(x+k*.099,.389,railZ,.022,.295,.423,c)
 for(let k of [-1,1])for(const dx of [-.066,.066])train.b(x+k*.285+dx,.153,railZ,.137,.424,.137,dark,Math.PI/2,0,0,silo)
 train.shadow(x,.091,railZ,1.33,.678)
 }
 const cars=[]
 for(let i=0;i<48;i++){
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
 const land=p.done(),forest=trees.done(),highland=canopy.done(),rail=train.done()
 rail.traverse(o=>o.castShadow=false);scene.add(land,forest,highland,rail)
 const updateVisibility=sceneryVisibility([land,forest,highland,turf,glints])
 const lots=distantLots(scene,models)
 const commute=traffic(scene,rail,cars,roads,avenues)
 const animate=(time,s,buildMode,camera,shadows,photo=false)=>{
 updateVisibility(camera,shadows)
 guideMesh.visible=buildMode
 city(s,camera,shadows,time)
 lots(camera)
 if(!photo)commute(time,camera)
 riverMesh.position.y=glints.position.y=waterY(s.river)-waterY(100)
 glints.position.z=Math.sin(time*1.37)*.074
 riverMesh.visible=glints.visible=s.river>0
 swim(s,time,riverMesh)
 fields(s,time);walk(s,time,camera);fish(s,time);port(s,time)
 forest.scale.y=.78+s.planet*.0022
 }
 animate.parcels=parcels
 animate.models=models
 animate.sync=s=>{
 for(const h of parcels){
 const a=s.lots[h.id],empty=a.sold&&!s.tiles[h.key]
 h.obj.visible=!a.sold;h.lot.visible=empty;h.ready.visible=empty&&a.progress>=1
 }
 }
 return animate
}
