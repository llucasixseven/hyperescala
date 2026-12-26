import * as T from 'three'
import {sources} from './land.js'
import {batch} from './models.js'
import {rock,shrub,pipe} from './shapes.js'

// Fit the whole bank inside the three-by-three reservation. The lobes open
// towards the trees, with a firmer shore facing a street or the museum.
const profiles=[
 [[-1.25,-.31],[-.97,-1.13],[-.28,-1.22],[.14,-.99],[.92,-1.13],[1.24,-.83],[1.14,-.25],[.66,.29],[.39,1.01],[-.35,1.16],[-.58,.65],[-.53,.24]],
 [[-1.19,-.68],[-.75,-1.18],[-.04,-.92],[.32,-.55],[1,-.61],[1.22,.15],[1.03,.78],[.88,1.13],[.15,1.19],[-.66,1.18],[-1.18,1.11],[-.95,.33],[-1.2,-.03]],
 [[-1.1,-.96],[-.45,-1.11],[.35,-.61],[1.01,-.42],[1.21,.26],[.86,.76],[.53,1.19],[-.23,1.02],[-.89,.41],[-1.21,-.12]]
]
export const shores=profiles.map(points=>new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),true).getSpacedPoints(80).slice(0,-1))

function surface(rim,layers){
 const pos=[],col=[],idx=[],n=rim.length
 layers.forEach(([radius,y,color],row)=>{
  rim.forEach(({x,z},i)=>{
   pos.push(x*radius,y,z*radius)
   const c=new T.Color(color).multiplyScalar(.96+.04*Math.sin(i*.48))
   col.push(c.r,c.g,c.b)
   if(!row)return
   const a=(row-1)*n+i,b=(row-1)*n+(i+1)%n
   idx.push(a,b,a+n,b,b+n,a+n)
  })
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(idx);g.computeVertexNormals()
 const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.receiveShadow=true
 return mesh
}

export function pond(scene,index){
 const {x,z,name}=sources[index],rim=shores[index]
 const site=new T.Group(),q=batch(),water=new T.Group(),ripples=batch()
 site.name=name;water.name='Espelho de água'
 site.position.set(x,0,z)
 scene.add(site);site.add(water)
 site.add(surface(rim,[[0,.006,'#997550'],[.94,.018,'#bc975d'],[1.025,.028,'#d7c788'],[1.1,.038,'#92ac56'],[1.18,-.012,'#80ae4e']]))
 water.add(surface(rim,[[0,.034,['#126c7e','#106184','#137a9e'][index]],[.64,.034,'#228e9e'],[.86,.034,'#43bcc0'],[1,.034,'#86d5b5']]))
 let seed=784+index
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<27;i++){
  const a=rim[Math.floor(rnd()*rim.length)],r=.18+.61*rnd()
  ripples.b(a.x*r,.042,a.z*r,.036+rnd()*.136,.009,.015,'!#99e5e1',0,-.23,0,shrub)
 }
 const plants=[[2,18,28,63,69],[7,15,24,66],[3,24,45,58,65]][index]
 for(const j of plants){
  for(let i=0;i<20;i++){
   const pt=rim[(j+Math.floor(rnd()*5))%rim.length],r=.966+rnd()*.134
   const h=.06+rnd()*.216
   q.b(pt.x*r,.027+h/2,pt.z*r,.034,h,.029,rnd()<.5?'#689638':'#a8c239',.28-rnd()*.56,rnd(),.31-rnd()*.62,shrub)
  }
  for(let i=0;i<6;i++){
   const pt=rim[(j+4+i)%rim.length],r=.065+rnd()*.167
   q.b(pt.x*1.024,.034,pt.z*1.024,r,.68*r,r*.93,rnd()<.5?'#867e69':'#a2a392',.23,i,.1,rock)
  }
 }
 if(index===0){
  // A pair of wading herons and floating pads by the quieter bank.
  for(const side of [-1,1]){
   const a=-.46+.168*side,b=-.66
   for(const j of [-1,1])q.cyl(a+j*.033,.111,b,.012,.175,'#705335')
   q.b(a,.22,b,.221,.117,.127,'#fffbeb',.2,0,0,rock)
   pipe(q,[[a+.06,.234,b],[a+.033,.337,b],[a+.101,.437,b]],.031,'#fffcea')
   q.b(a+.12,.437,b,.098,.069,.076,'#fffcea',0,0,0,rock)
   q.b(a+.2,.427,b,.116,.018,.026,'#f5a323')
   for(let i=0;i<7;i++)ripples.cyl(.23+side*rnd()*.19,.049,.42+rnd()*.206,.093+rnd()*.057,.012,'#699844')
  }
 }else if(index===1){
  // Low spillway and stone embankment parallel to the southern road.
  for(let i=0;i<12;i++)q.b(-.93+.16*i,.076,1.29,.155,.147,.194,'#a9a798')
  for(let i=0;i<6;i++)q.b(-.295+.077*i,.11,1.19,.059,.208,.188,'#526674')
 }else{
  // Short timber lookout aligned with the street below the museum.
  for(let i=0;i<9;i++)q.b(-.03,.116,.56+i*.105,.576,.059,.099,i%3?'#ae7140':'#d99e56')
  for(const a of [-.269,.21]){
   for(const b of [.55,.91,1.27])q.cyl(a,.169,b,.037,.33,'#67462f')
   q.b(a,.323,.91,.041,.036,.775,'#a86335')
  }
  for(let i=0;i<3;i++)q.b(-.04,.1-.026*i,1.413+.061*i,.574,.041,.068,'#c39862')
 }
 const shimmer=ripples.done()
 water.add(shimmer);site.add(q.done())
 const pumpParts=batch()
 pumpParts.round(0,.172,0,.512,.236,.378,'#ffeac1')
 pumpParts.cyl(0,.327,0,.272,.115,'#126b89')
 pumpParts.cyl(0,.41,0,.091,.07,'!#bfff3f')
 pipe(pumpParts,[[0,.205,0],[-.378,.205,0],[-.378,.04,0]],.091,'#365860')
 const pump=pumpParts.done()
 pump.position.set(.967,0,-.157)
 site.add(pump)
 return (s,camera,t)=>{
  const k=Math.sqrt(s.land.stock[index]/100)
  water.scale.set(k,1,k);water.visible=k>0
  shimmer.position.x=.03*Math.sin(t*1.37+index)
  pump.visible=s.land.taps[index]
 }
}
