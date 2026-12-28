import * as T from 'three'
import {current} from './current.js'
import {rock,pine,pipe} from './shapes.js'

export const falls={x:-1.3,z:-7.12,height:5.74,reach:1.93}
const {sin,cos,abs}=Math
const smooth=T.MathUtils.smoothstep

// Coordinates here are relative to the park. Each cross section runs across
// both banks, with v measured upstream from the rim of the waterfall.
function lip(x){
 const d=abs(x-falls.x)
 return falls.z+smooth(d,1.22,4)*(.56*sin(.89*x)+.26*cos(1.9*x)-.085*Math.max(0,d-8))
}
const spring=50,pond=44.5
function channel(v){
 const bend=falls.x+smooth(v,0,7)*(2.8*sin(.29*v)-1.82*sin(.114*v)+.52*sin(.67*v))
 return T.MathUtils.lerp(bend,.86+.39*sin(.9*v)+.18*(v-pond),smooth(v,39,44))
}
function breadth(v){
 const r=1.205+smooth(v,0,6)*(.27*sin(.73*v)+.12*sin(1.34*v))
 const pool=2.57*smooth(v,39,44)*(1-smooth(v,45,49.9))
 return T.MathUtils.lerp(r+pool,.64,smooth(v,48,50))
}
const surface=v=>falls.height+Math.min(v,40)*.027
const bankDistance=(x,v)=>Math.max(abs(x-channel(v))-breadth(v),v-spring)
export function mountainWater(x,z){
 const v=lip(x)-z
 if(v<0||v>spring)return
 const c=channel(v),r=breadth(v)
 return {x:T.MathUtils.clamp(x,c-r,c+r),z}
}

