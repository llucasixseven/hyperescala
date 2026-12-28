import * as T from 'three'
import {avenueEnd} from './land.js'

// The straight avenue and the pass share a tangent and a distance coordinate.
export const passX=50,passStart=avenueEnd(passX)
const line=new T.CatmullRomCurve3([
 [passX,passStart],[50,60.3],[48.4,62.3],[41,64.1],[39,66.3],
 [41,68.2],[51,68.8],[61.6,70.2],[63.2,72.6],[60.8,74.5],
 [51,75.1],[43.3,76.2],[41.4,78.7],[43.3,81],[51,81.8],
 [58.4,83.6],[59.7,86],[57.4,88.1],[52,89.8],[50.4,92.8],
 [52,98],[57.4,106.2],[58,114],[57,126],[54,141],[54,218]
].map(([x,z])=>new T.Vector3(x,0,z)))
line.arcLengthDivisions=2400
export const passLength=line.getLength()
const points=line.getSpacedPoints(Math.ceil(passLength/.15))
const interval=passLength/(points.length-1)
const {min,max,abs,hypot}=Math
const {lerp,smoothstep,clamp}=T.MathUtils

// Ease into the grade and flatten at the saddle before the far descent.
function grade(s){
 const ramp=(d,w)=>d<0?0:d<w?d*d/(2*w):d-w*.5
 return .097*(ramp(s,6)-ramp(s-104,16))-.053*(ramp(s-122,16)-ramp(s-192,20))
}
const cells=new Map()
const cell=(x,z)=>Math.floor(x/4)+128*Math.floor(z/4)
for(let i=0;i<points.length;i++){
 const p=points[i],a=points[max(0,i-1)],b=points[min(points.length-1,i+1)]
 p.y=grade(i*interval)
 const length=hypot(b.x-a.x,b.z-a.z)
 p.dx=(b.x-a.x)/length;p.dz=(b.z-a.z)/length
 p.pitch=Math.atan2(grade((i+1)*interval)-grade((i-1)*interval),length)
 // A sparse lookup keeps terrain generation independent of the road length.
 if(i%4)continue
 for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
  const key=cell(p.x,p.z)+x+128*z
  if(!cells.has(key))cells.set(key,[])
  cells.get(key).push(i)
 }
}
for(let i=0;i<points.length;i++){
 const a=points[max(0,i-4)],b=points[min(points.length-1,i+4)]
 points[i].bend=(a.dx*b.dz-a.dz*b.dx)/(8*interval)
}

export function passAt(distance){
 const u=clamp(distance/interval,0,points.length-1),i=min(points.length-2,Math.floor(u))
 const a=points[i],b=points[i+1],t=u-i
 return {x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t),
  dx:lerp(a.dx,b.dx,t),dz:lerp(a.dz,b.dz,t),pitch:lerp(a.pitch,b.pitch,t),bend:lerp(a.bend,b.bend,t)}
}

// Leave a level bench under the pavement and blend each cut into the hillside.
export function nearPass(x,z){
 if(z<passStart-4||x<34||x>68)return
 const list=cells.get(cell(x,z))
 if(!list)return
 let best=16,index
 for(const i of list){
  const a=points[i],d=(a.x-x)**2+(a.z-z)**2
  if(d<best){best=d;index=i}
 }
 if(index==null)return
 const a=points[index],ds=(x-a.x)*a.dx+(z-a.z)*a.dz
 return {distance:Math.sqrt(max(0,best-ds*ds)),height:grade(index*interval+ds)}
}

export function passGround(x,z,ground){
 const cut=nearPass(x,z)
 if(!cut)return ground
 return lerp(cut.height-.018,ground,smoothstep(cut.distance,.89,3.96))
}

export function mountainRoad(scene,q){
 const xyz=[],rgb=[],faces=[]
 const asphalt=new T.Color('#58606a'),edge=new T.Color('#c3c5b1'),paint=new T.Color('#fbf2c8')
 const angles=new T.Euler()
 const across=(p,r)=>[p.x-p.dz*r,p.z+p.dx*r]
 // Continuous ribbons keep the road, markings and embankment together in bends.
 function band(l,r,h,k,color){
  const start=xyz.length/3
  for(const [i,p] of points.entries()){
   for(const [d,y] of [[l,h],[r,k]]){
    const [x,z]=across(p,d)
    xyz.push(x,p.y+y,z);rgb.push(color.r,color.g,color.b)
   }
   if(i){
    const a=start+2*i
    faces.push(a-2,a-1,a,a-1,a+1,a)
   }
  }
 }
 band(-.297,.297,.035,.035,asphalt)
 for(const side of [-1,1]){
  band(.297*side,.388*side,.035,.023,edge)
  band(.388*side,.511*side,.023,-.14,new T.Color('#978b70'))
  band(.256*side,.27*side,.039,.039,paint)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(faces);geo.computeVertexNormals()
 const road=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 road.name='Estrada da Serra'
 road.receiveShadow=true;scene.add(road)
 for(let i=0;i<passLength/.49;i++){
  const p=passAt((i+.5)*.49)
  angles.set(0,Math.atan2(-p.dz,p.dx),p.pitch,'YXZ').reorder('XYZ')
  const beam=(d,y,len,h,w,c)=>{
   const [x,z]=across(p,d)
   q.b(x,p.y+y,z,len,h,w,c,angles.x,angles.y,angles.z)
  }
  beam(0,.038,.235,.008,.024,'#fbf2c8')
  if(abs(p.bend)<.085)continue
  const side=-Math.sign(p.bend)
  beam(side*.343,.154,.56,.047,.028,'#d6dbd4')
  beam(side*.343,.096,.032,.148,.032,'#58616a')
  if(i%2===0)beam(side*.344,.194,.071,.05,.041,'#ffad30')
 }
}
