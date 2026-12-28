import test from 'node:test'
import assert from 'node:assert/strict'
import {build,fresh,relocate,tick,upgrade,negotiate,rates} from './src/game.js'
import {editPath,PATH_TOOL,ENTRY_TOOL,gates,restoreLand,buyLand} from './src/land.js'
import {patrols,guardCount} from './src/systems.js'
import {marchModel,positionMarch} from './src/crowd.js'
import {cabin,slidingGate} from './src/entrances.js'
import {Box3} from 'three'

const campus=()=>Object.assign(fresh(),{era:4,cash:100000})
test('Caminhos são opcionais, protegidos contra construção e sem ramificações automáticas',()=>{
 const s=campus()
 assert.match(build(s,0,-2,1),/caminho/)
 assert.match(relocate(s,'0,0',0,-1,0),/caminho/)
 assert.ok(editPath(s,0,0,PATH_TOOL))
 assert.ok(editPath(s,0,-4,PATH_TOOL))
 assert.equal(build(s,1,-2,1),'')
 assert.deepEqual(Object.keys(s.land.paths),['0,-3','0,-2','0,-1'])
 for(let z=-3;z<0;z++)assert.equal(editPath(s,0,z,PATH_TOOL),'')
 assert.deepEqual(gates(s),[])
 assert.equal(build(s,0,-2,1),'')
 assert.ok(rates(s).on>0)
 assert.deepEqual(restoreLand(structuredClone(s)).land.paths,{})
})
test('Uma guarita por acesso, ou novo portão na borda, inclusive ao mover',()=>{
 const s=campus()
 assert.match(build(s,1,2,9),/gradil/)
 assert.equal(build(s,0,-3,9),'')
 assert.ok(build(s,0,-3,9))
 assert.ok(upgrade(s,'0,-3'))
 assert.ok(editPath(s,1,1,ENTRY_TOOL))
 assert.equal(editPath(s,-2,6,ENTRY_TOOL),'')
 assert.equal(s.tiles['-2,6'].level,2)
 assert.equal(s.tiles['0,-3'],undefined)
 assert.deepEqual(Object.keys(s.land.paths),['-2,6','-2,5','-2,4'])
 assert.equal(build(s,-7,1,9),'')
 assert.equal(gates(s).length,2)
 assert.equal(editPath(s,8,2,PATH_TOOL),'')
 assert.equal(gates(s).filter(g=>!g.staffed).length,1)
 assert.match(relocate(s,'-7,1',2,2,0),/gradil/)
 assert.equal(relocate(s,'-7,1',8,2,0),'')
 assert.equal(gates(s).length,2)
 assert.equal(guardCount(s),3)
 assert.equal(build(s,8,2,5),'')
 assert.equal(gates(s).length,2)
 assert.equal(gates(s).find(g=>g.k==='8,2').staffed,false)
})
test('Expansão e partidas antigas preservam a guarita e respeitam prédios já existentes',()=>{
 const s=campus()
 assert.equal(build(s,8,0,9),'')
 assert.ok(upgrade(s,'8,0'))
 assert.ok(buyLand(s,'9,-3'))
 assert.equal(s.tiles['8,0'],undefined)
 assert.equal(gates(s).filter(g=>g.staffed).length,1)
 assert.equal(guardCount(s),2)
 delete s.land.paths
 s.tiles['0,-1']={x:0,z:-1,t:1,level:1,off:0}
 s.tiles['2,1']={x:2,z:1,t:9,level:1,off:0}
 restoreLand(s)
 assert.equal(s.land.paths['0,-1'],undefined)
 assert.equal(gates(s).filter(g=>g.staffed).length,2)
 assert.equal(guardCount(s),3)
})
test('As marchas começam no portão e crescem lateralmente sem atravessar o gradil',()=>{
 const s=campus()
 let small=0
 for(const anger of [22,58]){
  s.anger=anger;s.next=.1;tick(s,.1,()=>.5)
  const [team]=patrols(s),{p}=team
  assert.equal(team.hit.edge,s.land.fence.parts['0,-3.5'])
  const model=marchModel(p)
  positionMarch(model,team,s.tiles[p.k],s.time)
  if(p.large)assert.ok(model.children.filter(a=>a.visible).length<=4)
  positionMarch(model,team,s.tiles[p.k],s.time+2)
  assert.ok(model.children.every(a=>a.visible))
  model.updateMatrixWorld()
  assert.equal(model.position.z,-3.5)
  const xs=model.children.map(a=>a.matrixWorld.elements[12])
  assert.ok(model.children.every(a=>a.matrixWorld.elements[14]<-3.5))
  const width=Math.max(...xs)-Math.min(...xs)
  if(p.large)assert.ok(width>small&&width>1)
  else {small=width;assert.ok(width<1)}
  assert.ok(negotiate(s,p))
 }
})
test('A cabine deixa a pista livre e o portão corre automaticamente nos dois sentidos',()=>{
 const s=campus(),[door]=gates(s)
 const box=new Box3().setFromObject(cabin(3,true))
 assert.ok(box.max.x<-.21&&box.min.x>=-.5)
 const gate=slidingGate(door),leaf=gate.leaves[1].leaf
 let min=Infinity,max=0
 for(let i=0;i<200;i++){
  s.time=i*.1;gate.update(s)
  min=Math.min(min,leaf.position.x)
  max=Math.max(max,leaf.position.x)
 }
 assert.ok(max-min>.32)
 s.march.push({origin:{side:door.id}})
 for(let i=0;i<40;i++){s.time+=.1;gate.update(s)}
 assert.equal(leaf.position.x,min)
})
test('O funcionário atravessa sem parar e o portão permanece vazio entre turnos',()=>{
 const s=campus()
 assert.equal(build(s,0,-3,9),'')
 const gate=slidingGate(gates(s)[0]),{worker}=gate
 let prev,empty=0,arrivals=0,exits=0
 for(let i=0;i<720;i++){
  s.time=i/30;gate.update(s)
  if(!worker.visible){empty++;prev=null;continue}
  const {position}=worker
  if(prev){
   assert.ok(prev.distanceTo(position)>.006)
   if(prev.z>=0&&position.z<0)exits++
   if(prev.z<0&&position.z>=0)arrivals++
  }
  if(Math.abs(position.z)<.075)assert.ok(gate.leaves[1].leaf.position.x>.52)
  prev=position.clone()
 }
 assert.ok(empty>440)
 assert.equal(arrivals,1);assert.equal(exits,1)
})
test('A multidão só passa pela abertura, em fileiras, depois de romper o portão',()=>{
 const s=campus()
 s.anger=55;s.next=.1;tick(s,.1,()=>.96)
 const [p]=s.march,model=marchModel(p)
 let across=0
 for(let i=0;i<210&&s.march.length;i++){
  const [team]=patrols(s)
  positionMarch(model,team,s.tiles[p.k],s.time)
  model.updateMatrixWorld()
  for(const person of model.children){
   const [x,,z]=person.matrixWorld.elements.slice(12)
   if(s.land.fence.parts[p.origin.side].hp>0)assert.ok(z< -3.5)
   if(Math.abs(z+3.5)<.085){assert.ok(Math.abs(x)<.18);across++}
  }
  tick(s,.1)
 }
 assert.ok(across>=p.count)
 assert.equal(s.march.length,0)
})
