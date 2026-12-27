import {portraits,portrait} from './portraits.js'
import {voiceContext} from './sound.js'
import {guideFlight} from './guide-flight.js'
import {lights} from './lumen.js'
import {lightGuide,lightIcon,lightPortrait} from './light-guide.js'

const appearanceKey='hyperescala.pipe.light'
let skin=0
try{
 const saved=Number(localStorage.getItem(appearanceKey))
 if(Number.isInteger(saved)&&saved>=0&&saved<lights.length+portraits.length)skin=saved
}catch{}
const drawing=(i,id)=>lights[i]?lightPortrait(i):portrait(i-lights.length,id)
function icon(){
 if(lights[skin])return lightIcon(skin)
 return `<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="${portraits[skin-lights.length][2]}"/><path d="M11 19v4m10-4v4" stroke="#c1fa52" stroke-width="3.5" stroke-linecap="round"/></svg>`
}
export let badge=icon()
export const wardrobe='<div id="wardrobe" role="group" aria-label="Aparência do Pipê"></div>'

const steps=[
 [null,'Oi! Eu sou o Pipê.','Sou a IA do vale. Vou te mostrar como fazer o campus crescer sem secar o rio nem acordar o bairro inteiro.'],
 ['wallet','O campus já rende','Os servidores geram dinheiro. Das 18h às 22h, cada cálculo rende 50% a mais.'],
 ['shop','Vamos construir?','Escolha um prédio e toque no gramado. Para mover, segure e arraste. Gire com as setas ou com R. Um toque abre as melhorias.'],
 ['boost','Com calma no turbo!','O termômetro liga o overclock. Ganhamos 60% de potência, mas dobramos o uso de água e energia.'],
 ['phone','Meu boletim de bolso','Confira a previsão e os Índices. Em Energia, você decide quanto guardar nas baterias. Em Rio, veja como está o cais.'],
 ['territory','O rio é de todo mundo','Compre lotes vizinhos para chegar aos lagos. Se o rio esquentar ou baixar, a feira fecha e os pescadores reclamam.'],
 ['town','Ouvi panelas?','Com 20% de revolta podem surgir marchas. O gradil é automático. Repare brechas em Terrenos. Toque na faixa vermelha para negociar.'],
 ['contracts','Trabalho extra','Aceite contratos se tiver capacidade de sobra. A entrega no prazo rende um bônus.'],
 ['train','Me ensina um truque?','Gire a rede, escolha uma habilidade e toque em Estudo para pesquisar. Os requisitos vermelhos mostram o caminho. Toque em mim no centro para subir de nível.']
]

