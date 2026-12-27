import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,build,tick,setBoost,invalid,rates} from './src/game.js'
import {district,homes,pressure,purchase,insulate,terms} from './src/district.js'
import {valley} from './src/valley.js'
import * as T from 'three'

// The negotiation tests start with access along the northern road.
function connectedDistrict(){
 const s=fresh()
 for(const k of ['9,-3','15,-3','15,-9','15,-14','21,-14'])s.land.plots[k]={done:true}
 return s
}
test('O bairro recebe ruído por distância e carga. Isoladores reduzem o prazo de licença.',()=>{
 const s=fresh(),before=district(s)
 assert.ok(before.local[0]>before.local[7])
 setBoost(s,true);assert.ok(district(s).level>before.level)
 setBoost(s,false)
 assert.ok(insulate(s,'0,0'));assert.equal(s.cash,580)
 assert.ok(!insulate(s,'0,0'));assert.ok(!insulate(s,'1,-1'))
 const after=district(s)
 assert.ok(after.mood>before.mood&&after.duration<before.duration)
 build(s,0,0,5);build(s,0,0,0);assert.equal(district(s).level,before.level)
})
test('Recusa, saldo e tentativas repetidas não permitem compras indevidas',()=>{
 const s=connectedDistrict()
 assert.equal(purchase(s,1,180),'refused')
 assert.equal(purchase(s,1,1e6),'funds')
 assert.equal(purchase(s,1,NaN),'invalid')
 assert.equal(s.cash,650)
 assert.ok(pressure(s,1));assert.ok(!pressure(s,1))
 assert.equal(purchase(s,1,130),'sold')
 assert.equal(purchase(s,1,130),'invalid')
 assert.equal(s.cash,495);assert.equal(s.anger,20);assert.equal(s.lots[1].outcome,2)
 assert.equal(district(s).people,1)
})
test('Três desfechos da mesma família têm custos, revolta e prazo diferentes',()=>{
 const cases=[connectedDistrict(),connectedDistrict(),connectedDistrict()]
 pressure(cases[2],0)
 for(const [i,s] of cases.entries()){
 assert.equal(purchase(s,0,i===2?150:220,i===0),'sold')
 assert.equal(s.lots[0].outcome,i)
 assert.equal(district(s).people,3)
 if(i>0){
 assert.ok(district(s).duration>district(cases[i-1]).duration)
 assert.ok(s.anger>cases[i-1].anger)
 }
 }
})
test('Licença em andamento responde ao isolamento. A crise pausa os pedidos.',()=>{
 const a=connectedDistrict(),b=connectedDistrict()
 for(const s of [a,b]){purchase(s,0,220);tick(s,2)}
 insulate(a,'-1,-1');tick(a,4);tick(b,4)
 assert.ok(a.lots[0].progress>b.lots[0].progress)
 const before=a.lots[0].progress
 a.crisis=true;tick(a,50);assert.equal(a.lots[0].progress,before)
})
test('Uma casa comprada precisa de licença e só admite datacenters. A fibra combina com o pico.',()=>{
 const s=connectedDistrict()
 assert.ok(build(s,homes[0].x,homes[0].z,0));purchase(s,0,220)
 assert.ok(build(s,homes[0].x,homes[0].z,0));tick(s,18);assert.ok(build(s,homes[0].x,homes[0].z,2))
 assert.equal(build(s,homes[0].x,homes[0].z,0),'');assert.equal(rates(s).income,15.75)
 build(s,1,-1,1);tick(s,22);assert.equal(rates(s).income,23.625)
 setBoost(s,true);assert.ok(Math.abs(rates(s).income-37.8)<1e-8)
 assert.equal(build(s,homes[0].x,homes[0].z,5),'');assert.equal(district(s).ready,1)
 assert.equal(build(s,homes[0].x,homes[0].z,0),'')
})
test('As nove casas passam a lote vazio e datacenter sem ocupar a rua',()=>{
 const s=connectedDistrict(),animate=valley(new T.Scene());s.cash=5000;s.era=4
 assert.equal(animate.parcels.length,9)
 for(const h of homes){
  assert.equal(purchase(s,h.id,h.value+h.extra,true),'sold')
  animate.sync(s)
  const parcel=animate.parcels[h.id]
  assert.ok(!parcel.obj.visible&&!s.tiles[h.key])
  assert.ok(s.lots[h.id].progress<1)
  tick(s,40)
 }
 animate.sync(s)
 assert.ok(animate.parcels.every(h=>!h.obj.visible&&s.lots[h.id].progress===1))
 for(const h of homes)assert.equal(build(s,h.x,h.z,0),'')
 animate.sync(s)
 assert.ok(animate.parcels.every(h=>!h.obj.visible&&s.tiles[h.key]?.t===0))
 assert.equal(rates(s).urban,9);assert.equal(district(s).sales,9)
})
test('A pressão pode causar a revolução e o encerramento bloqueia as demais transações',()=>{
 const s=fresh();s.anger=95;pressure(s,0)
 assert.equal(s.end,'revolucao')
 assert.equal(purchase(s,0,300),'invalid');assert.ok(!insulate(s,'0,0'))
 assert.equal(fresh().lots[0].pressured,false)
})
test('Os vizinhos ainda residentes relatam o barulho e reagem ao isolamento',async()=>{
 const {complaintsNow}=await import('./src/district.js')
 const s=connectedDistrict()
 assert.equal(complaintsNow(s).length,0)
 purchase(s,0,220);tick(s,18)
 assert.equal(build(s,homes[0].x,homes[0].z,0),'')
 assert.equal(build(s,1,0,1),'')
 setBoost(s,true);assert.ok(s.boost)
 const list=complaintsNow(s)
 assert.ok(list.length>0&&!list.some(r=>r.id===0))
 insulate(s,homes[0].key)
 assert.ok(complaintsNow(s).length<list.length)
})
