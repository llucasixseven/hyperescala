import * as T from 'three'
import {current} from './current.js'
import {batch} from './models.js'
import {rock,pine,pipe} from './shapes.js'
import {falls,woodedSlope,grove} from './uplands.js'
import {park,parkIndex} from './land.js'

const turn=Math.PI*2
const wood='#92583b',plank='#d79b5b',cream='#fff4ce'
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
// The water stays below this layer even as the reservoir recedes. Travelling
// wave fronts fade into the lake, independently of the airborne spray.
function impact(){
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{time:{value:0}},
  vertexShader:`
   varying vec2 at;
   void main(){
    at=vec2(position.x,1.0-position.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
   }`,
  fragmentShader:`
   varying vec2 at;
   uniform float time;
   void main(){
    float t=time;
    vec2 p=at;
    float churn=sin(7.2*p.x+2.3*t)*cos(8.1*p.y-3.6*t)
               +.55*sin(14.0*p.y+11.2*p.x-4.1*t)
               +.32*cos(28.3*p.x-15.2*p.y+5.4*t);
    float edge=length(vec2(max(abs(p.x)-1.19,0.),p.y*1.21))+.104*churn;
    float foam=1.-smoothstep(.22,.68,edge);
    float dist=length(vec2(p.x*.7,p.y+.19));
    float ripple=sin(3.7*p.x+1.34*t)*sin(3.*p.y-1.7*t);
    float phase=dist*10.5-4.2*t+ripple*.56+.16*churn;
    float envelope=smoothstep(.35,.96,dist)*(1.-smoothstep(1.1,2.56,dist))
                  *smoothstep(-.32,.38,p.y);
    float crest=pow(.5+.5*sin(phase),7.)*(.52+.27*ripple+.12*churn)*envelope;
    float mist=(1.-smoothstep(.2,1.64,edge))*(.46+.09*churn);
    vec3 tint=mix(vec3(.10,.88,.90),vec3(.9,1.,1.),clamp(foam+crest,0.,1.));
    gl_FragColor=vec4(tint,min(.98,.92*foam+mist+crest));
    #include <colorspace_fragment>
   }`
 })
 const wash=new T.Mesh(new T.PlaneGeometry(8,5),mat)
 wash.name='Espuma da queda'
 wash.rotation.x=-Math.PI/2
 wash.position.set(falls.x,.087,falls.z+falls.reach+1.14)
 return wash
}
function cascade(){
 const pos=[],colors=[],faces=[],strips=23
 const tint=new T.Color()
 for(let j=0;j<=18;j++){
  const t=j/18
  for(let i=0;i<=strips;i++){
   const x=(i/strips-.5)*(2.41+t*.87)
   pos.push(falls.x+x,falls.height*(1-t*t),falls.z+falls.reach*t+.06*t*Math.cos(i*3.81))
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
 const curtain=current(veil,strips+1,{width:2.41,speed:1.18,fall:true})
 const wash=impact()
 const drops=new T.InstancedMesh(new T.IcosahedronGeometry(.5,0),new T.MeshBasicMaterial({color:'#e5ffff'}),188)
 drops.frustumCulled=false;veil.add(drops)
 const pose=new T.Object3D()
 function animate(time){
  curtain(time)
  wash.material.uniforms.time.value=time
  for(let i=0;i<drops.count;i++){
   const side=(i*.618034%1)*2-1,v=(time*((i<76?1.18:.92)+.19*Math.cos(i))+i*.718)%1
   if(i<76){
    pose.position.set(falls.x+side*(1.15+.31*v),falls.height*(1-v*v),falls.z+.07+falls.reach*v)
    pose.scale.set(.042,.08+v*.66,.04)
    pose.rotation.x=-Math.atan2(falls.reach,2*v*falls.height)
   }else{
    const spray=i>154
    const size=Math.sin(Math.PI*v)*(spray?.091:.29+.12*Math.cos(i))
    const lift=spray?1.83+.78*Math.sin(i*11):.66+.42*Math.sin(i*11)
    pose.position.set(falls.x+side*(1.58+v*.45),.064+v*(1-v)*lift,falls.z+falls.reach+v*(.78+.43*Math.sin(i*19)))
    pose.scale.set(size,spray?size:size*.76,size)
    pose.rotation.x=i+2*v
   }
   pose.updateMatrix();drops.setMatrixAt(i,pose.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
 }
 return {veil,wash,animate}
}
export function mountainPark(scene){
 const area=new T.Group()
 area.name='Parque da Serra'
 area.position.set(park.x,0,park.z)
 scene.add(area)
 let seed=91397
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const q=batch(),{b,cyl}=q
 const flow=woodedSlope(area,q,rand)
 const plant=grove(q,rand)
 const water=new T.Group()
 const sand=basin([[0,.031,'#937e56'],[.91,.027,'#ac9060'],[1.016,.021,'#edd592'],[1.062,.008,'#aeba5b']])
 water.add(basin([[0,.052,'#0d6180'],[.45,.056,'#0e7d9d'],[.83,.056,'#169eb5'],[.946,.059,'#39ccca'],[1,.062,'#a1f3d1']]))
 const shine=batch()
 for(let i=0;i<208;i++){
  const [x,z]=bank(rand()*turn,.94*Math.sqrt(rand()))
  shine.b(x,.072,z,.09+rand()*.46,.009,.019,i%4?'!#81dbe3':'!#d1f7f1')
 }
 const glints=shine.done(),fall=cascade()
 water.add(glints)
 area.add(sand,water,fall.veil,fall.wash)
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
 for(let j=0;j<692;j++){
  const x=rand()*30-15,z=rand()*14-5.55
  const [bx,bz]=bank(Math.atan2(z/park.rz,x/park.rx),1.125)
  if(Math.hypot(x,z)<Math.hypot(bx,bz)+.53||z>4&&Math.abs(x)<7.2)continue
  if(rand()<.64+.28*Math.sin(.81*x+z*.625)+.16*Math.cos(z*1.09-x*.51))plant(x,-.03,z,.53+rand()*1.17)
 }
 // Low shrubs and reed beds leave the path and the river mouth open.
 for(let i=0;i<36;i++){
  const a=rand()*turn
  const [x,z]=bank(a,1.24)
  if(z< -4.26||z>3.9&&Math.abs(x)<7.7)continue
  for(let j=0;j<6;j++){
   const r=.16+rand()*.45
   b(x+rand()-.5,.12,z+rand()-.5,r,.76*r,r,j%3?'#599343':'#95bb4c',0,rand()*6,.13,rock)
  }
 }
 for(const a of [.2,.65,2.27,2.98,3.52,3.89,5.8])for(let i=0;i<26;i++){
  const [x,z]=bank(a+(rand()-.5)*.13,.99+rand()*.041)
  const h=.11+rand()*.28
  b(x,.04+h*.5,z,.037,h,.038,i%4?'#659039':'#a5c951',.3*rand(),rand()*5,.47-rand(),pine)
 }
 for(const [x,z] of [[-5.92,-1.9],[6.19,-.85],[5.4,-2.07]]){
  b(x,.09,z,2.36,.71,1.89,'#a89e82',0,x,0,rock)
  b(x,.26,z,2.02,.62,1.52,'#659846',0,x,0,rock)
  for(let j=0;j<4;j++)plant(x+rand()-.5,.41,z+rand()-.5,.57+rand()*.57)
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
 const box=new T.Box3(new T.Vector3(park.x-29,-1,park.z-80),new T.Vector3(park.x+29,11,park.z+10))
 const frustum=new T.Frustum(),matrix=new T.Matrix4()
 return (s,camera,time)=>{
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  area.visible=frustum.intersectsBox(box)
  if(!area.visible)return
  const k=.65+.35*Math.sqrt(s.land.stock[parkIndex]/100)
  water.scale.set(k,1,k)
  water.position.z=-5.05*(1-k)
  pump.visible=s.land.taps[parkIndex]
  paddles.visible=!pump.visible
  paddles.position.set(.13*Math.cos(time*.41),.027*Math.sin(time*2),.09*Math.sin(time*.53))
  glints.position.x=.085*Math.sin(time*1.25)
  flow(time)
  fall.animate(time)
 }
}
