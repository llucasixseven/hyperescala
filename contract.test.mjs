import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,START,END,build,train,decide,tick,setBoost,acceptContract,contractOffers} from './src/game.js'
import {homes,purchase} from './src/district.js'

const near=(value,expected)=>assert.ok(Math.abs(value-expected)<1e-7,value+' ≠ '+expected)

test('O aceite exige proposta válida, saldo para caução e nenhum outro contrato',()=>{
 const s=fresh()
 for(const index of [-1,2,1.5,'0',null])assert.equal(acceptContract(s,index),false)
 s.cash=24
 assert.equal(acceptContract(s,1),false)
 assert.equal(s.cash,24)
 assert.equal(s.contract,null)
 s.cash=25
 assert.equal(acceptContract(s,1),true)
 assert.equal(s.cash,0)
 assert.equal(acceptContract(s,0),false)
 assert.equal(s.contract.target,27)
})

test('Arquivo municipal paga uma vez e preserva a renda e o bônus do pico',()=>{
 const s=fresh(),control=fresh();s.next=control.next=1000
 assert.ok(acceptContract(s,0))
 tick(s,19)
 assert.equal(s.contract.progress,19)
 assert.equal(s.cash,650+19*7)
 tick(s,1)
 assert.equal(s.contract,null)
 assert.ok(s.lastContract.delivered)
 assert.equal(s.cash,650+20*7+30)
 tick(s,END-20);tick(control,END)
 assert.equal(s.lastBonus,control.lastBonus)
 assert.equal(s.cash,control.cash+30)
 assert.ok(acceptContract(s,0))
 assert.equal(s.contract.progress,0)
})

test('A entrega no instante do prazo devolve a caução e paga o bônus',()=>{
 const s=fresh()
 build(s,1,0,0)
 acceptContract(s,1)
 tick(s,9)
 build(s,1,0,5)
 tick(s,9)
 assert.equal(s.contract,null)
 assert.ok(s.lastContract.delivered)
 assert.equal(s.cash,550+27*7+75)
})

test('O prazo corta um quadro longo e impede que a produção posterior conte',()=>{
 const s=fresh()
 acceptContract(s,1)
 tick(s,35)
 assert.equal(s.lastContract.progress,18)
 assert.equal(s.lastContract.delivered,false)
 assert.equal(s.cash,650-25+35*7)
 build(s,0,0,5)
 const before=s.cash
 acceptContract(s,0)
 tick(s,25)
 assert.equal(s.lastContract.delivered,false)
 assert.equal(s.lastContract.progress,0)
 assert.equal(s.cash,before)
})

test('Protesto, paralisação e energia insuficiente reduzem o trabalho entregue',()=>{
 const s=fresh()
 s.anger=20;s.next=1
 tick(s,16+22) // The campus fence absorbs 22 seconds of a small protest.
 acceptContract(s,0)
 tick(s,11)
 assert.equal(s.contract.progress,1)
 s.era=1;build(s,1,-1,2);build(s,-1,-1,5)
 build(s,1,0,0)
 tick(s,3)
 near(s.contract.progress,6) // 2 servidores com 5 dos 6 MW necessários
 tick(s,11)
 assert.ok(s.lastContract.delivered)
})

test('A tarifa de pico e a fibra do bairro aumentam a renda sem gerar PF extras',()=>{
 const s=fresh(),h=homes[0]
 for(const k of ['9,-3','15,-3'])s.land.plots[k]={done:true}
 assert.equal(purchase(s,h.id,h.value,true),'sold')
 tick(s,START)
 assert.equal(build(s,h.x,h.z,0),'')
 acceptContract(s,0)
 const before=s.cash
 tick(s,5)
 assert.equal(s.contract.progress,10)
 near(s.cash-before,2.25*10.5*5)
})

test('A crise congela o pedido. A nova era só reajusta os próximos contratos',()=>{
 const s=fresh()
 s.nodes.push('voz')
 build(s,1,0,0)
 acceptContract(s,0)
 tick(s,3)
 train(s)
 const before=structuredClone(s)
 tick(s,30)
 assert.deepEqual(s,before)
 decide(s,false)
 tick(s,7)
 assert.equal(s.lastContract.bonus,30)
 assert.equal(contractOffers(s)[0].target,40)
 assert.ok(acceptContract(s,1))
 assert.equal(s.contract.deposit,50)
 s.end='revolucao'
 const end=structuredClone(s)
 tick(s,60)
 assert.deepEqual(s,end)
 for(const blocked of [{crisis:true},{end:'marte'}])assert.equal(acceptContract({...fresh(),...blocked},1),false)
})

test('Overclock, limite térmico e pagamento independem do tamanho do quadro',()=>{
 for(const step of [18,2,.25,1/60]){
 const s=fresh()
 acceptContract(s,1)
 setBoost(s,true)
 for(let i=0;i<Math.round(18/step);i++)tick(s,step)
 assert.ok(s.locked)
 assert.ok(s.lastContract.delivered)
 assert.equal(s.lastContract.progress,27)
 near(s.cash,650+16*11.2+2*7+75)
 }
})
