// Public streets and the railway carry utility crossings. Neither is a saleable parcel.
export const avenues=[4,7,13],streets=[-10,-6,-3,3,4,9]
export const bounds={left:-3,right:19,north:-15,south:14}
export const sources=[
 {name:'Lago das Garças',x:16,z:-13},{name:'Represa do Cedro',x:17,z:12},{name:'Lagoa Azul',x:0,z:12}
]
export const key=(x,z)=>x+','+z
export const inside=(x,z)=>Number.isInteger(x)&&Number.isInteger(z)&&Math.abs(x)<=3&&Math.abs(z)<=2
export const residences=Array.from({length:9},(_,i)=>i<5?{x:i-2,z:-4}:{x:5,z:i-7})
const family=Object.fromEntries(residences.map(({x,z},i)=>[key(x,z),i]))
export const lakeAt=(x,z)=>sources.findIndex(p=>Math.hypot(x-p.x,z-p.z)<1.8)
export const districts={}
const steps=[[1,0],[0,1],[-1,0],[0,-1]]
for(let z=bounds.north;z<=bounds.south;z++){
 for(let x=bounds.left;x<=bounds.right;x++){
  if(avenues.includes(x)||streets.includes(z)||lakeAt(x,z)>=0)continue
  const k=key(x,z),id=family[k]
  const urban=z>=-9&&z<=8&&x<13||x>=14&&Math.abs(z)<6
  const kind=inside(x,z)?'campus':id!=null?'home':urban&&Math.abs(73*x+47*z+x*z*3)%11<7?'house':'trees'
  const dist=Math.abs(x)+Math.abs(z)
  const cost=(kind==='house'?220:60)+dist*10
  const duration=kind==='house'||kind==='home'?6:4
  districts[k]={k,x,z,id,kind,cost,duration,near:[],shore:steps.map(([i,j])=>lakeAt(x+i,z+j)).find(n=>n!==-1)}
 }
}
export const parcels=Object.values(districts)
for(const p of parcels)for(const [dx,dz] of steps){
 let x=p.x+dx,z=p.z+dz
 while(avenues.includes(x)||streets.includes(z)){x+=dx;z+=dz}
 const n=districts[key(x,z)]
 if(n)p.near.push(n)
}
export function newLand(){
 return {plots:{},stock:sources.map(()=>100),taps:sources.map(()=>false),fence:{level:0,parts:{}},version:0}
}
export function cleared(s,p){
 if(!p)return false
 if(p.kind==='campus')return true
 if(p.kind==='home')return s.lots[p.id].progress>=1
 return s.land.plots[p.k]?.done===true
}
export const adjacent=(s,p)=>p.near.some(q=>cleared(s,q))
export function buyLand(s,k){
 const p=districts[k]
 if(!p||!['house','trees'].includes(p.kind)||s.end||s.crisis||s.land.plots[k]||!adjacent(s,p)||s.cash<p.cost)return false
 s.cash-=p.cost
 s.land.plots[k]={start:s.time,until:s.time+p.duration,done:false}
 s.land.version++
 if(p.kind==='house')s.anger=Math.min(100,s.anger+2)
 else s.planet=Math.max(0,s.planet-.018)
 if(!s.planet)s.end='colapso'
 if(s.anger>=100)s.end='revolucao'
 return true
}
export function finishLand(s){
 for(const [k,job] of Object.entries(s.land.plots)){
  if(job.done||job.until>s.time)continue
  job.done=true
  const p=districts[k]
  if(p.shore!=null)s.land.taps[p.shore]=true
  trimFence(s)
  s.land.version++
 }
}
// Breadth-first search prioritises short corridors from any connected, usable lot.
export function route(s,index){
 const queue=parcels.filter(p=>cleared(s,p)),prev=new Map(queue.map(p=>[p,null]))
 for(let i=0;i<queue.length;i++){
  const p=queue[i]
  if(p.shore===index){
   const path=[]
   for(let q=p;prev.get(q);q=prev.get(q))path.unshift(q)
   return path
  }
  for(const q of p.near)if(!prev.has(q)){prev.set(q,p);queue.push(q)}
 }
 return []
}
export const waterSupply=s=>s.land.stock.findIndex((n,i)=>s.land.taps[i]&&n>0)
export const tiers=[
 {era:1,hp:22,cost:5,name:'Tela de aço'},
 {era:3,hp:48,cost:10,name:'Gradil reforçado'},
 {era:6,hp:84,cost:16,name:'Aço duplo'},
 {era:10,hp:135,cost:25,name:'Base de concreto'},
 {era:13,hp:200,cost:38,name:'Malha estrutural'}
]
export function perimeter(s){
 const parts={}
 for(const p of parcels)if(cleared(s,p))for(const [dx,dz] of steps){
  if(cleared(s,districts[key(p.x+dx,p.z+dz)]))continue
  const x=p.x+dx*.5,z=p.z+dz*.5
  parts[key(x,z)]={x,z,vertical:!!dx}
 }
 return parts
}
export function trimFence(s){
 const f=s.land.fence
 if(!f.level)return
 const edges=perimeter(s)
 for(const k of Object.keys(f.parts))if(!edges[k])delete f.parts[k]
}
export function fenceQuote(s){
 const f=s.land.fence,edges=perimeter(s),current=tiers[f.level-1],next=tiers[f.level]
 const count=Object.keys(edges).length
 let missing=0,damage=0,broken=0
 for(const k of Object.keys(edges)){
  const part=f.parts[k]
  if(!part)missing++
  else {damage+=current.hp-part.hp;if(part.hp===0)broken++}
 }
 return {edges,count,missing,broken,current,next,install:missing*(current||next).cost,
  repair:current?Math.ceil(damage/current.hp*current.cost*.5):0,
  upgrade:next?count*next.cost:0}
}
export function workFence(s,action){
 const q=fenceQuote(s),f=s.land.fence
 if(s.end||s.crisis||!['install','repair','upgrade'].includes(action)||!q[action]||s.cash<q[action])return false
 if(action==='upgrade'&&(!f.level||!q.next||s.era+1<q.next.era))return false
 s.cash-=q[action]
 if(!f.level||action==='upgrade')f.level++
 for(const [k,edge] of Object.entries(q.edges)){
  if(action==='install'&&f.parts[k]||action==='repair'&&!f.parts[k])continue
  f.parts[k]={...edge,hp:tiers[f.level-1].hp}
 }
 s.land.version++
 return true
}
// Only the perimeter of the target block can intercept this march.
export function routeTo(tile){
 const {x,z}=tile
 const ax=avenues.find(v=>v>x)??13
 const az=streets.filter(v=>v!==4).reduce((a,b)=>Math.abs(b-z)<Math.abs(a-z)?b:a)
 return inside(x,z)?{x:3.945,z:-2.945}:{x:ax,z:az}
}
export function intercept(s,p){
 const f=s.land.fence
 if(!f.level)return null
 const tile=s.tiles[p.k],a=p.origin||routeTo(tile)
 const dx=tile.x-a.x,dz=tile.z-a.z
 let hit=null
 for(const edge of Object.values(f.parts)){
  if(edge.hp<=0)continue
  const u=edge.vertical?(edge.x-a.x)/dx:(edge.z-a.z)/dz
  if(!(u>=p.progress-1e-7&&u<1)||hit&&hit.u>=u)continue
  const off=edge.vertical?a.z+dz*u-edge.z:a.x+dx*u-edge.x
  if(Math.abs(off)<=.50001)hit={edge,u}
 }
 return hit
}
