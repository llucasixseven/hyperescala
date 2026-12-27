import * as T from 'three'
import {batch} from './models.js'
import {pipe} from './shapes.js'
import {rounds} from './crew.js'

const {sin,cos,PI}=Math
const steel='#475e78',dark='#18293e',ice='!#94edff',sunset='!#ffb855'

// Keep the floor and ceiling beyond the camera frustum. The last rows
// fade into atmospheric light, so the edge of a set is never visible.
export function hall(scene,q,type,tint){
 const {b}=q
 const server=type===0,open=type===2,studio=type===7||type===4
 const haze=server?0x193963:open?0xb2dcd3:studio?0xadcbdc:0x638099
 scene.background=new T.Color(haze)
 scene.fog=new T.Fog(haze,server?8:10,server?34:36)
 b(0,-.11,0,138,.19,138,open?'#75a245':server?'#223649':'#617585')
 if(open)return
 const pale=studio?['#bdced7','#b8cbd2']:server?['#395974','#365570']:['#97aab2','#94a6ad']
 for(let i=-13;i<9;i++)for(let j=-15;j<=6;j++){
  b(i+.5,-.014,j+.5,.987,.028,.987,pale[(i+j)&1])
 }
 const height=server?4.66:6.2
 // Keep the key light below the ceiling from the shadow map's perspective.
 const roof=batch()
 roof.b(0,height+.27,0,120,.24,100,dark)
 for(let i=0;i<8;i++){
  const z=.06-4*i
  roof.b(0,height,z,54,.23,.35,steel)
  for(let j=-4;j<3;j++){
   const x=j*5.4
   roof.b(x,height-.19,z,3.17,.145,.4,dark)
   roof.b(x,height-.268,z,3.04,.03,.32,'!#daffff')
   if(!server&&i%2===1){
    b(x-2.7,height*.5,z,.36,height,.38,steel)
    b(x-2.7,1.34,z,.39,.28,.41,tint)
   }
  }
 }
 const ceiling=roof.done()
 ceiling.traverse(o=>o.castShadow=false)
 scene.add(ceiling)
}

