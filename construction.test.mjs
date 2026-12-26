import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,build,buildings,availability,relocate,rates,tick,upgrade,negotiate,eras,enclose,enclosure} from './src/game.js'
import {snapEdge,restoreBarriers,usableEdge} from './src/barriers.js'
import {approval,barrierBonus,energyOpinion,guardCount,patrols,specs,serviceBarrier,SERVICE_TIME} from './src/systems.js'
import {district,homes} from './src/district.js'

function valley(era=0){
 return Object.assign(fresh(),{era,cash:10000,next:1000})
}
test('O nível do vale limita o catálogo e os lotes licenciados também usam vagas',()=>{
 const s=valley()
 for(const t of [2,4,6,9])assert.ok(build(s,1,0,t))
 assert.equal(availability(s,0).count,1)
 assert.equal(build(s,1,0,0),'')
 const lot=homes[0]
 Object.assign(s.lots[0],{sold:true,progress:1,outcome:0})
 assert.match(build(s,lot.x,lot.z,0),/Limite/)
 const cash=s.cash
 assert.ok(build(s,2,0,0))
 assert.equal(s.cash,cash)
 s.era=1
 assert.equal(build(s,lot.x,lot.z,0),'')
 for(const t of [2,6,8])assert.equal(availability(s,t).reason,'')
 for(const t of [4,9])assert.equal(availability(s,t).next,3)
})
test('A térmica é mais barata e potente que a solar e custa aprovação em todos os níveis',()=>{
 const s=valley(1)
 assert.ok(buildings[1][1]<buildings[2][1])
 const baseline=approval(s),smoke=rates(s).pollution
 assert.equal(build(s,1,0,2),'')
 assert.equal(approval(s),baseline+4)
 assert.equal(rates(s).pollution,smoke)
 for(let lv=1;lv<=3;lv++){
  const dirty=specs(1,lv),clean=specs(2,lv)
  assert.ok(dirty.mw>clean.mw&&dirty.approval<0&&clean.approval>0)
  assert.equal(energyOpinion(s),dirty.approval+clean.approval)
  upgrade(s,'-1,-1');upgrade(s,'1,0')
 }
})
test('Mover e girar conserva melhorias, alvo da marcha e parada. O bônus de fibra depende do lote',()=>{
 const s=valley(1),lot=homes[0],dc=s.tiles['0,0']
 upgrade(s,'0,0')
 dc.quiet=true
 const balance=s.cash
 assert.ok(relocate(s,'0,0',lot.x,lot.z,0))
 assert.ok(relocate(s,'0,0',-1,-1,0))
 assert.ok(relocate(s,'0,0',0,0,4))
 assert.equal(relocate(s,'0,0',0,0,2),'')
 assert.equal(dc.rotation,2)
 Object.assign(s.lots[0],{sold:true,progress:1,outcome:0})
 assert.ok(relocate(s,'-1,-1',lot.x,lot.z,1))
 s.anger=21;s.next=1;tick(s,1)
 const income=rates(s).income
 assert.equal(relocate(s,'0,0',lot.x,lot.z,3),'')
 assert.equal(s.march[0].k,lot.key)
 assert.equal(s.tiles[lot.key],dc)
 assert.equal(dc.level,2);assert.ok(dc.quiet)
 assert.equal(s.cash,balance+income)
 assert.equal(rates(s).income,income*1.25)
 tick(s,16)
 assert.ok(dc.off>s.time)
 assert.equal(relocate(s,lot.key,1,0,0),'')
 assert.equal(rates(s).compute,0)
 tick(s,10)
 assert.equal(rates(s).income,income)
})
test('Há quatro arestas por datacenter permitido em todas as etapas e nenhuma ocupa um lote',()=>{
 for(const era of eras.keys()){
  const s=valley(era),cap=availability(s,0).limit
  assert.equal(availability(s,8).limit,4*cap)
  assert.ok(enclose(s,'0,0'))
  assert.equal(build(s,1,0,0),'')
  assert.equal(enclosure(s,'1,0').cost,3*buildings[8][1])
  assert.ok(enclose(s,'1,0'))
  assert.ok(!enclose(s,'1,0'))
  assert.equal(availability(s,8).count,7)
  assert.equal(availability(s,0).count,2)
  assert.equal(build(s,1,0,5),'')
  assert.equal(relocate(s,'0,0',1,0,1),'')
  assert.equal(s.tiles['0.5,0'].t,8)
 }
})
test('Arestas válidas são únicas, giram no encaixe e podem ser removidas separadamente',()=>{
 const s=valley()
 assert.deepEqual(snapEdge(.46,-.01),{x:.5,z:0})
 assert.deepEqual(snapEdge(-.11,-.485),{x:0,z:-.5})
 assert.deepEqual(snapEdge(-.55,.026),{x:-.5,z:0})
 assert.ok(usableEdge(s,-7.5,0)&&usableEdge(s,8.5,0))
 for(const [x,z] of [[0,0],[.5,.5],[.1,0],[9.5,0],[0,-4.5],[0,7.5]]){
  assert.ok(build(s,x,z,8))
 }
 assert.equal(build(s,-7.5,0,8),'')
 assert.equal(build(s,0,.5,8),'')
 const cash=s.cash
 assert.ok(build(s,-7.5,0,8))
 assert.ok(relocate(s,'-7.5,0',0,.5,0))
 assert.ok(relocate(s,'-7.5,0',1,1,0))
 assert.equal(s.cash,cash)
 assert.equal(s.tiles['-7.5,0'].rotation,1)
 assert.equal(relocate(s,'-7.5,0',1,-.5,1),'')
 assert.equal(s.tiles['1,-0.5'].rotation,0)
 assert.equal(build(s,0,.5,5),'')
 assert.equal(s.tiles['0,0'].t,0)
 assert.equal(availability(s,8).count,1)
})
test('O fechamento completo não desconta nem instala parcialmente se faltar dinheiro ou limite',()=>{
 const s=valley()
 s.cash=129
 assert.equal(enclose(s,'0,0'),false)
 assert.equal(s.cash,129)
 s.cash=10000
 for(let i=1;i<=5;i++)assert.equal(build(s,i,.5,8),'')
 assert.equal(enclose(s,'0,0'),false)
 assert.equal(availability(s,8).count,5)
 for(let i=6;i<=8;i++)assert.equal(build(s,i,.5,8),'')
 assert.match(build(s,0,.5,8),/Limite/)
})
test('Barreiras antigas viram quatro arestas com nível e prazo preservados, sem duplicar a divisa',()=>{
 const s=valley(1)
 s.tiles['1,1']={t:8,x:1,z:1,level:2,until:104,off:0}
 s.tiles['2,1']={t:8,x:2,z:1,level:1,until:73,off:0}
 restoreBarriers(s)
 assert.equal(availability(s,8).count,7)
 assert.equal(s.tiles['1.5,1'].level,2)
 assert.equal(s.tiles['1.5,1'].until,104)
 assert.deepEqual(restoreBarriers(structuredClone(s)),s)
 assert.equal(build(s,1,1,0),'')
})
test('A barreira abafa máquinas próximas, expira e só volta a dar aprovação após manutenção paga',()=>{
 const s=valley(1),base=approval(s),noise=district(s).level
 assert.equal(build(s,0,-.5,8),'')
 assert.equal(approval(s),base+1)
 const reduced=district(s).level
 assert.ok(reduced<noise)
 assert.equal(serviceBarrier(s,'0,-0.5'),false)
 assert.equal(build(s,-.5,0,8),'')
 assert.equal(district(s).level,reduced)
 upgrade(s,'-0.5,0')
 assert.ok(district(s).level<reduced)
 assert.equal(barrierBonus(s),1.75)
 tick(s,SERVICE_TIME-1)
 assert.equal(relocate(s,'-0.5,0',3,2.5,0),'')
 assert.equal(district(s).level,reduced)
 assert.equal(s.tiles['3,2.5'].until,SERVICE_TIME)
 tick(s,1)
 assert.equal(barrierBonus(s),0)
 assert.equal(district(s).level,noise)
 s.cash=8
 assert.equal(serviceBarrier(s,'0,-0.5'),false)
 s.cash=20
 assert.ok(serviceBarrier(s,'0,-0.5'))
 assert.ok(serviceBarrier(s,'3,2.5'))
 assert.equal(s.cash,0)
 assert.equal(district(s).level,reduced)
 assert.equal(barrierBonus(s),1.75)
 assert.equal(s.tiles['3,2.5'].until,2*SERVICE_TIME)
})
test('Guaritas custam dinheiro e recebem um guarda por nível até três. Mais vagas exigem outra guarita',()=>{
 const s=valley(2)
 assert.equal(build(s,1,0,9),'')
 assert.equal(s.cash,9680)
 assert.equal(guardCount(s),1)
 assert.ok(upgrade(s,'1,0'));assert.ok(upgrade(s,'1,0'))
 assert.equal(upgrade(s,'1,0'),false)
 assert.equal(guardCount(s),3)
 assert.match(build(s,2,0,9),/Limite/)
 s.era=3
 assert.equal(build(s,2,0,9),'')
 assert.equal(guardCount(s),4)
 assert.equal(build(s,1,0,5),'')
 assert.equal(guardCount(s),1)
})
function march(anger,guards){
 const s=valley(3)
 s.anger=anger
 if(guards)build(s,1,0,9)
 for(let i=1;i<guards;i++)upgrade(s,'1,0')
 s.next=1;tick(s,1)
 return s
}
test('Equipes suficientes dispersam marchas pequenas. Reforços podem chegar durante a marcha',()=>{
 for(const [anger,guards] of [[20,1],[31,2]]){
  const s=march(anger,guards)
  assert.ok(patrols(s)[0].dispersing)
  tick(s,2.9);assert.equal(s.march.length,1)
  tick(s,.1);assert.equal(s.dispersed,1)
  assert.equal(s.march.length,0);assert.equal(rates(s).on,1)
 }
 const s=march(35,1)
 tick(s,16)
 assert.equal(patrols(s)[0].dispersing,false)
 upgrade(s,'1,0')
 tick(s,3)
 assert.equal(s.dispersed,1)
})
test('A guarda apenas retarda marchas grandes e permite negociar antes da paralisação',()=>{
 const s=march(50,3)
 assert.ok(s.march[0].large)
 assert.equal(patrols(s)[0].remaining,28)
 tick(s,27.9)
 assert.equal(rates(s).on,1)
 const copy=structuredClone(s)
 assert.ok(negotiate(copy,copy.march[0]))
 tick(copy,.1)
 assert.equal(rates(copy).on,1)
 tick(s,.1)
 assert.equal(s.dispersed,0);assert.equal(rates(s).on,0)
 tick(s,10)
 assert.equal(rates(s).on,1)
})
test('Duas marchas não compartilham o mesmo guarda. O tempo independe do tamanho do passo',()=>{
 const s=march(21,1)
 s.next=1;tick(s,1)
 assert.deepEqual(patrols(s).map(t=>t.guards),[1,0])
 const copy=structuredClone(s)
 tick(s,5)
 for(let i=0;i<50;i++)tick(copy,.1)
 assert.equal(s.dispersed,2)
 assert.equal(copy.dispersed,2)
 assert.equal(copy.march.length,0)
 assert.ok(Math.abs(s.cash-copy.cash)<1e-7)
})