// A short nonverbal chirp follows the assistant's expression.
function chirp(mood){
 const audio=voiceContext()
 if(!audio)return
 const start=audio.currentTime
 const alert=mood==='alert',base=alert?365:490
 const count=alert?2:3
 for(let i=0;i<count;i++){
  const t=start+i*.109,end=t+(i===count-1?.192:.096)
  const pitch=base*(1+Math.random()*.24)
  const voice=audio.createOscillator(),mod=audio.createOscillator(),depth=audio.createGain(),out=audio.createGain()
  mod.frequency.value=pitch*(.46+.12*i)
  depth.gain.setValueAtTime(130,t);depth.gain.exponentialRampToValueAtTime(9,end)
  voice.frequency.setValueAtTime(pitch*(alert?1.55:1),t)
  voice.frequency.exponentialRampToValueAtTime(pitch*(alert?.69:i===1?.93:1.61),end)
  out.gain.setValueAtTime(.0001,t)
  out.gain.exponentialRampToValueAtTime(.034,t+.014)
  out.gain.exponentialRampToValueAtTime(.0001,end)
  mod.connect(depth);depth.connect(voice.frequency);voice.connect(out);out.connect(audio.destination)
  voice.start(t);mod.start(t);voice.stop(end+.01);mod.stop(end+.01)
 }
}
export function companion(){
 const $=id=>document.getElementById(id)
 const host=document.createElement('aside')
 host.id='pipe';host.hidden=true;host.setAttribute('aria-label','Pipê, assistente da IA')
 host.innerHTML=`<button id="spotlight" aria-label="Avançar pelo destaque"></button><div class="buddy">${drawing(skin,'bot')}<div class="bubble" aria-live="polite"></div></div>`
 document.body.append(host)
 const light=lightGuide(host)
 const card=host.querySelector('.bubble'),focus=$('spotlight')
 const flight=guideFlight(host,card)
 const pref=name=>{try{return localStorage.getItem('hyperescala.pipe.'+name)==='1'}catch{return false}}
 const mark=(name,value)=>{try{localStorage.setItem('hyperescala.pipe.'+name,value?'1':'0')}catch{}}
 let index=-1,silent=pref('mute'),tips=!pref('noTips'),timeout
 function beep(){
  host.classList.remove('speaking')
  void host.offsetWidth
  host.classList.add('speaking')
  if(!silent)chirp(host.dataset.mood)
 }
 function position(animate=false){
  if(index<0)return
  const id=steps[index][0],r=id&&$(id).getBoundingClientRect()
  flight.position(r,animate)
  focus.hidden=!r
  if(r)Object.assign(focus.style,{left:r.left-5+'px',top:r.top-5+'px',width:r.width+10+'px',height:r.height+10+'px'})
 }
 window.addEventListener('resize',()=>position())
 document.fonts.ready.then(()=>position())
 function dismiss(){
  clearTimeout(timeout)
  if(index>=0)mark('introduced',true)
  host.hidden=true;index=-1
 }
 function show(i=0){
  clearTimeout(timeout)
  if(i===steps.length){dismiss();return}
  const fresh=index<0
  index=i
  const [,title,text]=steps[i]
  host.dataset.mood='guide'
  host.hidden=false
  card.innerHTML=`<div class="guideLine">Pipê · ${i+1} / ${steps.length} <button id="skipGuide">Pular tutorial</button></div>
   <h2>${title}</h2><p>${text}</p>
   <div class="guideLine">${i?'<button id="backGuide">Voltar</button>':''}<button id="nextGuide">${i===steps.length-1?'Começar a jogar':i?'Próximo':'Vamos lá'} ›</button></div>`
  $('skipGuide').onclick=dismiss
  if(i)$('backGuide').onclick=()=>show(i-1)
  $('nextGuide').onclick=focus.onclick=()=>show(i+1)
  position(!fresh)
  light.arrive(fresh)
  if(i)beep()
 }
 function warn(text,mood='alert'){
  if(!tips||index>=0)return false
  clearTimeout(timeout)
  host.dataset.mood=mood;focus.hidden=true
  card.innerHTML='<button id="closeTip" aria-label="Fechar aviso">×</button><strong>Pipê</strong><p></p>'
  card.querySelector('p').textContent=text
  $('closeTip').onclick=dismiss
  host.hidden=false;light.arrive(true);beep()
  timeout=setTimeout(dismiss,5950)
  return true
 }
 function controls(close){
  function collection(abstract){
   $('artSet').textContent=abstract?'Ver robôs':'Ver luzes'
   $('artSet').onclick=()=>collection(!abstract)
   const group=$('wardrobe')
   group.innerHTML=(abstract?lights.map(l=>l.name):portraits.map(p=>p[0])).map((name,index)=>{
    const i=abstract?index:index+lights.length
    return `<button data-art="${i}" aria-pressed="${skin===i}">${drawing(i,'sample'+i)}${name}</button>`
   }).join('')
   for(const button of group.children)button.onclick=()=>{
    skin=Number(button.dataset.art)
    try{localStorage.setItem(appearanceKey,String(skin))}catch{}
    badge=icon()
    host.querySelector('.pipeBot').outerHTML=drawing(skin,'bot')
    light.mount()
    for(const b of group.children)b.setAttribute('aria-pressed',String(b===button))
   }
   light.preview()
  }
  collection(!!lights[skin])
  $('replayGuide').onclick=()=>{close();show()}
  const sound=$('botSound'),alerts=$('botTips')
  const labels=()=>{
   sound.textContent='Voz · '+(silent?'Desligada':'Ligada')
   alerts.textContent='Dicas · '+(tips?'Ligadas':'Desligadas')
  }
  sound.onclick=()=>{silent=!silent;mark('mute',silent);labels();if(!silent)chirp('guide')}
  alerts.onclick=()=>{tips=!tips;mark('noTips',!tips);labels()}
  labels()
 }
 return {show,warn,dismiss,controls,paint(now){flight.paint(now);light.paint(now)},active:()=>index>=0,start(){if(!pref('introduced'))show()}}
}
