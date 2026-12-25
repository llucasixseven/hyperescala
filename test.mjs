import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,rates,key,build,tick,train,decide,mars,negotiate,eras,startStudy,addNeuron,upgrade} from './src/game.js'
import {studyPlan} from './src/systems.js'
test('Caixa, terrenos ocupados, limites e demolição',()=>{
 const s=fresh()
 assert.ok(build(s,0,0,3));assert.ok(build(s,4,0,3))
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
 const s=fresh();tick(s,46);assert.equal(s.march.length,1)
 const cash=s.cash;assert.ok(negotiate(s,s.march[0]));assert.equal(s.cash,cash-30)
 s.next=0;tick(s,1);tick(s,16);assert.equal(rates(s).income,0)
 tick(s,10);assert.equal(rates(s).income,10.5)
})
test('Crise pausa a economia e aceita duas decisões',()=>{
 const s=fresh();assert.ok(train(s));build(s,1,0,0)
 assert.match(train(s),/atributo/)
 s.nodes.push('voz');train(s)
 const cash=s.cash;tick(s,5);assert.equal(s.cash,cash)
 decide(s,true);assert.equal(s.cash,cash-100);assert.equal(s.anger,8)
 s.crisis=true;decide(s,false);assert.equal(s.anger,26)
})
test('Uma partida completa chega a AGI sem dinheiro extra',()=>{
 const s=fresh()
 const wait=n=>{while(s.cash<n&&s.time<900&&!s.end){tick(s,1);if(s.march.length)negotiate(s,s.march[0])}assert.ok(s.time<900&&!s.end)}
 let i=0;build(s,2,2,3)
 const path=['voz','arte','logica','video','codigo']
 for(const [,cost,n] of eras.slice(1)){
 if(s.era===2){
  wait(220);assert.equal(build(s,3,2,4),'')
  wait(176);assert.ok(upgrade(s,'3,2'))
 }
 const plan=studyPlan(s)
 for(let x=0;x<plan.labs;x++){
  if(!s.tiles[key(x,2)]){wait(180);assert.equal(build(s,x,2,7),'')}
  if(s.tiles[key(x,2)].level<plan.level){wait(144);assert.ok(upgrade(s,key(x,2)))}
 }
 while(rates(s).dc<n||rates(s).power-rates(s).need<4){
 const type=rates(s).power-rates(s).need<4?(s.era===0?1:2):0
 wait(type===2?220:100);const x=i%7-3,z=Math.floor(i/7)-2;i++
 if(s.tiles[key(x,z)])continue
 assert.equal(build(s,x,z,type),'')
 }
 wait(plan.cost)
 assert.ok(startStudy(s))
 while(!s.study.ready&&s.time<900&&!s.end){tick(s,1);if(s.march.length)negotiate(s,s.march[0])}
 assert.ok(addNeuron(s,path[s.era]))
 wait(cost);train(s);if(s.crisis)decide(s,false)
 }
 assert.equal(s.end,'agi')
})
test('Quatro finais alternativos',()=>{
 for(const [name,setup] of Object.entries({marte:s=>{s.cash=8000;s.era=3;mars(s)},segredo:s=>{s.era=2;build(s,0,0,5)},colapso:s=>{s.planet=.001;tick(s,1)},revolucao:s=>{s.anger=99.999;tick(s,1)}})){
 const s=fresh();setup(s);assert.equal(s.end,name)
 }
})
