import {properties,cleared,adjacent,sources,parkIndex,districts,lakeAt,deed,route,landQuote,museum,park} from './land.js'
import {shores} from './ponds.js'
import {cash} from './money.js'

const $=id=>document.getElementById(id)
const mint='#bdff67',ice='#a3f4ff'
export const sheet=`<canvas id="townMap" aria-label="Planta de lotes. Arraste e aproxime com a roda ou dois dedos."></canvas>
 <section class="sheetTitle"><small>VALE DO IPÊ</small><strong>Terrenos</strong><div id="planInfo"></div></section>
 <div class="sheetTools"><button id="allLots">Cidade inteira</button><button id="goCampus">Campus</button><button id="openFence">Gradil</button></div>
 <div class="planLegend"><span>Área liberada</span><span>Lote vizinho</span></div>
 <section id="parcelInfo" hidden></section>`

// All linework uses the same world units as the deeds. Only the labels and
// line thicknesses stay in screen pixels when the camera moves.
export function cadastre(s,world,actions,index){
 const plan=world.survey,canvas=$('townMap'),ctx=canvas.getContext('2d')
 const info=$('parcelInfo'),areas=properties.map((p,i)=>({
  p,number:String(i+1).padStart(3,'0'),owned:cleared(s,p),near:!p.civic&&adjacent(s,p)
 }))
 let path=[],lake=-1,selected,hover,avoid=false,previous='',w,h,ratio
 const hits=[]
 const label=p=>p.name||({trees:'Mata',house:'Residência',home:'Casa de família',shop:'Comércio',museum:'Museu da Lagoa'})[p.kind]||'Terreno'
 $('planInfo').textContent=areas.length+' lotes · '+cash(s.cash)
 const invalidate=()=>{previous=''}
 function clear(){
  selected=null;lake=-1;path=[];info.hidden=true;invalidate()
 }
 function showParcel(p){
  clear()
  selected=p
  plan.center(p.cx,p.cz,Math.max(13,2.05*Math.max(p.w,p.d)))
  const own=cleared(s,p),n=areas.find(a=>a.p===p).number
  const text=own?'Área liberada':s.land.plots[p.k]?'Em obras':p.civic?'Área pública':p.kind==='home'?'Negociação':adjacent(s,p)?cash(landQuote(s,p).cost):'Fora do perímetro'
  info.innerHTML=`<small>LOTE ${n} · ${p.w} × ${p.d}</small><strong>${label(p)}</strong><span>${text}</span>
   <button id="checkLot" class="primary">${own?'Ver no vale':p.kind==='hall'?'Entrar na prefeitura':'Consultar terreno'} ›</button>`
  info.hidden=false
  $('checkLot').onclick=()=>own?actions.focus(p.cx,p.cz,Math.min(1.4,8/Math.max(p.w,p.d))):actions.parcel(p)
 }
 function showWater(i){
  clear()
  lake=i
  const a=sources[i],big=i===parkIndex
  path=route(s,i,avoid)
  const active=s.land.taps[i],ready=big&&!active&&!path.length
  const total=path.reduce((sum,p)=>sum+(s.land.plots[p.root]||p.kind==='home'?0:landQuote(s,p).cost),0)
  const detour=i===2&&!active&&!s.land.plots[museum.k]&&route(s,i).includes(museum)
  const status=active?'Conectada · '+Math.ceil(s.land.stock[i])+'%':!path.length?'Margem liberada':
   path.length+(path.length===1?' lote':' lotes')+' · '+cash(total)
  info.innerHTML=`<small>${big?'RESERVA 5×':'FONTE DE ÁGUA'}</small><strong>${a.name}</strong><span>${status}</span>
   ${big&&!active?`<span>Bomba · ${cash(park.price)} · +${park.revolt} de revolta</span>`:''}
   ${detour?`<button id="detour">${avoid?'Passar pelo museu':'Contornar o museu'}</button>`:''}
   ${path.length||ready?`<button id="nextLot" class="primary">${ready?'Avaliar captação':'Próximo lote ›'}</button>`:''}
   <button id="seeLake">${big?'Ver cachoeira':'Ver no vale'}</button>`
  info.hidden=false
  if(detour)$('detour').onclick=()=>{avoid=!avoid;showWater(i)}
  if($('nextLot'))$('nextLot').onclick=()=>ready?actions.intake():actions.parcel(path[0])
  $('seeLake').onclick=()=>actions.focus(a.x,a.z-(big?1:0),big?world.parkZoom():.82)
  if(path.length){
   const xs=[a.x,...path.map(p=>p.cx)],zs=[a.z,...path.map(p=>p.cz)]
   const x=Math.min(...xs),z=Math.min(...zs),dx=Math.max(...xs)-x,dz=Math.max(...zs)-z
   plan.center(x+dx*.5,z+dz*.5,Math.max(dx,dz)+24)
  }else plan.center(a.x,a.z,big?36:17)
 }
 $('allLots').onclick=()=>{clear();plan.all()}
 $('goCampus').onclick=actions.home
 $('openFence').onclick=actions.fence
 plan.open()
 if(Number.isInteger(index)){avoid=actions.preserve;showWater(index)}

 function hit(x,y){
  const a=plan.ground(x,y)
  if(!a)return
  const i=lakeAt(a.x,a.z)
  if(i>=0)return i
  const lot=districts[Math.round(a.x)+','+Math.round(a.z)]
  if(lot)return deed(lot)
  return hits.find(r=>Math.abs(x-r.x)<r.width/2&&Math.abs(y-r.y)<12)?.target
 }
 const fingers=new Map()
 let moved
 const span=()=>{const [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)||1}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  moved=fingers.size>1
 }
 canvas.onpointermove=e=>{
  const before=fingers.get(e.pointerId)
  if(!before){
   const p=hit(e.clientX,e.clientY)
   if(hover!==p){hover=p;invalidate();canvas.style.cursor=p!=null?'pointer':'grab'}
   return
  }
  const dx=e.clientX-before.x,dy=e.clientY-before.y
  if(!moved&&Math.hypot(dx,dy)<5)return
  moved=true
  const old=fingers.size===2?span():0
  before.x=e.clientX;before.y=e.clientY
  if(old){
   const [a,b]=fingers.values()
   plan.move(dx/2,dy/2)
   plan.zoom(span()/old,(a.x+b.x)/2,(a.y+b.y)/2)
  }else plan.move(dx,dy)
 }
 canvas.onpointerup=e=>{
  fingers.delete(e.pointerId)
  if(moved||plan.progress<.9)return
  const target=hit(e.clientX,e.clientY)
  if(Number.isInteger(target))showWater(target)
  else if(target)showParcel(target)
  else clear()
 }
 canvas.onpointercancel=e=>fingers.delete(e.pointerId)
 canvas.onpointerleave=()=>{hover=null;invalidate()}
 canvas.onwheel=e=>{e.preventDefault();plan.zoom(Math.exp(-e.deltaY*.0019),e.clientX,e.clientY)}
 function paint(){
  const [left,top]=world.project(0,0,0),unit=world.project(1,0,0)[0]-left
  const signature=[left,top,unit,canvas.clientWidth,canvas.clientHeight].join()
  if(signature===previous)return
  previous=signature
  if(w!==canvas.clientWidth||h!==canvas.clientHeight){
   w=canvas.clientWidth;h=canvas.clientHeight;ratio=Math.min(devicePixelRatio,2)
   canvas.width=w*ratio;canvas.height=h*ratio
   ctx.setTransform(ratio,0,0,ratio,0,0)
  }
  ctx.clearRect(0,0,w,h);hits.length=0
  const alpha=Math.max(0,(plan.progress-.8)*5)
  ctx.fillStyle=`rgba(3,28,49,${.66*plan.progress})`;ctx.fillRect(0,0,w,h)
  if(alpha<=0)return
  ctx.save();ctx.globalAlpha=Math.min(1,alpha)
  const X=x=>left+x*unit,Y=z=>top+z*unit
  const size=unit<8?5:unit<21?2:1,step=size*unit
  ctx.beginPath()
  for(let x=left%step;x<w;x+=step){ctx.moveTo(x,0);ctx.lineTo(x,h)}
  for(let y=top%step;y<h;y+=step){ctx.moveTo(0,y);ctx.lineTo(w,y)}
  ctx.strokeStyle='#94e6ff18';ctx.lineWidth=.75;ctx.stroke()
  const tag=(a,b,text,tone,target)=>{
   if(a<0||a>w||b<0||b>h)return
   ctx.font='bold '+(h<530?10:12)+'px Inter, sans-serif'
   const width=ctx.measureText(text).width+16
   if(hits.some(r=>Math.abs(a-r.x)<(r.width+width)*.5+4&&Math.abs(b-r.y)<24))return
   ctx.fillStyle='#061f32eb'
   ctx.beginPath();ctx.roundRect(a-width/2,b-10,width,20,6);ctx.fill()
   ctx.fillStyle=tone;ctx.fillText(text,a,b)
   hits.push({x:a,y:b,width,target})
  }
  ctx.textAlign='center';ctx.textBaseline='middle'
  const dash=unit<7?[2,2]:unit<16?[4,3]:[7,4]
  for(const {p,number,owned,near} of areas){
   const x=X(p.cx-p.w/2),y=Y(p.cz-p.d/2),dx=unit*p.w,dy=unit*p.d
   if(x>w||y>h||x+dx<0||y+dy<0)continue
   const active=p===selected||p===hover
   ctx.fillStyle=active?'#fff5':owned?'#baff5c5e':near?'#6de6ff36':p.civic?'#80aab22a':'#0a42631a'
   ctx.fillRect(x,y,dx,dy)
   ctx.lineWidth=active?2:owned?1.7:near?1.35:.84
   ctx.strokeStyle=active?'white':owned?mint:near?ice:'#e1f3ffaa'
   ctx.setLineDash(active?[]:dash)
   const gap=unit>14?1.9:.75
   ctx.strokeRect(x+gap,y+gap,dx-2*gap,dy-2*gap)
   if(unit>10&&dx>56&&dy>39&&p.kind!=='campus'){
    ctx.fillStyle='#daf3ffda';ctx.font='600 10px monospace'
    ctx.fillText(number,x+18,y+12)
   }
  }
  ctx.setLineDash([])
  if(path.length){
   ctx.beginPath()
   for(const p of path)ctx.lineTo(X(p.cx),Y(p.cz))
   ctx.lineTo(X(sources[lake].x),Y(sources[lake].z))
   ctx.strokeStyle='#ffd27a';ctx.lineWidth=2;ctx.stroke()
   for(const p of path){
    ctx.fillStyle='#fff2b7';ctx.beginPath();ctx.arc(X(p.cx),Y(p.cz),4,0,2*Math.PI);ctx.fill()
   }
  }
  for(const [i,a] of sources.entries()){
   ctx.beginPath()
   if(i===parkIndex)ctx.ellipse(X(a.x),Y(a.z),a.rx*unit,a.rz*unit,0,0,Math.PI*2)
   else for(const v of shores[i])ctx.lineTo(X(a.x+v.x),Y(a.z+v.z))
   ctx.closePath()
   ctx.strokeStyle=i===lake?'#ffe197':ice;ctx.lineWidth=1.6;ctx.stroke()
   ctx.fillStyle='#21d3ec4d';ctx.fill()
   const small=i!==parkIndex&&unit<13
   if(!small||hover===i||lake===i)tag(X(a.x),Y(a.z),a.name,ice,i)
   else{
    ctx.save()
    ctx.translate(X(a.x),Y(a.z))
    ctx.fillStyle='#053950';ctx.beginPath();ctx.arc(0,0,10,0,2*Math.PI);ctx.fill()
    ctx.fillStyle=ice;ctx.beginPath();ctx.moveTo(0,-7)
    ctx.bezierCurveTo(-16,10,16,10,0,-7);ctx.fill()
    ctx.restore()
   }
  }
  for(const {p} of areas){
   const id=p.kind
   if(p===selected||p===hover||['campus','farm','hall'].includes(id)||unit>14&&p.civic){
    const text=id==='campus'?'Campus':id==='farm'?'Fazenda':id==='hall'&&unit<15?'Prefeitura':label(p)
    tag(X(p.cx),Y(p.cz),text,id==='campus'?mint:'#fff',p)
   }
  }
  // Scale in buildable cells, rather than geographic units.
  const scale=[20,10,5,2,1].find(n=>n*unit<102)||1
  const x=w-45,y=h<500?93:110
  ctx.strokeStyle='#e3f6ff';ctx.lineWidth=1.5
  ctx.shadowColor='#042037';ctx.shadowBlur=3
  ctx.beginPath();ctx.moveTo(x-scale*unit,y-4);ctx.lineTo(x-scale*unit,y)
  ctx.lineTo(x,y);ctx.lineTo(x,y-4);ctx.stroke()
  ctx.fillStyle='#fff';ctx.font='bold 11px Inter,sans-serif'
  ctx.fillText(scale+' '+(scale===1?'célula':'células'),x-scale*unit/2,y-12)
  ctx.restore()
 }
 return {paint,leave(){plan.close();if(selected)world.focus(selected.cx,selected.cz,Math.min(1.1,9/Math.max(selected.w,selected.d)))}}
}
