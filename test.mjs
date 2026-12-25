import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,rates,key,build,tick,train,decide,mars,negotiate,eras} from './src/game.js'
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
 tick(s,10);assert.equal(rates(s).income,7)
})
test('Crise pausa a economia e aceita duas decisões',()=>{
 const s=fresh();assert.ok(train(s));build(s,1,0,0);train(s)
 const cash=s.cash;tick(s,5);assert.equal(s.cash,cash)
 decide(s,true);assert.equal(s.cash,cash-100);assert.equal(s.anger,8)
 s.crisis=true;decide(s,false);assert.equal(s.anger,26)
})
test('Uma partida completa chega a AGI sem dinheiro extra',()=>{
 const s=fresh()
 const wait=n=>{while(s.cash<n&&s.time<900&&!s.end){tick(s,1);if(s.march.length)negotiate(s,s.march[0])}assert.ok(s.time<900&&!s.end)}
 let i=0;build(s,3,2,4); build(s,2,2,3)
 for(const [,cost,n] of eras.slice(1)){
 while(rates(s).dc<n){
 const type=rates(s).power-rates(s).need<3?1:0
 wait(100);const x=i%7-3,z=Math.floor(i/7)-2;i++
 if(s.tiles[key(x,z)])continue
 assert.equal(build(s,x,z,type),'')
 }
 wait(cost);train(s);if(s.crisis)decide(s,false)
 }
 assert.equal(s.end,'agi')
})
test('Quatro finais alternativos',()=>{
 for(const [name,setup] of Object.entries({marte:s=>{s.cash=8000;s.era=3;mars(s)},segredo:s=>{s.era=2;build(s,0,0,5)},colapso:s=>{s.planet=.001;tick(s,1)},revolucao:s=>{s.anger=99.999;tick(s,1)}})){
 const s=fresh();setup(s);assert.equal(s.end,name)
 }
})
