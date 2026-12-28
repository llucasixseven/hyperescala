import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {model,release,batch,chainLink} from './src/models.js'
import {properties,buyLand,museum,cleared,walkwayZ} from './src/land.js'
import {drawProperty} from './src/architecture.js'
import {stable} from './src/pasture.js'
import {valley} from './src/valley.js'
import {fresh,tick} from './src/game.js'
import {marchModel,positionMarch} from './src/crowd.js'
import {mountainPark} from './src/park.js'
import {falls as drop,uplandGround} from './src/uplands.js'
import {stream,halfWidth,waterY,bankHeight,roadHeight,bridgeX,bridgeZ,bridgeHalf,bridgeHeight,approachLength,quayX,quayZ,fishingX,fishingZ} from './src/river.js'
import {height,terrain} from './src/terrain.js'
import {waterfront} from './src/waterfront.js'
import {riverStatus,swimmingSpots} from './src/systems.js'
import {park,parkIndex} from './src/land.js'
import {pond,shores} from './src/ponds.js'
import {roads,roadStart} from './src/land.js'
import {suspension} from './src/bridge.js'
import {passAt,passLength,passStart,passX} from './src/mountain-road.js'

test('A estrada da serra começa na avenida e sobe em curvas com o piso livre',()=>{
 const a=passAt(0)
 assert.deepEqual([a.x,a.y,a.z],[passX,0,passStart])
 assert.ok(a.dz>.99)
 let turns=0,side=0
 for(let d=0;d<passLength-1;d+=.25){
  const p=passAt(d)
  if(d<104&&Math.abs(p.dx)>.83){
   if(side&&side!==Math.sign(p.dx))turns++
   side=Math.sign(p.dx)
  }
  for(const r of [-.3,0,.3]){
   const y=height(p.x-r*p.dz,p.z+r*p.dx)
   assert.ok(y<p.y+.034&&y>p.y-.08)
  }
 }
 assert.ok(turns>=4&&passAt(110).y>10)
})

