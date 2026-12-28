// A single user-activated context for the valley, interface and assistant.
const storage='hyperescala.audio.v1'
const volumes={music:31,ambient:74,ui:55}
try{
 const saved=JSON.parse(localStorage.getItem(storage))
 for(const key in volumes)if(Number.isFinite(saved?.[key]))volumes[key]=Math.max(0,Math.min(100,saved[key]))
}catch{}
let ctx,ambient,music,ui,assets,last=-Infinity,muted=false
const buffers={},layers=new Map()
const levels={people:.68,march:.9,river:.53,motor:.63,diesel:1.18,whistle:.72,step:3.4,cow:2.85,headphones:.83}
const ramp=(param,value,seconds=.09)=>param.setTargetAtTime(value,ctx.currentTime,seconds)
function balance(){
 if(!ctx)return
 ramp(ambient.gain,muted?0:volumes.ambient/100)
 ramp(ui.gain,volumes.ui/100,.02)
 ramp(music.gain,volumes.music/100*(muted?.58:.87),.21)
}
function channel(to){
 const node=ctx.createGain()
 node.gain.value=0;node.connect(to)
 return node
}
async function decode(key,url){
 const raw=atob(url.slice(url.indexOf(',')+1))
 const bytes=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 const buffer=await ctx.decodeAudioData(bytes.buffer)
 buffers[key]=buffer
 if(key==='music'){
  buffers.headphones=buffer
  const source=ctx.createBufferSource()
  source.buffer=buffer;source.loop=true
  source.connect(music);source.start()
 }
}
// Share decoded clips, but let each moving object keep its own playhead.
function emitter(sound){
 const source=ctx.createBufferSource()
 const filter=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.()
 const gain=channel(ambient)
 source.buffer=buffers[sound.bus]
 source.loop=sound.bus!=='cow'&&sound.bus!=='whistle'
 source.playbackRate.value=sound.rate
 filter.type='lowpass';filter.Q.value=-3
 filter.frequency.value=sound.cutoff
 source.connect(filter)
 if(pan){pan.pan.value=sound.pan;filter.connect(pan);pan.connect(gain)}else filter.connect(gain)
 source.onended=()=>{
  source.disconnect();filter.disconnect();pan?.disconnect();gain.disconnect()
 }
 source.start(0,sound.offset%source.buffer.duration)
 return {source,filter,pan,gain}
}
// Irregular little FM syllables, like Pipê. Pre-render once so a whole
// street can chatter without keeping dozens of oscillators alive.
export function chatter(audio,rally=false){
 const rate=22050,voice=audio.createBuffer(1,rate*12,rate),samples=voice.getChannelData(0)
 const turn=2*Math.PI
 let seed=rally?141:317
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const speakers=rally?6:2
 for(let i=0;i<speakers;i++){
  const pitch=(rally?465:570)+random()*207
  let t=.02+random()*(rally?.18:.55)+i*.11
  while(t<11.76){
   const count=rally?4:2+Math.floor(random()*4)
   for(let j=0;j<count&&t<11.76;j++){
    const length=.064+random()*(rally?.118:.074)
    const f=pitch*(.81+random()*.37),rise=random()*.58-.26
    const volume=(rally?.034:.054)*(.65+.35*random())
    const start=Math.floor(rate*t)
    for(let k=0;k<rate*length;k++){
     const u=k/(rate*length),phase=turn*f*k/rate
     const wave=Math.sin(phase*(1+.5*rise*u)+.49*(1-u)*Math.sin(phase*.58))
     samples[start+k]+=volume*wave*Math.sin(Math.PI*u)**1.4
    }
    t+=length+.018+random()*.04
   }
   t+=rally?.22+random()*.24:.27+random()*.79
  }
 }
 return voice
}
function unlock(){
 if(!ctx){
  const Context=globalThis.AudioContext||globalThis.webkitAudioContext
  if(!Context)return
  try{ctx=new Context()}catch{return}
  music=channel(ctx.destination);ambient=channel(ctx.destination);ui=channel(ctx.destination)
  balance()
  buffers.people=chatter(ctx)
  buffers.march=chatter(ctx,true)
  for(const [key,url] of Object.entries(assets))decode(key,url).catch(()=>console.warn('Áudio indisponível',key))
 }
 if(ctx.state!=='running'&&!document.hidden)ctx.resume().catch(()=>{})
}
export function voiceContext(){return ctx}
export function listen(now,world,s,paused){
 if(!ctx)return
 if(muted!==paused){muted=paused;balance()}
 const quiet=paused||!volumes.ambient
 if(!quiet&&now-last<70)return
 last=quiet?-Infinity:now
 if(quiet&&!layers.size)return
 // Bound the number of voices on small devices, especially at busy crossings.
 const mix=quiet?{}:world.soundscape(s)
 const audible=new Map(Object.entries(mix)
  .filter(([,a])=>a.gain>.004&&buffers[a.bus]&&(a.bus!=='headphones'||volumes.music))
  .sort((a,b)=>b[1].gain-a[1].gain).slice(0,24))
 for(const [key,node] of layers){
  if(audible.has(key))continue
  ramp(node.gain.gain,0,.032)
  node.source.stop(ctx.currentTime+.17)
  layers.delete(key)
 }
 for(const [key,sound] of audible){
  if(!layers.has(key))layers.set(key,emitter(sound))
  const node=layers.get(key)
  const level=levels[sound.bus]*(sound.bus==='headphones'?volumes.music/31:1)
  ramp(node.gain.gain,sound.gain*level,.065)
  ramp(node.filter.frequency,sound.cutoff)
  if(node.pan)ramp(node.pan.pan,sound.pan)
  ramp(node.source.playbackRate,sound.rate,.14)
 }
}