export function serverAisle({q,scene,moves,crew,level,variant,offline,dispose}){
 const {b,shadow}=q
 const stations=7+level
 // Two opposing faces per aisle, with cross aisles between the banks.
 const lights=[]
 for(const side of [-1,1]){
  const x=1.68*side
  b(side*1.26,.012,-12,.075,.014,38,'#f9be49')
  b(side*1.37,.012,-12,.021,.015,38,'#f9be49')
  for(let j=0;j<29;j++){
   const z=2.5-j
   b(side*.77,.01,z,.49,.016,.82,dark)
   for(let n=0;n<9;n++)b(side*.77,.021,z-.37+n*.09,.43,.016,.036,steel)
  }
  for(let row=0;row<4;row++){
   for(let j=0;j<5;j++){
    const z=1.18-8.16*row-j*1.22
    b(x+side*.83,1.58,z,1.62,3.16,1.19,'#0c182b')
    b(x+side*.83,3.19,z,1.67,.09,1.195,steel)
    b(x,1.62,z-.571,.09,3.13,.054,steel)
    b(x,3.014,z,.056,.13,1.14,steel)
    if(!offline)b(x-side*.042,3.01,z,.04,.042,.86,ice)
    if(j===0){
     b(x+side*.85,1.6,z+.608,1.5,3.08,.03,'#233d56')
     for(let u=0;u<11;u++)b(x+side*.85,1.63+u*.104,z+.638,1.14,.046,.044,dark)
     for(let u=0;u<3;u++)b(x+side*(.32+.11*u),.4,z+.636,.049,.4,.035,!offline&&u<level?ice:steel)
     b(x+side*.87,2.929,z+.643,1.374,.068,.042,offline?steel:ice)
    }
    shadow(x+side*.66,.016,z,3.04,1.78)
    for(let i=0;i<stations;i++){
     const y=.272+i*.266
     b(x,y,z,.08,.193,1.077,'#283e57')
     b(x-side*.055,y,z-.142,.041,.127,.672,'#0d2034')
     if(!offline){
      b(x-side*.089,y,z-.29,.014,.026,.24,i%4?ice:sunset)
      if(!row){
       for(let k=0;k<3;k++)lights.push([x-side*.095,y,z+.142*k+.19])
       for(let k=0;k<5;k++)b(x-side*.086,y,z-.093+k*.051,.024,.103,.023,steel)
      }else b(x-side*.044,y,z+.35,.023,.037,.133,ice)
     }
    }
   }
  }
  for(let k=0;k<3;k++)pipe(q,[[side*(1.9+.19*k),3.58,4],[side*(1.9+.19*k),3.58,-29]],.092,[steel,'#cf701d','#2072ba'][k])
  for(let k=0;k<8;k++){
   const z=-1.98-k*4
   b(side*1.76,3.67,z,.08,1.47,.082,steel)
   b(side*2.07,3.45,z,.77,.13,.12,steel)
   b(side*1.46,3.93,z,.1,.16,3.7,'!#80ceff')
  }
 }
 if(lights.length){
  // A single instanced draw for all independently blinking drive indicators.
  const leds=new T.InstancedMesh(new T.BoxGeometry(.034,.055,.066),new T.MeshBasicMaterial(),lights.length)
  const colors=[0x284a58,0x58faca,0xffbc45,0x76cbff].map(c=>new T.Color(c))
  const matrix=new T.Matrix4()
  lights.forEach((p,i)=>leds.setMatrixAt(i,matrix.makeTranslation(...p)))
  scene.add(leds)
  dispose.push(()=>{leds.geometry.dispose();leds.material.dispose()})
  moves.push(t=>{
   lights.forEach((p,i)=>leds.setColorAt(i,colors[sin(i*34+t*(3+i%7))<-.18?0:i%8?1+i%2*2:2]))
   leds.instanceColor.needsUpdate=true
  })
 }
 const d=variant%2?-1:1
 moves.push(rounds(crew('tech'),[
  [-1.06*d,.9,-d*PI/2,'write',3.4,1.66],
  [-1.06*d,-1.42,-d*PI/2,'write',2,1.68],
  [1.05*d,-1.8,d*PI/2,'write',3.2,1.81],
  [1.05*d,.9,d*PI/2,'write',1.9,1.54]
 ]))
 const staff=crew('tech')
 moves.push(t=>staff(t,-.87*d,-7.4+1.56*sin(.57*t),cos(t*.57)>0?0:PI,'walk'))
 const fill=new T.PointLight(0x52cfff,15,8)
 fill.position.set(-.8,3.79,.55)
 scene.add(fill)
}

export function roomCamera(lens,type,variant,t){
 const drift=sin(.36*t+.84*variant),sway=cos(.22*t+variant)
 const sign=variant%2?-1:1
 const server=type===0,solar=type===2,lab=type===7||type===4,guard=type===9
 const offset=lab?.25:solar?1.28:guard?.38:.32
 if(server){
  lens.position.set(sign*(.83+.19*drift),2.52+.14*sway,4.94+.29*sway)
  lens.lookAt(-sign*.28,1.35,-.63+drift*.27)
 }else{
  const height=solar?4.58:lab?4.24:guard?3.66:3.49
  const distance=lab?7.86:guard?7.49:solar?6.33:7.86
  const angle=(guard?.21:solar?.47:lab?.34:.51)+.05*drift+.058*sign
  lens.position.set(offset+sin(angle)*distance,height+.16*sway,cos(angle)*distance)
  lens.lookAt(offset+.26*drift+(guard||lab||solar?0:.47),solar?.88:lab?1.22:1.24,solar?.8:lab?-.52:.4)
 }
}
