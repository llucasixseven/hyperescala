// Pipê is a floating seed. The two leaf antennae and the lit visor are
// also the symbol on the model control.
export const badge=`<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M15 11Q5 11 5 2q10 0 10 9m2 0Q17 1 28 1q0 10-11 10M5 13Q16 10 27 13C33 15 32 28 25 29Q16 31 7 29C0 28-1 15 5 13"/><path d="M11 19v4m10-4v4" stroke="#c1fa52" stroke-width="3.5" stroke-linecap="round"/></svg>`
const sprite=`<svg class="pipeBot" viewBox="0 0 220 238" aria-hidden="true">
 <defs>
  <linearGradient id="shell" x1=".33" y1=".1" x2=".6" y2="1"><stop stop-color="#fffef8"/><stop offset=".48" stop-color="#e2f7fa"/><stop offset=".8" stop-color="#8ec3d6"/><stop offset="1" stop-color="#6192b9"/></linearGradient>
  <linearGradient id="visor" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="#285261"/><stop offset=".54" stop-color="#0c2131"/><stop offset="1" stop-color="#152844"/></linearGradient>
  <linearGradient id="sprout" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#efff6a"/><stop offset=".57" stop-color="#b8f548"/><stop offset="1" stop-color="#45b782"/></linearGradient>
 </defs>
 <ellipse class="botAura" cx="110" cy="223" rx="51" ry="7" fill="#091931" opacity=".34"/>
 <g class="floatBot" stroke="#102839" stroke-linejoin="round" stroke-width="3">
  <g class="propulsion" stroke="#81fff0" fill="none" stroke-linecap="round"><path d="M93 194q17 6 34 0m-26 10q9 3 18 0"/></g>
  <path d="M72 132q-10 21 9 45c13 19 45 22 59 0q18-24 7-45" fill="url(#shell)"/>
  <path d="M86 170q21 10 47 0l-6 12q-17 8-35 0z" fill="#142e4d" stroke="none"/>
  <path d="M100 178q10 3 20 0" stroke="#6cfff0" fill="none" stroke-linecap="round"/>
  <g class="robotHead">
   <path d="M111 60l-2-26" stroke-width="8"/><path d="M111 57l-2-25" stroke="#7cc49a" stroke-width="4"/>
   <g class="leaves" fill="url(#sprout)">
    <path d="M110 43C85 46 68 34 67 13Q98 10 110 43Z"/>
    <path d="M110 43Q106 4 157 5Q157 41 110 43Z"/>
    <path d="M90 23l18 19 29-24" fill="none" stroke="#3b905f" stroke-width="2"/>
   </g>
   <g fill="url(#sprout)"><rect x="19" y="87" width="28" height="44" rx="13"/><rect x="175" y="87" width="27" height="44" rx="13"/></g>
   <path d="M30 103Q30 47 91 47h39q61 1 61 58 0 54-77 55-85 1-84-57Z" fill="url(#shell)"/>
   <path d="M43 109Q42 74 82 72l60-1q41 1 39 38-1 39-66 39-72 0-72-39Z" fill="url(#visor)"/>
   <path d="M57 94Q66 76 104 80" stroke="#8dcfd3" stroke-width="4" opacity=".44" fill="none" stroke-linecap="round"/>
   <g class="botEyes" stroke="none" fill="#80fff1"><rect x="76" y="94" width="15" height="29" rx="8"/><rect x="135" y="94" width="15" height="29" rx="8"/></g>
   <g fill="#f7a589" stroke="none"><ellipse cx="68" cy="123" rx="8" ry="3"/><ellipse cx="158" cy="123" rx="8" ry="3"/></g>
   <path class="botMouth" d="M104 119q9 10 18 0" stroke="#93fff6" stroke-width="4" stroke-linecap="round" fill="none"/>
  </g>
  <g fill="url(#shell)"><path class="botHand" d="M44 142c15-5 21 12 12 25-8 13-29 19-30 5q0-23 18-30Z"/><path class="waveBot" d="M165 151c-2-12 10-21 21-14 17 11 21 26 15 33-10 8-33-5-36-19Z"/></g>
 </g></svg>`

