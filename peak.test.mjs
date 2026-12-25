import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,rates,clock,tick,build,setBoost,boostReason,train,decide} from './src/game.js'
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' ≠ '+b)
test('Pico diário cobre exatamente 18–22h e o preço volta ao normal',()=>{
 const s=fresh();s.next=1000
 assert.equal(clock(0).hour,14)
 tick(s,19.5);near(s.cash,650+19.5*7)
 tick(s,1);near(s.cash,650+140+5.25);near(rates(s).income,10.5)
 tick(s,19.5);near(s.cash,1000);near(s.lastBonus,70)
 near(rates(s).income,7);assert.equal(clock(s.time).hour,22)
 tick(s,100);assert.equal(clock(s.time).peak,true)
 tick(s,20);near(s.lastBonus,70)
})
test('Overclock pode ser ativado e desligado, o consumo e as taxas mudam imediatamente',()=>{
 const s=fresh(),r=rates(s);assert.equal(setBoost(s,true),'')
 near(rates(s).income,11.2);near(rates(s).water,2*r.water);assert.equal(rates(s).need,6)
 tick(s,8);near(s.heat,50)
 setBoost(s,false);near(rates(s).income,7);tick(s,6);near(s.heat,0)
})
test('O limite térmico encerra o impulso e mantém produção base por 12 segundos',()=>{
 const s=fresh();setBoost(s,true);tick(s,17)
 near(s.cash,650+11.2*16+7);assert.equal(s.locked,true)
 assert.ok(setBoost(s,true));tick(s,11)
 near(s.heat,0);assert.equal(setBoost(s,true),'')
 near(rates(s).income,16.8)
})
test('Ar frio permite cobrir o pico inteiro. Agenda recorrente às 18h e parada às 22h',()=>{
 const s=fresh();s.next=1000;s.autoPeak=true;build(s,1,1,3)
 tick(s,20);assert.equal(s.boost,true);near(rates(s).income,16.8)
 tick(s,20);assert.equal(s.boost,false);near(s.lastBonus,196);near(s.heat,62.5)
 tick(s,100);assert.equal(s.boost,true);near(s.heat,0)
 setBoost(s,false);tick(s,20);near(s.lastBonus,70)
})
test('Déficit de energia, demolição e paralisação impedem aceleração fantasma',()=>{
 const s=fresh();setBoost(s,true);build(s,-1,-1,5)
 assert.equal(s.boost,false);assert.match(boostReason(s),/1 MW/)
 build(s,-1,-1,1);setBoost(s,true);s.tiles['0,0'].off=10;tick(s,.5)
 assert.equal(s.boost,false);near(rates(s).income,0);near(s.heat,0)
 build(s,0,0,5);assert.ok(setBoost(s,true))
})
test('Crises e finais congelam horário e calor',()=>{
 const s=fresh();build(s,0,1,0);setBoost(s,true);tick(s,1)
 train(s);const copy=structuredClone(s);tick(s,60);assert.deepEqual(s,copy)
 decide(s,false);s.end='colapso';tick(s,60);near(s.time,1)
})
test('O resultado independe do tamanho do quadro e atravessa mais de um dia',()=>{
 const run=step=>{
 const s=fresh();s.next=1e4;s.autoPeak=true
 for(let i=0;i<Math.round(300/step);i++)tick(s,step)
 return s
 }
 const original=run(300)
 for(const step of [2,.5,1/60])for(const k of ['cash','planet','anger','heat','river','time','lastBonus'])near(original[k],run(step)[k])
})
test('Agendamento com pouca potência falha sem consumir energia extra e tenta novamente no dia seguinte',()=>{
 const s=fresh();s.autoPeak=true;s.next=1000
 build(s,-1,-1,5);tick(s,20)
 assert.equal(s.boost,false);near(rates(s).income,10.5)
 build(s,-1,-1,1);tick(s,120)
 assert.equal(s.boost,true);near(rates(s).income,16.8)
})
