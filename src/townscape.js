import * as T from 'three'
import {batch,release} from './models.js'
import {pine,rock} from './shapes.js'
import {parcels,districts,cleared,sources,tiers} from './land.js'
import {sceneryVisibility} from './visibility.js'

const clamp=n=>Math.max(0,Math.min(1,n))
const asphalt='#343e48',steel='#667684'
const hub=new T.CylinderGeometry(.5,.5,1,12)
const translucent=new T.MeshBasicMaterial({transparent:true,opacity:.14,depthWrite:false})
function cottage(p,x,z,seed,part='all'){
 const paint=['#f7e4bf','#b7cfce','#ffbf76','#d4dcaa','#f6eae0'][seed%5]
 const tile=['#b7492a','#92422a','#30546b','#ed7137'][seed%4]
 if(part!=='roof'){
  p.round(x,.226,z,.651,.41,.553,paint)
  p.b(x,.087,z,.672,.088,.586,'#99573e')
  p.b(x,.17,z+.288,.126,.27,.022,'#743835')
  for(const i of [-1,1]){
   p.b(x+i*.205,.264,z+.282,.154,.166,.029,'#fff5df')
   p.b(x+i*.205,.262,z+.301,.126,.128,.012,'#335973')
   p.b(x-.329,.258,z+i*.126,.024,.129,.129,'#37667e')
  }
 }
 if(part!=='walls'){
  for(const i of [-1,1])p.b(x+i*.176,.508,z,.431,.064,.708,tile,0,0,-.52*i)
  p.b(x,.444,z,.396,.158,.543,paint)
  p.b(x,.567,z,.17,.11,.534,paint)
  p.round(x+.21,.571,z-.164,.095,.234,.11,'#8a493a')
  p.b(x,.659,z,.045,.05,.711,tile)
 }
}
function grove(p,x,z,seed){
 const i=seed%4
 p.cyl(x,.26,z,.089,.51,'#735032')
 if(i===0||i===2){
  for(let j=0;j<3;j++)p.b(x,.44+j*.22,z,.655-.09*j,.536,.65-.1*j,['#16594a','#227452','#4a9944'][j],0,j*.84,0,pine)
 }else{
  const c=seed%7===0?'#e58529':i===1?'#7daa36':'#398447'
  p.b(x,.627,z,.682,.65,.676,c,.2,seed,.11,rock)
  p.b(x+.173,.712,z-.067,.488,.499,.53,c,.32,seed/2,.24,rock)
  p.b(x-.118,.846,z+.03,.494,.413,.476,seed%7===0?'#f5ac3a':'#92bf43',.31,seed,.2,rock)
 }
}
const seedOf=p=>Math.abs(p.x*151+p.z*79+31)
function site(scene,p){
 const wood=p.kind==='trees',root=new T.Group()
 const yellow=wood?'#9dbc17':'#ffad15'
 root.name=wood?'Corte e retirada':'Demolição'
 root.position.set(p.x,0,p.z)
 scene.add(root)
 const part=(parent,fn)=>{
  const q=batch();fn(q)
  const m=q.done();parent.add(m);return m
 }
 const body=part(root,q=>wood?grove(q,0,0,seedOf(p)):cottage(q,0,0,seedOf(p),'walls'))
 const roof=wood?null:part(root,q=>cottage(q,0,0,seedOf(p),'roof'))
 const crawler=part(root,q=>{
  q.shadow(0,.031,0,.651,.494)
  for(const z of [-.114,.114]){
   if(wood){
    for(const x of [-.16,.16]){
     q.b(x,.105,z,.199,.107,.199,asphalt,Math.PI/2,0,0,hub)
     q.b(x,.105,z,.102,.12,.102,'#fab425',Math.PI/2,0,0,hub)
    }
   }else{
    q.round(0,.086,z,.462,.135,.081,asphalt)
    for(let j=-2;j<=2;j++)q.cyl(.082*j,.16,z,.051,.015,steel)
   }
  }
  q.round(0,.207,0,.438,.13,.302,yellow)
  q.round(-.083,.35,.033,.211,.212,.192,'#264352')
  q.b(-.083,.47,.033,.252,.028,.221,yellow)
  q.b(-.08,.33,.137,.145,.131,.02,'#83c7d5')
  q.cyl(-.169,.515,.022,.052,.064,'!#ffa02e')
 })
 const arm=part(crawler,q=>{
  q.round(.244,0,0,.53,.069,.071,yellow)
  q.b(.215,.055,0,.318,.026,.034,steel)
 })
 arm.position.set(.091,.29,0)
 const elbow=part(arm,q=>q.round(.18,0,0,.399,.057,.066,yellow))
 elbow.position.x=.483
 const tool=part(elbow,q=>{
  if(wood){
   q.b(0,0,0,.09,.264,.432,steel)
   q.b(.037,-.121,0,.119,.038,.45,'#e2e7dd')
  }else{
   q.round(0,-.073,0,.106,.202,.212,asphalt)
   for(let i=-2;i<=2;i++)q.b(-.047,-.177,i*.041,.137,.038,.022,steel)
  }
 })
 tool.position.x=.352
 const debris=Array.from({length:12},(_,i)=>part(root,q=>{
  if(wood&&i<4){
   q.b(0,0,0,.344,.077,.077,'#915635')
   q.b(.176,0,0,.009,.061,.061,'#e4b16f')
  }else q.b(0,0,0,.128,.079,.114,wood?'#8baa46':i%2?'#aa5c39':'#e5c68a',0,i,.3,rock)
 }))
 const dust=part(root,q=>{
  for(let i=0;i<9;i++)q.b(Math.sin(i*5)*.264,i*.045,.16*Math.cos(i*5),.184,.167,.204,'#d4c09a',0,i,.3,rock)
 })
 return {root,update(u){
  const hit=clamp((u-.26)/.42),tidy=clamp((u-.69)/.31)
  const stroke=Math.sin(u*Math.PI*6)
  crawler.position.set(-.618+.305*clamp(u*4)+tidy*.31,0,.465)
  crawler.rotation.y=.91
  crawler.scale.setScalar(1-clamp((u-.91)*11))
  arm.rotation.z=wood?.22+.12*stroke:1.12-.76*hit+.38*stroke
  elbow.rotation.z=wood?-1.17:-1.55+.23*stroke
  tool.rotation.z=-arm.rotation.z-elbow.rotation.z+(wood?0:.4*stroke)
  if(wood){
   body.rotation.z=1.52*hit*hit
   body.scale.setScalar(1-clamp((u-.656)*10))
  }else{
   roof.rotation.z=.63*hit
   roof.position.set(.22*hit,-.39*hit*hit,0)
   roof.scale.x=1-.4*hit
   body.rotation.x=-.44*hit
   body.scale.y=1-.93*hit
   body.position.z=-.156*hit
   roof.visible=body.visible=hit<1
  }
  for(const [i,d] of debris.entries()){
   const t=clamp((hit-.05*(i%7))*1.65)
   d.visible=t>0&&tidy<.95
   d.position.set((i%3-1)*.242*t+tidy*.42,.075+Math.sin(t*Math.PI)*(.22+i*.017),Math.sin(i*2)*.297*t)
   d.rotation.z=wood&&i<4?-.24:t*i
   d.scale.setScalar(1-tidy)
  }
  dust.position.y=.05+hit*.221
  dust.scale.setScalar(Math.sin(hit*Math.PI)*(.81+.18*stroke))
 }}
}
function waters(scene,p){
 return sources.map(({x,z},i)=>{
  for(let j=0;j<3;j++)p.cyl(x,-.012+j*.026,z,3.88-j*.125,.071,['#749c46','#c3b778','#5b9180'][j])
  const lake=batch()
  lake.cyl(0,.087,0,3.481,.046,'#279fba')
  lake.cyl(0,.102,0,3.21,.032,'#56d7cf')
  lake.cyl(-.09,.107,.123,2.893,.037,'#208faa')
  for(let j=0;j<23;j++)lake.b(Math.sin(28*j)*1.05,.136,Math.cos(j*5)*1.08,.12+.11*(j%3),.009,.02,'!#9ef4ee')
  for(let j=0;j<26;j++){
   const a=j*1.58
   p.b(x+1.75*Math.cos(a),.084,z+1.75*Math.sin(a),.21,.245,.21,j%3?'#a8b9a1':'#748e89',0,j,.34,rock)
  }
  const pond=lake.done();pond.position.set(x,0,z);scene.add(pond)
  const q=batch()
  q.round(x,.229,z,.72,.235,.49,'#fff2c6');q.cyl(x,.385,z,.36,.163,'#126b89')
  q.cyl(x,.509,z,.105,.093,'!#bfff3f')
  const pump=q.done();scene.add(pump)
  return s=>{
   const k=Math.sqrt(s.land.stock[i]/100)
   pond.scale.set(k,1,k);pond.visible=k>0;pump.visible=s.land.taps[i]
  }
 })
}
export function townscape(scene,p){
 const pools=waters(scene,p),works=new Map()
 let state,version=-1,blocks,front,fence,visibility,shape='',damage='',angle=-1
 function refresh(s){
  const jobs=parcels.filter(a=>a.kind==='home'?s.lots[a.id].sold&&s.lots[a.id].progress<1:s.land.plots[a.k]&&!s.land.plots[a.k].done)
  const signature=Object.keys(s.land.plots).join('/')+'|'+jobs.map(p=>p.k).join('/')+(jobs.length?angle:'')
  if(!blocks||shape!==signature){
   shape=signature
   if(blocks)release(blocks)
   if(front)release(front)
   const q=batch(),fade=batch()
   for(const a of parcels){
    const {x,z,k,kind}=a
    if(kind==='home'||kind==='campus')continue
    if(s.land.plots[k]){
     q.round(x,.007,z,.988,.039,.988,cleared(s,a)?'#c5c18a':'#bc915d')
     if(!cleared(s,a))continue
     for(const i of [-1,1])q.b(x+i*.47,.031,z,.016,.012,.959,'#e4dfa1')
    }else{
     const seed=seedOf(a)
     const pen=jobs.some(p=>Math.hypot(x-p.x,z-p.z)<1.49&&
      (x-p.x)*Math.sin(angle)+(z-p.z)*Math.cos(angle)>.35)?fade:q
     q.shadow(x,.009,z,.96,.958)
     if(kind==='house'){
      q.round(x,.003,z,.922,.056,.919,'#a7bd77')
      cottage(pen,x,z,seed)
     }else{
      grove(pen,x,z,seed)
      q.b(x-.26,.115,z+.21,.33,.238,.31,'#699635',0,seed,.15,rock)
     }
    }
   }
   front=fade.done(true)
   front.traverse(m=>{if(m.material)m.material=translucent})
   blocks=q.done();scene.add(blocks,front);visibility=sceneryVisibility([blocks])
  }
 }
 function rails(s){
  const f=s.land.fence,q=batch()
  if(fence)release(fence)
  for(const {vertical,x,z,hp} of Object.values(f.parts)){
   const beam=(offset,y,w,h,d,c)=>q.b(x+(vertical?0:offset),y,z+(vertical?offset:0),vertical?d:w,h,vertical?w:d,c)
   const damaged=hp<tiers[f.level-1].hp*.5
   const c=damaged?'#b75e39':['#566478','#284461','#186052','#493c62','#5d5948'][f.level-1]
   const h=hp?.209+f.level*.057:.077
   for(const j of [-1,1])beam(j*.476,h/2,.054,h,.054,c)
   if(!hp)continue
   for(const y of [.061,h])beam(0,y,1,.036,.045,c)
   for(let j=-4;j<=4;j++)beam(j*.101,h/2,.022,h,.024,c)
   if(f.level>=2)beam(0,h*.47,.987,.05,.071,c)
   if(f.level>=4)beam(0,h*.24,.987,h*.45,.092,'#959e9d')
   beam(0,h+.019,.991,.015,.046,damaged?'!#fa653a':'#dce4c2')
  }
  fence=q.done();scene.add(fence)
 }
 function sync(s){
  if(s!==state){version=-1;state=s}
  if(version!==s.land.version){refresh(s);version=s.land.version;damage=''}
  const f=s.land.fence
  const condition=f.level+':'+Object.values(f.parts).map(a=>a.hp===0?'x':a.hp<tiers[f.level-1].hp*.5?'d':'o').join('')
  if(damage!==condition){rails(s);damage=condition}
  for(const a of parcels){
   const job=a.kind==='home'?s.lots[a.id]:s.land.plots[a.k]
   if(!job||a.kind==='home'&&!job.sold||job.done)continue
   const start=job.start??job.time
   if(s.time>=start+a.duration)continue
   if(!works.has(a.k))works.set(a.k,site(scene,a))
   works.get(a.k).update((s.time-start)/a.duration)
  }
  for(const [k,w] of works){
   const p=districts[k],job=p.kind==='home'?s.lots[p.id]:s.land.plots[k]
   if(!job||p.kind==='home'&&!job.sold||s.time>=(job.start??job.time)+p.duration){
    release(w.root);works.delete(k)
   }
  }
 }
 return (s,camera,shadows)=>{
  const forward=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,2)
  const a=Math.atan2(forward.x,forward.z)
  if(Math.abs(a-angle)>.01){angle=a;version=-1}
  sync(s);visibility(camera,shadows)
  for(const update of pools)update(s)
 }
}
