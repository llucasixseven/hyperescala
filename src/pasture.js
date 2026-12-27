import {HOUR} from './systems.js'

export const trees=[[8.45,-9.11],[12.83,-6.01],[12.89,-8.56]]
export const stable={left:8.94,front:-8.45,back:-9.54,bay:.54}
const bedZ=stable.front-.39,gateZ=stable.front+.36
const initial=[[9.17,-5.76,0],[10.85,-6.38,Math.PI],[9.65,-7.56,2.3],[11.91,-5.53,.8],[11.58,-7.69,-1]]
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
function free(a,x,z,herd){
 if(x<8.18||x>13.01||z> -4.97)return false
 // Keep the entrance clear for the next cow. Only enter via the assigned bay.
 if(z<gateZ-.015&&(!a.night&&a.outside||Math.abs(x-a.bed.x)>.065||z<bedZ-.04))return false
 if(!a.night&&a.outside&&z< -7.79)return false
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
function shelter(cow,herd){
 const goal=cow.gate
 if(distance(cow,goal)<.035||cow.z<gateZ-.015)return cow.bed
 if(clear(cow,goal,cow,herd))return goal
 const queue=[{x:cow.x,z:cow.z,i:0,j:0}],seen=new Set([0])
 for(const p of queue){
  if(distance(p,goal)<.3&&clear(p,goal,cow,herd)){
   let step=p
   while(step.prev&&!clear(cow,step,cow,herd))step=step.prev
   return step
  }
  for(const [dx,dz] of [[-1,0],[0,-1],[1,0],[0,1]]){
   const i=p.i+dx,j=p.j+dz,k=i+64*j
   if(seen.has(k))continue
   seen.add(k)
   const q={x:cow.x+.16*i,z:cow.z+.16*j,i,j,prev:p}
   if(clear(p,q,cow,herd))queue.push(q)
  }
 }
}
function feed(a,herd){
 const rand=a.rand
 const reach=.95+rand()*3.5
 for(let i=0;i<32;i++){
  const p={x:8.37+rand()*4.42,z:-7.77+rand()*2.66}
  const d=distance(a,p)
  if(d>.62&&d<reach&&clear(a,p,a,herd))return p
 }
}

export function pasture(generator){
 const cows=initial.map(([x,z,yaw],i)=>{
  const rand=generator(119,i)
  const stall=stable.left+stable.bay*(i+.5)
  return {x,z,yaw,rand,bedtime:18.67+i*.135+rand()*.12,wake:6+i*.146+rand()*.1,
   bed:{x:stall,z:bedZ},gate:{x:stall,z:gateZ},exit:{x:stall,z:-7.54},outside:true,
   target:i===0?{x:10.05,z:-5.45}:null,speed:.26,wait:i*1.37,night:false,rest:0,graze:0,walk:0,stride:0}
 })
 function step(a,dt,hour){
  const night=hour>=a.bedtime||hour<a.wake
  if(night!==a.night){
   a.night=night;a.wait=0;a.target=null
   a.outside=!night&&a.z>=-7.77
  }
  const sleep=night&&distance(a,a.bed)<.025
  if(sleep){
   a.target=null
   const turn=-Math.PI/2-a.yaw
   a.yaw+=clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-dt*2,dt*2)
  }
  if(!night&&!a.outside&&a.z>=-7.59)a.outside=true
  a.rest=clamp(a.rest+(sleep?.66:-.87)*dt,0,1)
  let speed=0
  if(!sleep&&!a.rest){
   a.wait-=dt
   if(!a.target&&a.wait<=0){
    a.target=night?shelter(a,cows):a.outside?feed(a,cows):a.exit
    a.speed=(night||!a.outside?.385:.15)+a.rand()*.12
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
     a.wait=night||!a.outside?.1:d<.024?3.8+a.rand()*6:a.rand()*1.2
     speed=0
    }else{a.x=x;a.z=z}
   }
  }
  a.walk+=(Number(speed>.03)-a.walk)*dt*6
  a.stride+=speed*dt*33
  a.graze=clamp(a.graze+(!night&&!a.target&&a.wait>.6?1.4:-2)*dt,0,1)
 }
 let last,previous,assigned=false
 return (time,t)=>{
  const now=(14+time/HOUR)%24
  // Resume a late-night save or a test clock jump in the appropriate place.
  if(last==null||t<last||Math.abs(time-(previous??time)-(t-last))>10){
   const asleep=now>=21.5||now<6
   assigned=false
   for(const [i,a] of cows.entries()){
    const [x,z,yaw]=initial[i]
    if(asleep)Object.assign(a,a.bed,{yaw:-Math.PI/2,night:true,outside:false,rest:1,walk:0,graze:0,target:null})
    else if(last!=null)Object.assign(a,{x,z,yaw,night:false,outside:true,rest:0,walk:0,graze:0,target:null,wait:i*1.37})
   }
  }
  previous=time
  // Small integration steps keep hooves and collision checks independent of FPS.
  let elapsed=clamp(t-(last??t),0,10)
  last=t
  while(elapsed>0){
   const dt=Math.min(.05,elapsed)
   const hour=(14+(time-elapsed)/HOUR+24)%24
   // Reserve the bays from left to right before calling the herd. Approaches
   // stay in the same order even after days of independent grazing.
   if(hour>=18.5&&!assigned){
    for(const [i,a] of [...cows].sort((a,b)=>a.x-b.x).entries()){
     a.bed.x=a.gate.x=a.exit.x=stable.left+stable.bay*(i+.5)
     a.wait=12;a.target=null
    }
    assigned=true
   }else if(hour<18.5)assigned=false
   for(const cow of cows)step(cow,dt,hour)
   elapsed-=dt
  }
  return cows
 }
}
