import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,rates,key,build,tick,train,decide,mars,negotiate,eras,startStudy,addNeuron,upgrade} from './src/game.js'
import {requiredTools,studyPlan,upgradeCost,neurons,missingPath,byId} from './src/systems.js'
import {buildings} from './src/game.js'
import {parcels,properties,landQuote,cleared,adjacent,buyLand} from './src/land.js'
test('Caixa, terrenos ocupados, limites e demolição',()=>{
 const s=fresh()
 assert.ok(build(s,0,0,3));assert.ok(build(s,9,0,3))
 assert.equal(build(s,2,0,0),'')
 assert.equal(s.cash,550);tick(s,2);assert.equal(s.cash,578)
 build(s,2,0,5);assert.equal(rates(s).dc,1)
 assert.equal(s.cash,578)
 s.cash=0;assert.ok(build(s,1,1,0))
})
test('Energia, computação, água, marketing e poluição',()=>{
 const s=fresh()
 s.era=2
 build(s,-1,-1,5);build(s,1,-1,5);assert.equal(rates(s).income,0)
 build(s,1,-1,2);assert.equal(rates(s).income,7)
 const before=rates(s).water
 build(s,2,1,3);assert.ok(rates(s).water<before)
 build(s,1,1,4);tick(s,2);assert.ok(s.anger<4)
 const r=rates(s);build(s,-1,1,1);assert.ok(rates(s).pollution>r.pollution)
})
test('Protestos, acordo, paralisação e retorno',()=>{
 const s=fresh();s.anger=20;tick(s,46);assert.equal(s.march.length,1)
 const cash=s.cash;assert.ok(negotiate(s,s.march[0]));assert.equal(s.cash,cash-30)
 s.next=0;tick(s,1);tick(s,16);assert.ok(rates(s).income>0)
 tick(s,22);assert.equal(rates(s).income,0)
 tick(s,10);assert.equal(rates(s).income,7) // Overnight, after the peak tariff.
})
test('Crise pausa a economia e aceita duas decisões',()=>{
 const s=fresh();assert.ok(train(s));build(s,1,0,0)
 assert.match(train(s),/atributo/)
 s.nodes.push('voz');train(s)
 const cash=s.cash;tick(s,5);assert.equal(s.cash,cash)
 decide(s,true);assert.equal(s.cash,cash-100);assert.equal(s.anger,8)
 s.crisis=true;decide(s,false);assert.equal(s.anger,26)
})
test('Uma partida completa atravessa as 15 etapas até AGI sem dinheiro extra',()=>{
 const s=fresh()
 const run=()=>{
  tick(s,3,()=>0)
  for(const p of [...s.march])negotiate(s,p)
  assert.ok(s.time<12000&&!s.end,`Nível ${s.era+1}, ${s.time}s, ${s.end}`)
 }
 const wait=n=>{while(s.cash<n)run()}
 function buy(t){
  let plot=parcels.find(p=>p.kind!=='home'&&cleared(s,p)&&!s.tiles[p.k]&&!s.land.paths[p.k])
  if(!plot){
   plot=properties.find(p=>['trees','house'].includes(p.kind)&&!s.land.plots[p.k]&&adjacent(s,p))
   wait(landQuote(s,plot).cost);assert.ok(buyLand(s,plot.k))
   while(!cleared(s,plot))run()
  }
  wait(buildings[t][1])
  assert.equal(build(s,plot.x,plot.z,t),'')
 }
 function ensure(t,n,lv){
  const keys=()=>Object.keys(s.tiles).filter(k=>s.tiles[k].t===t)
  while(keys().length<n)buy(t)
  for(const k of keys().slice(0,n))while(s.tiles[k].level<lv){
   wait(upgradeCost(s.tiles[k],buildings[t][1]));assert.ok(upgrade(s,k))
  }
 }
 for(const [,cost,n] of eras.slice(1)){
  if(s.era===6){
   const grove=properties.find(p=>p.kind==='trees'&&adjacent(s,p))
   wait(landQuote(s,grove).cost)
   assert.ok(buyLand(s,grove.k))
   while(!cleared(s,grove))run()
  }
  if(s.era>=2)ensure(4,Math.floor(s.era/2),3)
  ensure(0,n,1)
  ensure(3,Math.ceil(n/7),3)
  if(!s.era)ensure(1,2,1)
  while(s.nodes.length<requiredTools(s)){
   const plan=studyPlan(s),tool=neurons[s.nodes.length]
   ensure(7,plan.labs,plan.level)
   ensure(0,plan.servers,plan.serverLevel)
   if(s.era)ensure(2,Math.ceil((rates(s).need+plan.labs*2+6-18)/11),3)
   for(const p of missingPath(s,byId.get(tool.id)).slice(0,-1)){
    wait(p.cost)
    assert.ok(addNeuron(s,p.id))
   }
   wait(studyPlan(s).cost)
   assert.ok(startStudy(s))
   while(!s.study.ready)run()
   assert.ok(addNeuron(s,tool.id))
  }
  wait(cost+(s.era+1)*100)
  assert.equal(train(s),undefined)
  if(s.crisis)decide(s,true)
 }
 assert.equal(s.end,'agi')
 assert.equal(s.nodes.length,36)
 assert.ok(s.time>3000)
 assert.ok(Object.keys(s.land.plots).length>0)
})
test('Quatro finais alternativos',()=>{
 for(const [name,setup] of Object.entries({marte:s=>{s.cash=8000;s.era=3;mars(s)},segredo:s=>{s.era=2;build(s,0,0,5)},colapso:s=>{s.planet=.001;tick(s,1)},revolucao:s=>{s.anger=99.999;tick(s,1)}})){
 const s=fresh();setup(s);assert.equal(s.end,name)
 }
})
