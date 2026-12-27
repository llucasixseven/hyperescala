import {ao,soft,bevel,ring,silo,waist,dome,pipe,blade} from './shapes.js'
import * as T from 'three'
const cube=new T.BoxGeometry(), drum=new T.CylinderGeometry(.5,.5,1,12), cone=new T.CylinderGeometry(.36,.5,1,10)
const solid=new T.MeshStandardMaterial({roughness:.89}), glow=new T.MeshBasicMaterial({toneMapped:false}), shade=new T.MeshBasicMaterial({color:0x162538,transparent:true,opacity:.19,depthWrite:false}),glass=new T.MeshBasicMaterial({transparent:true,opacity:.52,depthWrite:false})
const obj=new T.Object3D()
export function batch(){
 let rotors=[],buckets=new Map(),ox=0,oy=0,oz=0,scale=1,tree
 function at(x=0,y=0,z=0,s=1){ox=x;oy=y;oz=z;scale=s}
 function trunk(x,z){tree=x==null?null:[ox+x*scale,oz+z*scale]}
 function b(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,g=cube){
 const mat=g===soft?ao:c==='ao'?shade:c[0]==='!'?glow:solid,k=mat.id+'-'+g.id
 if(!buckets.has(k))buckets.set(k,{g,mat,a:[]})
 obj.position.set(ox+x*scale,oy+y*scale,oz+z*scale)
 obj.rotation.set(rx,ry,rz,'XYZ')
 obj.scale.set(w*scale,h*scale,d*scale)
 obj.updateMatrix()
 const bucket=buckets.get(k)
 if(tree)(bucket.trees??={})[bucket.a.length]=tree
 bucket.a.push([obj.matrix.clone(),new T.Color(c==='ao'?'white':c.replace('!',''))])
 }
 function cyl(x,y,z,w,h,c,taper=false){b(x,y,z,w,h,w,c,0,0,0,taper?cone:drum)}
 function shadow(x,y,z,w,d){b(x,y,z,w,1,d,'white',0,0,0,soft)}
 function round(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){b(x,y,z,w,h,d,c,rx,ry,rz,bevel)}
 function done(ghost=false){
 const group=new T.Group()
 buckets.forEach(({g,mat,a,trees})=>{
 if(ghost&&(mat===shade||mat===ao))return
 const mesh=new T.InstancedMesh(g,ghost?glass:mat,a.length)
 if(trees)mesh.userData.trees=trees
 a.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 mesh.castShadow=mesh.receiveShadow=!ghost&&mat===solid
 if(mat===ao||mat===shade)mesh.raycast=()=>{}
 group.add(mesh)
 })
 if(rotors.length&&!ghost){
 const rotor=new T.InstancedMesh(blade,solid,rotors.length*6)
 rotor.frustumCulled=false;rotor.raycast=()=>{}
 group.add(rotor)
 group.userData.spin=time=>{
 let n=0
 for(const [x,y,z,r] of rotors)for(let j=0;j<6;j++){
 const ang=time*3+j*Math.PI/3
 obj.position.set(x+Math.sin(ang)*r*.223,y,z+Math.cos(ang)*r*.223)
 obj.rotation.set(.09,ang+.21,.18,'YXZ');obj.scale.set(r*.12,.009,r*.32)
 obj.updateMatrix();rotor.setMatrixAt(n++,obj.matrix)
 }
 rotor.instanceMatrix.needsUpdate=true
 }
 group.userData.spin(0)
 }
 return group
 }
 return {at,b,cyl,done,shadow,round,rotors,trunk}
}
export function release(o){o.removeFromParent();o.traverse(m=>{if(m.isInstancedMesh)m.dispose()})}
const dark='#233448',steel='#597183',white='#e9f0ee',silver='#aebfca',orange='#ff6926',blue='#2273c2',cyan='!#57efff'
function factory(p,t,lv){
 const {b,cyl,round}=p
 p.shadow(0,.006,0,1.53,1.49)
 round(0,.036,0,.959,.073,.958,'#667378')
 round(0,.079,0,.941,.039,.94,'#c1c6c3')
 for(const j of [-1,1])for(const i of [-1,1]){
 cyl(.4*j,.111,.402*i,.031,.04,dark)
 cyl(.4*j,.135,.402*i,.032,.016,'!#ffe8a3')
 }
 const fan=(x,y,z,s)=>{
 cyl(x,y,z,s,.055,silver)
 cyl(x,y+.03,z,s*.89,.02,dark)
 b(x,y+.049,z,s,.65*s,s,white,0,0,0,ring)
 p.rotors.push([x,y+.051,z,s])
 cyl(x,y+.058,z,s*.2,.02,steel)
 }
 if(t===0){
 round(-.04,.375,-.04,.72,.56,.69,dark)
 for(let i of [-1,1])cyl(-.042+i*.335,.355,.317,.055,.505,white)
 {
 pipe(p,[[.1,.698,-.353],[.1,.75,-.353],[.322,.75,-.353],[.373,.686,-.353],[.373,.25,-.353]],.023,orange)
 }
 for(let i of [-1,1])b(-.043,.595,i*.324-.031,.603,.024,.04,cyan)
 for(let i=0;i<6;i++){
 const x=-.349+i*.123
 b(x,.38,.309,.107,.46,.02,'#155480')
 b(x-.051,.38,.325,.018,.52,.03,white)
 for(let j=0;j<8;j++)b(x,.19+.05*j,.325,.079,.019,.021,j%3?'#18364b':cyan)
 }
 for(let j=0;j<4;j++){
 b(.323,.38,-.31+j*.164,.04,.52,.146,white)
 b(.347,.4,-.31+j*.164,.012,.32,.049,blue)
 }
 round(-.041,.642,-.04,.77,.08,.75,white)
 round(-.04,.592,-.04,.764,.029,.744,blue)
 b(-.045,.687,-.047,.7,.018,.655,steel)
 for(const i of [-1,1])for(const j of [-1,1])fan(-.119+i*.141,.723,-.04+j*.155,.259)
 round(.198,.74,-.05,.107,.096,.55,silver)
 for(let j=0;j<5;j++)b(.2,.795,-.26+j*.102,.085,.018,.052,white)
 for(let j=0;j<3;j++){b(.397,.179,-.197+j*.154,.117,.18,.117,dark);b(.397,.266,-.197+j*.154,.121,.025,.122,silver)}
 round(-.02,.3,.374,.24,.394,.147,blue);b(-.02,.261,.45,.153,.31,.02,dark)
 round(-.02,.458,.426,.244,.036,.106,'#1a486a')
 b(-.02,.451,.477,.187,.017,.009,cyan)
 for(const x of [-.066,.026]){
 b(x,.259,.463,.081,.273,.012,'#184966')
 b(x,.259,.471,.066,.211,.007,'#1c2938')
 b(x,.351,.475,.052,.008,.005,'!#32dedf')
 }
 for(let j=0;j<3;j++)b(-.02,.106+j*.011,.479-.017*j,.207,.012,.022,steel)
 for(const x of [-.272,.223]){
 for(let j=0;j<3;j++){
 b(x+.027*j-.027,.117,.392,.011,.013,.059,'#ffee95',0,-.4)
 }
 }
 for(let i=0;i<3;i++){
 const z=.196-i*.175
 pipe(p,[[.29,.4,z],[.363,.4,z],[.391,.37,z],[.391,.25,z]],.023,i===1?'#ff9431':silver)
 for(let k=0;k<3;k++)b(.46,.162+k*.021,z-.064,.013,.011,.068,'#738693')
 }
 for(let j=0;j<5;j++)b(.279,.736,-.246+j*.105,.022,.039,.065,dark)
 for(const i of [-1,1])cyl(.26*i,.694,.281,.029,.042,'!#ed6b2d')
 for(let j=0;j<2;j++)b(.399,.111,.245+j*.05,.065,.026,.02,orange)
 }else if(t===1){
 round(-.027,.281,.08,.705,.374,.55,'#a95236')
 for(let i of [-1,1]){
 const x=i*.2-.03
 b(x,.265,.36,.148,.032,.148,dark,Math.PI/2,0,0,silo)
 b(x,.265,.372,.115,.018,.115,'!#ffb751',Math.PI/2,0,0,silo)
 }
 for(let i=0;i<6;i++){b(-.33+i*.12,.289,.353,.071,.21,.028,dark);b(-.33+i*.12,.298,.371,.054,.157,.019,'!#ffb53e')}
 b(-.027,.474,.08,.753,.052,.596,steel)
 b(-.027,.506,.08,.706,.023,.53,dark)
 for(let j=0;j<2;j++){
 let x=-.223+j*.371
 cyl(x,.287,-.206,.275,.404,steel)
 cyl(x,.6,-.206,.193,.441,'#c0bcb1',true)
 for(let i=0;i<4;i++)cyl(x,.824+i*.085,-.206,.15,.086,i%2? '#e84e25':white)
 cyl(x,1.18,-.206,.166,.047,dark)
 cyl(x,1.203,-.206,.113,.012,'#191d22')
 cyl(x,.544,.074,.166,.069,orange);fan(x,.598,.074,.163)
 }
 for(let i=0;i<2;i++){
 const z=.227-i*.228
 cyl(.353,.28,z,.185,.363,silver)
 b(.353,.46,z,.185,.121,.185,white,0,0,0,dome)
 cyl(.353,.362,z,.191,.036,orange)
 cyl(.353,.148,z,.191,.026,steel)
 pipe(p,[[.353,.482,z],[.353,.581,z],[.286,.581,z],[.286,.483,z]],.026,'#ff9d11')
 }
 for(const x of [-.223,.148]){
 for(let y of [.724,1.129])b(x,y,-.206,.206,.47,.206,dark,0,0,0,ring)
 for(let j=0;j<8;j++)b(x+.077,.626+j*.063,-.198,.023,.015,.077,steel)
 }
 for(let i=0;i<2;i++){b(-.045,.541,.217+i*.05,.58,.035,.033,'#ffac2e');b(-.341,.334,.217+i*.05,.033,.436,.033,'#ffac2e')}
 }else if(t===2){
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){
 let x=(i-1)*.278,z=(j-1)*.28
 cyl(x,.179,z,.036,.18,steel)
 b(x,.267,z,.272,.037,.257,white,.33)
 b(x,.292,z,.253,.016,.244,'#173574',.33)
 for(let k=-1;k<=1;k++)b(x+k*.081,.304,z,.073,.012,.223,k===1?'#2560b6':'#224aa0',.33)
 for(let j=-1;j<=1;j++)b(x,.312-j*.018,z+j*.054,.25,.004,.005,'#9cc7ee',.33)
 }
 b(.321,.158,.399,.134,.125,.068,orange)
 }else if(t===3){
 round(0,.153,0,.835,.131,.76,'#22758b')
 for(let i of [-1,1]){
 const x=i*.209
 cyl(x,.224,-.095,.404,.065,steel)
 b(x,.441,-.095,.398,.407,.398,'#dfefea',0,0,0,waist)
 cyl(x,.628,-.095,.284,.043,'#1a97a0')
 fan(x,.66,-.095,.285)
 for(let j=0;j<7;j++){
 const a=j*Math.PI/3.5
 cyl(x+Math.sin(a)*.177,.261,-.095+Math.cos(a)*.177,.018,.119,white)
 }
 for(let j=0;j<2;j++){
 const d=x+j*.078
 pipe(p,[[d,.285,.02],[d,.291,.137],[d,.351,.201],[d,.35,.265],[d,.218,.333]],.048,j?'#ffc236':'#28aab2')
 }
 }
 for(let j=0;j<2;j++)b(0,.175+j*.064,.387,.045,.78,.045,silver,0,0,Math.PI/2,silo)
 }else if(t===4){
 cyl(0,.439,0,.645,.692,'#254363')
 for(let i=0;i<5;i++){
 const y=.192+i*.135
 cyl(0,y+.063,0,.715,.029,white)
 for(let j=0;j<15;j++){
 const a=j*Math.PI*2/15
 b(Math.sin(a)*.323,y,Math.cos(a)*.323,.121,.096,.017,(j*7+i)%9===0?'!#ffe7a7':j%4?'#508dac':'#7dcfe4',0,a)
 }
 }
 cyl(0,.812,0,.649,.022,steel)
 cyl(.146,.92,-.118,.033,.235,dark)
 cyl(.146,1.05,-.118,.044,.041,'!#ff4b57')
 round(0,.618,.317,.573,.275,.074,dark);round(0,.618,.347,.548,.243,.031,'!#ed416a')
 for(let j=0;j<4;j++)b(j*.09-.138,.585+j*.018,.37,.056,.062+j*.036,.015,white)
 fan(-.1,.841,.04,.268)
 }else if(t===6){
 // Parallel storage racks, bus bars and a meter cabinet
 for(const x of [-.254,0,.254]){
  round(x,.374,-.044,.229,.55,.654,'#243b48')
  round(x,.665,-.044,.232,.052,.661,'#e2efc9')
  round(x,.452,-.044,.235,.329,.624,'#75b746')
  for(let j=0;j<4;j++){
   b(x,.283+j*.077,.287,.164,.049,.031,'!#bdff4d')
   b(x,.702,-.213+j*.114,.163,.025,.044,dark)
  }
  cyl(x,.716,.201,.066,.06,orange)
  b(x,.184,.289,.174,.048,.024,steel)
 }
 b(0,.746,.201,.536,.02,.032,orange)
 round(.137,.239,.374,.373,.26,.123,white)
 b(.139,.269,.439,.25,.113,.016,dark)
 b(.139,.273,.449,.204,.039,.01,'!#b5ff50')
 for(const i of [-1,1])b(-.26,.172,.359+i*.04,.22,.036,.032,orange)
 }else if(t===7){
 // Research pavilion with a glazed rotunda and a rooftop observatory
 const violet='#7349bd',lilac='!#ca9cff'
 round(0,.204,0,.798,.21,.769,white)
 for(let i=0;i<3;i++){
  const y=.366+i*.128
  cyl(0,y,-.05,.702,.127,'#413670')
  cyl(0,y+.059,-.05,.77,.042,i===2?violet:white)
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8
   b(.352*Math.sin(a),y,.352*Math.cos(a)-.05,.106,.061,.018,j%3?lilac:'#8064bc',0,a)
  }
 }
 cyl(0,.731,-.05,.584,.061,steel)
 b(0,.762,-.05,.543,.225,.543,'#c1baff',0,0,0,dome)
 cyl(0,1.009,-.05,.06,.128,violet)
 cyl(0,1.09,-.05,.084,.05,lilac)
 round(0,.291,.363,.288,.352,.184,violet)
 b(0,.24,.457,.193,.244,.023,dark)
 b(0,.4,.46,.19,.027,.012,lilac)
 for(const i of [-1,1]){cyl(i*.294,.316,.307,.093,.114,steel);cyl(i*.294,.381,.307,.079,.032,lilac)}

 }else if(t===9){
 // Gatehouse, striped boom, beacon and one uniformed attendant per level.
 const w=.37+.077*lv,x=-.397+w/2
 round(x,.235,-.143,w,.271,.464,'#315095')
 round(x,.477,-.143,w,.228,.464,'#254567')
 for(const i of [-1,1])for(const j of [-1,1]){
  b(x+i*(w/2-.018),.477,-.143+j*.221,.039,.254,.035,white)
  b(x+i*w*.228,.506,-.143+j*.234,w*.383,.129,.012,'#64bbd7')
 }
 round(x,.602,-.143,w+.09,.069,.541,white)
 round(x,.655,-.143,w+.096,.046,.547,blue)
 cyl(x,.708,-.143,.154,.06,dark)
 cyl(x,.764,-.143,.116,.092,'!#ffba36')
 if(lv>1)cyl(-.349,.825,-.293,.019,.328,steel)
 if(lv>2)round(.315,.415,-.25,.119,.638,.159,blue)
 round(.387,.235,.13,.086,.274,.106,orange)
 b(.043,.34,.13,.71,.051,.05,white)
 for(let j=-2;j<=2;j++)b(.043+.137*j,.34,.13,.064,.054,.056,'#db3f36')
 for(let j=0;j<lv;j++){
  const px=(j-(lv-1)/2)*.214
  p.at(px*.36,.036,.329*.36,.64)
  for(const i of [-1,1])b(px+.029*i,.158,.329,.044,.125,.058,dark)
  round(px,.239,.329,.132,.127,.095,blue)
  b(px,.249,.38,.127,.029,.008,'!#f5ff73')
  cyl(px,.337,.329,.102,.094,['#ba7850','#f3b581','#754335'][j])
  cyl(px,.396,.329,.13,.044,dark)
  b(px,.383,.383,.118,.017,.067,dark)
  p.at()
 }
 }else{
 b(0,.225,0,.81,.18,.56,dark)
 b(0,.342,0,.711,.18,.515,'#ffac19')
 b(-.126,.535,0,.39,.328,.46,orange);b(-.11,.575,0,.375,.2,.47,dark)
 b(-.126,.72,0,.443,.061,.5,'#ffcb28')
 b(.41,.189,0,.074,.326,.738,silver,0,0,.21)
 for(let i=-2;i<=2;i++)cyl(i*.134,.192,.281,.129,.02,steel)
 }
}
function additions(p,t,lv){
 const {b,cyl,round}=p
 const trim=lv===2?'#94e966':'#ffc14d'
 for(let i=0;i<lv-1;i++){
  if(t===0){
   const z=i?.219:-.225
   round(.278,.87,z,.226,.32,.202,dark)
   round(.278,1.034,z,.232,.043,.21,trim)
   for(let j=0;j<4;j++)b(.396,.765+j*.062,z,.012,.022,.14,cyan)
  }else if(t===1){
   const x=i?.148:-.223
   for(let j=0;j<3;j++)cyl(x,.86+.12*j,-.206,.181,.033,trim)
   round(x,.728,.223,.251,.373,.18,steel)
   for(let j=0;j<3;j++)b(x,.63+j*.071,.318,.186,.028,.02,trim)
  }else if(t===2){
   const z=i?.222:-.21
   for(const x of [-.32,.32])cyl(x,.331,z,.041,.485,steel)
   round(0,.571,z,.827,.032,.351,trim,.31)
   for(let k=-3;k<=3;k++)b(.112*k,.598,z,.103,.023,.322,'#184caa',.31)
  }else if(t===3){
   const x=i?.21:-.21
   cyl(x,.51,.274,.265,.53,steel)
   for(let j=0;j<4;j++)cyl(x,.379+j*.119,.274,.286,.047,trim)
   cyl(x,.8,.274,.211,.06,dark)
   cyl(x,.832,.274,.156,.01,cyan)
  }else if(t===4){
   const y=.94+i*.204
   cyl(0,y,0,.53,.183,'#23496b')
   cyl(0,y+.095,0,.59,.034,trim)
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    b(.267*Math.sin(a),y,.267*Math.cos(a),.11,.113,.018,j%3?'#84cce5':'!#ff6195',0,a)
   }
  }else if(t===6){
   const y=.86+i*.21
   round(0,y,-.056,.75,.198,.588,dark)
   round(0,y+.086,-.056,.77,.043,.6,trim)
   for(let j=-2;j<=2;j++)round(j*.137,y,.245,.11,.09,.02,'!#adff6e')
  }else if(t===7){
   const x=i?.32:-.32
   cyl(x,.649,.169,.164,.959,'#694d9a')
   for(let j=0;j<4;j++)cyl(x,.79+j*.093,.169,.18,.032,'!#d5b6ff')
   cyl(x,1.131,.169,.19,.051,trim)
   cyl(x,1.243,.169,.035,.19,white)
  }
 }
}
// A post rises just above the pedestrians. Both fence systems use
// the same one-unit profile, with the wires clipped to the post centres.
export function chainLink(p,level,{x=0,z=0,vertical=false,security=false,damaged=false,broken=false}={}){
 const h=.272+.009*(level-1),a=vertical?Math.PI/2:0
 const rail=(u,y,length,height,depth,color,tilt=0,g)=>p.b(x+(vertical?0:u),y,z-(vertical?u:0),length,height,depth,color,0,a,tilt,g)
 const metal=damaged?'#bd6445':security?['#536675','#2d5561','#2b695e','#554d6b','#384555'][level-1]:['#85949b','#397e83','#475665'][level-1]
 const trim=damaged?'#ff9d58':security?'#b6c5d0':['#dae3e4','#74e1d6','#f0bc46'][level-1]
 const bottom=.037,top=h-.014,r=.481
 rail(0,.02,1,.044,.045,security?'#777e81':'#a49d8b')
 for(const u of [-r,r]){
  const post=broken?.091:h
  rail(u,post/2,.033,post,.033,metal,0,drum)
  rail(u,post+.005,.037,.019,.037,trim,0,drum)
  if(!broken)for(const y of [.087,h-.056])rail(u,y,.037,.015,.037,silver,0,drum)
 }
 if(broken)return
 rail(0,h-.006,.971,.025,.023,metal)
 rail(0,h+.004,.97,.006,.022,trim)
 rail(0,bottom,.971,.015,.02,metal)
 if(level>=2)rail(0,.105,.969,.023,.024,trim)
 if(level>=3)rail(0,h-.074,.968,.019,.024,trim)
 if(level>=4)rail(0,h*.5,.971,.027,.025,metal)
 if(level>=5)rail(0,.111,.972,.122,.04,metal)
 const pitch=.0962,slope=1.28,run=(top-bottom)/slope
 for(const direction of [-1,1])for(let i=-4;i<10;i++){
  const start=-r+i*pitch,lo=Math.max(start,-r),hi=Math.min(start+run,r)
  if(hi-lo<.001)continue
  const mid=(lo+hi)/2
  rail(direction*mid,bottom+(mid-start)*slope,(hi-lo)*Math.hypot(1,slope),.007,.006,
   damaged?'#ab725a':direction>0?'#c2ccca':'#75858b',direction*Math.atan(slope))
 }
}
export function model(t,ghost=false,quiet=false,level=1,broken=false){
 if(t===8){
  const p=batch()
  chainLink(p,level,{broken})
  return p.done(ghost)
 }
 const p=batch();factory(p,t,level)
 if(level>1){
  additions(p,t,level)
  const color=level===3?'!#ffd341':'!#91ff71'
  for(const side of [-1,1]){
   p.b(.47*side,.094,0,.038,.049,.918,color)
   p.b(0,.094,.47*side,.91,.049,.036,color)
  }
  p.cyl(-.405,.391,.405,.036,.545,dark)
  for(let i=0;i<level;i++)p.b(-.405,.667+i*.076,.405,.127,.042,.058,color)
 }
 if(quiet){
 for(let i of [-1,1]){
 for(let j=-3;j<=3;j++){
 p.round(.461*i,.234,.127*j,.047,.281,.122,'#236963')
 p.b(.488*i,.25,.127*j,.01,.193,.078,'#4eb6a3')
 if(Math.abs(j)>1)p.round(.127*j,.222,.458*i,.12,.24,.043,'#268778')
 }
 p.b(.46*i,.385,0,.051,.019,.889,'!#6ff0c4')
 }
 }
 return p.done(ghost)
}
