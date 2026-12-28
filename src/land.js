import {navigate,firstBarrier} from './navigation.js'
// Public roads and the tree-lined sidewalk carry utilities across blocks.
export const avenues=[14,32,40,50,60,71,82],roads=[-24,-15,-10,-4,7,15,21,31,41],walkwayZ=8
export const streets=[...roads,walkwayZ]
export const roadStart=z=>z<-4?avenues[0]:z===-4?-70:z===7?-7.98:-8.2
export const roadEnd=z=>z===-4?116:z===7||z===15?94:avenues.at(-1)
export const avenueEnd=x=>x===14?57:x===50?58:roads.at(-1)
export const bounds={left:-7,right:81,north:-44,south:40}
export const campus={x:-7,z:-3,w:16,d:10}
export const farmland={x:-7,z:-18,w:21,d:14}
export const park={name:'Lago da Serra',x:25,z:-33,rx:10,rz:6.5,capacity:5,price:1800,revolt:25,penalty:12}
export const sources=[
 {name:'Lago das Garças',x:55,z:-17},{name:'Represa do Cedro',x:55,z:19},{name:'Lagoa Azul',x:19,z:19},park
]
export const parkIndex=sources.indexOf(park)
export const inPark=(x,z)=>z<roads[0]&&Math.abs(x-park.x)<15&&z>=bounds.north-4
export const key=(x,z)=>x+','+z
export const inside=(x,z)=>Number.isInteger(x)&&Number.isInteger(z)&&x>=campus.x&&x<campus.x+campus.w&&z>=campus.z&&z<campus.z+campus.d
const roadAt=(x,z)=>avenues.includes(x)||streets.includes(z)&&x>=roadStart(z)
const yards=[
 [20,-9,4,5,0],[24,-9,4,5,2],[28,-9,4,5,0],
 [22,-3,5,5,2],[27,-3,5,5,1],[22,2,5,5,0],[27,2,5,5,1],
 [33,-3,7,5,3],[33,2,7,5,1]
]
export const residences=yards.map(([x,z,w,d])=>({x:x+Math.floor(w/2),z:z+Math.floor(d/2)}))
export const lakeAt=(x,z)=>inPark(x,z)?parkIndex:sources.findIndex(p=>Math.hypot(x-p.x,z-p.z)<1.8)
export const districts={}
const steps=[[1,0],[0,1],[-1,0],[0,-1]]
for(let z=roads[0]+1;z<=bounds.south;z++)for(let x=bounds.left;x<=bounds.right;x++){
 if(roadAt(x,z)||lakeAt(x,z)>=0)continue
 const k=key(x,z)
 districts[k]={k,x,z,near:[]}
}
export const parcels=Object.values(districts)
export const properties=[]
// All members of a property share a deed. Buildings use individual squares after clearance.
// Fronts point south, east, north or west, measured in quarter turns.
function block(x,z,w,d,kind,face=0,name='',id){
 const cells=[]
 for(let j=0;j<d;j++)for(let i=0;i<w;i++){
  const p=districts[key(x+i,z+j)]
  if(!p||p.root)throw Error('Lote sobreposto '+key(x+i,z+j))
  cells.push(p.k)
 }
 const root=id==null?cells[0]:key(residences[id].x,residences[id].z)
 const shore=sources.findIndex((_,i)=>cells.some(k=>steps.some(([a,b])=>lakeAt(districts[k].x+a,districts[k].z+b)===i)))
 const base={trees:45,house:225,shop:460,museum:4500}[kind]||0
 const cost=base+Math.round(Math.hypot(x,z)*9)+cells.length*(kind==='trees'?12:22)
 const departure=({home:8,house:8,shop:14,museum:8,farm:7,skate:6,plaza:6,park:6,court:6,chapel:6})[kind]||0
 const duration=departure+(kind==='trees'?4:kind==='museum'?12:6)
 const civic=['hall','park','chapel','skate','court','plaza','farm'].includes(kind)
 for(const k of cells)Object.assign(districts[k],{root,cells,face,kind,name,id,cost,duration,departure,civic,
  cx:x+(w-1)/2,cz:z+(d-1)/2,w,d,shore:shore<0?undefined:shore})
 properties.push(districts[root])
}
block(campus.x,campus.z,campus.w,campus.d,'campus',2,'Campus do Ipê')
block(farmland.x,farmland.z,farmland.w,farmland.d,'farm',0,'Fazenda Boa Vista')
yards.forEach(([x,z,w,d,face],id)=>block(x,z,w,d,'home',face,'',id))
// Rural belt between the farm road and the first residential streets.
block(9,-3,5,10,'trees',0,'Mata da Porteira')
block(15,-3,7,10,'trees',0,'Bosque da Estrada')
block(15,-9,5,5,'trees')
block(15,-14,6,4,'trees')
block(21,-14,5,4,'park',0,'Bosque das Paineiras')
block(26,-14,6,4,'shop',0,'Padaria do Sol')
block(33,-14,7,4,'chapel',1,'Capela de São Bento')
block(33,-9,7,5,'shop',3,'Farmácia Central')
block(41,-14,4,4,'house',3)
block(45,-14,5,4,'court',2,'Quadra das Acácias')
block(41,-9,5,5,'shop',0,'Mercado Municipal')
block(46,-9,4,5,'house',2)
block(41,-3,5,5,'hall',3,'Prefeitura do Vale')
block(46,-3,4,5,'plaza',1,'Praça dos Fundadores')
block(41,2,4,5,'shop',3,'Café do Coreto')
block(45,2,5,5,'house',0)
block(51,-14,5,4,'house',3)
block(56,-14,4,4,'shop',0,'Livraria do Lago')
block(51,-9,4,5,'house',3)
block(55,-9,5,5,'shop',2,'Floricultura')
block(51,-3,4,5,'house',2)
block(55,-3,5,5,'park',1,'Praça das Águas')
block(51,2,5,5,'house',0)
block(56,2,4,5,'shop',1,'Banca da Estação')
// The museum and the woodland detour both lead to the lagoon.
block(-7,9,8,6,'trees')
block(1,9,8,6,'trees')
block(9,9,5,6,'trees')
block(15,9,7,6,'museum',0,'Museu da Lagoa')
block(22,9,5,6,'skate',0,'Pista da Estação')
block(27,9,5,6,'house',1)
block(33,9,7,6,'shop',0,'Oficina do Vale')
block(41,9,5,6,'house',3)
block(46,9,4,6,'house',1)
block(51,9,5,6,'house',0)
block(56,9,4,6,'shop',1,'Armazém')
block(-7,16,8,5,'trees')
block(1,16,8,5,'trees')
block(9,16,2,5,'trees')
block(11,16,3,2,'park',2,'Mirante da Lagoa')
block(11,18,3,3,'trees')
block(15,16,3,5,'trees')
block(18,16,6,2,'trees')
block(21,18,3,3,'trees')
block(24,16,8,5,'trees')
block(33,16,7,5,'trees')
block(41,16,9,5,'trees')
block(51,16,3,5,'trees')
block(54,16,6,2,'trees')
block(57,18,3,3,'trees')
for(const [x,w] of [[15,8],[23,9],[33,7],[41,9],[51,3],[57,3]])block(x,-18,w,3,'trees')
// The northern rim is protected. Only the lot across the road can host the intake.
block(-7,-23,11,5,'trees')
block(4,-23,10,5,'trees')
block(15,-23,8,5,'trees')
block(23,-23,9,5,'trees',2,'Entrada do Parque da Serra')
export const parkAccess=districts[key(23,-23)]
for(const k of parkAccess.cells)districts[k].shore=parkIndex
block(33,-23,7,5,'shop',2,'Pousada da Cascata')
block(41,-23,9,5,'trees')
block(51,-23,5,5,'house',3)
block(56,-23,4,5,'house',1)
// Each row faces a street. Corner houses can also open onto an avenue.
function frontage(x,z,d,face,...lots){
 for(const [w,kind='house',name] of lots){
  const side=avenues.includes(x-1)?3:avenues.includes(x+w)?1:face
  block(x,z,w,d,kind,(x+z)%3===0||z===9?side:face,name)
  x+=w
 }
}
frontage(61,-23,8,0,[5,'trees'],[5])
frontage(72,-23,8,0,[10,'trees'])
frontage(61,-14,4,0,[6,'shop','Casa das Flores'],[4])
frontage(72,-14,4,2,[4],[6,'trees'])
frontage(61,-9,5,2,[5],[5,'park','Jardim dos Jasmins'])
frontage(72,-9,5,0,[6,'shop','Empório da Colina'],[4])
frontage(61,-3,5,2,[5],[5])
frontage(61,2,5,0,[4],[6,'shop','Sorveteria da Praça'])
frontage(72,-3,5,2,[10,'plaza','Praça do Relógio'])
frontage(72,2,5,0,[5],[5,'chapel','Capela da Estação'])
frontage(61,9,6,0,[6],[4,'shop','Garagem Central'])
frontage(72,9,6,0,[5],[5])
frontage(61,16,5,2,[5],[5,'court','Quadra do Bosque'])
frontage(72,16,5,2,[10,'trees'])
for(const z of [22,32]){
 block(-7,z,9,9,'trees')
 block(2,z,12,9,'trees')
}
frontage(15,22,5,2,[7,'trees'],[5],[5])
frontage(15,27,4,0,[6,'trees'],[5,'shop','Café do Lago'],[6])
frontage(33,22,9,3,[7,'park','Parque da Estação'])
frontage(41,22,5,2,[4],[5,'shop','Casa do Pescador'])
frontage(41,27,4,0,[5],[4])
frontage(51,22,4,2,[4],[5])
frontage(51,26,5,0,[5,'shop','Cinema Cedro'],[4])
frontage(61,22,9,1,[10,'trees'])
frontage(72,22,4,2,[5],[5,'shop','Mercearia da Vila'])
frontage(72,26,5,0,[6,'skate','Pista do Cedro'],[4])
frontage(15,32,9,2,[11,'trees'],[6,'trees'])
frontage(33,32,5,2,[7,'shop','Chalé das Araucárias'])
frontage(33,37,4,0,[7])
frontage(41,32,4,2,[5],[4])
frontage(41,36,5,0,[4],[5,'park','Jardim das Pedras'])
frontage(51,32,9,1,[9,'trees'])
frontage(61,32,5,2,[5,'shop','Armazém do Sul'],[5])
frontage(61,37,4,0,[4],[6])
frontage(72,32,9,0,[10,'trees'])
if(parcels.some(p=>!p.root))throw Error('Área sem propriedade')
for(const p of parcels)for(const [dx,dz] of steps){
 let x=p.x+dx,z=p.z+dz
 while(x<=bounds.right&&roadAt(x,z)){x+=dx;z+=dz}
 const n=districts[key(x,z)]
 if(n)p.near.push(n)
}
for(const a of properties)a.links=[...new Set(a.cells.flatMap(k=>districts[k].near.map(n=>districts[n.root])))].filter(n=>n!==a)
export const deed=p=>districts[p.root]
export const museum=properties.find(p=>p.kind==='museum')
export const hall=properties.find(p=>p.kind==='hall')
export const farmLot=properties.find(p=>p.kind==='farm')
export function newLand(){
 return {paths:{'0,-3':'entry','0,-2':'entry','0,-1':'entry'},entrance:'0,-3',plots:{},stock:sources.map(()=>100),taps:sources.map(()=>false),fence:{level:1,parts:{}},layout:2,version:0,
  council:{until:0,fines:0,saved:0,deals:0}}
}
// Reassign old addresses to the new street plan, preserving the original
// buildings, family permits, work in progress, protest targets and paid fence.
export function restoreLand(s){
 s.land.stock[parkIndex]??=100
 s.land.taps[parkIndex]??=false
 // Retire manual barriers once, including any purchased upgrades.
 for(const [k,t] of Object.entries(s.tiles))if(t.t===8){
  s.cash+=32.5+(t.level>=2?26:0)+(t.level>=3?52:0)
  delete s.tiles[k]
 }
 if(s.land.layout===2){syncFence(s);return s}
 const previous=s.land.plots,wasTown=!!s.land.council
 const addresses=wasTown?[[-2,-4],[-4,-4],[-6,-4],[0,-4],[2,-4]]:[[-2,-4],[-1,-4],[0,-4],[1,-4],[2,-4]]
 addresses.push([5,-2],[5,-1],[5,0],[5,1])
 s.land.council??=newLand().council
 s.land.layout=2
 const deeds=s.land.plots={},moved=new Map()
 const nearest=(items,x,z)=>items.reduce((best,p)=>{
  const distance=a=>(a.cx-x)**2+(a.cz-z)**2
  return !best||distance(p)<distance(best)?p:best
 },null)
 // Start at the campus boundary. Nearby old purchases can share a larger
 // replacement property if the old town had more deeds than the new one.
 for(const [k,job] of Object.entries(previous).sort((a,b)=>Number(b[1].done)-Number(a[1].done))){
  const [x,z]=k.split(',').map(Number)
  const eligible=properties.filter(p=>!deeds[p.k]&&['trees','house','shop'].includes(p.kind)&&adjacent(s,p))
  const p=wasTown&&k==='-1,5'?museum:nearest(eligible,x*1.6+22,z*1.5)
  if(p)deeds[p.k]=job
 }
 const tiles=s.tiles
 s.tiles={}
 function place(k,p){
  const t=tiles[k]
  s.tiles[p.k]={...t,x:p.x,z:p.z}
  moved.set(k,p.k)
 }
 for(const [k,t] of Object.entries(tiles)){
  const id=addresses.findIndex(([x,z])=>x===t.x&&z===t.z)
  if(id>=0&&s.lots[id].sold){
   const h=residences[id]
   place(k,districts[key(h.x,h.z)])
  }else if(t.x>=-7&&t.x<=3&&Math.abs(t.z)<=2)place(k,districts[k])
 }
 for(const [k,t] of Object.entries(tiles)){
  if(moved.has(k))continue
  const free=parcels.filter(p=>!s.tiles[p.k]&&p.kind!=='home'&&cleared(s,p))
  const score=p=>(p.x-(t.x*1.6+22))**2+(p.z-t.z*1.5)**2
  const p=free.reduce((best,q)=>!best||score(q)<score(best)?q:best,null)
  if(!p)throw Error('Sem espaço para recuperar a partida')
  place(k,p)
 }
 for(const march of s.march){
  march.k=moved.get(march.k)
  march.origin=routeTo(s.tiles[march.k])
 }
 const f=s.land.fence
 if(f.level){
  const parts=Object.values(f.parts)
  f.parts={}
  for(const [k,edge] of Object.entries(perimeter(s))){
   if(!parts.length)break
   f.parts[k]={...edge,hp:parts.pop().hp}
  }
 }
 syncFence(s)
 s.land.version++
 return s
}
// Old saves started the machines immediately. Read the phase from the
// purchase so resuming them never replays an evacuation.
export const jobFor=(s,p)=>p.kind==='home'?s.lots[p.id]:s.land.plots[p.root]
export const workDuration=p=>p.duration-p.departure
export const workElapsed=(s,job)=>s.time-(job.start??job.time)-(job.departure||0)-(job.hold||0)
// Traffic reports occupied driveways without serialising live car objects.
// Only the simulation clock extends a job. Estimates stop during the wait.
export const occupiedDriveways=new WeakSet()
export function workStep(s,job,dt){
 if(!job.departure||!occupiedDriveways.has(job))return dt
 const wait=Math.min(dt,Math.max(0,workElapsed(s,job)+dt+.1))
 if(wait){
  job.hold=(job.hold||0)+wait
  if(job.until!=null)job.until+=wait
 }
 return dt-wait
}
export function cleared(s,p){
 if(!p)return false
 if(p.kind==='campus')return true
 if(p.kind==='home')return s.lots[p.id].progress>=1
 return s.land.plots[p.root]?.done===true
}
export const adjacent=(s,p)=>s.sandbox?.free||deed(p).links.some(q=>cleared(s,q))
export function forSale(s,p){
 if(!p||p.kind==='hall'||p.kind==='campus')return false
 return p.kind==='home'?!s.lots[p.id].sold:!s.land.plots[p.root]
}
export const favored=s=>s.land.council.until>s.time
export const BRIBE=250
export function payCouncil(s){
 if(s.crisis||s.end||s.cash<BRIBE||favored(s))return false
 s.cash-=BRIBE
 s.land.council.until=s.time+180
 s.land.council.deals++
 s.anger=Math.min(100,s.anger+6)
 s.bulletin++
 if(s.anger>=100)s.end='revolucao'
 return true
}
export function landQuote(s,p){
 const deal=favored(s),fineBase=p.kind==='trees'?p.cells.length*(p.shore!=null?125:25):p.kind==='museum'?500:0
 const price=deal?Math.ceil(p.cost*.75):p.cost
 const fine=deal?Math.ceil(fineBase*.4):fineBase
 const cost=price+fine
 const wait=deal?0:p.kind==='museum'?20:p.shore!=null?10:4
 return {price,fine,cost,wait,saved:p.cost+fineBase-cost}
}
export function buyLand(s,k){
 const p=districts[k]
 if(!forSale(s,p)||p.kind==='home'||s.end||s.crisis||!adjacent(s,p))return false
 const quote=landQuote(s,p)
 if(s.cash<quote.cost)return false
 s.cash-=quote.cost
 s.land.council.fines+=quote.fine
 s.land.council.saved+=quote.saved
 s.land.plots[p.root]={start:s.time,departure:p.departure,until:s.time+p.duration+quote.wait,done:false}
 syncFence(s)
 s.land.version++
 if(p.kind==='trees')s.planet=Math.max(0,s.planet-.018*p.cells.length)
 else s.anger=Math.min(100,s.anger+(p.kind==='museum'?22:p.kind==='shop'?5:2))
 if(p.kind==='museum')s.bulletin++
 if(!s.planet)s.end='colapso'
 if(s.anger>=100)s.end='revolucao'
 return true
}
export function finishLand(s){
 for(const [k,job] of Object.entries(s.land.plots)){
  if(job.done||job.until>s.time)continue
  job.done=true
  const p=districts[k]
  if(p.shore!=null&&p.shore!==parkIndex)s.land.taps[p.shore]=true
  s.land.version++
 }
}
// Search by deed, with a second route that preserves the museum.
export function route(s,index,preserve=false){
 if(s.land.taps[index])return []
 const queue=properties.filter(p=>cleared(s,p)),prev=new Map(queue.map(p=>[p,null]))
 for(let i=0;i<queue.length;i++){
  const p=queue[i]
  if(p.shore===index){
   const path=[]
   for(let q=p;prev.get(q);q=prev.get(q))path.unshift(q)
   return path
  }
  for(const q of p.links){
   if(q.civic||prev.has(q)||(preserve||index!==2)&&q.kind==='museum')continue
   prev.set(q,p);queue.push(q)
  }
 }
 return []
}
export function connectPark(s){
 if(s.end||s.crisis||!cleared(s,parkAccess)||s.land.taps[parkIndex]||s.cash<park.price)return false
 s.cash-=park.price
 s.land.taps[parkIndex]=true
 s.anger=Math.min(100,s.anger+park.revolt)
 s.next=Math.min(s.next,8)
 s.bulletin++
 if(s.anger>=100)s.end='revolucao'
 return true
}
export const waterSupply=s=>s.land.stock.findIndex((n,i)=>s.land.taps[i]&&n>0)
export const tiers=[
 {era:1,hp:22,cost:5,name:'Tela de aço'},
 {era:3,hp:48,cost:10,name:'Gradil reforçado'},
 {era:6,hp:84,cost:16,name:'Aço duplo'},
 {era:10,hp:135,cost:25,name:'Base de concreto'},
 {era:13,hp:200,cost:38,name:'Malha estrutural'}
]
// The deed changes hands before demolition finishes. Building rights still
// depend on cleared(), but the new boundary is protected from the sale on.
function owned(s,p){
 return p&&(p.kind==='campus'||(p.kind==='home'?s.lots[p.id].sold:!!s.land.plots[p.root]))
}
export function perimeter(s){
 const parts={}
 for(const p of parcels)if(owned(s,p))for(const [dx,dz] of steps){
  if(owned(s,districts[key(p.x+dx,p.z+dz)]))continue
  const x=p.x+dx*.5,z=p.z+dz*.5
  parts[key(x,z)]={x,z,vertical:!!dx}
 }
 return parts
}
export function syncFence(s){
 const f=s.land.fence
 if(!f.level)f.level=1
 const edges=perimeter(s)
 for(const [k,part] of Object.entries(edges)){
  part.hp=f.parts[k]?.hp??tiers[f.level-1].hp
 }
 f.parts=edges
 if(!s.land.paths){
  s.land.paths=newLand().paths
  for(const k of Object.keys(s.land.paths))if(s.tiles[k]&&s.tiles[k].t!==9)delete s.land.paths[k]
  s.land.entrance='0,-3'
 }
 // A purchased neighbour can swallow an old boundary. Keep staffed gates
 // on the nearest usable frontage, including when loading pre-gate saves.
 for(const [k,t] of Object.entries(s.tiles))if(t.t===9&&!gateEdge(s,t.x,t.z)){
  let target,best=Infinity
  for(const edge of Object.values(edges))for(const sign of [-.5,.5]){
   const x=edge.x+(edge.vertical?sign:0),z=edge.z+(edge.vertical?0:sign),id=key(x,z)
   if(s.tiles[id]||!cleared(s,districts[id]))continue
   const dist=Math.abs(t.x-x)+Math.abs(t.z-z)
   if(dist<best){target={x,z,id};best=dist}
  }
  if(target){
   delete s.tiles[k]
   t.x=target.x;t.z=target.z;s.tiles[target.id]=t
   if(s.land.entrance===k)s.land.entrance=target.id
  }
 }
}

