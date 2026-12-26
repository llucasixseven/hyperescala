import * as T from 'three'
import {rock,pine} from './shapes.js'

export const falls={x:-1.3,z:-7.12,height:5.74,reach:1.93}
const {sin,cos,abs}=Math
const smooth=T.MathUtils.smoothstep

// Coordinates here are relative to the park. Each cross section runs across
// both banks, with v measured upstream from the rim of the waterfall.
function lip(x){
 const d=abs(x-falls.x)
 return falls.z+smooth(d,1.22,4)*(.56*sin(.89*x)+.26*cos(1.9*x)-.085*Math.max(0,d-8))
}
const channel=v=>falls.x+smooth(v,0,7)*(2.8*sin(.29*v)-1.82*sin(.114*v)+.52*sin(.67*v))
const breadth=v=>1.205+smooth(v,0,6)*(.27*sin(.73*v)+.12*sin(1.34*v))
const surface=v=>falls.height+v*.027
function plateau(x,v){
 const u=abs(x-channel(v))-breadth(v)
 const shoulder=smooth(abs(x-falls.x),3.7+Math.min(6,v*.38),17+Math.min(10,v*.51))
 const meadow=.32*sin(.51*x+.34*v)+.22*cos(.8*x-.72*v)+.56*sin(.37*x-.16*v)
 const h=surface(v)-.22+.39*smooth(u,-.36,.32)+(meadow+.62)*smooth(u,.3,4)
 return T.MathUtils.lerp(h,-.31,shoulder)
}
// The same profile places vegetation and cuts out the banks of the stream.
export function uplandGround(x,z){
 const v=lip(x)-z
 if(v<0)return abs(x-falls.x)<17?null:0
 if(abs(x-channel(v))<breadth(v)+.41)return null
 return plateau(x,v)
}

function sheet(rows,name,flatShading=false){
 const pos=[],rgb=[],indices=[],stride=rows[0].length
 rows.forEach((row,j)=>row.forEach(([x,y,z,color],i)=>{
  pos.push(x,y,z);rgb.push(color.r,color.g,color.b)
  if(i&&j){
   const k=j*stride+i
   indices.push(k-stride-1,k-stride,k,k-stride-1,k,k-1)
  }
 }))
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 const object=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.97,flatShading}))
 object.name=name
 object.receiveShadow=true
 return object
}

export function woodedSlope(area,q,rand){
 const rows=[],stream=[]
 const moss=new T.Color('#60954b'),grass=new T.Color('#99bd5f')
 const river=['#84dcc5','#3fc8c6','#208aa7','#1796ad','#37bdbe','#83dfcb'].map(c=>new T.Color(c))
 const count=112
 // Share the lip vertices with the upper meadow. Soften the face into a
 // grassy hillside at either end, away from the exposed stone by the falls.
 const layers=[
  [0,1.61,'#645b51'],[.14,1.18,'#786654'],[.45,.88,'#877562'],
  [.52,.61,'#9d826a'],[.81,.45,'#a78b70'],[.929,.24,'#c3a47c'],
  [.95,.21,'#739145'],[.967,.14,'#85a34b']
 ]
 for(const [f,d,tone] of layers){
  const row=[]
  for(let i=0;i<=count;i++){
   const x=(i-count/2)*.5,h=plateau(x,0)
   const flank=smooth(abs(x-falls.x),4,15)
   const depth=d*(.96+.13*sin(2*x)+flank*1.62)+.09*sin(4*x+f*11)
   const y=f*h-.13*(1-f)+.21*sin(x*1.33+f)*sin(f*Math.PI)
   const color=new T.Color(tone).lerp(moss,flank).multiplyScalar(.99+.08*sin(4.18*x)+.044*sin(i*37+f))
   row.push([x,y,lip(x)+depth,color])
  }
  rows.push(row)
 }
 for(let j=0;j<=136;j++){
  const v=j*.5,c=channel(v),r=breadth(v),y=surface(v)
  const row=[]
  for(let i=0;i<=count;i++){
   const x=(i-count/2)*.5
   const col=moss.clone().lerp(grass,.53+.23*cos(x*.58+v*.41)+.17*sin(v*.81-x*.36)+.07*rand())
   row.push([x,plateau(x,v),lip(x)-v,col])
  }
  rows.push(row)
  stream.push([-1.09,-.86,-.35,.35,.86,1.09].map((k,i)=>{
   const x=c+k*r
   return [x,y,lip(x)-v,river[i]]
  }))
  if(j>1&&j<88)for(let i=0;i<2;i++){
   const x=c+(rand()-.5)*1.6*r
   q.b(x,y+.021,lip(x)-v,.016+rand()*.041,.009,.12+rand()*.43,'!#85ece4',0,.28*cos(v*.3))
  }
 }
 area.add(sheet(rows.slice(0,layers.length+1),'Encosta da Serra',true),
  sheet(rows.slice(layers.length),'Mata da Serra'),sheet(stream,'Rio da Serra'))
 // Small talus groups with open grass between them.
 for(const x of [-9.5,-6,-3.82,1.42,4.55,8.34]){
  for(let j=0;j<9;j++){
   const a=x+(rand()-.5)*2.24,r=.22+rand()**2*1.46
   const z=lip(a)+1.18+rand()*.68
   if(abs(a-falls.x)<1.84)continue
   q.b(a,r*.25,z,r*1.22,r,r,j%3?'#867969':'#ab967d',rand(),rand(),rand(),rock)
  }
 }
}

// Seeded clusters mix conifers, rounded crowns and occasional autumn foliage.
// Neighbouring samples share a clearing pattern, not a regular planting grid.
export function grove(q,rand){
 const cells=new Map()
 return (x,y,z,size)=>{
  const i=Math.floor(x/1.2),j=Math.floor(z/1.2)
  for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
   const nearby=cells.get(u+','+v)
   if(nearby?.some(t=>Math.hypot(t.x-x,t.z-z)<(t.size+size)*.335))return
  }
  const cell=i+','+j
  if(!cells.has(cell))cells.set(cell,[])
  cells.get(cell).push({x,z,size})
  const a=rand()*6.283,lean=(rand()-.5)*.14
  const mix=.5+.27*sin(x*.71-z*.3)+.15*cos(z*.53+x*.24)
  const cone=rand()<mix
  const {b,cyl}=q
  cyl(x,y+.21*size,z,.093*size,.64*size,'#694832')
  if(cone){
   const shades=rand()<.54?['#174e43','#246f4b','#479453']:['#144744','#21695c','#35916c']
   const width=.61+rand()*.34
   for(let j=0;j<3;j++){
    const r=width*size*(1-.178*j)
    b(x+lean*size*j*.28,y+(.52+.266*j)*size,z,r,.815*size,r,shades[j],0,a+j*.79,lean,pine)
   }
  }else{
   const palette=rand()<.06?['#af5926','#ea9237']:rand()<.58?['#39813f','#7cab3b']:['#296447','#4a9956']
   b(x,y+.716*size,z,.82*size,.87*size,.76*size,palette[0],.18,a,.21,rock)
   for(let j=0;j<3;j++){
    const theta=a+2.09*j,r=(.42+rand()*.22)*size
    b(x+cos(theta)*size*.217,y+(.734+rand()*.27)*size,z+sin(theta)*size*.212,r,.86*r,r,palette[j===1?0:1],.21,theta,.38,rock)
   }
  }
 }
}
