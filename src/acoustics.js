import {stream,halfWidth,fishingX,fishingZ,quayX,quayZ} from './river.js'
import {sources,park} from './land.js'
import {riverStatus,swimmingSpots,fishing,PROTEST_MIN} from './systems.js'

const unit=n=>Math.max(0,Math.min(1,n))
// Group nearby sources into fixed stereo buses, regardless of city population.
// Angle is the camera's actual azimuth, not a fixed world-space left/right axis.
export function landscapeMix(s,{x,z,zoom,angle,span},cars,people,crowd){
 const cos=Math.cos(angle),sin=Math.sin(angle)
 const close=unit((zoom-.12)/2.65)**.76
 const mix={}
 function add(bus,px,pz,strength,range,rate=1){
  const dx=px-x,dz=pz-z,d=Math.hypot(dx,dz)
  const gain=strength*unit(1-d/range)**1.6
  if(!gain)return
  const layer=mix[bus]??={gain:0,pan:0,rate:0}
  layer.gain+=gain
  layer.pan+=gain*Math.max(-.9,Math.min(.9,(dx*cos-dz*sin)*zoom*1.9/span))
  layer.rate+=gain*rate
 }
 const level=s.river*.01,cx=stream(z),width=halfWidth(z)*(.59+.41*level)
 add('river',Math.max(cx-width,Math.min(x,cx+width)),z,Math.sqrt(level),9,.92+.1*level)
 for(const [i,lake] of sources.entries()){
  const fullness=s.land.stock[i]/100
  const dx=x-lake.x,dz=z-lake.z
  const scale=Math.max(1,Math.hypot(dx/(lake.rx||1.6),dz/(lake.rz||1.6)))
  add('river',lake.x+dx/scale,lake.z+dz/scale,.46*fullness,5,.76)
  if(lake===park)add('river',lake.x-1.3,lake.z-5,1.25*fullness,9,1.34)
 }
 for(const car of cars){
  const {x,z}=car.position,v=car.userData.speed/1.15
  add('motor',x,z,.37+.77*v,5.4,.72+.38*v)
 }
 for(const pos of people)add('people',pos.x,pos.z,.28,4.7)
 const {open,count}=riverStatus(s)
 swimmingSpots.forEach(({z},i)=>{if(open[i])add('people',stream(z),z,.82,5.4)})
 if(count>=2)add('people',quayX-1.7,quayZ,1.27,6)
 const stage=fishing(s).stage
 if(stage<2)add('people',fishingX+1.2,fishingZ,stage?.2:.55,4)
 else if(s.anger>=PROTEST_MIN)add('march',fishingX,fishingZ,.48,4)
 for(const [p,group] of crowd){
  const {x,z}=group.position
  add('march',x,z,.58+.052*group.children.length,p.large?10:7,p.large?.93:1.08)
 }
 for(const [key,a] of Object.entries(mix)){
  a.pan/=a.gain;a.rate/=a.gain
  a.gain=Math.min(1.18,a.gain)*(.045+.955*close)
  a.cutoff=850+close*7900
  if(key==='march')a.gain*=1.38
 }
 return mix
}
