import * as T from 'three'
import {batch} from './models.js'
import {resident,personScale} from './crowd.js'
import {stream,quayZ,quayX,waterY} from './river.js'
import {riverStatus} from './systems.js'
import {roadStart} from './land.js'
import {pine,rock} from './shapes.js'

const wood='#9d613a',light='#ffedc2',blue='#097c91',red='#ef4920',ink='#263449'
function visitor(parent,i,x,y,z,angle,scale=.87){
 let seed=i*65145+15771
 const q=batch()
 resident(q,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),i%6)
 const obj=q.done()
 obj.position.set(x,y,z);obj.rotation.y=angle;obj.scale.setScalar(scale*personScale)
 obj.traverse(o=>o.castShadow=false)
 parent.add(obj)
 return obj
}

function boat(parent,idx,z,radius,across,side,passengers){
 const hull=batch(),boat=new T.Group(),paint=[red,'#ffd33c',blue,'#ef7623','#3974b7'][idx%5]
 const k=passengers?1.54:1
 hull.shadow(0,.01,0,k*1.19,k*.59)
 hull.b(0,.055,0,.86*k,.153,.328*k,paint,0,0,0,rock)
 hull.round(0,.082,0,.645*k,.094,.254*k,light)
 for(const sign of [-1,1]){
  hull.b(0,.118,sign*.132*k,.736*k,.066,.044*k,paint)
  for(let i=0;i<3;i++)hull.b(-.406*k-.209*i,.01,sign*(.201*k+.073*i),.215,.008,.022,'!#c2f8ec',0,.339*sign)
 }
 if(passengers){
  for(const i of [-1,1])for(const j of [-1,1])hull.cyl(i*.36,.382,j*.167,.024,.5,wood)
  for(let i=-4;i<=4;i++)hull.b(i*.107,.64,0,.11,.079,.529,i%2?light:paint)
  hull.b(-.584,.146,0,.163,.211,.16,ink)
  for(let i=-1;i<2;i++)visitor(boat,idx+i+6,.275*i,.072,0,1.53,.94)
 }else visitor(boat,idx,.034,.042,0,1.6,.88)
 const paddle=batch()
 if(!passengers){
  paddle.b(0,0,0,.029,.028,.709,wood)
  for(const side of [-1,1])paddle.b(0,0,side*.355,.092,.024,.15,paint)
 }
 const oar=paddle.done()
 oar.position.set(.138,.198,0)
 boat.add(hull.done(),oar);parent.add(boat)
 boat.traverse(m=>m.castShadow=false)
 return (t,level)=>{
  const u=t*(passengers?.183:.29)+idx*1.29
  const p=z+radius*Math.sin(u)
  const x=stream(p)+side+across*Math.cos(u)
  const dx=(stream(p+.05)-stream(p-.05))*10*radius*Math.cos(u)-across*Math.sin(u)
  boat.position.set(x,waterY(level)+.014*Math.sin(t*4+idx),p)
  boat.rotation.set(.05*Math.sin(u*5),Math.atan2(-radius*Math.cos(u),dx),.018*Math.cos(u*6),'YXZ')
  oar.rotation.x=.452*Math.sin(t*4+idx)
  oar.rotation.y=.47*Math.cos(t*4+idx)
 }
}

export function waterfront(scene,q){
 const quay=new T.Group(),trade=new T.Group()
 quay.name='Mercado do Cais';quay.position.set(quayX,0,quayZ)
 trade.name='Feira aberta';scene.add(quay);quay.add(trade)
 const dock=batch(),tents=batch(),stalls=batch()
 for(let i=0;i<34;i++){
  const z=(i-16.5)*.123
  dock.b(-.797,.077,z,2.576,.099,.119,i%3?'#bd8046':'#dca462')
  if(!(i%4))for(const j of [-1.978,.341])dock.cyl(j,-.17,z,.103,.79,wood)
 }
 for(let i=0;i<15;i++){
  const x=-2.17-i*.113
  dock.b(x,.079,.37,.11,.096,.76,'#c28a54')
  if(i%5===0)for(const d of [-1,1])dock.cyl(x,-.17,.37+d*.31,.1,.77,wood)
 }
 for(const j of [-1,1]){
  const z=j*1.041,paint=j===1?red:blue
  for(const a of [-1,1])for(const b of [-1,1])dock.cyl(-.357+a*.446,.497,z+b*.584,.043,.772,wood)
  dock.b(-.34,.316,z,.719,.381,1.174,wood)
  dock.round(-.34,.523,z,.928,.074,1.221,light)
  for(let i=-4;i<=4;i++){
   const c=i%2?paint:light
   for(const a of [-1,1])tents.b(-.355+a*.317,.883,z+i*.151,.708,.064,.153,c,0,0,-a*.36)
   tents.b(-.987,.699,z+i*.151,.044,.127,.154,c)
  }
  for(let i=-3;i<=3;i++)for(let a=0;a<3;a++)stalls.b(-.62+a*.128,.63,z+.139*i,.118,.139,.13,
   j===1?i%3?'#ffa927':'#e73a2c':i%3?'#86c650':'#facf37',0,i,.46,rock)
 }
 const cover=tents.done()
 trade.add(stalls.done());quay.add(dock.done(),cover)
 for(let i=0;i<11;i++)visitor(trade,i,i<2?.141:-1.15-(i%2)*.473,.136,i<2?i*2-1:(i-6)*.405,i<2?-1.66:1.37+i*.113)
 for(let i=0;i<4;i++){
  const x=-2.627-i*.36
  visitor(trade,18+i,x,.135,.34,1.67)
 }
 const outings=new T.Group(),ferries=new T.Group()
 outings.name='Canoagem';ferries.name='Passeios de barco'
 scene.add(outings,ferries)
 const kayaks=[boat(outings,1,21.53,1.07,.38,1.91),boat(outings,2,-36.2,4.5,.68,2.45),
  boat(outings,3,26.4,3.25,.62,-2.41),boat(outings,5,26.4,2.48,.63,2.27)]
 const cruises=[boat(ferries,0,19.05,2.55,.57,-2.78,true),boat(ferries,4,-35.3,4,.45,-2.15,true)]
 // The waterfront road connects the new market to the two southern blocks.
 const start=quayX+.3,end=roadStart(15)-.34
 q.b((start+end)/2,.001,quayZ,end-start,.017,.49,'#e0bd83')
 for(let i=0;i<3;i++){
  const x=start+.56+(end-start-.98)*i/2,z=quayZ-.34
  q.cyl(x,.293,z,.035,.611,ink)
  q.b(x,.632,z,.123,.176,.131,'!#fff0bb')
  q.b(x,.751,z,.186,.102,.186,ink,0,0,0,pine)
 }
 const boats=[]
 function update(s,t){
  const {count}=riverStatus(s)
  trade.visible=cover.visible=count>=2
  ferries.visible=count===3
  outings.visible=count>0
  if(ferries.visible)for(const cruise of cruises)cruise(t,s.river)
  if(outings.visible)for(const paddle of kayaks)paddle(t,s.river)
  boats.length=0
  for(const group of [outings,ferries])if(group.visible)for(const hull of group.children){
   boats.push({position:hull.position,passengers:group===ferries})
  }
 }
 update.boats=boats
 return update
}
