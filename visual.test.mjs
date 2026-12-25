import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {model,release} from './src/models.js'
import {valley} from './src/valley.js'
import {fresh} from './src/game.js'
test('Os nove prédios respeitam os lotes com rotores e melhorias',()=>{
 for(const t of [0,1,2,3,4,6,7,8,9])for(const lv of [1,2,3]){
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
test('Nenhuma casa invade o gabarito dos vagões',()=>{
 const scene=new T.Scene()
 const animate=valley(scene)
 const camera=new T.OrthographicCamera(-8,8,5,-5,.1,100)
 animate(0,fresh(),false,camera,true)
 const center=new T.Vector3(),scale=new T.Vector3(),m=new T.Matrix4()
 let houses=0
 scene.traverse(o=>{
 if(!o.isInstancedMesh)return
 for(let i=0;i<o.count;i++){
 o.getMatrixAt(i,m)
 scale.setFromMatrixScale(m)
 if(Math.abs(scale.z-.553)>.0001||scale.x<.58||scale.y<.35)continue
 center.setFromMatrixPosition(m);houses++
 assert.ok(Math.abs(center.z-4.04)>.68)
 }
 })
 assert.ok(houses>=10)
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
