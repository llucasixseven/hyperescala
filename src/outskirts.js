import * as T from 'three'
import {batch} from './models.js'
import {drawProperty} from './architecture.js'
import {rock,shrub,pipe} from './shapes.js'
import {roadStart,roadEnd,avenueEnd,park} from './land.js'
import {byRiver,bridgeZ} from './river.js'
import {uplandGround} from './uplands.js'
import {nearPass} from './mountain-road.js'

const {sin,cos,PI,abs,hypot}=Math
const portals=[
 [roadStart(bridgeZ),bridgeZ,-1,0],
 [roadEnd(bridgeZ),bridgeZ,1,0]
]
// Share the clearings between the terrain, roadside buildings and vegetation.
export function clearingDistance(x,z){
 return Math.min(
  Math.max(abs(x-84.4)-2.5,abs(z)-1.5),
  Math.max(abs(x-91)-3,abs(z-11)-3.7),
  abs(hypot(x-94,z-11)-4)+Math.max(0,94-x),
  hypot(x-14,z-57)-4.7,
  Math.max(abs(x+54)-3,abs(z+6.3)-2.1)
 )
}
export function roadside(x,z){
 return Math.min(Math.max(roadStart(bridgeZ)-x,x-roadEnd(bridgeZ),abs(z-bridgeZ)),
  Math.max(41-z,z-avenueEnd(50),abs(x-50)),Math.max(41-z,z-avenueEnd(14),abs(x-14)),
  Math.max(82-x,x-roadEnd(7),abs(z-7)),Math.max(82-x,x-roadEnd(15),abs(z-15)))
}

function tunnel(p,[x,z,dx,dz]){
 // Local u points along the road, v across it. End the asphalt inside the rock.
 const put=(u,y,v,w,h,d,c,tilt=0,g)=>p.b(x+dx*u-dz*v,y,z+dz*u+dx*v,w,h,d,c,tilt,Math.atan2(-dz,dx),0,g)
 const stone='#abac9d'
 for(let i=-4;i<=4;i++){
  const y=1.7-.21*abs(i)+.29*cos(8*i+x)
  put(1.65+.3*sin(i),y*.38,i*.56,3.65,y*1.45,2.12,i%2?'#8a8171':'#756c60',i*.27,rock)
 }
 put(.02,.35,0,.96,.76,1.22,'#424754')
 put(-.47,.31,0,.05,.62,.82,'#152632')
 for(const n of [-1,1]){
  put(-.49,.29,n*.506,.23,.64,.18,stone)
  put(-.75,.08,n*.392,.7,.14,.071,'#e3d6b7')
  for(let i=1;i<6;i++)put(-.81-i*.6,.13,n*.4,.048,.25,.055,i%2?'#ffb038':'#f3f1ce')
 }
 put(-.51,.662,0,.34,.15,1.26,stone)
 put(-.7,.631,0,.037,.053,.41,'!#ffce66')
}

