import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,build,buildings,availability,relocate,rates,tick,upgrade,negotiate,catalog} from './src/game.js'
import {restoreLand} from './src/land.js'
import {approval,energyOpinion,guardCount,patrols,specs} from './src/systems.js'
import {homes} from './src/district.js'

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
 for(const t of [2,6])assert.equal(availability(s,t).reason,'')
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
 // A relocated target can make the route cross two sides of the campus.
 for(let j=0;j<80&&s.march.length;j++)tick(s,1)
 assert.ok(dc.off>s.time)
 assert.equal(relocate(s,lot.key,1,0,0),'')
 assert.equal(rates(s).compute,0)
 tick(s,10)
 // The route length varies. A long march can end during peak pricing.
 assert.equal(rates(s).baseIncome,income)
})
test('O gradil automático não ocupa lotes nem tem ferramenta de construção',()=>{
 const s=valley()
 assert.ok(!catalog.includes(8))
 assert.ok(build(s,-7.5,0,8))
 assert.equal(build(s,-7,0,0),'')
 assert.ok(s.land.fence.parts['-7.5,0'])
 assert.equal(s.cash,9900)
})
test('A restauração remove e reembolsa barreiras antigas uma única vez',()=>{
 const s=valley()
 s.land.fence={level:0,parts:{}}
 s.tiles['1,1']={t:8,x:1,z:1,level:2,until:104,off:0}
 s.tiles['2.5,1']={t:8,x:2.5,z:1,level:1,until:73,off:0}
 restoreLand(s)
 assert.equal(Object.keys(s.tiles).length,2)
 assert.equal(s.cash,10000+32.5*2+26)
 assert.equal(Object.keys(s.land.fence.parts).length,52)
 assert.deepEqual(restoreLand(structuredClone(s)),s)
})
test('Guaritas custam dinheiro e recebem um guarda por nível até três. Mais vagas exigem outra guarita',()=>{
 const s=valley(2)
 assert.equal(build(s,0,-3,9),'')
 assert.equal(s.cash,9680)
 assert.equal(guardCount(s),1)
 assert.ok(upgrade(s,'0,-3'));assert.ok(upgrade(s,'0,-3'))
 assert.equal(upgrade(s,'0,-3'),false)
 assert.equal(guardCount(s),3)
 assert.match(build(s,2,-3,9),/Limite/)
 s.era=3
 assert.equal(build(s,2,-3,9),'')
 assert.equal(guardCount(s),4)
 assert.equal(build(s,0,-3,5),'')
 assert.equal(guardCount(s),1)
})
function march(anger,guards){
 const s=valley(3)
 s.anger=anger
 if(guards)build(s,0,-3,9)
 for(let i=1;i<guards;i++)upgrade(s,'0,-3')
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
 upgrade(s,'0,-3')
 tick(s,3)
 assert.equal(s.dispersed,1)
})
test('A guarda apenas retarda marchas grandes e permite negociar antes da paralisação',()=>{
 const s=march(50,3)
 assert.ok(s.march[0].large)
 const delay=28+22/6
 assert.equal(patrols(s)[0].remaining,delay)
 tick(s,delay-.1)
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
 s.land.paths['3,-3']='manual'
 s.next=1;tick(s,1)
 assert.notEqual(s.march[0].origin.side,s.march[1].origin.side)
 assert.deepEqual(patrols(s).map(t=>t.guards),[1,0])
 const copy=structuredClone(s)
 tick(s,5)
 for(let i=0;i<50;i++)tick(copy,.1)
 assert.equal(s.dispersed,2)
 assert.equal(copy.dispersed,2)
 assert.equal(copy.march.length,0)
 assert.ok(Math.abs(s.cash-copy.cash)<1e-7)
})
