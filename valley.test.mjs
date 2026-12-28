import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {fresh,tick,rates} from './src/game.js'
import {weather,DAY} from './src/systems.js'
import {properties,districts,buyLand} from './src/land.js'
import {stream} from './src/river.js'
import {landscapeMix} from './src/acoustics.js'
import {sidewalkPose,gait,stride} from './src/gait.js'
import {marchModel,positionMarch} from './src/crowd.js'
import {updateFeed,recentIssues} from './src/operations.js'
import {workStatus} from './src/work-status.js'
import {propertyModel} from './src/architecture.js'
import {clearance} from './src/clearance.js'
import {release} from './src/models.js'
import {portraits,portrait} from './src/portraits.js'
import {followers,lights} from './src/lumen.js'
import {lightIcon} from './src/light-guide.js'
import {chatter} from './src/sound.js'

test('As vozes do vale são sílabas eletrônicas curtas e a marcha ganha mais vozes',()=>{
 const render=rally=>chatter({createBuffer:(_,length,rate)=>{
  const data=new Float32Array(length)
  return {data,rate,getChannelData:()=>data}
 }},rally)
 const energy=[]
 for(const mode of [false,true]){
  const {data,rate}=render(mode)
  let power=0,zero=0,pause=0
  for(const [i,x] of data.entries()){
   assert.ok(Number.isFinite(x)&&Math.abs(x)<.25)
   power+=x*x
   if(x===0)pause++
   else if(x>0&&data[i-1]<0)zero++
  }
  assert.ok(zero*rate/(data.length-pause)>400)
  energy.push(power)
 }
 assert.ok(energy[1]>energy[0])
})
test('A família deixa a casa pela porta antes de a escavadeira entrar',()=>{
 const s=fresh(),p=properties.find(p=>p.kind==='home'),scene=new T.Scene()
 const source=propertyModel(p),work=clearance(scene,p,source)
 Object.assign(s.lots[p.id],{sold:true,time:0,progress:0,departure:p.departure})
 const rig=work.root.getObjectByName('Escavadeira'),first=work.root.getObjectByName('Saída 1')
 work.update(0,.09)
 assert.ok(first.visible&&!rig.visible)
 assert.ok(Math.abs(first.position.x-source.userData.exit.x)<1e-5)
 assert.equal(workStatus(s,p).stage,'Desocupação')
 s.time=p.departure
 work.update(0,1)
 assert.ok(!first.visible&&rig.visible)
 assert.equal(workStatus(s,p).stage,'Demolição')
 release(source);release(work.root)
})

