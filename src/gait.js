import * as T from 'three'

// A step travels 0.14 model units. During stance the foot moves backward
// exactly as fast as the hips move forward. The other foot clears the pavement.
export const stride=.28
export function gait(phase,amount=1,sign=false){
 const joints=[],t=phase-Math.floor(phase)
 const lift=.009*Math.sin(2*Math.PI*t)**2*amount
 for(const side of [-1,1]){
  const u=(t+(side>0?.5:0))%1
  const swing=Math.max(0,u*2-1)
  const ahead=amount*stride*(u<.5?.25-u:(.5*swing*swing*(3-2*swing)-.25))
  const ankle=.014+.031*amount*Math.sin(swing*Math.PI)
  const hip=.119+lift
  const a=Math.atan2(ahead,hip-ankle)
  const bend=Math.acos(Math.min(1,Math.hypot(hip-ankle,ahead)/.128))
  const kneeZ=.064*Math.sin(a+bend),kneeY=hip-.064*Math.cos(a+bend)
  const arm=sign&&side>0?1.12:-ahead*6.8
  function limb(x,y,z,h,k,w,d){
   const m=new T.Matrix4().makeRotationX(-k)
   m.scale(new T.Vector3(w,h,d))
   m.setPosition(side*x,y,z)
   joints.push(m)
  }
  limb(.072,.233+lift-.046*Math.cos(arm),.046*Math.sin(arm),.094,arm,.036,.052)
  limb(.077,.233+lift-.111*Math.cos(arm),.111*Math.sin(arm)+.008,.048,arm,.033,.041)
  limb(.033,(hip+kneeY)/2,kneeZ/2,.071,a+bend,.044,.05)
  limb(.033,(ankle+kneeY)/2,(ahead+kneeZ)/2,.069,a-bend,.041,.048)
  limb(.033,ankle,ahead+.009,.027,0,.047,.071)
 }
 return {lift,joints}
}

// Slow down before reversing at the corner and turn during the pause.
export function sidewalkPose(route,time){
 const {speed,length,offset,start,vertical,scale,axis}=route
 const duration=length/speed+.32,half=.23
 const cycle=(time+offset*duration)%(2*duration)
 const back=cycle>=duration,t=cycle%duration
 const edge=Math.min(t,duration-t)
 const v=Math.min(1,edge/(half*2))
 const ramp=edge<half*2?edge*v/2:edge-half
 const d=length*ramp/(duration-2*half)
 const along=start+((t>duration*.5)!==back?length-d:d)
 const turn=T.MathUtils.smoothstep(t,duration-half,duration+half)+T.MathUtils.smoothstep(t,-half,half)-1
 const angle=(vertical?0:Math.PI/2)+Math.PI*((back?1:0)+turn)
 const distance=length*((back?1:0)+(t>duration*.5?1:0))+(t>duration*.5?-d:d)
 return {x:vertical?axis:along,z:vertical?along:axis,angle,amount:v,phase:distance/(stride*scale)}
}
