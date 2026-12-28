import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,tick,build,rates,startStudy,upgrade,relocate,eras,negotiate} from './src/game.js'
import {studyPlan,patrols,neurons,approval} from './src/systems.js'
import {parcels,properties,districts,sources,route,buyLand,workFence,fenceQuote,cleared,intercept,landQuote,
 payCouncil,favored,BRIBE,museum,restoreLand,avenues,roads,campus,farmLot,hall,park,parkIndex,parkAccess,connectPark,forSale} from './src/land.js'
import {purchase,homes,district} from './src/district.js'
import {trafficState,green} from './src/traffic.js'
import {neighborhood} from './src/routines.js'
import {distance,hotel,homes as garages} from './src/destinations.js'
import {cash} from './src/money.js'
import {pathPoint} from './src/navigation.js'
const city=()=>Object.assign(fresh(),{cash:500000,next:10000})
function acquire(s,p){
 if(p.kind==='home'){
  assert.equal(purchase(s,p.id,homes[p.id].value+30,true),'sold')
  tick(s,41)
 }else{
  assert.equal(buyLand(s,p.k),true)
  tick(s,p.duration+landQuote(s,p).wait-.05)
  assert.ok(!cleared(s,p))
  tick(s,.06)
 }
 assert.ok(cleared(s,p))
}
test('Cada propriedade tem uma matrícula. As fachadas dão para a rua',()=>{
 const cells=properties.flatMap(p=>p.cells)
 assert.equal(cells.length,parcels.length)
 assert.equal(new Set(cells).size,parcels.length)
 const faces=new Set()
 for(const p of properties){
  assert.ok(p.cells.every(k=>districts[k].root===p.k))
  if(['trees','campus'].includes(p.kind))continue
  const side=[p.cz+(p.d+1)/2,p.cx+(p.w+1)/2,p.cz-(p.d+1)/2,p.cx-(p.w+1)/2][p.face]
  assert.ok(p.face%2?avenues.includes(side):roads.includes(side),p.k)
  if(['house','home'].includes(p.kind))faces.add(p.face)
 }
 assert.equal(faces.size,4)
})
test('O campus e a fazenda compartilham uma estrada rural distante das moradias urbanas',()=>{
 const s=city(),lot=districts['0,0'],server=s.tiles['0,0']
 assert.equal(lot.kind,'campus')
 assert.equal(lot.cells.length,campus.w*campus.d)
 assert.equal(farmLot.cells.length,294)
 assert.ok(farmLot.links.includes(districts[lot.root]))
 assert.ok(roads.includes(campus.z-1))
 assert.equal(farmLot.z+farmLot.d,campus.z-1)
 assert.ok(farmLot.x<=server.x&&server.x<farmLot.x+farmLot.w)
 assert.ok(forSale(s,farmLot))
 for(const p of properties.filter(p=>['house','home','shop'].includes(p.kind))){
  assert.ok(p.cells.length>=16,p.k)
  for(const k of p.cells){
   const {x,z}=districts[k]
   assert.ok(Math.hypot(x-server.x,z-server.z)>20,k)
  }
 }
 for(const x of [campus.x,campus.x+campus.w-1])for(const z of [campus.z,campus.z+campus.d-1]){
  assert.equal(relocate(s,Object.keys(s.tiles).find(k=>!s.tiles[k].t),x,z,0),'')
 }
})
test('O mapa rural preserva as instalações e o gradil de um salvamento do centro',()=>{
 const s=city()
 delete s.land.layout
 s.land.plots['9,-5']={start:0,until:4,done:true}
 s.tiles['9,-5']={x:9,z:-5,t:7,level:2,off:0}
 s.lots[2]={sold:true,progress:1,outcome:0,time:-10}
 s.tiles['-6,-4']={x:-6,z:-4,t:0,level:3,off:0}
 s.land.fence={level:1,parts:{'3.5,0':{x:3.5,z:0,vertical:true,hp:12}}}
 restoreLand(s)
 assert.equal(s.tiles[homes[2].key].level,3)
 assert.equal(Object.keys(s.tiles).length,4)
 assert.ok(Object.keys(s.tiles).every(k=>cleared(s,districts[k])))
 assert.equal(Object.values(s.land.fence.parts)[0].hp,12)
 assert.equal(Object.values(s.land.fence.parts).filter(p=>p.hp===22).length,fenceQuote(s).count-1)
 assert.equal(s.land.layout,2)
})
test('A rota de preservação chega à Lagoa Azul com menor custo e mais propriedades',()=>{
 const s=city(),short=route(s,2),detour=route(s,2,true)
 const total=path=>path.reduce((n,p)=>n+landQuote(s,p).cost,0)
 assert.ok(short.includes(museum)&&!detour.includes(museum))
 assert.ok(short.length<detour.length&&total(short)>total(detour))
 for(const p of detour)acquire(s,p)
 assert.ok(s.land.taps[2]&&!cleared(s,museum))
 const b=city()
 for(const p of short.slice(0,short.indexOf(museum)))acquire(b,p)
 const anger=b.anger
 assert.ok(buyLand(b,museum.k))
 assert.equal(b.anger,anger+22)
 assert.ok(!buyLand(b,museum.cells[1]))
})
test('Suborno cobra uma vez, reduz multas e licenças e expira no instante previsto',()=>{
 const s=city(),p=districts['9,-3'],q=landQuote(s,p),anger=s.anger
 s.cash=BRIBE-1
 assert.ok(!payCouncil(s))
 s.cash=5000
 assert.ok(payCouncil(s)&&!payCouncil(s))
 assert.equal(s.cash,5000-BRIBE)
 assert.equal(s.anger,anger+6)
 assert.equal(district(s).duration,6)
 assert.ok(!buyLand(s,hall.k))
 const deal=landQuote(s,p)
 assert.equal(deal.fine,Math.ceil(.4*q.fine))
 assert.equal(deal.price,Math.ceil(.75*q.price))
 assert.equal(deal.wait,0)
 assert.ok(buyLand(s,p.k))
 assert.equal(s.land.council.fines,deal.fine)
 assert.equal(s.land.council.saved,q.cost-deal.cost)
 assert.equal(s.cash,5000-BRIBE-deal.cost)
 assert.ok(s.planet<100)
 tick(s,179.9);assert.ok(favored(s))
 tick(s,.1);assert.ok(!favored(s))
 assert.deepEqual(landQuote(s,p),q)
 assert.ok(district(s).duration>6)
})
test('Um salvamento com lotes pequenos conserva obras, moradores e destinos das marchas',()=>{
 const s=city()
 delete s.land.council;delete s.land.layout
 s.land.plots['-1,5']={start:0,until:0,done:true}
 s.land.plots['-2,6']={start:0,until:4,done:false}
 s.lots[1]={sold:true,progress:1,outcome:1,time:-10}
 s.tiles['-1,-4']={x:-1,z:-4,t:0,level:2,off:0}
 s.tiles['-1,5']={x:-1,z:5,t:1,level:1,off:0}
 s.march.push({k:'-1,-4',progress:0,start:0,large:false,required:1,response:0})
 restoreLand(s)
 assert.equal(s.tiles[homes[1].key].level,2)
 assert.equal(s.march[0].k,homes[1].key)
 assert.equal(Object.keys(s.tiles).length,4)
 assert.equal(Object.keys(s.land.plots).length,2)
 assert.ok(Object.keys(s.tiles).every(k=>cleared(s,districts[k])))
 assert.ok(!cleared(s,museum))
 tick(s,5)
 assert.ok(Object.values(s.land.plots).every(q=>q.done))
 assert.deepEqual(restoreLand(structuredClone(s)),s)
})
test('Terrenos exigem continuidade, saldo e conclusão das duas modalidades de obra',()=>{
 const s=city()
 assert.equal(parcels.filter(p=>cleared(s,p)).length,160)
 assert.ok(parcels.length>400)
 assert.ok(!buyLand(s,'15,-11'))
 assert.ok(build(s,-3,-4,0))
 assert.ok(relocate(s,'0,0',-3,-4,0))
 const p=districts['9,-3'],q=districts['41,9'],quote=landQuote(s,p)
 assert.equal(p.kind,'trees');assert.equal(q.kind,'house')
 const initial=s.cash
 s.cash=0;assert.ok(!buyLand(s,p.k))
 s.cash=initial
 assert.ok(buyLand(s,p.cells.at(-1)))
 assert.ok(!buyLand(s,p.k))
 assert.ok(!buyLand(s,q.k))
 assert.ok(build(s,p.x,p.z,0))
 assert.equal(s.cash,initial-quote.cost)
 tick(s,p.duration+quote.wait)
 assert.ok(p.cells.every(k=>cleared(s,districts[k])))
 assert.equal(build(s,p.x,p.z,0),'')
 const path=route(s,1)
 assert.ok(path.includes(q))
 for(const a of path.slice(0,path.indexOf(q)))acquire(s,a)
 const anger=s.anger
 acquire(s,q)
 assert.ok(s.anger>=anger+2)
 assert.equal(relocate(s,'0,0',q.x,q.z,2),'')
 assert.ok(!buyLand(s,'3,8'))
})
test('Todas as margens têm caminhos compráveis e reservatórios finitos sem captação antecipada',()=>{
 for(const i of sources.keys()){
  const s=city()
  const path=route(s,i)
  assert.ok(path.length>=2)
  for(const p of path){
   assert.equal(s.land.taps[i],false)
   acquire(s,p)
  }
  if(i===parkIndex){
   assert.equal(s.land.taps[i],false)
   assert.ok(connectPark(s))
  }
  assert.ok(s.land.taps[i])
  assert.equal(route(s,i).length,0)
  tick(s,1);assert.equal(s.land.stock[i],100)
  s.river=50;s.land.stock[i]=.001
  tick(s,3)
  assert.ok(s.river<50)
  assert.equal(s.land.stock[i],0)
 }
})
test('O parque tem captação opcional, alto custo social e reserva cinco vezes maior',()=>{
 const s=city()
 assert.ok(properties.length>=130&&parcels.length>4500)
 assert.ok(!connectPark(s))
 for(const p of route(s,parkIndex))acquire(s,p)
 assert.ok(cleared(s,parkAccess))
 const money=s.cash,anger=s.anger,before=approval(s),bulletin=s.bulletin
 s.cash=park.price-1
 assert.ok(!connectPark(s))
 s.cash=money
 assert.ok(connectPark(s)&&!connectPark(s))
 assert.equal(s.cash,money-park.price)
 assert.equal(s.anger,anger+park.revolt)
 assert.ok(approval(s)<=before-park.penalty)
 assert.equal(s.bulletin,bulletin+1)
 s.river=50
 const ordinary=structuredClone(s)
 ordinary.land.taps[0]=true
 tick(ordinary,5);tick(s,5)
 assert.ok(Math.abs(100-ordinary.land.stock[0]-(100-s.land.stock[parkIndex])*5)<1e-7)
 assert.ok(s.anger>ordinary.anger)
 tick(s,3)
 assert.equal(s.march.length,1)
})
test('A restauração adiciona o parque sem alterar os níveis das reservas antigas',()=>{
 const s=city()
 s.land.stock=[41,55,0];s.land.taps=[true,false,true]
 restoreLand(s)
 assert.deepEqual(s.land.stock,[41,55,0,100])
 assert.deepEqual(s.land.taps,[true,false,true,false])
})
test('O destaque corresponde ao lote inteiro e desaparece logo após a compra',()=>{
 const s=city()
 const area=districts['9,-3']
 assert.ok(area.cells.every(k=>forSale(s,districts[k])))
 assert.ok(forSale(s,farmLot)&&!forSale(s,hall)&&!forSale(s,districts['0,0']))
 assert.ok(buyLand(s,area.k))
 assert.ok(area.cells.every(k=>!forSale(s,districts[k])))
 const house=districts[homes[0].key]
 assert.ok(forSale(s,house))
 assert.equal(purchase(s,0,300),'inaccessible')
 tick(s,area.duration+landQuote(s,area).wait)
 acquire(s,districts['15,-3'])
 acquire(s,house)
 assert.ok(!forSale(s,house))
})
test('A fazenda e a capela só permitem obra após chegar pela divisa. O prédio administrativo permanece',()=>{
 const s=city(),church=properties.find(p=>p.kind==='chapel')
 assert.ok(!buyLand(s,hall.k))
 assert.ok(!buyLand(s,church.k))
 const before=s.cash
 assert.ok(buyLand(s,farmLot.k))
 assert.equal(before-s.cash,landQuote(s,farmLot).cost)
 tick(s,farmLot.duration+landQuote(s,farmLot).wait)
 assert.ok(farmLot.cells.every(k=>cleared(s,districts[k])))
 assert.equal(build(s,farmLot.cx,Math.round(farmLot.cz),0),'')
 const neighbor=church.links.find(a=>a.kind==='house'||a.kind==='shop')
 s.land.plots[neighbor.k]={done:true}
 assert.ok(buyLand(s,church.k))
 assert.ok(!buyLand(s,church.k))
})
test('A troca de captação não perde água em quadros longos nem consome uma fonte desconectada',()=>{
 const a=city();a.river=50.1;a.land.taps=[true,false,true];a.land.stock[0]=.1
 const b=structuredClone(a)
 tick(a,140)
 for(let i=0;i<1400;i++)tick(b,.1)
 assert.equal(a.land.stock[0],0)
 assert.equal(a.land.stock[1],100)
 assert.ok(a.land.stock[2]<100)
 assert.ok(Math.abs(a.land.stock[2]-b.land.stock[2])<1e-7)
 assert.equal(a.river,50)
})
test('Gradil acompanha a compra sem custo, retira divisórias internas e respeita o nível do vale',()=>{
 const s=city(),initial=s.cash
 assert.equal(fenceQuote(s).count,52)
 assert.ok(!workFence(s,'install'))
 assert.equal(s.cash,initial)
 assert.ok(!workFence(s,'upgrade'))
 assert.ok(!workFence(s,'repair'))
 const p=districts['9,-3']
 s.land.fence.parts['-7.5,0'].hp=0
 s.land.fence.parts['-7.5,1'].hp=7
 assert.ok(buyLand(s,p.k))
 assert.equal(s.cash,initial-landQuote(s,p).cost)
 assert.ok(!cleared(s,p))
 assert.ok(!s.land.fence.parts['8.5,0'])
 assert.equal(fenceQuote(s).count,62)
 assert.equal(s.land.fence.parts['13.5,0'].hp,22)
 tick(s,9)
 assert.equal(s.land.fence.parts['-7.5,0'].hp,0)
 assert.equal(s.land.fence.parts['-7.5,1'].hp,7)
 acquire(s,districts['15,-3'])
 assert.equal(fenceQuote(s).count,96)
 assert.ok(s.land.fence.parts['13.5,0'])
 for(const [n,hp] of [[3,48],[6,84],[10,135],[13,200]]){
  s.era=n-1
  assert.ok(workFence(s,'upgrade'))
  assert.ok(Object.values(s.land.fence.parts).every(p=>p.hp===hp))
 }
 assert.ok(!workFence(s,'upgrade'))
})
function stopMarch(anger){
 const s=city()
 s.anger=anger;s.next=1
 tick(s,1)
 const hit=intercept(s,s.march[0])
 tick(s,hit.u*16+1)
 return {s,hit}
}
test('A marcha muda de rota quando uma brecha abre ou fecha no perímetro',()=>{
 const s=city()
 s.anger=25;s.next=1;tick(s,1)
 const p=s.march[0]
 p.origin={x:0,z:-4}
 tick(s,4)
 assert.ok(patrols(s)[0].blocked)
 const wall=s.land.fence.parts['0,-3.5'],hp=wall.hp
 s.land.fence.parts['3,-3.5'].hp=0
 const open=patrols(s)[0]
 assert.ok(open.path.detour&&!open.hit)
 assert.ok(Math.abs(pathPoint(open.path,p.progress).z+3.5)<.00001)
 tick(s,1)
 assert.equal(wall.hp,hp)
 assert.ok(workFence(s,'repair'))
 assert.ok(patrols(s)[0].hit)
})
test('Uma brecha distante no perímetro dá passagem sem derrubar as outras arestas',()=>{
 const s=city()
 s.land.fence.parts['5,-3.5'].hp=0
 s.anger=21;s.next=1;tick(s,1)
 const p=s.march[0]
 p.origin={x:0,z:-4}
 const t=patrols(s)[0]
 assert.ok(t.path.detour&&!t.hit)
 assert.ok(t.path.points.some(pt=>pt.x===5&&pt.z===-4))
 assert.ok(t.path.points.some(pt=>pt.x===5&&pt.z===-3))
})
test('O trecho atingido sofre dano por tempo e porte. A marcha volta a andar se ele romper',()=>{
 for(const [anger,damage] of [[20,1],[32,2],[50,6]]){
  const {s,hit}=stopMarch(anger)
  assert.ok(Math.abs(hit.edge.hp-22+damage)<1e-6)
  assert.ok(patrols(s)[0].blocked)
  assert.equal(Object.values(s.land.fence.parts).filter(p=>p.hp<22).length,1)
  tick(s,22/damage)
  assert.equal(hit.edge.hp,0)
  assert.ok(s.march[0].progress>hit.u)
  assert.equal(fenceQuote(s).broken,1)
  assert.ok(workFence(s,'repair'))
  assert.equal(fenceQuote(s).repair,0)
  assert.equal(intercept(s,s.march[0]),null)
 }
})
test('Marchas no mesmo trecho somam forças sem depender da duração do quadro',()=>{
 const {s}=stopMarch(50)
 s.next=.1;tick(s,.1)
 assert.equal(s.march.length,1)
 // Old saves can contain two groups at the same entrance.
 s.march.push(structuredClone(s.march[0]))
 assert.ok(patrols(s).every(t=>t.blocked&&Math.abs(t.hold-t.hit.edge.hp/12)<1e-6))
 const copy=structuredClone(s)
 tick(s,17)
 for(let i=0;i<1700;i++)tick(copy,.01)
 assert.ok(Math.abs(copy.tiles['0,0'].off-s.tiles['0,0'].off)<1e-6)
 assert.equal(fenceQuote(copy).broken,1)
 assert.equal(s.bulletin,copy.bulletin)
})
test('A expansão no nível reforçado preserva danos e completa o contorno na restauração',()=>{
 const s=city()
 s.era=2
 assert.ok(workFence(s,'upgrade'))
 s.land.fence.parts['-7.5,0'].hp=4
 delete s.land.fence.parts['-7.5,1']
 restoreLand(s)
 assert.equal(s.land.fence.parts['-7.5,1'].hp,48)
 acquire(s,districts['9,-3'])
 assert.equal(s.land.fence.parts['13.5,0'].hp,48)
 assert.equal(s.land.fence.parts['-7.5,0'].hp,4)
})
test('Sem entradas, as marchas ainda podem se aproximar pelos quatro lados',()=>{
 const s=city()
 s.land.paths={}
 let seed=11
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const styles=new Set(),sizes=new Set(),entry=new Set(),seeds=new Set()
 let last
 for(let i=0;i<50;i++){
  s.next=.5;s.anger=i%2?50:22
  tick(s,.5,random)
  const p=s.march[0],hit=intercept(s,p)
  assert.ok(hit&&hit.edge.hp===22&&hit.u>0&&hit.u<1)
  assert.notEqual(p.origin.side,last?.origin.side)
  assert.notEqual(p.formation,last?.formation)
  styles.add(p.formation);sizes.add(p.count);entry.add(p.origin.side);seeds.add(p.seed)
  last=p
  assert.ok(negotiate(s,p))
 }
 assert.equal(styles.size,4)
 assert.equal(entry.size,4)
 assert.ok(sizes.size>7&&seeds.size>40)
})
test('Expansões grandes exigem servidores melhorados ativos e preservam o estudo interrompido',()=>{
 const s=city()
 s.era=3
 s.nodes=['voz','arte']
 assert.equal(studyPlan(s).servers,0)
 s.nodes.push('logica')
 for(const x of [1,2]){
  build(s,x,1,7);upgrade(s,x+',1')
  build(s,x,0,0)
 }
 build(s,3,0,1)
 assert.ok(!startStudy(s))
 for(const x of [0,1,2])upgrade(s,x+',0')
 assert.ok(startStudy(s))
 tick(s,2);const progress=s.study.progress
 s.tiles['1,0'].off=s.time+4
 tick(s,4)
 assert.equal(s.study.progress,progress)
 tick(s,1);assert.ok(s.study.progress>progress)
 s.nodes=neurons.slice(0,32).map(n=>n.id)
 assert.equal(studyPlan(s).servers,14)
 assert.equal(studyPlan(s).serverLevel,3)
 assert.equal(eras.length,16)
 assert.equal(neurons.length,60)
 assert.equal(cash(eras.at(-1)[1]),'$120 mi')
 assert.ok(rates(fresh()).pollution<.004)
})
test('Rotinas de um dia respeitam faixas, sinais, garagens e vagas reservadas',()=>{
 const s=city(),sim=trafficState(roads,avenues)
 let seed=7
 const walk=neighborhood(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
 walk.people.forEach(a=>a.scale=.54)
 sim.step(0,0,s);walk.reset(s,sim)
 const stopped=new Set(),resumed=new Set(),activities=new Set(),visitors=new Set(),returns=new Set()
 let crossing=false,pass=false
 for(let i=1;i<=240*24;i++){
  const t=s.time=i/24
  walk.step(s,sim,t,1/24)
  const previous=sim.vehicles.map(v=>({pose:v.pose,stop:v.trip?.stops[v.stop],pos:v.pos,trip:v.trip,bay:v.bay}))
  sim.step(t,1/24,s)
  for(const j of sim.pedestrians){
   crossing=true
   assert.ok(!sim.busy.has(j))
   for(const v of sim.vehicles)assert.ok(Math.abs(v.pose.x-j.x)>.64||Math.abs(v.pose.z-j.z)>.64)
  }
  for(const p of walk.people){
   activities.add(p.mode)
   if(p.board&&p.mode==='walk'&&p.amount)activities.add(p.riding?'skating':'carrying')
  }
  for(const [id,v] of sim.vehicles.entries()){
   const a=previous[id],b=a.stop
   if(a.bay?.place.kind!=='exit')assert.ok(distance(a.pose,v.pose)<.06)
   if(v.pose.z>62&&v.pose.x>32&&v.speed>.2&&v.pose.y>.4)pass=true
   if(v.bay&&v.bay.place.kind!=='exit'){
    assert.equal(sim.taken.get(v.bay),v)
    if(v.bay.place===hotel)visitors.add(v.id)
    if(v.bay===v.home&&a.trip)returns.add(id)
   }
   if(!b||v.trip!==a.trip)continue
   const j=b.junction,allowed=green(t,j.x,j.z,b.vertical)&&!sim.pedestrians.has(j)
   if(a.pos<=b.line+.001&&v.pos>b.line+.001){
    assert.ok(allowed)
    if(stopped.has(b))resumed.add(b)
   }
   if(!allowed&&Math.abs(b.line-v.pos)<.01&&v.speed<.01)stopped.add(b)
  }
 }
 assert.ok(stopped.size>40&&resumed.size>30&&crossing&&pass)
 assert.ok(visitors.size>6&&returns.size>garages.length/3)
 for(const name of ['bench','picnic','feed','tour','ramp','skating','carrying'])assert.ok(activities.has(name),name)
})
test('Turistas em sentidos opostos não dividem a porta nem ficam parados junto à vaga',()=>{
 const s=city(),sim=trafficState(),walk=neighborhood(()=>.49)
 const guests=walk.people.filter(a=>a.tourist)
 for(const [i,a] of guests.entries()){
  a.scale=.54
  sim.taken.set(a.bay,{bay:a.bay,arrival:i%2?0:-30,wait:19})
 }
 walk.reset(s,sim)
 for(let frame=1;frame<=380;frame++){
  const time=frame/24
  for(const [i,a] of guests.entries())if(i%2===0)sim.taken.get(a.bay).wait=14-time
  walk.step(s,sim,time,1/24)
  const visible=guests.filter(a=>a.mode==='tour')
  for(const a of visible){
   assert.ok(a.amount&&Number.isFinite(a.phase))
   for(const b of visible)if(a!==b)assert.ok(distance(a,b)>.15)
  }
  if(time>=14)assert.ok(!visible.length)
 }
})
test('A fila real do estacionamento atrasa a obra e todos os carros saem sem saltos',async()=>{
 const {shops}=await import('./src/destinations.js')
 const {workStatus}=await import('./src/work-status.js')
 const s=city(),sim=trafficState()
 s.sandbox={free:true}
 sim.step(0,0,s)
 const drivers=[]
 for(const shop of shops.slice(0,6)){
  for(const bay of shop.bays){
   const v=sim.vehicles[drivers.length]
   if(v.bay)sim.taken.delete(v.bay)
   Object.assign(v,{trip:null,bay,pose:bay.access[0],speed:0})
   sim.taken.set(bay,v)
   drivers.push(v)
  }
  assert.ok(buyLand(s,shop.lot.k))
 }
 sim.clearSites(s,0)
 let delayed=false
 for(let i=1;i<1200;i++){
  const prev=drivers.map(v=>v.pose)
  tick(s,1/24)
  sim.step(s.time,1/24,s)
  for(const [j,v] of drivers.entries()){
   assert.ok(!v.removed&&distance(v.pose,prev[j])<.07)
   assert.ok(!v.bay||v.bay.place.open(s))
   if(v.escape&&v.pos<v.trip.depart-.22){
    assert.equal(workStatus(s,v.escape.lot).stage,'Desocupação')
    if(s.time>14)delayed=true
   }
  }
 }
 assert.ok(delayed)
 assert.ok(shops.slice(0,6).every(a=>cleared(s,a.lot)))
})