test('A câmera aproxima o som do passeio, dos motores, do rio e da marcha',()=>{
 const s=fresh(),pos={x:stream(19),z:19}
 const cars=[{position:{...pos,x:pos.x+1},userData:{speed:1.15}}]
 const groups=new Map([[{large:true},{position:pos,children:Array(10)}]])
 const mix=(zoom,x=pos.x,angle=0)=>landscapeMix(s,{...pos,x,zoom,angle,span:14},cars,[pos],groups)
 const byBus=mix=>Object.fromEntries(Object.values(mix).map(a=>[a.bus,a]))
 const near=byBus(mix(3)),far=byBus(mix(.32))
 for(const name of ['river','people','march','motor']){
  assert.ok(near[name].gain>far[name].gain*3)
  assert.ok(near[name].cutoff>far[name].cutoff)
 }
 assert.ok(near.motor.pan>0&&byBus(mix(3,pos.x,Math.PI)).motor.pan<0)
 cars[0].userData.speed=0
 assert.ok(byBus(mix(3)).motor.rate<near.motor.rate)
 assert.deepEqual(mix(3,2),{})
 s.river=0
 const dry=landscapeMix(s,{...pos,zoom:3,angle:0,span:14},[],[],new Map())
 assert.deepEqual(dry,{})
})
test('Conversas exigem companhia. Assobios, fones, motores e animais têm posições independentes',()=>{
 const s=fresh(),point={x:40,z:10},cam={...point,zoom:3,span:14,angle:0}
 s.time=0
 const single={...point,id:0},other={...point,x:40.42,id:1}
 const local=(people,cars=[],extra)=>landscapeMix(s,cam,cars,people,new Map(),extra)
 const alone=local([single])
 assert.ok(alone['whistle:0']&&alone['step:0']&&!alone['people:0'])
 assert.ok(local([single,other])['people:0'])
 other.headphones=true
 const listening=local([single,other])
 assert.ok(!listening['people:0']&&listening['headphones:1'].cutoff<1000)
 const cars=[-1,1].map(i=>({position:{...point,x:40+i},userData:{speed:1,truck:i<0}}))
 const road=local([],cars)
 assert.ok(road['motor:0'].pan<0&&road['motor:1'].pan>0)
 assert.ok(road['motor:0'].rate<road['motor:1'].rate)
 const cow={...point,walk:0,rest:0},fields={herd:[cow],farmer:{...point,call:1}}
 const site=local([],[],{fields,machines:[{position:point,speed:1,id:'a'}]})
 assert.ok(site['cow:0']&&site['whistle:farmer']&&site['diesel:a'])
 cow.rest=1
 assert.ok(!local([],[],{fields})['cow:0'])
})
test('A passada mantém um pé plantado e levanta o outro. O pedestre desacelera na esquina',()=>{
 const a=gait(.15),b=gait(.31)
 const foot=(pose,i)=>pose.joints[i].elements
 assert.ok(Math.abs(foot(a,4)[14]-foot(b,4)[14]-stride*.16)<1e-7)
 assert.equal(foot(a,4)[13],foot(b,4)[13])
 assert.ok(foot(a,9)[13]>foot(a,4)[13])
 assert.ok(foot(a,1)[14]<foot(b,1)[14])
 const route={length:5,offset:0,axis:4,speed:.2,start:3,scale:.54}
 const end=route.length/route.speed+.32
 for(const vertical of [true,false]){
  route.vertical=vertical
  const pose=t=>sidewalkPose(route,t)
  assert.ok(Math.abs(pose(end-.001).angle-pose(end+.001).angle)<.1)
  assert.equal(pose(end).amount,0)
  assert.equal(pose(end)[vertical?'z':'x'],8)
  assert.ok(pose(end-2)[vertical?'z':'x']<8&&pose(end+2)[vertical?'z':'x']<8)
 }
})
test('Pessoas retidas no gradil param os pés, sem saltar no lugar',()=>{
 const p={origin:{x:1,z:7},formation:1,progress:.4,count:4,seed:871}
 const group=marchModel(p),target={x:1,z:0}
 const sample=(t,blocked)=>{
  positionMarch(group,{p,blocked},target,t)
  return group.children.map(m=>[m.position.y,...m.children[0].instanceMatrix.array])
 }
 const a=sample(0,false)
 p.progress+=.01
 assert.notDeepEqual(sample(.2,false),a)
 assert.deepEqual(sample(3,true),sample(4.2,true))
 release(group)
})
test('O feed expira, publica recuperações e preserva os marcos sem reenviar exemplares',()=>{
 const s=fresh()
 const feed=(read=false)=>updateFeed(s,rates(s),read).posts
 assert.equal(feed().length,0)
 s.river=26
 assert.ok(feed().some(a=>a.key==='fish'&&!a.read))
 feed(true)
 assert.ok(feed().every(a=>a.read))
 s.time+=DAY+1
 assert.ok(!feed().some(a=>a.key==='fish'))
 const loaded=JSON.parse(JSON.stringify(s))
 assert.ok(!updateFeed(loaded,rates(loaded)).posts.some(a=>a.key==='fish'))
 s.time=DAY*4;s.river=100
 assert.ok(feed().some(a=>a.key==='fish'&&a.recovery&&!a.read))
 s.time+=81
 assert.ok(!feed().some(a=>a.key==='fish'))
 s.issues=[false,true].map(unread=>({day:weather(s.time).day,publishedAt:s.time,unread,delivered:true}))
 s.time+=DAY
 assert.equal(recentIssues(s).length,1)
 s.time+=DAY*2
 assert.equal(recentIssues(s).length,0)
 assert.equal(s.issues.length,2)
})
test('Contagem inclui a licença, passa pela etapa correta e acaba junto com a liberação',()=>{
 const s=fresh(),p=districts['9,-3']
 s.cash=5000;assert.ok(buyLand(s,p.k))
 assert.deepEqual(workStatus(s,p),{stage:'Desmatamento',percent:0,seconds:8})
 tick(s,2)
 assert.equal(workStatus(s,p).percent,25)
 tick(s,2)
 assert.deepEqual(workStatus(s,p),{stage:'Licença',percent:50,seconds:4})
 tick(s,4)
 assert.equal(workStatus(s,p),undefined)
 const family=properties.find(a=>a.kind==='home')
 Object.assign(s.lots[family.id],{time:s.time-7,sold:true,progress:.5})
 assert.equal(workStatus(s,family).stage,'Licença')
 assert.equal(workStatus(s,family).percent,50)
})
test('O maquinário acelera e freia no mesmo eixo sem oscilar nem sair do chão',()=>{
 for(const kind of ['trees','home','farm','shop']){
  const scene=new T.Scene(),p=properties.find(p=>p.kind===kind)
  const source=propertyModel(p),job=clearance(scene,p,source)
  const times=[0,.045,.15,.3,.45,.6,.75,.89,.98]
  const samples=times.map(t=>{
   job.update(t)
   const {position,speed}=job.engines[0]
   return {p:job.root.worldToLocal(position.clone()),speed}
  })
  const start=samples[0].p
  for(const [i,{p}] of samples.entries()){
   assert.ok(Math.abs(p.x-start.x)<1e-6&&Math.abs(p.y-start.y)<1e-6)
   if(i)assert.ok(p.z<=samples[i-1].p.z+1e-6)
  }
  assert.ok(start.z-samples.at(-1).p.z>1)
  assert.ok(samples[1].speed<samples[4].speed&&samples[7].speed<samples[4].speed)
  release(source);release(job.root)
 }
})
test('As máquinas trabalham no modelo original. Árvores caem em sequência sem alterar o lote de referência',()=>{
 const scene=new T.Scene()
 for(const [kind,rig] of [['trees','Harvester florestal'],['home','Escavadeira'],['shop','Rompedor hidráulico'],['museum','Guindaste de demolição'],['skate','Trator de esteiras']]){
  const p=properties.find(a=>a.kind===kind),item=propertyModel(p)
  scene.add(item)
  const job=clearance(scene,p,item)
  job.update(0)
  assert.ok(job.root.getObjectByName(rig))
  if(kind==='trees'){
   const src=item.children.find(m=>m.userData.trees)
   const initial=src.instanceMatrix.array.slice()
   const visible=job.root.children.find(m=>m.geometry===src.geometry)
   assert.deepEqual(visible.instanceMatrix.array,initial)
   job.update(.53)
   const trunk=Array.from({length:src.count},(_,i)=>visible.instanceMatrix.array[16*i+5])
   assert.ok(trunk.some(n=>n===0)&&trunk.some(n=>n>0))
   assert.deepEqual(src.instanceMatrix.array,initial)
  }
  job.update(.99)
  // The machinery remains full-size as it brakes, including the crane.
  for(const obj of job.root.children){
   const height=new T.Box3().setFromObject(obj).max.y
   assert.ok(obj.name===rig?height>.75:height<.75)
  }
  release(item);release(job.root)
 }
})
test('As quatro versões robóticas têm ilustrações e ícones distintos, com gradientes independentes',()=>{
 assert.equal(new Set(portraits.map(a=>a[2])).size,4)
 assert.equal(new Set(portraits.map(a=>a[1])).size,4)
 for(let i=0;i<4;i++){
  const svg=portrait(i,'active')
  assert.match(svg,/class="botEyes"/)
  for(const [,id] of svg.matchAll(/url\(#(.*?)\)/g))assert.ok(svg.includes('id="'+id+'"')&&id.startsWith('active'))
 }
})
test('As quatro luzes têm símbolos próprios e fragmentos que se esticam e se reagrupam',()=>{
 assert.equal(new Set(lights.map((_,i)=>lightIcon(i))).size,4)
 const swarm=followers()
 swarm.reset(-40,0)
 swarm.step(100,0,.11)
 const lead=swarm.points[0],tail=swarm.points.at(-1)
 assert.ok(lead.x>tail.x+90)
 swarm.step(100,-100,.1)
 assert.ok(lead.y<tail.y-60&&tail.x<lead.x)
 for(let i=0;i<180;i++)swarm.step(0,0,1/60)
 assert.ok(swarm.points.every(p=>Math.hypot(p.x,p.y)<.001))
})
test('A inércia mantém a resposta a uma mudança de destino em diferentes taxas de quadros',()=>{
 const a=followers(),b=followers()
 for(let i=0;i<18;i++)a.step(30,-130,1/90)
 for(let i=0;i<6;i++)b.step(30,-130,1/30)
 for(const [i,p] of a.points.entries()){
  const q=b.points[i]
  assert.ok(Math.hypot(p.x-q.x,p.y-q.y)<1e-6)
 }
})
