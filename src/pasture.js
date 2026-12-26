import {HOUR} from './systems.js'

// The resting corner shares its shade trees with the farm model.
export const trees=[[8.45,-9.11],[11.39,-8.68],[12.66,-7.46],[12.83,-9.05]]
const initial=[[9.17,-5.76,0],[10.85,-6.38,Math.PI],[9.65,-8.45,2.3],[11.91,-5.53,.8],[11.58,-7.69,-1]]
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
function free(a,x,z,herd){
 if(x<8.18||x>13.01||z< -9.4||z> -4.97)return false
 if(Math.max(0,Math.abs(x-8.46)-.14)**2+Math.max(0,Math.abs(z+6.97)-.39)**2<.22**2)return false
 for(const [tx,tz] of trees)if((tx-x)**2+(tz-z)**2<.36**2)return false
 return !herd.some(b=>b!==a&&(x-b.x)**2+(z-b.z)**2<.38**2)
}
function clear(a,b,cow,herd){
 const n=Math.ceil(distance(a,b)/.09)
 for(let i=1;i<=n;i++)if(!free(cow,a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,herd))return false
 return true
}

// Only search for a detour on the way to bed. Grazing cows simply pick
// another patch of grass when a neighbour blocks their path.
const inShade=a=>a.x<11.02&&a.z< -7.55
function nextTurn(cow,herd){
 const queue=[{x:cow.x,z:cow.z,i:0,j:0}],seen=new Set([0])
 for(const p of queue){
  if(inShade(p)){
   let step=p
   while(step.prev&&!clear(cow,step,cow,herd))step=step.prev
   return step
  }
  for(const [dx,dz] of [[-1,0],[0,-1],[1,0],[0,1]]){
   const i=p.i+dx,j=p.j+dz,k=i+64*j
   if(seen.has(k))continue
   seen.add(k)
   const q={x:cow.x+.18*i,z:cow.z+.18*j,i,j,prev:p}
   if(clear(p,q,cow,herd))queue.push(q)
  }
 }
}
function shelter(cow,herd){
 // Prefer a free patch deep in the grove, then route around the trough
 // or another sleeper if no direct path is open.
 for(let i=0;i<18;i++){
  const p={x:8.6+2.36*cow.rand(),z:-9.2+1.5*cow.rand()}
  if(clear(cow,p,cow,herd))return p
 }
 return nextTurn(cow,herd)
}
function feed(a,herd){
 const rand=a.rand
 const reach=.95+rand()*3.5
 for(let i=0;i<32;i++){
  const p={x:8.37+rand()*4.42,z:-9.2+rand()*4.04}
  const d=distance(a,p)
  if(d>.62&&d<reach&&clear(a,p,a,herd))return p
 }
}

export function pasture(generator){
 const cows=initial.map(([x,z,yaw],i)=>{
  const rand=generator(119,i)
  return {x,z,yaw,rand,bedtime:19.5+i*.51+rand()*.34,wake:5+rand()*1.6,
   target:i===0?{x:10.05,z:-5.45}:null,speed:.26,wait:i*1.37,night:false,rest:0,graze:0,walk:0,stride:0}
 })
 function step(a,dt,hour){
  const night=hour>=a.bedtime||hour<a.wake
  if(night!==a.night){
   a.night=night;a.wait=0;a.target=null
  }
  const sleep=night&&inShade(a)&&(!a.target||hour>=23||hour<7)
  a.rest=clamp(a.rest+(sleep?.66:-.87)*dt,0,1)
  let speed=0
  if(!sleep&&!a.rest){
   a.wait-=dt
   if(!a.target&&a.wait<=0){
    a.target=night?shelter(a,cows):feed(a,cows)
    a.speed=(night?.31:.15)+a.rand()*.12
    if(!a.target)a.wait=.33+a.rand()*.6
   }
   if(a.target){
    const d=distance(a,a.target)
    const delta=Math.atan2(a.z-a.target.z,a.target.x-a.x)-a.yaw
    const turn=Math.atan2(Math.sin(delta),Math.cos(delta))
    a.yaw+=clamp(turn,-dt*2.1,dt*2.1)
    speed=a.speed*Number(Math.abs(turn)<=dt*2.1)*clamp(d*6,.25,1)
    const x=a.x+Math.cos(a.yaw)*dt*speed,z=a.z-Math.sin(a.yaw)*dt*speed
    if(d<.024||!free(a,x,z,cows)){
     a.target=null
     a.wait=night?.1:d<.024?3.8+a.rand()*6:a.rand()*1.2
     speed=0
    }else{a.x=x;a.z=z}
   }
  }
  a.walk+=(Number(speed>.03)-a.walk)*dt*6
  a.stride+=speed*dt*33
  a.graze=clamp(a.graze+(!night&&!a.target&&a.wait>.6?1.4:-2)*dt,0,1)
 }
 let last
 return (time,t)=>{
  // Small integration steps keep hooves and collision checks independent of FPS.
  let elapsed=clamp(t-(last??t),0,10)
  last=t
  while(elapsed>0){
   const dt=Math.min(.05,elapsed)
   const hour=(14+(time-elapsed)/HOUR+24)%24
   for(const cow of cows)step(cow,dt,hour)
   elapsed-=dt
  }
  return cows
 }
}
