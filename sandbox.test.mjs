import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {availability,catalog,eras,acceptContract,addNeuron,fresh,promote,tick} from './src/game.js'
import {weather,graphNodes,missingPath,neurons} from './src/systems.js'
import {buyLand,cleared,districts,payCouncil,workFence,perimeter} from './src/land.js'
import {purchase,homes} from './src/district.js'
import {jumpClock,playground,setModel,deliverTestPaper} from './src/sandbox.js'
import {headlines} from './src/press.js'
import {guidePose} from './src/guide-flight.js'
import {roomCamera} from './src/halls.js'

test('Os testes começam com todos os edifícios e não alteram a campanha',()=>{
 const game=fresh(),copy=structuredClone(game),s=playground()
 assert.equal(s.era,eras.length-2)
 assert.deepEqual(new Set(Object.values(s.tiles).map(t=>t.t)),new Set(catalog))
 for(const t of catalog)assert.equal(availability(s,t).limit,Infinity)
 s.era=0
 assert.equal(workFence(s,'upgrade'),true)
 s.sandbox.free=false
 assert.equal(availability(s,2).limit,0)
 assert.equal(workFence(s,'upgrade'),false)
 assert.equal(buyLand(s,'15,-3'),false)
 s.sandbox.free=true
 assert.ok(buyLand(s,'15,-3'))
 jumpClock(game,3,12)
 setModel(game,true)
 assert.deepEqual(game,copy)
})

test('Repetir a entrega do jornal renova a edição de teste sem consumir um marco real',()=>{
 const game=fresh(),s=playground()
 deliverTestPaper(game,'heat')
 assert.deepEqual(game.issues,[])
 for(const kind of ['heat','public','planet']){
  deliverTestPaper(s,kind)
  const first=s.issues[0]
  assert.equal(first.kind,kind)
  Object.assign(first,{delivered:true,unread:false})
  deliverTestPaper(s,kind)
  assert.ok(s.issues[0].unread&&!s.issues[0].delivered)
  assert.equal(s.issues.filter(i=>i.kind===kind).length,1)
 }
 assert.equal(s.planet,100)
 s.planet=50
 headlines(s)
 deliverTestPaper(s,'planet')
 assert.ok(s.issues.some(i=>!i.demo&&i.kind==='planet'&&i.value===50))
})

test('Acesso livre ativa a cadeia inteira até o atributo e permite testar a rede completa',()=>{
 const s=playground(),end=graphNodes.at(-1),path=missingPath(s,end)
 assert.ok(path.length>1)
 assert.equal(addNeuron(fresh(),end.id),false)
 assert.equal(addNeuron(s,end.id),true)
 assert.equal(addNeuron(s,end.id),false)
 assert.equal(s.nodes.length+s.upgrades.length,path.length)
 assert.deepEqual(missingPath(s,end),[])
 setModel(s,true)
 assert.equal(s.nodes.length,neurons.length)
 assert.equal(new Set([...s.nodes,...s.upgrades]).size,graphNodes.length-1)
 setModel(s,false)
 assert.deepEqual([s.nodes,s.upgrades],[[],[]])
})

test('Mudar clima e hora preserva prazos de contratos, promoções, obras e manifestações',()=>{
 const s=playground()
 assert.ok(acceptContract(s,0))
 assert.ok(promote(s,1))
 assert.ok(payCouncil(s))
 assert.ok(buyLand(s,'9,-3'))
 s.anger=57;s.next=0
 tick(s,1,()=>.35)
 assert.equal(s.march.length,1)
 s.tiles['0,0'].off=s.time+5
 const job=s.land.plots['9,-3']
 const timers=()=>[job.start,job.until,s.tiles['0,0'].off,s.contract.deadline,s.promo.until,
  s.land.council.until,s.march[0].start].map(t=>t-s.time)
 const initial=timers()
 jumpClock(s,1,23)
 assert.equal(weather(s.time).day,2)
 assert.deepEqual(timers(),initial)
 jumpClock(s,0,14)
 assert.deepEqual(timers(),initial)
 assert.equal(job.done,false)
})

test('Voltar ao início da tarde não reativa interrupções ou acordos encerrados',()=>{
 const s=playground()
 jumpClock(s,0,23)
 s.tiles['0,0'].off=s.time-1
 s.land.council.until=s.time-1
 jumpClock(s,0,14)
 assert.ok(s.tiles['0,0'].off<=s.time)
 assert.ok(s.land.council.until<=s.time)
})

test('Uma compra de família cerca o lote antes de obter a licença de construção',()=>{
 const s=playground(),before=Object.keys(s.land.fence.parts).length
 assert.equal(purchase(s,0,1000,true),'sold')
 assert.equal(cleared(s,districts[homes[0].key]),false)
 assert.ok(Object.keys(s.land.fence.parts).length>before)
 assert.deepEqual(Object.keys(s.land.fence.parts),Object.keys(perimeter(s)))
})

test('Pipê e seu balão ficam na tela e ao lado do controle em destaque',()=>{
 for(const [w,h,cardW,cardH,size] of [[1280,720,370,224,187],[568,320,306,182,88],[390,844,339,212,88]]){
  for(const left of [14,w-158])for(const top of [12,h-74]){
   const target={left,right:left+144,top,bottom:top+62}
   const {x,y,bx,by}=guidePose(w,h,cardW,cardH,size,target)
   for(const [l,t,r,b] of [[x-size/2,y-size/2,x+size/2,y+size/2],[bx,by,bx+cardW,by+cardH]]){
    assert.ok(l>=0&&r<=w&&t>=0&&b<=h)
    assert.ok(r<=left||l>=target.right||b<=top||t>=target.bottom)
   }
  }
 }
})

test('O balão de Contratos cabe em um celular de 320 por 480 sem cobrir o botão',()=>{
 const target={left:9,right:50,top:153,bottom:194}
 const {bx,by,x,y}=guidePose(320,480,278,176,88,target)
 assert.ok(bx>=0&&bx+278<=320&&by+176<=480)
 assert.ok(x-44>target.right&&y+44<by&&by>target.bottom)
})

test('A câmera percorre o corredor do datacenter por dentro e mantém o piso no enquadramento',()=>{
 const lens=new T.PerspectiveCamera(52,1.4,.06,85)
 for(const type of catalog)for(const variant of [0,1,9])for(let t=0;t<32;t+=2){
  roomCamera(lens,type,variant,t)
  lens.updateMatrixWorld()
  if(type===0)assert.ok(Math.abs(lens.position.x)<1.68&&lens.position.y<3.2)
  for(const u of [-1,1]){
   const ray=new T.Raycaster()
   ray.setFromCamera({x:u,y:-1},lens)
   const floor=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0)),new T.Vector3())
   assert.ok(floor&&Math.abs(floor.x)<10&&Math.abs(floor.z)<8)
  }
 }
})
