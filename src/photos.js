import {fishingX,fishingZ,stream,quayX,quayZ} from './river.js'
import {park} from './land.js'
import {pathPoint} from './navigation.js'
import {weather,swimmingSpots} from './systems.js'

function shot(s,tag){
 const beach=swimmingSpots[0].z
 const tile=type=>Object.values(s.tiles).find(a=>a.t===type)
 const building=(type,width,y)=>{const a=tile(type)||tile(0)||tile(1);return [a?.x||0,a?.z||0,width,y,.64,.47]}
 const p=s.march[0],front=p?.path?pathPoint(p.path,p.progress):p?.origin
 const local=[43,-1,6.1,.76,-1.22,.42]
 switch(tag){
  case 'heat':case 'FA':return [2,-11.3,18,.4,.33,.67]
  case 'VR':case 'public':return front?[front.x,front.z,2.94,.24,(front.angle||0)+.52,.38]:[47.4,-1,5.8,.61,.46,.41]
  case 'PE':return [fishingX+.71,fishingZ,4.22,.16,.88,.48]
  case 'CA':return [quayX-1.67,quayZ,7,.33,-.87,.61]
  case 'RI':return [stream(beach)-.49,beach,5.1,.12,.68,.57]
  case 'NL':return building(tile(2)&&!tile(1)?2:1,3.17,.7)
  case 'planet':return tile(1)?building(1,4.18,.91):[16.7,2,6,.6]
  case 'LI':return building(tile(7)?7:0,2.55,.51)
  case 'GP':return tile(9)?building(9,2.86,.51):[32.2,-4,4.46,.24,.65,.46]
  case 'AP':return [29,-1,4.55,.49,1.01,.5]
  case 'DB':return [29,-12.2,4.49,.52,.39,.41]
  case 'BM':return [43,-7,4.9,.45,.44,.46]
  case 'PS':return [park.x,park.z-2.5,22,1,.21,.49]
  case 'ML':return [18,11.6,9,.5]
  case 'FO':return local
  default:return [stream(beach),beach,6.3,.16,.52,.61]
 }
}
export function issuePhoto(world,s,issue){
 if(!issue.photo)issue.photo=world.photo(s,...shot(s,issue.kind))
 return /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(issue.photo)?issue.photo:''
}
export function media(tag,label=''){
 return `<figure class="clip" data-shot="${tag}"><img alt="${label}" />${label?'':'<span>Vale do Ipê</span>'}</figure>`
}
// Separate droplets move across the photo behind the temperature label.
function shower(node){
 const canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 node.append(canvas)
 const ctx=canvas.getContext('2d'),w=360,h=172
 canvas.width=w*2;canvas.height=h*2
 ctx.scale(2,2);ctx.lineCap='round';ctx.strokeStyle='#e0faff'
 function spawn(d,initial=false){
  const depth=Math.random()
  d.x=Math.random()*(w+42)
  d.y=initial?Math.random()*h:-10-Math.random()*25
  d.v=136+depth*145+Math.random()*51
  d.wind=.08+Math.random()*.15
  d.size=2+depth*4.4+Math.random()*1.7
  d.alpha=.26+Math.random()*.37
  d.width=.52+depth*.67
  return d
 }
 const drops=Array.from({length:83},()=>spawn({},true))
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 let last=performance.now(),frame
 function paint(t){
  if(!canvas.isConnected)return
  const dt=Math.max(0,Math.min(.06,(t-last)/1000))
  last=t
  ctx.clearRect(0,0,w,h)
  for(const d of drops){
   const slope=d.wind+.055*Math.sin(.0017*t+d.x*.006)
   d.y+=d.v*dt;d.x-=d.v*dt*slope
   if(d.y>h+10||d.x<0)spawn(d)
   ctx.globalAlpha=d.alpha;ctx.lineWidth=d.width
   ctx.beginPath();ctx.moveTo(d.x,d.y);ctx.lineTo(d.x+slope*d.size,d.y-d.size);ctx.stroke()
  }
  if(!still)frame=requestAnimationFrame(paint)
 }
 paint(last)
 return ()=>cancelAnimationFrame(frame)
}

// Only photograph stories the reader is about to see. This avoids a burst
// of WebGL readbacks on opening the phone, particularly on mobile devices.
export function illustrate(world,s,scroll){
 const w=weather(s.time)
 let stopRain
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   const node=entry.target
   if(!entry.isIntersecting||!node.isConnected)continue
   observer.unobserve(node)
   const tag=node.dataset.shot
   const photo=node.querySelector('img')
   if(tag==='weather'){
    const rain=w.name==='Chuva',hot=w.temp>=36
    node.classList.add(rain?'shower':hot?'hot':'bright')
    photo.src=world.photo(s,...shot(s,hot?'heat':'weather'))
    if(rain)stopRain=shower(node)
    node.insertAdjacentHTML('beforeend',`<div class="forecast"><i style="--heat:${Math.max(7,Math.min(100,(w.temp-10)*3))}%"></i><div><b>${w.temp}°</b>${w.name}</div></div>`)
   }else photo.src=world.photo(s,...shot(s,tag))
   node.classList.add('loaded')
  }
 },{root:scroll,rootMargin:'90px'})
 for(const node of scroll.querySelectorAll('.clip'))observer.observe(node)
 return ()=>{observer.disconnect();stopRain?.()}
}
