// Positions live in screen pixels. Rotate the pair towards the free space,
// keeping the highlighted control outside both rectangles.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export function guidePose(w,h,cardW,cardH,size,target){
 const pad=12,gap=13,r=size/2
 const tx=target?(target.left+target.right)/2:w/2,ty=target?(target.top+target.bottom)/2:h/2
 const left=target&&tx>w/2,above=target&&ty>h/2
 const space=target?(left?target.left:w-target.right)-18:w-pad
 const row=space>=size+gap+cardW+pad
 let x,y,bx,by,side,tail
 if(row){
  x=target?(left?target.left-18-r:target.right+18+r):(w-cardW-gap)/2
  y=clamp(ty,pad+r,h-pad-r)
  bx=x+(left?-r-gap-cardW:r+gap)
  by=clamp(y-cardH/2,pad,h-pad-cardH)
  tail=clamp(y-by,24,cardH-24)
  side=left?'right':'left'
 }else{
  x=clamp(tx,pad+r,w-pad-r)
  y=target?(above?target.top-18-r:target.bottom+18+r):(h-cardH-gap)/2
  by=clamp(y+(above?-r-gap-cardH:r+gap),pad,h-pad-cardH)
  bx=clamp(x-cardW/2,pad,w-pad-cardW)
  const tight=target&&Math.abs(y-(by+cardH/2))<r+cardH/2+gap
  if(tight&&cardW+gap+size+2*pad<=w){
   x=clamp(tx,pad+r+(left?gap+cardW:0),w-pad-r-(left?0:gap+cardW))
   bx=left?x-r-gap-cardW:x+r+gap
   y=clamp(y,pad+r,h-pad-r)
   side=left?'right':'left'
   tail=clamp(y-by,24,cardH-24)
  }else{
   // Narrow portrait screens have room beside the button, but not
   // beside the bubble. Slide Pipê sideways and keep the bubble stacked.
   if(tight){
    x=clamp(left?target.left-18-r:target.right+18+r,pad+r,w-pad-r)
    y=above?by+cardH+gap+r:by-gap-r
   }
   tail=clamp(x-bx,24,cardW-24)
   side=above?'bottom':'top'
  }
 }
 return {x,y,bx,by,side,tail}
}

export function guideFlight(host,card){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let pose,flight,bot
 function draw(next,arc=0){
  pose=next
  bot.style.transform='translate3d('+pose.x+'px,'+pose.y+'px,0) translate(-50%,-50%)'
  card.style.transform='translate3d('+pose.bx+'px,'+pose.by+'px,0) scale('+(1-.14*arc)+')'
  card.style.opacity=1-.25*arc
 }
 function position(target,animate){
  bot=host.querySelector('.pipeBot')
  const w=host.clientWidth,h=host.clientHeight
  const end=guidePose(w,h,card.offsetWidth,card.offsetHeight,bot.offsetWidth,target)
  card.dataset.side=end.side
  card.style.setProperty('--tail',end.tail+'px')
  flight=null
  if(!pose||!animate||reduced.matches){draw(end);return}
  const distance=Math.hypot(pose.x-end.x,pose.y-end.y)
  const duration=clamp(260+.57*distance,290,820)
  const bend=(pose.y+end.y<h?1:-1)*Math.min(.23*Math.abs(pose.x-end.x),.22*h)
  flight={from:pose,end,start:performance.now(),duration,bend}
 }
 function paint(now){
  if(!flight)return
  const {from,end,start,duration,bend}=flight
  const t=clamp((now-start)/duration,0,1)
  if(t===1||reduced.matches){draw(end);flight=null;return}
  const u=t*t*(3-2*t),arc=4*u*(1-u)
  const lerp=k=>from[k]+(end[k]-from[k])*u
  draw({x:lerp('x'),y:lerp('y')+bend*arc,bx:lerp('bx'),by:lerp('by')},arc)
 }
 return {position,paint}
}