const steps=[
 [null,'Oi! Eu sou o Pipê.','Sou a IA do vale. Vou te mostrar como fazer o campus crescer sem secar o rio nem acordar o bairro inteiro.'],
 ['wallet','O campus já rende','Os servidores geram dinheiro. Das 18h às 22h, cada cálculo rende 50% a mais.'],
 ['shop','Vamos construir?','Abra a loja e escolha um prédio. Toque no gramado para construir. Depois, toque no prédio para mover ou melhorar.'],
 ['boost','Com calma no turbo!','O termômetro liga o overclock. Ganhamos 60% de potência, mas dobramos o uso de água e energia.'],
 ['phone','Meu boletim de bolso','Confira a previsão e os Índices. Em Energia, você decide quanto guardar nas baterias. Em Rio, veja como está o cais.'],
 ['territory','O rio é de todo mundo','Compre lotes vizinhos para chegar aos lagos. Se o rio esquentar ou baixar, a feira fecha e os pescadores reclamam.'],
 ['town','Ouvi panelas?','Com 20% de revolta podem surgir marchas. Use isolamento e feche as brechas do gradil. Toque na faixa vermelha para negociar.'],
 ['contracts','Trabalho extra','Aceite contratos se tiver capacidade de sobra. A entrega no prazo rende um bônus.'],
 ['train','Me ensina um truque?','Gire a rede, escolha uma habilidade e toque em Estudo para pesquisar. Os requisitos vermelhos mostram o caminho. Toque em mim no centro para subir de nível.']
]

let context
function audioOutput(){
 if(!globalThis.AudioContext)return
 try{
  context??=new AudioContext()
  if(context.state==='suspended')context.resume().catch(()=>{})
  return context
 }catch{}
}

// A short nonverbal chirp follows the assistant's expression.
function chirp(mood){
 const audio=audioOutput()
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
 host.innerHTML=`<button id="spotlight" aria-label="Avançar pelo destaque"></button><div class="buddy">${sprite}<div class="bubble" aria-live="polite"></div></div>`
 document.body.append(host)
 const card=host.querySelector('.bubble'),focus=$('spotlight')
 const pref=name=>{try{return localStorage.getItem('hyperescala.pipe.'+name)==='1'}catch{return false}}
 const mark=(name,value)=>{try{localStorage.setItem('hyperescala.pipe.'+name,value?'1':'0')}catch{}}
 let index=-1,silent=pref('mute'),tips=!pref('noTips'),timeout
 function beep(){
  host.classList.remove('speaking')
  void host.offsetWidth
  host.classList.add('speaking')
  if(!silent)chirp(host.dataset.mood)
 }
 function position(){
  if(index<0)return
  const id=steps[index][0],r=id&&$(id).getBoundingClientRect()
  focus.hidden=!r
  if(r)Object.assign(focus.style,{left:r.left-5+'px',top:r.top-5+'px',width:r.width+10+'px',height:r.height+10+'px'})
 }
 window.addEventListener('resize',position)
 function dismiss(){
  clearTimeout(timeout)
  if(index>=0)mark('introduced',true)
  host.hidden=true;index=-1
 }
 function show(i=0){
  clearTimeout(timeout)
  if(i===steps.length){dismiss();return}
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
  position()
  if(i)beep()
 }
 function warn(text,mood='alert'){
  if(!tips||index>=0)return false
  clearTimeout(timeout)
  host.dataset.mood=mood;focus.hidden=true
  card.innerHTML='<button id="closeTip" aria-label="Fechar aviso">×</button><strong>Pipê</strong><p></p>'
  card.querySelector('p').textContent=text
  $('closeTip').onclick=dismiss
  host.hidden=false;beep()
  timeout=setTimeout(dismiss,5950)
  return true
 }
 function controls(close){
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
 return {show,warn,dismiss,controls,active:()=>index>=0,start(){if(!pref('introduced'))show()}}
}
