// Public streets and the railway carry utility crossings. Neither is a saleable parcel.
export const avenues=[4,7,13],streets=[-10,-6,-3,3,4,9]
export const bounds={left:-7,right:19,north:-15,south:14}
export const sources=[
 {name:'Lago das Garças',x:16,z:-13},{name:'Represa do Cedro',x:17,z:12},{name:'Lagoa Azul',x:0,z:12}
]
export const key=(x,z)=>x+','+z
export const inside=(x,z)=>Number.isInteger(x)&&Number.isInteger(z)&&x>=-7&&x<=3&&Math.abs(z)<=2
export const residences=[[-2,-4],[-4,-4],[-6,-4],[0,-4],[2,-4],[5,-2],[5,-1],[5,0],[5,1]].map(([x,z])=>({x,z}))
export const lakeAt=(x,z)=>sources.findIndex(p=>Math.hypot(x-p.x,z-p.z)<1.8)
export const districts={}
const steps=[[1,0],[0,1],[-1,0],[0,-1]]
for(let z=bounds.north;z<=bounds.south;z++)for(let x=bounds.left;x<=bounds.right;x++){
 if(avenues.includes(x)||streets.includes(z)||lakeAt(x,z)>=0)continue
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
 const cost=base+(Math.abs(x)+Math.abs(z))*9+cells.length*29
 const duration=kind==='trees'?4:kind==='museum'?12:6
 const civic=['hall','park','chapel','skate','court','plaza'].includes(kind)
 for(const k of cells)Object.assign(districts[k],{root,cells,face,kind,name,id,cost,duration,civic,
  cx:x+(w-1)/2,cz:z+(d-1)/2,w,d,shore:shore<0?undefined:shore})
 properties.push(districts[root])
}
for(const p of parcels)if(inside(p.x,p.z))block(p.x,p.z,1,1,'campus')
residences.forEach(({x,z},i)=>{
 if(i<5)block(x-1,-5,2,2,'home',i%2?2:0,'',i)
 else block(x,z,2,1,'home',i%2?3:1,'',i)
})
// Northern high street and old railway neighborhood.
block(-7,-9,3,3,'park',0,'Bosque das Paineiras')
block(-4,-9,2,3,'house',2)
block(-2,-9,2,3,'shop',0,'Padaria do Sol')
block(0,-9,2,3,'house',0)
block(2,-9,2,3,'chapel',1,'Capela de São Bento')
block(5,-9,2,3,'house',1)
block(5,-5,2,2,'shop',3,'Farmácia Central')
block(5,2,2,1,'shop',0,'Banca da Estação')
block(8,-9,2,3,'house',3)
block(10,-9,3,3,'court',2,'Quadra das Acácias')
block(8,-5,2,2,'shop',0,'Mercado Municipal')
block(10,-5,3,2,'house',2)
block(8,-2,3,3,'hall',3,'Prefeitura do Vale')
block(11,-2,2,3,'plaza',1,'Praça dos Fundadores')
block(8,1,2,2,'shop',3,'Café do Coreto')
block(10,1,3,2,'house',0)
block(14,-5,3,2,'house',3)
block(17,-5,3,2,'shop',0,'Livraria do Lago')
block(14,-2,2,2,'house',3)
block(16,-2,2,2,'shop',2,'Floricultura')
block(18,-2,2,2,'house',2)
block(14,0,3,3,'park',3,'Praça das Águas')
block(17,1,3,2,'house',0)
// The railway side has a woodland buffer. Fronts open onto the southern avenue.
block(-7,7,3,2,'house',0)
block(-4,6,3,3,'skate',0,'Pista da Estação')
block(-1,5,3,4,'museum',0,'Museu da Lagoa')
block(2,6,2,3,'house',1)
block(5,5,2,2,'house',3)
block(5,7,2,2,'shop',0,'Oficina do Vale')
block(8,5,2,2,'house',3)
block(11,5,2,2,'house',1)
block(8,7,3,2,'house',0)
block(11,7,2,2,'shop',1,'Armazém')
block(14,6,3,3,'house',3)
block(17,7,3,2,'house',0)
for(const p of parcels){
 if(p.root)continue
 const free=(x,z)=>{const a=districts[key(x,z)];return a&&!a.root}
 const w=free(p.x+1,p.z)?2:1
 const d=free(p.x,p.z+1)&&(w===1||free(p.x+1,p.z+1))?2:1
 block(p.x,p.z,w,d,'trees')
}
for(const p of parcels)for(const [dx,dz] of steps){
 let x=p.x+dx,z=p.z+dz
 while(avenues.includes(x)||streets.includes(z)){x+=dx;z+=dz}
 const n=districts[key(x,z)]
 if(n)p.near.push(n)
}
for(const a of properties)a.links=[...new Set(a.cells.flatMap(k=>districts[k].near.map(n=>districts[n.root])))].filter(n=>n!==a)
export const deed=p=>districts[p.root]
export const museum=properties.find(p=>p.kind==='museum')
export function newLand(){
 return {plots:{},stock:sources.map(()=>100),taps:sources.map(()=>false),fence:{level:0,parts:{}},version:0,
  council:{until:0,fines:0,saved:0,deals:0}}
}
// Older saves sold one square at a time. Keep the families, buildings and their
// protest targets together when an old address now belongs to a public space.
export function restoreLand(s){
 if(s.land.council)return s
 s.land.council=newLand().council
 const old=s.land.plots,plots=s.land.plots={},moves=new Map()
 function relocate(from,to){
  const tile=s.tiles[from]
  if(!tile||from===to.k)return
  delete s.tiles[from]
  moves.set(from,{...tile,x:to.x,z:to.z})
 }
 for(let id=0;id<5;id++)relocate(key(id-2,-4),districts[key(residences[id].x,-4)])
 const displaced=[]
 for(const [k,job] of Object.entries(old)){
  const p=districts[k]
  if(p.civic||p.kind==='home'||p.kind==='museum'){displaced.push(p);continue}
  const prior=plots[p.root]
  if(!prior||!prior.done&&(job.done||job.until<prior.until))plots[p.root]=job
 }
 // Replace a displaced deed with land on the nearest reachable boundary.
 for(const p of displaced){
  const distance=q=>Math.hypot(q.cx-p.x,q.cz-p.z)
  const replacement=properties.filter(q=>!plots[q.k]&&['trees','house','shop'].includes(q.kind)&&adjacent(s,q))
   .sort((a,b)=>distance(a)-distance(b))[0]
  if(replacement){
   plots[replacement.k]=old[p.k]
   relocate(p.k,replacement)
  }else{
   const vacant=parcels.find(q=>q.kind==='campus'&&!s.tiles[q.k]&&![...moves.values()].some(a=>q.x===a.x&&q.z===a.z))
   if(vacant)relocate(p.k,vacant)
  }
 }
 for(const tile of moves.values())s.tiles[key(tile.x,tile.z)]=tile
 for(const march of s.march){
  const tile=moves.get(march.k)
  if(tile){march.k=key(tile.x,tile.z);march.origin=routeTo(tile)}
 }
 trimFence(s)
 s.land.version++
 return s
}
export function cleared(s,p){
 if(!p)return false
 if(p.kind==='campus')return true
 if(p.kind==='home')return s.lots[p.id].progress>=1
 return s.land.plots[p.root]?.done===true
}
export const adjacent=(s,p)=>deed(p).links.some(q=>cleared(s,q))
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
 if(!p||p.civic||p.kind==='home'||p.kind==='campus'||s.end||s.crisis||s.land.plots[p.root]||!adjacent(s,p))return false
 const quote=landQuote(s,p)
 if(s.cash<quote.cost)return false
 s.cash-=quote.cost
 s.land.council.fines+=quote.fine
 s.land.council.saved+=quote.saved
 s.land.plots[p.root]={start:s.time,until:s.time+p.duration+quote.wait,done:false}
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
  if(p.shore!=null)s.land.taps[p.shore]=true
  trimFence(s)
  s.land.version++
 }
}
// Search by deed, with a second route that preserves the museum.
export function route(s,index,preserve=false){
 const queue=properties.filter(p=>cleared(s,p)),prev=new Map(queue.map(p=>[p,null]))
 for(let i=0;i<queue.length;i++){
  const p=queue[i]
  if(p.shore===index){
   const path=[]
   for(let q=p;prev.get(q);q=prev.get(q))path.unshift(q)
   return path
  }
  for(const q of p.links)if(!q.civic&&!(preserve&&q.kind==='museum')&&!prev.has(q)){prev.set(q,p);queue.push(q)}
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
