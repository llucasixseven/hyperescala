import * as T from 'three'
import {batch} from './models.js'
import {dome,rock,pine,ring,pipe} from './shapes.js'
import {park,parkIndex} from './land.js'

const turn=Math.PI*2,stone=new T.CylinderGeometry(.47,.55,1,7).toNonIndexed()
stone.computeVertexNormals()
const wood='#92583b',plank='#d79b5b',cream='#fff4ce'
const falls={x:-1.3,z:-7.12,height:5.74}
function bank(a,r=1){
 const k=r*(1+.065*Math.sin(3*a-.35)+.045*Math.sin(6*a+.85)+.032*Math.sin(9*a-1.7)+.014*Math.cos(17*a))
 return [park.rx*k*Math.cos(a),park.rz*k*Math.sin(a)]
}
// Each band follows the same shoreline, from dark central water to the shallows.
function basin(bands){
 const points=[],colors=[],triangles=[],steps=104
 for(const [r,y,tone] of bands){
  const color=new T.Color(tone)
  for(let i=0;i<steps;i++){
   const [x,z]=bank(turn*i/steps,r)
   points.push(x,y,z);colors.push(color.r,color.g,color.b)
  }
 }
 for(let j=0;j<bands.length-1;j++)for(let i=0;i<steps;i++){
  const a=j*steps+i,b=j*steps+(i+1)%steps
  triangles.push(a,b,a+steps,b,b+steps,a+steps)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(triangles);g.computeVertexNormals()
 const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}))
 mesh.receiveShadow=true
 return mesh
}
function cascade(){
 const pos=[],colors=[],faces=[],strips=23
 const tint=new T.Color()
 for(let j=0;j<=18;j++){
  const t=j/18
  for(let i=0;i<=strips;i++){
   const x=(i/strips-.5)*(2.41+t*.87)
   pos.push(falls.x+x,falls.height*(1-t*t),falls.z+1.93*t+.06*Math.cos(i*3.81))
   tint.set(['#6be3eb','#c6f8fa','#75d7e4','#259fc8','#89f4e8'][i%5]).lerp(new T.Color('#f0ffff'),t**6)
   colors.push(tint.r,tint.g,tint.b)
   const a=j*(strips+1)+i
   if(i!==strips&&j!==18)faces.push(a,a+strips+1,a+1,a+1,a+strips+1,a+strips+2)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(faces)
 const veil=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 veil.name='Cachoeira da Serra'
 const drops=new T.InstancedMesh(new T.IcosahedronGeometry(.5,0),new T.MeshBasicMaterial({color:'#e5ffff'}),140)
 drops.frustumCulled=false;veil.add(drops)
 const pose=new T.Object3D()
 function animate(time){
  for(let i=0;i<drops.count;i++){
   const side=Math.sin(i*37.15),v=(time*(.67+.07*Math.cos(i))+i*.718)%1
   if(i<76){
    pose.position.set(falls.x+side*(1.15+.31*v),falls.height*(1-v*v),falls.z+.105+1.93*v)
    pose.scale.set(.046,.08+v*.68,.042)
    pose.rotation.x=-Math.atan2(1.93,2*v*falls.height)
   }else{
    const size=(1-v)*.28+.036
    pose.position.set(falls.x+side*(1.42+v*.72),.16+v*(1-v)*(1.2+1.04*Math.sin(i*11)),falls.z+1.91+v*(1+.47*Math.sin(i*19)))
    pose.scale.set(size,size,size)
   }
   pose.updateMatrix();drops.setMatrixAt(i,pose.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
 }
 return {veil,animate}
}
export function mountainPark(scene){
 const area=new T.Group()
 area.name='Parque da Serra'
 area.position.set(park.x,0,park.z)
 scene.add(area)
 let seed=91397
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const q=batch(),{b,cyl}=q
 function fir(x,y,z,r){
  cyl(x,y+.27*r,z,.112*r,.58*r,'#704336')
  const palette=rand()<.58?['#154944','#26664b','#479147']:['#0d4b48','#13705e','#2c8c62']
  for(let j=0;j<3;j++)b(x,y+(.56+j*.287)*r,z,(.87-j*.138)*r,.846*r,(.87-j*.138)*r,palette[j],0,j,0,pine)
 }
 // A stepped escarpment leaves a channel for the stream at the top.
 for(let i=-19;i<=22;i++){
  const x=falls.x+i*1.17
  const z=-8.63+.185*Math.abs(i)+.63*Math.sin(i*.81)-.46*Math.max(0,Math.abs(i)-13)
  const center=Math.abs(i)<=1
  const front=center?-9.14:z
  const h=center?5.63:Math.max(1,6.89-.255*Math.abs(i)+.94*Math.sin(i*1.26)+rand()*.85)
  const span=center?4:3.35+rand()*.98
  const column=(y,r,depth,color)=>b(x,y,front,r,depth,span,color,0,.12*Math.sin(i*11),0,stone)
  column(h*.39,2.33,h*.82,i%3?'#766356':'#77665e')
  column(h*.72,2.26,h*.45,i%2?'#a7866d':'#9c7964')
  column(h-.21,2.41,.49,'#caa17d')
  column(h+.025,2.44,.14,center?'#53988d':'#7caa50')
  if(!center){
   for(let j=0;j<3;j++)fir(x+rand()-.5,h+.046,front+rand()*2-.96,.74+rand()*.8)
   for(let j=0;j<10;j++){
    const r=.49+rand()*1.23
    b(x+rand()*1.7-.87,r*.26,front+span*.44+rand()*1.26,r,r*(.6+rand()),r,'#837365',rand(),rand(),rand(),rock)
   }
  }
  if(Math.abs(i)>1)for(let j=0;j<3;j++){
   const top=Math.max(1,5.6+.65*rand()+.12*Math.abs(i)-Math.max(0,Math.abs(i)-13)*.9)
   b(x,top/2,-11.42-j*2.5,2.5,top,4.1,'#816956',0,0,0,stone)
   b(x,top,-11.42-j*2.5,2.6,.24,4.21,'#609447',0,0,0,stone)
   fir(x,top,-11.42-j*2.5,.85+rand()*1.12)
  }
 }
 b(falls.x,2.73,-13.1,3.82,5.54,11.66,'#7b685d')
 b(falls.x,5.61,-13,2.41,.258,11.8,'#23adcb')
 // A spring pool and the ridge behind it tie the rock shelves into the hills.
 for(let i=-15;i<=15;i++){
  const x=falls.x+i*1.37,h=5.28+rand()*1.45+Math.sin(i*.695)-.52*Math.max(0,Math.abs(i)-9)
  const z=-19.66+Math.cos(.72*i)*1.75
  b(x,h/2,z,3.77,h,5.12,'#6d675b',0,i*.03,0,stone)
  b(x,h,z,3.86,.31,5.18,'#608146',0,i*.03,0,stone)
  for(let j=0;j<4;j++)fir(x+rand()-.5,h,z+rand()*2-1,1+rand()*1.4)
 }
 for(const side of [-1,1]){
  for(let j=0;j<4;j++){
   const x=falls.x+side*(1.66+rand()*.32),z=-16.03-j*.934
   b(x,2.99,z,1.47,6.1,2.01,'#827462',0,j,0,stone)
   fir(x,5.98,z,1+rand()*.48)
  }
 }
 for(let j=0;j<44;j++)b(falls.x+rand()*2-.99,5.746,-7.19-rand()*10,.046,.018,rand()*.75+.24,'!#a0f7f6')
 const water=new T.Group()
 const sand=basin([[0,.031,'#937e56'],[.91,.027,'#ac9060'],[1.016,.021,'#edd592'],[1.062,.008,'#aeba5b']])
 water.add(basin([[0,.052,'#0d6180'],[.45,.056,'#0e7d9d'],[.83,.056,'#169eb5'],[.946,.059,'#39ccca'],[1,.062,'#a1f3d1']]))
 const shine=batch(),foam=batch()
 for(let i=0;i<208;i++){
  const [x,z]=bank(rand()*turn,.94*Math.sqrt(rand()))
  shine.b(x,.072,z,.09+rand()*.46,.009,.019,i%4?'!#81dbe3':'!#d1f7f1')
 }
 for(let i=0;i<48;i++){
  const r=.21+rand()*.74
  foam.b(falls.x+rand()*3.32-1.66,.09+rand()*.17,-5.04+rand()*.62,r,r*.61,r,i%2?'!#d1ffff':'#f4f9fa',0,i,0,rock)
 }
 for(let i=0;i<4;i++)foam.b(falls.x,.083,-4.82,2.6+i*.95,.7,1.11+i*.58,'!#b7f8ec',0,0,0,ring)
 const crests=foam.done(),glints=shine.done(),fall=cascade()
 water.add(glints)
 area.add(sand,water,fall.veil,crests)
 // A continuous lakeside trail, fishing pier and picnic sites.
 const trail=[]
 for(let i=0;i<=96;i++){
  const a=i*turn/96
  const [x,z]=bank(a,1.125)
  trail.push([x,-.135,z])
  if(z< -4)continue
  const [bx,bz]=bank(a,1.015)
  if(i%3!==0){
   const r=.126+rand()*.48
   b(bx,r*.157,bz,r,r*.65,r,i%2?'#aba18c':'#706f6c',0,i,.13,rock)
  }
  if(i%6===0){
   cyl(x,.26,z,.038,.554,'#33454b')
   b(x,.564,z,.105,.169,.105,'!#fff2ba')
  }
 }
 pipe(q,trail,.404,'#d6b178')
 for(let j=0;j<356;j++){
  const x=rand()*30-15,z=rand()*14-5.55
  if(Math.hypot(x/park.rx,z/park.rz)<1.29||z>4&&Math.abs(x)<8)continue
  fir(x,-.03,z,.57+rand()*1.36)
 }
 for(const [x,z] of [[-5.92,-1.9],[6.19,-.85],[5.4,-2.07]]){
  b(x,.09,z,2.36,.71,1.89,'#a89e82',0,x,0,rock)
  b(x,.26,z,2.02,.62,1.52,'#659846',0,x,0,rock)
  for(let j=0;j<3;j++)fir(x+rand()-.5,.38,z+rand()-.5,.64+rand()*.62)
 }
 for(let i=0;i<19;i++){
  const z=3.55+i*.176
  b(1,.261,z,i<5?2.04:.99,.095,.166,plank)
  if(i%4===0)for(const dir of [-1,1])cyl(1+dir*(i<5?.942:.456),.239,z,.089,.56,wood)
 }
 b(1,.031,7.88,1.015,.066,1.64,'#d5b472')
 for(const x of [-3.7,4.53,6.01]){
  const z=6.8+Math.sin(x)*.36
  b(x,.247,z,.764,.065,.385,wood)
  for(const side of [-1,1]){
   b(x+side*.25,.124,z,.073,.244,.282,wood)
   b(x,.146,z+side*.32,.764,.073,.13,plank)
  }
  cyl(x,.585,z,.042,.915,wood)
  b(x,1.07,z,1.255,.435,1.255,x<0?'#fd9624':x<5?'#f54a41':'#2998cb',0,.15,0,pine)
  b(x,1.176,z,.74,.27,.74,cream,0,.15,0,pine)
 }
 for(const i of [-1,1])cyl(i*.861+1,.55,8.41,.13,1.1,wood)
 b(1,1.08,8.41,2.06,.404,.11,'#265249')
 for(let i=0;i<3;i++)b(.67+.332*i,1.099,8.479,.36,.331,.086,cream,0,0,0,pine)
 const boats=batch()
 for(const [x,z,color] of [[-2.64,1.28,'#f75234'],[2.16,3.42,'#ffe462'],[4.47,.62,'#f35232']]){
  boats.b(x,.13,z,.411,.188,.954,color,0,x,0,rock)
  boats.b(x,.206,z,.289,.044,.54,cream,0,x)
  boats.b(x,.24,z,.719,.042,.041,wood,0,x)
 }
 const paddles=boats.done()
 water.add(paddles)
 const works=batch()
 works.b(1,.59,4.06,1.25,.61,.932,'#477385')
 works.b(1,.941,4.06,1.39,.114,1,'#eff1cf')
 works.cyl(1,1.14,4.06,.48,.364,'#e47435')
 for(const x of [.82,1.18])pipe(works,[[x,.06,2.4],[x,.72,2.4],[x,.72,4],[x,.195,4.69],[x,.195,9]],.16,'#535f63')
 const pump=works.done()
 area.add(q.done(),pump)
 const sphere=new T.Sphere(new T.Vector3(25,3,-37),24)
 const frustum=new T.Frustum(),matrix=new T.Matrix4()
 return (s,camera,time)=>{
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  area.visible=frustum.intersectsSphere(sphere)
  if(!area.visible)return
  const k=.65+.35*Math.sqrt(s.land.stock[parkIndex]/100)
  water.scale.set(k,1,k)
  water.position.z=-5.05*(1-k)
  pump.visible=s.land.taps[parkIndex]
  paddles.visible=!pump.visible
  paddles.position.set(.13*Math.cos(time*.41),.027*Math.sin(time*2),.09*Math.sin(time*.53))
  glints.position.x=.085*Math.sin(time*1.25)
  crests.position.y=.045*Math.sin(time*4.3)
  fall.animate(time)
 }
}