// Frequency sweeps in milliseconds, short enough for repeated taps.
const effects={
 tap:[[590,350,58,.062]],open:[[326,620,117,.066]],close:[[489,263,109,.062]],
 phone:[[325,781,160,.065],[835,945,85,.032,66]],
 pocket:[[700,311,141,.057],[168,103,74,.084,121]],
 select:[[721,894,79,.051]],turn:[[352,466,72,.048],[568,426,56,.04,58]],
 confirm:[[498,658,100,.068],[771,932,146,.055,72]],
 upgrade:[[345,587,134,.077],[655,802,160,.055,62],[976,1176,177,.037,137]],
 build:[[159,72,162,.125],[568,273,81,.061,37],[823,938,115,.038,115]],
 error:[[233,127,122,.082],[207,133,119,.065,96]],
 boost:[[141,625,242,.078],[295,873,171,.036,73]],
 down:[[559,116,240,.07]],news:[[865,981,128,.047],[1082,1193,155,.04,99]],
 warning:[[387,298,142,.066],[440,319,165,.065,164]],
 paper:[[194,76,214,.112,215]],remove:[[251,48,289,.109]],
 slide:[[668,590,43,.032]],signal:[[725,1243,103,.056],[1120,1520,152,.027,75]]
}
function play(name){
 if(!ctx||document.hidden||!volumes.ui)return
 for(const [f0,f1,d,volume,wait=0] of effects[name]){
  const wave=ctx.createOscillator(),out=channel(ui),t=ctx.currentTime+wait/1000,end=t+d/1000
  wave.type=f0<270?'triangle':'sine'
  wave.frequency.setValueAtTime(f0,t);wave.frequency.exponentialRampToValueAtTime(f1,end)
  out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(volume,t+.007)
  out.gain.exponentialRampToValueAtTime(.0001,end)
  wave.connect(out);wave.start(t);wave.stop(end+.005)
 }
 if(name==='paper'||name==='remove'){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),out=channel(ui),t=ctx.currentTime
  const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.45),ctx.sampleRate),raw=b.getChannelData(0)
  for(let i=0;i<raw.length;i++)raw[i]=Math.random()*2-1
  src.buffer=b;filter.type='bandpass';filter.frequency.value=name==='paper'?2400:315
  src.connect(filter);filter.connect(out)
  out.gain.setValueAtTime(.001,t);out.gain.linearRampToValueAtTime(.073,t+.135);out.gain.exponentialRampToValueAtTime(.0001,t+.44)
  src.start()
 }
}
// One cue per interaction, even when it closes one modal and opens another.
let queued
export function cue(name,priority=2){
 if(!ctx||queued?.priority>priority)return
 if(!queued)setTimeout(()=>{play(queued.name);queued=null},0)
 queued={name,priority}
}
export function installAudio(clips){
 assets=clips
 for(const event of ['pointerdown','pointerup','keydown','click'])document.addEventListener(event,unlock,true)
 document.addEventListener('visibilitychange',()=>{
  if(ctx)(document.hidden?ctx.suspend():ctx.resume()).catch(()=>{})
 })
 document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button||button.disabled)return
  if(button.getAttribute('aria-disabled')==='true')return cue('error')
  const key=button.id
  if(key==='boost'||key==='botSound')return
  if(key==='turnLeft'||key==='turnRight')return cue('turn')
  if(key==='shop')return cue(button.getAttribute('aria-expanded')==='true'?'close':'open')
  if(button.classList.contains('product'))return cue('select')
  cue('tap',0)
 },true)
 let changed=0
 document.addEventListener('input',e=>{
  if(e.target.type==='range'&&performance.now()-changed>90){changed=performance.now();cue('slide',0)}
 },true)
 document.addEventListener('change',e=>{
  if(e.target.matches('select,input[type=checkbox]'))cue('tap',0)
 },true)
}
export const mixer=`<fieldset id="soundMix"><legend>Som</legend>${Object.entries({music:'Música',ambient:'Ambiente',ui:'Interface'}).map(([id,name])=>
 `<label>${name}<input type="range" data-volume="${id}" min="0" max="100"><output></output></label>`).join('')}</fieldset>`
export function bindMixer(){
 for(const slider of document.querySelectorAll('#soundMix input')){
  const key=slider.dataset.volume
  slider.value=volumes[key]
  const label=()=>slider.nextElementSibling.textContent=slider.value+'%'
  label()
  slider.oninput=()=>{
   volumes[key]=+slider.value;label();balance()
   try{localStorage.setItem(storage,JSON.stringify(volumes))}catch{}
  }
 }
}
