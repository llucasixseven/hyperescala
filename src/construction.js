import {buildings,catalog,availability,eras,key,moveError,relocate,build} from './game.js'
import {PATH_TOOL,ENTRY_TOOL} from './land.js'
import {level} from './systems.js'
import thumbs from './thumbs.json'
import {cue} from './sound.js'

const $=id=>document.getElementById(id)
import {cash} from './money.js'
export function construction({get,world,icon,say,hint,modal,close,inspect,hud,events}){
 let tool=-1,selected=null,moving=null,gateThumb
 const shelf=$('shelf'),actions=$('actions'),placement=$('placement'),shop=$('shop'),dock=$('dock')
 const button=(id,symbol,label,fn)=>{
  $(id).innerHTML=icon(symbol)+(label?'<span>'+label+'</span>':'')
  $(id).onclick=fn
 }
 function clear(){
  moving=null;selected=null;tool=-1
  actions.hidden=placement.hidden=shelf.hidden=true
  shop.innerHTML=icon('shop')
  shop.setAttribute('aria-expanded','false')
  shop.setAttribute('aria-label','Loja de construções')
  document.body.removeAttribute('data-mode')
  $('map').style.cursor='grab'
  hint('','')
 }
 function choose(t){
  clear()
  if(t<0)return
  if(t===PATH_TOOL||t===ENTRY_TOOL){
   tool=t
   document.body.dataset.mode='build'
   $('map').style.cursor='crosshair'
   if(t===ENTRY_TOOL)hint('Mover entrada','Toque junto ao gradil. A entrada principal e sua guarita vão para lá.')
   else{
    hint('Caminhos','Toque para colocar ou apagar cada trecho.')
    $('cancel').innerHTML=icon('check')
    $('cancel').setAttribute('aria-label','Concluir caminhos')
   }
   return
  }
  const s=get(),{reason}=availability(s,t)
  if(reason)return say(reason)
  const [name,price,desc]=buildings[t]
  if(s.cash<price)return say('Faltam '+cash(Math.ceil(price-s.cash))+' para construir.')
  tool=t
  document.body.dataset.mode='build'
  $('map').style.cursor='crosshair'
  hint(name+' · '+cash(price),desc)
 }
 function arrows(){
  const overflow=dock.scrollWidth-dock.clientWidth
  $('prevCard').hidden=$('nextCard').hidden=overflow<2
  $('prevCard').disabled=dock.scrollLeft<=1
  $('nextCard').disabled=dock.scrollLeft>=overflow-1
 }
 function browse(){
  if(!shelf.hidden)return clear()
  clear()
  const s=get()
  document.body.dataset.mode='shop'
  shelf.hidden=false
  shop.innerHTML=icon('close')
  shop.setAttribute('aria-expanded','true')
  shop.setAttribute('aria-label','Fechar loja')
  $('shopLevel').textContent='Nível '+(s.era+1)+' · '+eras[s.era][0]
  gateThumb??=world().preview({t:9},1)
  dock.innerHTML=catalog.map(t=>{
   const [name,price]=buildings[t],{limit,count,next,reason}=availability(s,t)
   const state=!limit?'locked':reason?'full':s.cash<price?'poor':'available'
   const label=!limit?'Nível '+next:reason?'Limite atingido':cash(price)
   const output=['1 PF · 3 MW','9 MW · −3 pts','5 MW · +4 pts','−80% água','Campanhas','','120 MJ','Pesquisa de IA','','1 guarda'][t]
   const note=reason||(s.cash<price?'Faltam '+cash(Math.ceil(price-s.cash)):buildings[t][2])
   return `<button id="b${t}" class="product ${state}" title="${note}" aria-disabled="${state!=='available'}">
    <small>${limit?count+' / '+(limit===Infinity?'∞':limit):icon('lock')}</small><img draggable="false" alt="" src="${t===9?gateThumb:thumbs[t]}">
    <b>${name}</b><span>${label}</span><em>${output}</em></button>`
  }).join('')
  for(const t of catalog)$('b'+t).onclick=()=>{
   const b=$('b'+t)
   if(b.getAttribute('aria-disabled')==='true')return say(b.title)
   choose(t)
  }
  dock.scrollLeft=0
  arrows()
 }
 function select(tile){
  clear()
  selected=tile
  actions.hidden=false
  $('selectedName').textContent=buildings[tile.t][0]+' · Nv. '+level(tile)
  $('improve').innerHTML=level(tile)<3?icon('upgrade')+'<span>Melhorar</span>':icon('info')+'<span>Detalhes</span>'
  position()
 }
 function position(){
  if(!selected||moving)return
  const {x,z,t}=selected
  const [cx,cy]=world().project(x,[.9,1.28,.45,.82,1.14,0,.88,1.22,.51,.46][t],z)
  const w=actions.offsetWidth,h=actions.offsetHeight
  const target=cy-h-7
  const controls=$('quick').getBoundingClientRect()
  const edge=cx-w/2<controls.right?controls.bottom:$('wallet').getBoundingClientRect().bottom
  const top=target<edge+6?world().project(x,0,z)[1]+14:target
  actions.style.left=Math.max(6,Math.min(innerWidth-w-6,cx-w/2))+'px'
  actions.style.top=Math.max(6,Math.min(innerHeight-h-8,top))+'px'
 }
 function holdBuilding({x,z}){
  const s=get(),tile=s.tiles[key(x,z)]
  if(!tile||s.end||s.crisis)return false
  clear();selected=tile;beginMove();cue('select')
  return true
 }
 function rotateBuilding(){
  if(moving&&selected.t!==9)$('turnRight').click()
 }
 function beginMove(){
  const {x,z,rotation=0}=selected
  moving={from:key(x,z),x,z,rotation}
  actions.hidden=true;placement.hidden=false
  $('turnLeft').hidden=$('turnRight').hidden=selected.t===9
  document.body.dataset.mode='moving'
  $('map').style.cursor='move'
  if(selected.t===9)return say('Arraste até um portão livre ou junto ao gradil.',3200)
  say(matchMedia('(pointer:fine)').matches?'Arraste o prédio. Use R ou o botão direito para girar.':'Arraste o prédio. Use as setas para girar.',3200)
 }
 function place(x,z,drag=false){
  const error=moveError(get(),moving.from,x,z)
  if(error){
   if(!drag){cue('error');say(error)}
   return
  }
  moving.x=x;moving.z=z
  if(!drag){cue('select');say('')}
 }
 function remove(){
  const s=get(),k=moving.from,t=selected.t
  clear()
  modal('demolish','Demolição','Remover '+buildings[t][0]+'?',
   '<p>Você perde as melhorias e não recebe reembolso.</p>',[
    ['Cancelar',close,'primary'],
    ['Demolir',()=>{
     const err=build(s,s.tiles[k].x,s.tiles[k].z,5)
     close()
     if(err){cue('error');return say(err)}
     cue('remove')
     world().sync(s);events()
    },'danger']
   ])
 }
 button('shop','shop','',browse)
 button('prevCard','next','',()=>dock.scrollBy({left:-dock.clientWidth*.8,behavior:'smooth'}))
 button('nextCard','next','',()=>dock.scrollBy({left:dock.clientWidth*.8,behavior:'smooth'}))
 dock.onscroll=arrows
 dock.onwheel=e=>{
  if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();dock.scrollLeft+=e.deltaY}
 }
 window.addEventListener('resize',()=>{if(!shelf.hidden)arrows()})
 button('moveBuilding','move','Mover',beginMove)
 button('improve','upgrade','Melhorar',()=>inspect(key(selected.x,selected.z)))
 button('abortMove','close','Cancelar',()=>{clear();say('')})
 button('turnLeft','rotate','Girar',()=>moving.rotation=(moving.rotation+1)%4)
 button('turnRight','rotate','Girar',()=>moving.rotation=(moving.rotation+3)%4)
 button('removeBuilding','trash','Demolir',remove)
 button('saveMove','check','Confirmar',()=>{
  const {from,x,z,rotation}=moving,s=get()
  const err=relocate(s,from,x,z,rotation)
  if(err){cue('error');return say(err)}
  cue('build')
  clear();world().sync(s);hud();say('Posição confirmada.',1200)
 })
 return {choose,clear,place,select,holdBuilding,rotateBuilding,position,tool:()=>tool,selected:()=>selected,moving:()=>moving,open:()=>!shelf.hidden}
}
