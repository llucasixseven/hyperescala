// Remember where the player opened each dialog, even after its button
// disappears. Updating an existing panel keeps its original anchor.
export function panelMotion(panel,overlay,phone){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let pointer,origin,entry,fade,token=0
 document.addEventListener('pointerdown',e=>{pointer={x:e.clientX,y:e.clientY}},true)
 document.addEventListener('keydown',()=>{pointer=null},true)
 const middle=()=>({x:innerWidth/2,y:innerHeight/2})
 const center=el=>{
  const r=el.getBoundingClientRect()
  return {x:r.left+r.width/2,y:r.top+r.height/2}
 }
 function offset(at){
  const c=center(panel)
  return `translate(${at.x-c.x}px,${at.y-c.y}px)`
 }
 function pocket(){
  const icon=phone.getBoundingClientRect(),body=panel.getBoundingClientRect()
  return offset(center(phone))+' scale('+icon.width/body.width+','+icon.height/body.height+')'
 }
 // Animate only the backdrop. Fading the overlay also fades its children.
 function shade(open,duration){
  const clear={backgroundColor:'transparent',backdropFilter:'blur(0px)'}
  const dim={backgroundColor:'#0a172b85',backdropFilter:'blur(5px)'}
  return overlay.animate(open?[clear,dim]:[dim,clear],{duration,fill:'forwards'})
 }
 function stop(){
  entry?.cancel();fade?.cancel()
  panel.inert=false
  return ++token
 }
 function show(id,same){
  if(same)return
  const key=stop(),paper=id==='paper',handset=id==='phone'
  phone.classList.toggle('inHand',handset)
  origin=paper?middle():id==='phone'?center(phone):pointer||middle()
  const at=origin
  pointer=null
  queueMicrotask(()=>{
   if(key!==token||reduced.matches||id==='land')return
   if(handset){
    entry=panel.animate([{transform:pocket()},{transform:'none'}],
     {duration:310,easing:'cubic-bezier(.2,.74,.26,1)'})
    fade=shade(true,285)
    return
   }
   const target=paper?'rotate(-2.2deg)':'none'
   const frames=paper?[
    {transform:'scale(.042) rotate(13deg)',opacity:0},
    {transform:'scale(.51) rotate(-9deg)',opacity:1,offset:.46},
    {transform:'scale(1.028) rotate(-2deg)',offset:.87},
    {transform:target}
   ]:[
    {transform:offset(at)+' scale(.045)',opacity:0},
    {transform:'scale(1.018)',opacity:1,offset:.8},
    {transform:target}
   ]
   entry=panel.animate(frames,{duration:paper?520:259,easing:paper?'cubic-bezier(.27,.08,.33,1)':'cubic-bezier(.22,.67,.25,1)'})
   fade=overlay.animate([{opacity:0},{opacity:1}],{duration:145})
   if(paper)entry.onfinish=()=>{
    if(key===token)document.body.animate(['translate(0)','translate(2px,4px)','translate(-3px,-2px)','translate(1px,1px)','translate(0)'].map(transform=>({transform})),185)
   }
  })
 }
 function hide(toPhone=false){
  const handset=phone.classList.contains('inHand')
  const from=handset?getComputedStyle(panel).transform:''
  const key=stop()
  if(overlay.hidden||reduced.matches||panel.dataset.area==='land'){
   overlay.hidden=true;phone.classList.remove('inHand');return
  }
  if(handset){
   panel.inert=true
   entry=panel.animate([{transform:from},{transform:pocket()}],
    {duration:295,easing:'cubic-bezier(.57,.04,.32,1)',fill:'forwards'})
   fade=shade(false,295)
   entry.onfinish=()=>{
    if(key!==token)return
    overlay.hidden=true;panel.inert=false
    phone.classList.remove('inHand')
   }
   return
  }
  const at=toPhone?center(phone):origin||middle(),duration=toPhone?285:165
  panel.inert=true
  entry=panel.animate([{transform:getComputedStyle(panel).transform},{transform:offset(at)+' scale(.03) rotate('+(toPhone?'16':'0')+'deg)',opacity:.25}],
   {duration,easing:'cubic-bezier(.54,.02,.86,.62)',fill:'forwards'})
  fade=overlay.animate([{opacity:1},{opacity:0}],{duration,fill:'forwards',easing:'ease-in'})
  entry.onfinish=()=>{
   if(key!==token)return
   overlay.hidden=true;panel.inert=false
   if(toPhone)phone.animate([{transform:'none'},{transform:'translateX(8px) rotate(9deg) scale(.94)'},{transform:'translateX(-3px) rotate(-4deg)'},{transform:'none'}],305)
  }
 }
 return {show,hide}
}
