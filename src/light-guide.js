import {constellation,lights} from './lumen.js'

export const lightPortrait=i=>`<span class="pipeBot swarm" aria-hidden="true"><canvas data-light="${i}"></canvas></span>`
export const lightIcon=i=>`<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="${lights[i].glyph}"/></svg>`

function surface(canvas,small){
 const ctx=canvas.getContext('2d'),swarm=constellation(+canvas.dataset.light,small)
 const size=small?220:530
 let last=null,time=0,anchor
 function frame(now,x=0,y=0,pulse=0){
  const dt=last===null?0:Math.min(.27,(now-last)/1000)
  time+=dt;last=now
  const w=canvas.parentElement.offsetWidth
  const ratio=Math.min(2,devicePixelRatio)*w/200
  const pixels=Math.max(1,Math.round(size*ratio))
  if(canvas.width!==pixels){canvas.width=pixels;canvas.height=pixels}
  if(!small){
   // The canvas moves with the guide. Rebase the springs to keep each
   // fragment at its previous screen position before it chases the light.
   const rect=canvas.parentElement.getBoundingClientRect()
   const next={x:rect.x+rect.width/2,y:rect.y+rect.height/2}
   if(anchor&&(anchor.x!==next.x||anchor.y!==next.y)){
    for(const p of swarm.trail.points){
     p.x+=(anchor.x-next.x)*200/w
     p.y+=(anchor.y-next.y)*200/w
    }
   }
   anchor=next
  }
  swarm.trail.step(x,y,dt)
  const first=swarm.trail.points[0]
  // Fit the full curved wake even when a finger crosses the whole screen.
  let left=first.x,right=first.x,top=first.y,bottom=first.y
  for(const p of swarm.trail.points){
   left=Math.min(left,p.x);right=Math.max(right,p.x)
   top=Math.min(top,p.y);bottom=Math.max(bottom,p.y)
  }
  const cx=.5*(left+right),cy=.5*(top+bottom)
  const extent=small?size:Math.max(size,Math.max(right-left,bottom-top)+285)
  if(!small)canvas.style.transform='translate('+cx*w/200+'px,'+cy*w/200+'px) scale('+extent/size+')'
  ctx.resetTransform();ctx.clearRect(0,0,pixels,pixels)
  const scale=pixels/extent
  ctx.setTransform(scale,0,0,scale,pixels/2-cx*scale,pixels/2-cy*scale)
  swarm.draw(ctx,time,pulse)
 }
 return {reset(x,y){anchor=null;swarm.trail.reset(x,y)},frame}
}

export function lightGuide(host){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let portrait,actor,drag=null,previous=0,started=0,lastMove=0,anchored=false
 let previews=[],lastPaint=0
 function mount(){
  portrait=host.querySelector('.swarm')
  actor=null;drag=null
  if(!portrait)return
  portrait.onpointerdown=e=>{
   if(reduced.matches||e.button!==0)return
   portrait.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,x:0,y:0}
   lastMove=performance.now()
  }
  portrait.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   const rect=portrait.getBoundingClientRect(),scale=200/rect.width
   drag.x=(e.clientX-rect.left)*scale-100
   drag.y=(e.clientY-rect.top)*scale-100
  }
  portrait.onlostpointercapture=portrait.onpointercancel=portrait.onpointerup=e=>{
   if(e.pointerId!==drag?.id)return
   drag=null;lastMove=performance.now()
  }
 }
 function arrive(fresh){
  if(!portrait)return
  const now=performance.now()
  drag=null
  actor??=surface(portrait.firstChild,false)
  anchored=host.dataset.mood==='guide'&&!host.querySelector('#spotlight').hidden
  started=now;lastMove=now;previous=now
  if(fresh||reduced.matches)actor.reset(reduced.matches?0:-153,reduced.matches?0:79)
  actor.frame(now)
 }
 function preview(){
  previews=[...document.querySelectorAll('#wardrobe canvas')].map(canvas=>{
   const item=surface(canvas,true)
   item.frame(performance.now())
   return {item,button:canvas.closest('button')}
  })
 }
 function paint(now){
  if(previews.length&&!previews[0].button.isConnected)previews=[]
  if(reduced.matches)return
  if(previews.length&&now-lastPaint>42){
   lastPaint=now
   for(const {item,button} of previews)if(button.matches(':hover,[aria-pressed=true]'))item.frame(now)
  }
  if(!actor||host.hidden||now-previous<12)return
  previous=now
  const elapsed=(now-started)/1000,sinceMove=(now-lastMove)/1000
  const beat=Math.exp(-elapsed*3.4)*(.6+.4*Math.cos(elapsed*43))
  const t=now/1000
  const idle=sinceMove%6.8
  // Occasional quick, asymmetric sweeps let the wake catch up and regroup.
  const dip=anchored?0:Math.exp(-(((idle-4.8)/.29)**2))
  const dart=anchored?0:Math.exp(-(((elapsed-.19)/.14)**2))
  const x=drag?.x??(13*Math.sin(t*1.36)+7*Math.cos(t*.67)-79*dip-49*dart)
  const y=drag?.y??(12*Math.sin(t*1.76)+5*Math.sin(t*2.13)+53*dart-56*dip)
  actor.frame(now,x,y,beat)
 }
 mount()
 return {mount,arrive,preview,paint}
}