export const PATH_TOOL=10,ENTRY_TOOL=11
export function gateEdge(s,x,z){
 for(const [dx,dz] of steps){
  const id=key(x+dx/2,z+dz/2),part=s.land.fence.parts[id]
  if(part)return {id,part,dx,dz,k:key(x,z),angle:Math.atan2(-dx,-dz)}
 }
}
export function gates(s){
 const ids=new Set(Object.keys(s.land.paths))
 for(const [k,t] of Object.entries(s.tiles))if(t.t===9)ids.add(k)
 const result=[]
 for(const k of ids){
  const {x,z}=districts[k],edge=gateEdge(s,x,z)
  if(edge)result.push({...edge,staffed:s.tiles[k]?.t===9})
 }
 return result
}
export function pathError(s,x,z,mode){
 const k=key(x,z),t=s.tiles[k]
 if(!cleared(s,districts[k]))return 'Use uma área já liberada.'
 if(t&&t.t!==9)return 'Há uma construção aqui.'
 if(mode===ENTRY_TOOL){
  if(!gateEdge(s,x,z))return 'Escolha uma célula junto ao gradil.'
  if(t&&k!==s.land.entrance)return 'Esta entrada já tem guarita.'
 }
 return ''
}
export function editPath(s,x,z,mode){
 const err=pathError(s,x,z,mode)
 if(err||s.crisis||s.end)return err||'Partida interrompida.'
 const {paths,entrance}=s.land,k=key(x,z)
 if(mode===ENTRY_TOOL){
  const {dx,dz}=gateEdge(s,x,z)
  if(s.tiles[entrance]?.t===9){
   const booth=s.tiles[entrance]
   delete s.tiles[entrance]
   s.tiles[k]=Object.assign(booth,{x,z})
  }
  // Only the supplied driveway moves. Player-drawn segments are individual.
  for(const id in paths)if(paths[id]==='entry')delete paths[id]
  s.land.entrance=k
  for(let i=0;i<3;i++){
   const id=key(x-i*dx,z-i*dz)
   if(paths[id]||!cleared(s,districts[id])||i&&s.tiles[id])break
   paths[id]='entry'
  }
 }else if(paths[k]){
  delete paths[k]
  if(k===entrance&&!s.tiles[k])s.land.entrance=null
 }else{
  paths[k]='path'
  if(!s.land.entrance&&gateEdge(s,x,z))s.land.entrance=k
 }
 s.land.version++
 return ''
}
export function fenceQuote(s){
 const f=s.land.fence,current=tiers[f.level-1],next=tiers[f.level],parts=Object.values(f.parts)
 let damage=0,broken=0
 for(const part of parts){
  damage+=current.hp-part.hp
  if(part.hp===0)broken++
 }
 return {count:parts.length,broken,current,next,repair:Math.ceil(damage/current.hp*current.cost*.5),
  upgrade:next?parts.length*next.cost:0}
}
export function workFence(s,action){
 const q=fenceQuote(s),f=s.land.fence
 if(s.end||s.crisis||!['repair','upgrade'].includes(action)||!q[action]||s.cash<q[action])return false
 if(action==='upgrade'&&!s.sandbox?.free&&s.era+1<q.next.era)return false
 s.cash-=q[action]
 if(action==='upgrade')f.level++
 for(const part of Object.values(f.parts))part.hp=tiers[f.level-1].hp
 s.land.version++
 return true
}
// Pick an approach on the boundary of the developed area, favouring streets
// and routes where the crowd won't walk through another building.
export function routeTo(tile,s,random=()=>.5){
 const {x,z}=tile
 if(!s)return {x,z:roads.reduce((a,b)=>Math.abs(b-z)<Math.abs(a-z)?b:a)}
 const choices=[]
 for(const edge of Object.values(perimeter(s))){
  const dx=edge.x-x,dz=edge.z-z,axis=edge.vertical?dx:dz
  if(Math.abs(axis)<.5)continue
  const side=(edge.vertical?'x':'z')+Math.sign(axis)
  const nx=edge.vertical?Math.sign(axis):0,nz=edge.vertical?0:Math.sign(axis)
  const outX=edge.x+nx*.5,outZ=edge.z+nz*.5
  if(cleared(s,districts[key(outX,outZ)])||lakeAt(outX,outZ)>=0)continue
  const street=roadAt(outX,outZ)&&outZ!==walkwayZ
  const reach=street?.44:.24
  const ox=edge.x+nx*reach,oz=edge.z+nz*reach
  const n=Math.ceil(Math.hypot(dx,dz)*3)
  let blocked=false,valid=true
  for(let i=1;i<n;i++){
   const k=key(Math.round(x+dx*i/n),Math.round(z+dz*i/n))
   if(!cleared(s,districts[k])){valid=false;break}
   if(s.tiles[k]&&s.tiles[k]!==tile)blocked=true
  }
  if(valid)choices.push({x:ox,z:oz,side,street,blocked})
 }
 const open=choices.filter(a=>!a.blocked)
 const pool=open.length?open:choices
 const other=pool.filter(a=>a.side!==s.lastMarch?.side)
 const options=other.length?other:pool
 const streets=options.filter(a=>a.street)
 const prefer=streets.length&&random()<.74?streets:options
 if(!prefer.length)return routeTo(tile)
 const {x:ox,z:oz,side}=prefer[Math.floor(random()*prefer.length)]
 return {x:ox,z:oz,side}
}
export function marchPath(s,p){
 const free=(x,z)=>cleared(s,districts[key(x,z)])
 const walkable=(x,z)=>free(x,z)||steps.some(([dx,dz])=>free(x+dx,z+dz))
 return navigate(s,p.origin?p:{...p,origin:routeTo(s.tiles[p.k])},walkable)
}
export function intercept(s,p,path=marchPath(s,p)){
 return firstBarrier(s,p,path)
}