test('As duas correntezas seguem o leito, da nascente para a queda e de norte a sul',()=>{
 const scene=new T.Scene(),{riverMesh,flow}=terrain(scene,batch(),()=>.5)
 mountainPark(scene)
 const high=scene.getObjectByName('Rio da Serra')
 const trail=scene.getObjectByName('Trilha da cachoeira').geometry.getAttribute('position')
 const center=i=>new T.Vector3().fromBufferAttribute(trail,i)
 assert.ok(center(3).distanceTo(new T.Vector3(1,.038,8.54))<.001)
 assert.ok(center(trail.count-4).y>6)
 for(let i=10;i<trail.count;i+=7)assert.ok(center(i).distanceTo(center(i-7))<.14)
 const test=mesh=>{
  const shader={uniforms:{},vertexShader:'',fragmentShader:''}
  mesh.material.onBeforeCompile(shader)
  return shader.uniforms.currentFlow.value
 }
 const a=test(riverMesh),b=test(high)
 flow(5)
 assert.equal(a.x,5)
 assert.ok(b.z>a.z*2)
 const falls=scene.getObjectByName('Cachoeira da Serra')
 for(const name of ['position','color','normal','course']){
  const from=high.geometry.getAttribute(name),to=falls.geometry.getAttribute(name)
  const n=high.userData.columns*from.itemSize
  for(let i=0;i<n;i++)assert.ok(Math.abs(from.array[i]-to.array.at(i-n))<.00001,name)
 }
 for(const [mesh,stride,dir] of [[riverMesh,9,1],[high,high.userData.columns,-1]]){
  const uv=mesh.geometry.getAttribute('course')
  for(let i=stride;i<uv.count;i+=stride)assert.ok(dir*(uv.getY(i)-uv.getY(i-stride))>0)
 }
})
test('As quatro formações param do lado de fora do painel, inclusive na aproximação diagonal',()=>{
 for(let formation=0;formation<4;formation++)for(const sign of [-1,1])for(const vertical of [true,false]){
  const origin=vertical?{x:sign*4,z:3}:{x:3,z:sign*4}
  const p={origin,progress:.875,formation,count:14,seed:1893}
  const edge=vertical?{x:sign*.5,z:0}:{x:0,z:sign*.5}
  const model=marchModel(p)
  positionMarch(model,{p,blocked:true,hit:{vertical,edge}},{x:0,z:0},1)
  const box=new T.Box3().setFromObject(model)
  const front=sign>0?box.min:box.max
  assert.ok(sign*(vertical?front.x:front.z)>.5)
  release(model)
 }
})
test('A cachoeira continua em movimento e a margem recua conforme a reserva diminui',()=>{
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-14,14,12,-12,.1,100),s=fresh()
 cam.position.set(park.x,20,park.z+20);cam.lookAt(park.x,0,park.z);cam.updateMatrixWorld()
 const update=mountainPark(scene)
 update(s,cam,0)
 const falls=scene.getObjectByName('Cachoeira da Serra'),foam=falls.children[0]
 const before=foam.instanceMatrix.array.slice()
 assert.ok(falls.parent.visible)
 s.land.taps[parkIndex]=true;s.land.stock[parkIndex]=50
 update(s,cam,.37)
 assert.notDeepEqual(foam.instanceMatrix.array,before)
 assert.ok(falls.parent.children.some(o=>o.scale.x<1&&o.scale.x>0))
 const wash=scene.getObjectByName('Espuma da queda')
 const y=wash.position.y
 for(const time of [.4,.6,.85,1.4,2.01,3.7]){
  update(s,cam,time)
  assert.equal(wash.material.uniforms.time.value,time)
  assert.equal(wash.position.y,y)
  assert.ok(wash.visible&&wash.material.depthTest)
 }
})
test('O rio alcança o topo da queda e mantém o leito livre de árvores',()=>{
 const scene=new T.Scene()
 mountainPark(scene)
 const stream=scene.getObjectByName('Rio da Serra').geometry.getAttribute('position')
 const waterfall=scene.getObjectByName('Cachoeira da Serra').geometry.getAttribute('position')
 assert.ok(scene.getObjectByName('Trilha da cachoeira'))
 assert.ok(scene.getObjectByName('Nascente da Serra'))
 let left=Infinity,right=-Infinity
 for(let i=0;i<stream.count;i++){
  const x=stream.getX(i),z=stream.getZ(i)
  assert.equal(uplandGround(x,z),null)
  assert.ok(height(park.x+x,park.z+z)<stream.getY(i))
  if(Math.abs(z-drop.z)<.01){
   assert.ok(Math.abs(stream.getY(i)-drop.height)<1e-5)
   left=Math.min(left,x);right=Math.max(right,x)
  }
 }
 assert.ok(left<drop.x&&right>drop.x)
 for(let i=0;i<waterfall.count;i++){
  if(Math.abs(waterfall.getZ(i)-drop.z)>.001)continue
  assert.ok(waterfall.getX(i)>=left&&waterfall.getX(i)<=right)
 }
})
test('A largura e as curvas do rio variam sem invadir o campus nem a fazenda',()=>{
 let min=Infinity,max=0
 for(let z=-23;z<=41;z+=.125){
  const w=halfWidth(z)
  assert.ok(w>0&&stream(z)+w< -7.5)
  min=Math.min(w,min);max=Math.max(w,max)
 }
 assert.ok(min>5.5&&max-min>1.45&&max/min<1.48)
 for(const {z} of swimmingSpots)assert.ok(halfWidth(z)>1.7)
})
test('Os banhistas acompanham a superfície, deixam o rio raso ou quente e voltam quando ele se recupera',()=>{
 const s=fresh(),scene=new T.Scene(),cam=new T.OrthographicCamera(-9,9,6,-6,.1,100)
 const update=valley(scene)
 cam.position.set(0,14,12);cam.lookAt(-10,0,0);cam.updateMatrixWorld()
 const spots=swimmingSpots.map((_,i)=>scene.getObjectByName('Banho '+i))
 function check(time,level,n){
  s.time=time;s.river=level
  update(time,s,false,cam,false)
  assert.equal(riverStatus(s).count,n)
  assert.equal(spots.filter(o=>o.visible).length,n)
  for(const o of spots)if(o.visible)assert.equal(o.children[0].position.y,waterY(level))
 }
 check(0,100,3)
 const player=spots[0].children[0].children[0],start=player.position.clone()
 check(.4,100,3)
 assert.ok(player.position.distanceTo(start)>.001)
 check(1,60,2);check(2,50,1);check(3,40,0)
 check(100,100,0)
 assert.ok(riverStatus(s).temp>=30)
 check(340,100,2);check(580,0,0);check(581,100,3)
})
test('O cais, as canoas e os barcos fecham em etapas, com movimento dos animais no pasto',()=>{
 const s=fresh(),scene=new T.Scene(),cam=new T.OrthographicCamera(-16,16,10,-10,.1,120)
 cam.position.set(0,20,20);cam.lookAt(0,0,0);cam.updateMatrixWorld()
 const draw=valley(scene)
 const visible=()=>['Passeios de barco','Feira aberta','Canoagem'].map(k=>scene.getObjectByName(k).visible)
 draw(0,s,false,cam,false)
 const cow=scene.getObjectByName('Vaca 0'),head=cow.getObjectByName('Cabeça')
 const pos=cow.position.clone(),angle=head.rotation.z
 draw(2,s,false,cam,false)
 assert.ok(cow.position.distanceTo(pos)>.1)
 draw(7,s,false,cam,false)
 assert.ok(head.rotation.z<angle-.4)
 for(const [level,n] of [[100,3],[64,2],[49,1],[23,0],[95,3]]){
  s.river=level;draw(10,s,false,cam,false)
  assert.deepEqual(visible(),[n>=3,n>=2,n>=1])
 }
})
test('Os carros são maiores que vacas e pedestres. O fazendeiro chama o rebanho para dormir no estábulo e voltar a pastar',()=>{
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-12,12,9,-9,.1,120),s=fresh()
 cam.position.set(0,20,20);cam.lookAt(0,0,0);cam.updateMatrixWorld()
 const draw=valley(scene)
 draw(0,s,false,cam,false)
 const cows=Array.from({length:5},(_,i)=>scene.getObjectByName('Vaca '+i))
 const farmer=scene.getObjectByName('Fazendeiro')
 const starting=cows.map(a=>a.position.clone())
 const size=o=>new T.Box3().setFromObject(o).getSize(new T.Vector3())
 const car=scene.getObjectByName('Veículo 1')
 car.rotation.set(0,0,0)
 const length=size(car).x
 assert.ok(length>size(cows[0]).x&&length>size(cows[0]).y)
 const march=marchModel({count:1,formation:0,seed:1})
 assert.ok(size(march).y<length)
 for(let t=1;t<=175;t++){
  s.time=t;draw(t,s,false,cam,false)
  if(t===52||t===165)assert.ok(farmer.visible)
  if(t===110){
   assert.ok(!farmer.visible)
   const stalls=cows.map(c=>Math.floor((c.position.x-stable.left)/stable.bay))
   assert.deepEqual(stalls.sort(),[0,1,2,3,4])
  }
  for(const [i,a] of cows.entries()){
   const {x,z}=a.position
   assert.ok(x>8&&x<13.15&&z< -4.85&&z> -9.56)
   for(const b of cows.slice(i+1))assert.ok(a.position.distanceTo(b.position)>=.379)
   if(t===12)assert.ok(starting[i].distanceTo(a.position)>.05)
   if(t===110){
    assert.ok(z<stable.front&&z>stable.back)
    assert.ok(a.getObjectByName('Cabeça').position.y<.2)
   }
   if(t===175){
    assert.ok(z>stable.front)
    assert.ok(a.getObjectByName('Cabeça').position.y>.24)
   }
  }
 }
})
test('Um único tabuleiro plano cruza o rio',()=>{
 assert.deepEqual(roads.filter(z=>roadStart(z)<stream(z)+halfWidth(z)),[bridgeZ])
 const q=batch(),m=new T.Matrix4(),c=new T.Color()
 suspension(q)
 let count=0
 const pavement=new T.Color('#4b505e')
 for(const mesh of q.done().children)for(let i=0;i<mesh.count;i++){
  mesh.getColorAt(i,c)
  if(c.getHex()!==pavement.getHex())continue
  mesh.getMatrixAt(i,m)
  assert.ok(Math.abs(m.elements[13]-bridgeHeight-.017)<1e-5)
  assert.equal(m.elements[1],0)
  count++
 }
 assert.equal(count,80)
})
test('O espelho do rio é plano e os dois acessos sobem com o terreno',()=>{
 const {riverMesh}=terrain(new T.Scene(),batch(),()=>.5)
 const v=riverMesh.geometry.getAttribute('position')
 for(let i=0;i<v.count;i++)assert.ok(Math.abs(v.getY(i)-waterY(100))<1e-6)
 for(const side of [-1,1]){
  let previous=bridgeHeight
  for(let i=0;i<=100;i++){
   const x=bridgeX+side*(bridgeHalf+i*approachLength/100)
   const y=roadHeight(x)
   assert.ok(y<=previous+1e-8&&previous-y<.025)
   assert.ok(Math.abs(height(x,bridgeZ)+.012-y)<1e-6)
   previous=y
  }
  assert.ok(previous<1e-6)
  for(const dz of [-1,1]){
   const bank=d=>bankHeight(stream(bridgeZ+dz*d)+side*halfWidth(bridgeZ+dz*d),bridgeZ+dz*d)
   assert.equal(bank(0),bridgeHeight)
   assert.ok(bank(7)>.8&&bank(12)>.25&&bank(12)<bank(7))
   assert.equal(bank(20),0)
  }
 }
})
test('O lazer e todo o percurso dos barcos ficam na parte baixa do rio',()=>{
 function low(x,z){
  assert.equal(bankHeight(x,z),0)
  assert.ok(Math.abs(z-bridgeZ)>19.5)
 }
 low(fishingX,fishingZ);low(quayX,quayZ)
 for(const {z} of swimmingSpots)low(stream(z),z)
 const scene=new T.Scene(),draw=waterfront(scene,batch()),s=fresh()
 const boats=['Canoagem','Passeios de barco'].flatMap(name=>scene.getObjectByName(name).children)
 for(let t=0;t<36;t+=.1){
  draw(s,t)
  for(const {position:{x,y,z}} of boats){
   low(x,z)
   assert.ok(Math.abs(x-stream(z))<halfWidth(z)-1)
   assert.ok(Math.abs(y-waterY(100))<.015)
   assert.ok(Math.abs(z-quayZ-.37)>.85||x<quayX-4.25)
  }
 }
})
test('Os três lagos cabem nas margens e recuam conforme o volume armazenado',()=>{
 const s=fresh(),scene=new T.Scene()
 shores.forEach((rim,i)=>{
  assert.ok(rim.every(p=>Math.abs(p.x)*1.18<1.52&&Math.abs(p.z)*1.18<1.52))
  assert.ok(rim.some(p=>p.length()<.95)&&rim.some(p=>p.length()>1.2))
  const draw=pond(scene,i),water=scene.children.at(-1).getObjectByName('Espelho de água')
  s.land.stock[i]=25;draw(s,null,3);assert.equal(water.scale.x,.5)
  s.land.stock[i]=0;draw(s,null,4);assert.equal(water.visible,false)
 })
})
test('Os oito prédios respeitam os lotes com rotores e melhorias',()=>{
 for(const t of [0,1,2,3,4,6,7,9])for(const lv of [1,2,3]){
 const group=model(t,false,false,lv)
 for(let time of [0,.25,.5,1]){
 group.userData.spin?.(time)
 for(const mesh of group.children){
 if(mesh.material.transparent)continue
 mesh.computeBoundingBox()
 const {min,max}=mesh.boundingBox
 assert.ok(min.x>=-.501&&min.z>=-.501&&max.x<=.501&&max.z<=.501,'prédio '+t+' fora do lote')
 }
 }
 release(group)
 }
})
test('O alambrado ocupa só uma aresta e é pouco mais alto que uma pessoa do jogo',()=>{
 for(const lv of [1,2,3]){
  const q=batch()
  chainLink(q,lv)
  const mesh=q.done()
  const {min,max}=new T.Box3().setFromObject(mesh)
  assert.ok(max.y>.25&&max.y<.33)
  assert.ok(max.x-min.x>.99&&max.z-min.z<.06)
  release(mesh)
 }
})
test('A animação do vale mantém os valores da simulação, inclusive ao secar o rio',()=>{
 const s=fresh(),scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,4,-4,.1,100)
 const animate=valley(scene)
 for(const v of [100,50,0]){
 s.river=v;s.planet=v
 const before=structuredClone(s)
 cam.position.set(10,15,10);cam.lookAt(0,0,0);cam.updateMatrixWorld()
 animate(1,s,true,cam,false)
 animate(2,s,false,cam,true)
 assert.deepEqual(s,before)
 }
})
test('Casas, lojas e espaços públicos deixam o passeio arborizado livre',()=>{
 for(const p of properties){
  if(['trees','campus','farm'].includes(p.kind))continue
  const shapes=batch()
  drawProperty(shapes,p)
  const group=shapes.done(),box=new T.Box3().setFromObject(group)
  assert.ok(!box.isEmpty()&&(box.min.z>walkwayZ+.36||box.max.z<walkwayZ-.36),p.k)
  release(group)
 }
})
test('A demolição do museu e o corte da mata usam equipes diferentes e liberam o canteiro',()=>{
 const s=fresh(),scene=new T.Scene(),cam=new T.OrthographicCamera(-9,9,8,-8,.1,100)
 const animate=valley(scene)
 cam.position.set(10,15,10);cam.lookAt(0,0,0);cam.updateMatrixWorld()
 s.cash=30000
 for(const k of ['9,-3','15,-3']){assert.ok(buyLand(s,k));tick(s,9)}
 assert.ok(buyLand(s,museum.k)&&buyLand(s,'9,9'))
 const draw=()=>animate(s.time,s,false,cam,false)
 draw()
 const digger=scene.getObjectByName('Demolição'),cutter=scene.getObjectByName('Corte e retirada')
 assert.ok(digger&&cutter)
 assert.ok(new T.Box3().setFromObject(digger).max.y>1.75)
 tick(s,5);draw()
 assert.ok(digger.parent&&!cutter.parent)
 tick(s,8+museum.departure);draw()
 assert.ok(!digger.parent&&!cleared(s,museum))
 tick(s,20);draw()
 assert.ok(cleared(s,museum))
})
test('A cena mantém todas as instâncias durante a atualização do mapa de sombras',async()=>{
 const {sceneryVisibility}=await import('./src/visibility.js')
 const m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),90)
 const cam=new T.OrthographicCamera(-3,3,3,-3,.1,100)
 cam.position.z=10;cam.updateMatrixWorld()
 for(let i=0;i<90;i++){
 m.setMatrixAt(i,new T.Matrix4().makeTranslation(i,0,0))
 m.setColorAt(i,new T.Color('white'))
 }
 const visible=sceneryVisibility([m])
 visible(cam,false)
 const clipped=m.count;assert.ok(clipped<90&&clipped>0)
 visible(cam,true);assert.equal(m.count,90)
 visible(cam,false);assert.equal(m.count,90)
 visible(cam,false);assert.equal(m.count,clipped)
})