// The distant terrain uses much coarser triangles than the stream. Carve a
// wide bed underneath it so even the far bank of the spring stays visible.
export function headwaterHeight(x,z,ground){
 const v=lip(x)-z
 if(v<26||v>spring+15||abs(x)>20)return ground
 const edge=Math.max(0,bankDistance(x,v)-1.9)
 return Math.min(ground,surface(v)-.84+.48*edge**1.33)
}
const trailX=v=>2.04+.15*v+.57*sin(.94*v-.7)+.32*sin(1.57*v)
const trailEnd=12.25
function plateau(x,v){
 const u=bankDistance(x,v)
 const shoulder=smooth(abs(x-falls.x),3.7+Math.min(6,v*.38),17+Math.min(10,v*.51))
 const meadow=.32*sin(.51*x+.34*v)+.22*cos(.8*x-.72*v)+.56*sin(.37*x-.16*v)
 const h=surface(v)-.22+.39*smooth(u,-.36,.32)+(meadow+.62)*smooth(u,.3,4)
 return T.MathUtils.lerp(h,-.31,shoulder)
}
// The same profile places vegetation and cuts out the banks of the stream.
export function uplandGround(x,z){
 const v=lip(x)-z
 if(v<0)return abs(x-falls.x)<17?null:0
 if(bankDistance(x,v)<.41||v<trailEnd&&abs(x-trailX(v))<.58)return null
 if(v>spring-1&&v<spring+2.7&&abs(x-channel(spring))<2.8)return null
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

// Interpolate on the same two triangles as the meadow, including the
// irregular edge of the cliff. The path stays against the slope at any zoom.
function onSlope(x,v){
 const x0=Math.floor(x*2)*.5,v0=Math.floor(v*2)*.5
 const a=(x-x0)*2,b=(v-v0)*2
 const y=plateau(x0,v0)*(1-Math.max(a,b))+plateau(x0+.5,v0+.5)*Math.min(a,b)
  +(a>b?plateau(x0+.5,v0):plateau(x0,v0+.5))*abs(a-b)
 return [x,y,lip(x0)*(1-a)+lip(x0+.5)*a-v]
}
function footpath(area,q){
 const rows=[],earth=new T.Color('#cf9c5f'),edge=new T.Color('#a48b50')
 for(let i=0;i<=120;i++){
  const v=.42+(trailEnd-.42)*i/120
  const width=(.212+.022*sin(3*v)+.135*(1-smooth(v,.42,1.54)))*(1-.91*smooth(v,10.5,trailEnd))
  rows.push([-1,-.67,0,.67,1].map(k=>{
   const [x,y,z]=onSlope(trailX(v)+k*width,v)
   return [x,y+.021,z,(abs(k)===1?edge:earth).clone().multiplyScalar(.98+.064*cos(i*.7+k))]
  }))
 }
 area.add(sheet(rows,'Trilha da cachoeira'))
 const rail=[]
 for(const x of [1.25,1.84,2.43,3.02]){
  const [,y,z]=onSlope(x,.29)
  q.cyl(x,y+.148,z,.055,.366,'#684733')
  rail.push([x,y+.293,z])
 }
 pipe(q,rail,.055,'#946239')
 pipe(q,rail.map(([x,y,z])=>[x,y-.138,z]),.04,'#a87949')
 const [x,y,z]=onSlope(trailX(6.2)-.39,6.2)
 q.cyl(x,y+.23,z,.053,.55,'#765133')
 q.b(x,y+.418,z,.388,.128,.044,'#a8703d',0,.27)
 q.b(x,y+.422,z+.024,.185,.037,.011,'#fff3b1',0,.27)
}

function springRocks(area,q){
 const x=channel(spring),y=surface(spring),z=lip(x)-spring
 // A short run of water emerges from the gap between the headstones.
 const rows=[]
 for(const [dx,dy,dz,w] of [[-.13,.93,-.64,.29],[-.08,.91,-.17,.33],[0,.82,.12,.39],[.08,.36,.48,.41],[.12,-.04,.62,.5]]){
  rows.push(['#95eee0','#53c9cc','#d6fffa','#47b7cb','#c3fff9'].map((color,i)=>
   [x+dx+w*(i/2-1),y+dy,z+dz,new T.Color(color)]))
 }
 const flow=sheet(rows.reverse(),'Nascente da Serra')
 flow.material.side=T.DoubleSide
 area.add(flow)
 for(const [dx,dy,dz,w,h,d] of [
  [0,.14,-.7,2.13,1.52,1.47],[-.34,1.06,-1.54,2.64,2.13,1.95],
  [-1.24,.34,-.2,1.89,2.19,2.06],[1.12,.44,-.15,1.58,1.93,1.83],
  [-2.14,.12,.73,1.29,1.11,1.63],[2.14,.12,.63,2.05,1.57,2.12]
 ])q.b(x+dx,y+dy,z+dz,w,h,d,dx<0?'#887962':'#756b61',.19,dx*.57,.18,rock)
 for(let i=0;i<12;i++)q.b(x+.12+.46*sin(i*5),y+.018,z+.71+.148*cos(i*3),.185,.103,.235,'!#c2fff7',i,i,.6,rock)
 for(let i=0;i<39;i++){
  const v=40+i*.25,r=.14+.33*cos(i*8.47)**4
  const a=channel(v)+(i%2?1:-1)*(breadth(v)-.09+.16*sin(i))
  q.b(a,y+.018,lip(a)-v,r*1.32,r,r*1.11,i%3?'#938572':'#716d65',i,.35*i,-.13,rock)
 }
 return current(flow,5,{width:.78,speed:1.86,reverse:true})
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
  if(v<=spring)stream.push([-1.09,-.86,-.35,.35,.86,1.09].map((k,i)=>{
   const x=c+k*r
   return [x,y,lip(x)-v,river[i]]
  }))
 }
 const riverMesh=sheet(stream,'Rio da Serra')
 area.add(sheet(rows.slice(0,layers.length+1),'Encosta da Serra',true),
  sheet(rows.slice(layers.length),'Mata da Serra'),riverMesh)
 const upper=current(riverMesh,6,{width:2.6,speed:1.54,reverse:true,rush:.48})
 const source=springRocks(area,q)
 footpath(area,q)
 // Small talus groups with open grass between them.
 for(const x of [-9.5,-6,-3.82,1.42,4.55,8.34]){
  for(let j=0;j<9;j++){
   const a=x+(rand()-.5)*2.24,r=.22+rand()**2*1.46
   const z=lip(a)+1.18+rand()*.68
   if(abs(a-falls.x)<1.84)continue
   q.b(a,r*.25,z,r*1.22,r,r,j%3?'#867969':'#ab967d',rand(),rand(),rand(),rock)
  }
 }
 return time=>{upper(time);source(time)}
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
