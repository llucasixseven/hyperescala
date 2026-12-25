import {ao,soft,bevel,ring,silo,waist,dome,pipe,blade} from './shapes.js'
import * as T from 'three'
const cube=new T.BoxGeometry(), drum=new T.CylinderGeometry(.5,.5,1,12), cone=new T.CylinderGeometry(.36,.5,1,10)
const solid=new T.MeshStandardMaterial({roughness:.89}), glow=new T.MeshBasicMaterial({toneMapped:false}), shade=new T.MeshBasicMaterial({color:0x162538,transparent:true,opacity:.19,depthWrite:false}),glass=new T.MeshBasicMaterial({transparent:true,opacity:.52,depthWrite:false})
const obj=new T.Object3D()
export function batch(){
 let rotors=[],buckets=new Map(),ox=0,oy=0,oz=0,scale=1
 function at(x=0,y=0,z=0,s=1){ox=x;oy=y;oz=z;scale=s}
 function b(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,g=cube){
 const mat=g===soft?ao:c==='ao'?shade:c[0]==='!'?glow:solid,k=mat.id+'-'+g.id
 if(!buckets.has(k))buckets.set(k,{g,mat,a:[]})
 obj.position.set(ox+x*scale,oy+y*scale,oz+z*scale)
 obj.rotation.set(rx,ry,rz,'XYZ')
 obj.scale.set(w*scale,h*scale,d*scale)
 obj.updateMatrix()
 buckets.get(k).a.push([obj.matrix.clone(),new T.Color(c==='ao'?'white':c.replace('!',''))])
 }
 function cyl(x,y,z,w,h,c,taper=false){b(x,y,z,w,h,w,c,0,0,0,taper?cone:drum)}
 function shadow(x,y,z,w,d){b(x,y,z,w,1,d,'white',0,0,0,soft)}
 function round(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){b(x,y,z,w,h,d,c,rx,ry,rz,bevel)}
 function done(ghost=false){
 const group=new T.Group()
 buckets.forEach(({g,mat,a})=>{
 if(ghost&&(mat===shade||mat===ao))return
 const mesh=new T.InstancedMesh(g,ghost?glass:mat,a.length)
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
 return {at,b,cyl,done,shadow,round,rotors}
}
export function release(o){o.removeFromParent();o.traverse(m=>{if(m.isInstancedMesh)m.dispose()})}
const dark='#233448',steel='#597183',white='#e9f0ee',silver='#aebfca',orange='#ff6926',blue='#2273c2',cyan='!#57efff'
function factory(p,t){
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
 }else{
 b(0,.225,0,.81,.18,.56,dark)
 b(0,.342,0,.711,.18,.515,'#ffac19')
 b(-.126,.535,0,.39,.328,.46,orange);b(-.11,.575,0,.375,.2,.47,dark)
 b(-.126,.72,0,.443,.061,.5,'#ffcb28')
 b(.41,.189,0,.074,.326,.738,silver,0,0,.21)
 for(let i=-2;i<=2;i++)cyl(i*.134,.192,.281,.129,.02,steel)
 }
}
export function model(t,ghost=false,quiet=false){
 const p=batch();factory(p,t)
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