export function villages(p){
 const {b,cyl}=p
 for(const portal of portals)tunnel(p,portal)
 // A hairpin joins the two local roads behind the eastern service area.
 const n=40
 for(let i=0;i<n;i++){
  const a=((i+.5)/n-.5)*PI
  const strip=(r,y,w,h,c,length=1)=>b(94+r*cos(a),y,11+r*sin(a),w,h,length*PI*r/n+.011,c,0,-a)
  strip(4,-.014,.777,.065,'#c3c5b1')
  strip(4,.022,.594,.018,'#58606a')
  for(const d of [-1,1])strip(4+d*.263,.034,.014,.008,'#fbf2c8')
  if(i%2===0)strip(4,.034,.023,.008,'#fbf2c8',.74)
 }
 const shop=(cx,cz,w,d,face,name)=>drawProperty(p,{x:Math.round(cx),z:Math.round(cz),cx,cz,w,d,face,name,kind:'shop'})
 shop(90.6,9.17,4.6,3.4,2,'Armazém da Curva')
 shop(91.7,12.92,4.35,3.19,0,'Padaria da Colina')
 shop(-54,-6.38,5.22,3.84,0,'Café da Ponte')
 b(82.82,.008,0,1.2,.033,.46,'#c6b999')
 // The southern avenue ends at a shaded campground with a turning island.
 cyl(14,.008,57,2.55,.053,'#bcb29a')
 cyl(14,.032,57,2.32,.026,'#64696c')
 cyl(14,.063,57,1.1,.051,'#dfdbc7')
 cyl(14,.092,57,.95,.027,'#92b04f')
 cyl(14,.511,57,.047,.85,'#4b5357')
 b(14,.954,57,.16,.18,.16,'!#ffe5a2')
 const routes=[[[14,55],[16.2,55.46],[17,57.2],[16.3,59.15],[14.6,60.1],[12.2,59.72],[11.2,58],[11.81,56],[14,55]],[[11.2,58],[13.12,57.38]],[[16.2,55.46],[15,56.46]]]
 for(const route of routes)pipe(p,route.map(([x,z])=>[x,-.127,z]),.35,'#d7b584')
 const colors=['#d4703e','#e6b951','#3a8790','#bc593b','#7e9a4e']
 for(let i=0;i<10;i++){
  const a=i*.52-.72,r=3.7+.34*sin(i*1.75),x=14+cos(a)*r,z=57+sin(a)*r
  b(x,.046,z,.73,.08,.61,'#765a47',0,-a)
  for(const j of [-1,1]){
   const pitch=new T.Euler(-j*.87,-a,0,'YXZ').reorder('XYZ')
   b(x-j*.16*sin(a),.196,z+j*.16*cos(a),.8,.046,.513,j<0?colors[i%5]:'#f8dfae',pitch.x,pitch.y,pitch.z)
  }
 }
 for(const [x,z] of [[13,58.87],[15.8,56.67],[12.5,55.8]]){
  b(x,.176,z,.58,.041,.218,'#ca935a')
  for(const i of [-1,1]){
   b(x,.108,z+i*.192,.57,.033,.088,'#94613f')
   b(x+i*.19,.081,z,.044,.179,.37,'#785439')
  }
 }
}

// Distant forests use small faceted crowns without detailed trunks. Blend
// density across the detailed woodland limit instead of cutting a rectangle.
const fir=new T.ConeGeometry(.5,1,6,1,true)
export function hinterland(height){
 const q=batch()
 let seed=417
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<115000;i++){
  const inner=i<61000
  const x=inner?rand()*241-91:rand()*435-188
  const z=(rand()-.5)*(inner?219:438)
  const north=z< -38&&x> -30
  const margin=north?Math.max(x-102,-z-88):Math.max(-59-x,x-109,abs(z)-66)
  if(margin< -4||rand()>T.MathUtils.smoothstep(margin,-4,4))continue
  if(byRiver(x,z)||roadside(x,z)<1.07||clearingDistance(x,z)<.5||nearPass(x,z)?.distance<1.45)continue
  const density=.46+.24*sin(.23*x+.15*z)+.2*cos(.117*x-.31*z)+.21*sin(.83*x+.41*z)+.17*cos(.164*x+.032*z)
  if(rand()>density)continue
  const top=north&&z> -107?uplandGround(x-park.x,z-park.z):0
  if(top==null)continue
  const y=Math.max(top,height(x,z)),far=T.MathUtils.smoothstep(margin,0,53)
  const r=(.63+rand()**1.45*1.34)*(1+far*.69)
  const a=rand()*6.28,tone=rand()
  if(y>9.7&&tone<.64){
   q.b(x,y-.15,z,r*1.44,r,r*1.6,tone>.32?'#777972':'#989286',a,.6,a,rock)
  }else if(tone<.79){
   q.b(x,y+.39*r,z,.78*r,1.34*r,.78*r,tone<.36?'#15544a':'#286348',0,a,0,fir)
   q.b(x,y+.81*r,z,.57*r,.99*r,.57*r,tone<.36?'#28745a':'#518c49',0,a+.5,0,fir)
  }else{
   q.b(x,y+.22*r,z,r,.99*r,.92*r,tone<.87?'#49803d':tone<.98?'#77a541':'#bf772c',.2,a,.1,shrub)
  }
 }
 const area=q.done()
 area.name='Serras do vale'
 area.traverse(m=>m.castShadow=false)
 return area
}
