import {construction} from './construction.js'
import {restoreBarriers} from './barriers.js'
import {community} from './neighbors.js'
import {homeAt,district} from './district.js'
import {operations} from './operations.js'
import {modelPanel} from './network.js'
import {DAY,weather,approval,guardCount,patrols,barrierBonus,riverStatus,swimmingSpots} from './systems.js'
import {stream} from './river.js'
import {readout,toggleBoost,tariffs,changes} from './overclock.js'
import {contracts,contractHud,contractResult} from './contracts.js'
import {clock,eras,endings,key,fresh,build,tick,mars,rates,negotiate,decide} from './game.js'
import {view} from './view.js'
import {expansion} from './expansion.js'
import {districts,cleared,lakeAt,waterSupply,sources,restoreLand} from './land.js'
import {armBell,bellEnabled,toggleBell} from './traffic.js'
import {cash} from './money.js'
document.addEventListener('pointerdown',armBell)
const $=id=>document.getElementById(id), click=(id,fn)=>$(id).onclick=fn
const paths={
 shop:'M3 11v10h18V11M2 10l2-7h16l2 7M2 10a3.3 3 0 0 0 6.6 0 3.4 3 0 0 0 6.8 0 3.3 3 0 0 0 6.6 0M9 21v-6h6v6',
 move:'M12 2v20M2 12h20M8 6l4-4 4 4m-8 12 4 4 4-4M6 8l-4 4 4 4m12-8 4 4-4 4',
 upgrade:'M5 12l7-7 7 7M5 19l7-7 7 7',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 7h.01M11 11h1v6h1',
 lock:'M5 11h14v10H5zM8 11V7a4 4 0 1 1 8 0v4M12 15v2',check:'M4 12l5 5L20 6',
 trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 money:'M2 5h20v14H2z M2 10q5 0 5-5 M17 19q0-5 5-5 M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7z',
 chip:'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
 planet:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M5 5l6 2-1 4-4 1-1 3-3-2 M20 6l-4 3 1 3 4 1 M10 15l5-1 2 3-4 5z',
 water:'M12 2Q4 11 5 15a7.1 7.1 0 0 0 14 0Q20 11 12 2M9 15l1 2',
 people:'M15 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0M6 20v-2a6 5 0 0 1 12 0v2zM5 6a3 3 0 0 0 0 6m14-6a3 3 0 0 1 0 6M2 19v-2l2-2m18 4v-2l-2-2',
 rotate:'M3 12a9 9 0 1 1 3 7M3 5v7h7',close:'M6 6l12 12M18 6 6 18',next:'M9 6l6 6-6 6',
 ai:'M4 12c0-3 4-4 6-4 1-3 2-4 2-6 1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10zM19 2v5m-2.5-2.5h5'
}
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
const names=['Caixa','Energia','Cálculo','Planeta','Rio','Revolta']
const info=['Seu saldo paga as obras, treinamentos e negociações. Cada PF rende $7 mil/s. Das 18h às 22h, o valor sobe para $10,50 mil/s. Abra Bairro para comprar casas, ver o impacto nas famílias e instalar isoladores. Toque no relógio para agendar o overclock.','A tela mostra os MW disponíveis, descontado o consumo. Um saldo negativo reduz o desempenho dos datacenters. Construa térmicas ou painéis solares.','Cada datacenter de nível 1 produz 1 PF ou 1,6 PF com overclock. Toque no prédio para aumentar a capacidade. A renda depende da energia, dos atributos e das campanhas.','Térmicas e datacenters poluem o vale. Se o planeta chegar a zero, a partida acaba.','Os servidores consomem água. Ar frio atende de 3 a 7 datacenters e reduz em 80% o uso dos servidores cobertos. Ondas de calor e secas aumentam o consumo. Sem água, a revolta sobe.','Toque na faixa vermelha para negociar por $30 mil antes que os manifestantes parem um datacenter por 10 segundos. Marketing reduz a revolta. A 100%, o povo assume o controle.']
$('stats').innerHTML=names.map((n,i)=>'<button id="r'+i+'" aria-label="'+n+'" style="--accent:'+['#befb54','#ffcd43','#bb9bff','#74eaa1','#55cfff','#ff806a'][i]+'">'+icon(['money','bolt','chip','planet','water','people'][i])+'<small>'+n+'</small><strong id="v'+i+'"></strong>'+(i>2?'<i><span id="g'+i+'"></span></i>':'')+'</button>').join('')
for(const [resource,id] of [['r1','reserve'],['r5','promoBar']])$(resource).insertAdjacentHTML('beforeend','<span id="'+id+'" hidden><span></span></span>')
$('wallet').append($('r0'))
let s=fresh(),t=0,dialog='',timer=0,last=performance.now(),frameStep=0
function say(text,ms=2400){
 clearTimeout(timer);$('notice').textContent=text;$('notice').className=text?'visible':''
 timer=setTimeout(()=>$('notice').className='',ms)
}
function hint(label,txt){
 $('hint').hidden=!label
 if(!label)return
 $('hint').innerHTML='<b>'+label+'</b>'+txt+'<button id="cancel" aria-label="Cancelar">'+icon('close')+'</button>'
 click('cancel',()=>choose(-1))
}
let world
const site=construction({get:()=>s,world:()=>world,icon,say,hint,modal,close,inspect:k=>ops.inspect(k),hud,events})
const choose=site.choose
function pick(x,z){
 if(dialog)return
 if(site.open())return site.clear()
 if(site.moving())return site.place(x,z)
 const tool=site.tool()
 if(tool===8)return site.installEdge(x,z)
 if(tool<0&&s.tiles[key(x,z)]?.t===8)return site.select(s.tiles[key(x,z)])
 const lot=districts[key(x,z)],lake=lakeAt(x,z)
 if(lake>=0)return land.map(lake)
 if(lot&&!cleared(s,lot))return land.parcel(districts[lot.root])
 const parcel=homeAt[key(x,z)]
 if(parcel&&!s.tiles[parcel.key]&&(tool<0||s.lots[parcel.id].progress<1)){
 choose(-1);town.house(parcel.id);return
 }
 if(tool<0){
 const a=s.tiles[key(x,z)]
 if(a)site.select(a)
 else site.clear()
 return
 }
 const boosting=s.boost
 const err=build(s,x,z,tool)
 if(err)return say(err)
 if(boosting&&!s.boost)say('Overclock interrompido. Confira a energia e os servidores.')
 world.sync(s);choose(-1);hud();events()
}
try{
 world=view($('map'),{...site,pick,canHover:()=>!dialog&&!site.open()&&!site.moving()&&site.tool()<0})
 world.sync(s)
}catch(error){
 window.bootError()
 throw error
}
const town=community({get:()=>s,panel,close,world,events,choose,select:site.select,say})
const land=expansion({get:()=>s,panel,close,world,town,events,say})
click('territory',()=>land.map())
const ops=operations({get:()=>s,panel,close,world,choose,say,town,neural,settings:menu,council:land.council})
function neural(){modelPanel({get:()=>s,panel,close,choose,say,events,inspect:ops.inspect})}
const num=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:1})
function put(id,v){if($(id).innerHTML!==v)$(id).innerHTML=v}
function hud(){
 readout(s);town.hud()
 const r=rates(s)
 contractHud(s,r.compute)
 const vals=[cash(s.cash)+'<em>+'+cash(r.income)+'/s</em>',num(r.power-r.need)+' MW',num(r.compute)+' PF',Math.ceil(s.planet)+'%',Math.ceil(s.river)+'%',Math.floor(s.anger)+'%']
 vals.forEach((v,i)=>{put('v'+i,v);if(i>2)$('g'+i).style.width=v})
 $('v1').style.color=r.need>r.power?'#ff9379':'white'
 const w=r.climate
 const forecast=w.next-s.time<=10
 $('phone').classList.toggle('unread',w.day>s.readDay||s.readBulletin<s.bulletin||forecast&&s.forecastRead!==w.day)
 $('reserve').hidden=!r.capacity
 if(r.capacity)$('reserve').firstElementChild.style.width=s.charge*100/r.capacity+'%'
 $('promoBar').hidden=!s.promo
 if(s.promo)$('promoBar').firstElementChild.style.width=(s.promo.until-s.time)*100/s.promo.duration+'%'
 const percent=s.study?Math.floor(s.study.progress*100/s.study.duration):s.nodes.length>s.era?100:0
 put('train','<strong>'+icon('chip')+'Modelo de IA</strong><i class="modelTrack"><i style="width:'+percent+'%"></i></i>')
 $('train').setAttribute('aria-label','Modelo de IA · '+percent+'% · Nível '+(s.era+1))
 $('train').classList.toggle('ready',!!s.study?.ready)
 if(!r.on&&s.cash<100&&!r.dc&&!dialog&&!$('notice').className)say('Sem servidores e sem caixa. Reinicie em Ajustes no celular.',7000)
}
function close(){dialog='';$('overlay').hidden=true;last=performance.now();hud()}
function modal(id,k,h,body,buttons){
 site.clear()
 if($('stats').parentElement===$('phoneData')){document.querySelector('header').append($('stats'));$('stats').hidden=true}
 delete $('modal').dataset.area
 dialog=id;$('overlay').hidden=false
 $('modal').innerHTML='<div class="kicker">'+k+'</div><h2>'+h+'</h2>'+body
 for(const [label,fn,cls,disabled] of buttons){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn;b.className=cls||'';b.disabled=!!disabled;$('modal').appendChild(b)
 }
 $('modal').scrollTop=0
}
function panel(id,k,h,body,buttons=[]){
 modal(id,k,h,body,buttons)
 $('modal').dataset.area=id
 const photo=$('modal').querySelector('.lotPreview')
 if(photo){
  const details=document.createElement('div')
  details.className='lotDetails'
  while(photo.nextSibling)details.append(photo.nextSibling)
  $('modal').append(details)
 }
 const dismiss=document.createElement('button')
 dismiss.className='dismiss';dismiss.setAttribute('aria-label','Fechar');dismiss.textContent='×'
 dismiss.onclick=close;$('modal').prepend(dismiss)
}
function restart(){
 s=fresh();t=0;world.reset();world.sync(s);choose(-1);say('');close()
}
function events(){
 if(s.end){
 const [h,txt]=endings[s.end]
 modal('end','Final • '+eras[s.era][0],h,'<p>'+txt+'</p><p>Caixa '+cash(s.cash)+' · '+rates(s).dc+' datacenters · '+Math.floor(s.time/60)+' min '+Math.floor(s.time%60)+' s</p><p>'+district(s).sales+' casas vendidas · '+district(s).people+' pessoas realocadas · '+district(s).mood+'% de satisfação</p>',[['Jogar de novo',restart,'primary']])
 }else if(s.crisis){
 const [, , ,h,txt]=eras[s.era]
 const resolve=hide=>{decide(s,hide);close();events()}
 modal('crisis','Crise • '+eras[s.era][0],h,'<p>'+txt+'</p><p>Caixa '+cash(s.cash)+' · Revolta '+Math.floor(s.anger)+'%</p>',[['Abafar por '+cash(s.era*100)+' · +4 de revolta',()=>resolve(true),'primary',s.cash<s.era*100],['Assumir · +18 de revolta',()=>resolve(false)]])
 }
}
function progress(){
 const items=eras.map(([n,p,d],i)=>'<div class="step '+(s.era===i?'current':'')+'"><span>'+(i+1)+' · '+n+'</span><span>'+(s.era===i?'Era atual':s.era>i?'Concluída':cash(p)+' · '+d+' DC · '+i+' atributo'+(i===1?'':'s'))+'</span></div>').join('')
 modal('progress','Progresso','Corrida pela AGI',items+'<p>Cada nível aumenta os limites da loja. O alambrado tem quatro trechos por datacenter permitido. O nível 2 libera solar e bateria. O nível 3 libera marketing e guarita. Pesquise atributos na teia de IA para avançar. A partir de Império, você também pode fugir para Marte.</p>',[['Modelo de IA',neural,'primary'],['Voltar ao vale',close],['Fugir para Marte · $8 mi',()=>{mars(s);events()},'',s.era<3||s.cash<8000]])
}
const saveKey='hyperescala.vale.v5'
function readSave(){
 try{
  const slot=JSON.parse(localStorage.getItem(saveKey))
  if(slot?.version===1&&slot.game?.land&&Array.isArray(slot.game.nodes)&&slot.game.era<eras.length-1)return restoreBarriers(restoreLand(slot.game))
 }catch{}
 return null
}
function menu(){
 const saved=readSave()
 const save=()=>{
  try{
   localStorage.setItem(saveKey,JSON.stringify({version:1,game:s},(k,v)=>k==='screen'?undefined:v))
   menu()
   $('saveStatus').textContent='Partida salva neste navegador.'
  }catch{
   $('saveStatus').textContent='O navegador bloqueou a gravação. Verifique o armazenamento local.'
  }
 }
 const saveGame=()=>saved?modal('save','Neste navegador','Substituir a partida salva?','<p>O progresso atual vai ocupar o lugar do salvamento anterior.</p>',[['Cancelar',menu],['Salvar partida',save,'primary']]):save()
 const restore=()=>modal('restore','Neste navegador','Retomar a partida salva?',`<p>Dia ${weather(saved.time).day} · Nível ${saved.era+1} · ${cash(saved.cash)}. Alterações depois deste salvamento serão perdidas.</p>`,[
  ['Cancelar',menu],['Carregar partida',()=>{
   s=saved;t=0
   world.reset();world.sync(s);close()
   say('Partida retomada.')
  },'primary']
 ])
 const body=`<p id="saveStatus" class="fine">${saved?'Última partida salva · Dia '+weather(saved.time).day+' · Nível '+(saved.era+1):'Salve neste navegador antes de fechar a partida.'}</p>
  <div class="smallButtons"><button id="saveGame">Salvar partida</button><button id="restoreGame" ${saved?'':'disabled'}>Retomar partida</button></div>
  <p class="fine">A loja libera construções por nível. Toque em um prédio para mover ou melhorar. Abra Índices no celular para ajustar a energia. Em Terrenos, expanda até a água e instale o gradil.</p>
  <div class="kicker">Qualidade gráfica</div><div class="row" id="quality"></div>`
 modal('menu','Hyperescala · Pausa','Configurações',body,[
  ['Continuar',close,'primary'],
  ['Sino ferroviário · '+(bellEnabled()?'Ligado':'Desligado'),()=>{toggleBell();menu()}],
  ['Ver eras e viagem a Marte',progress],
  ['Reiniciar partida',()=>modal('reset','Reiniciar','Começar de novo?','<p>O progresso sem salvar será perdido.</p>',[['Cancelar',menu,'primary'],['Reiniciar',restart,'danger']]),'danger']
 ])
 click('saveGame',saveGame);click('restoreGame',restore)
 ;['Baixa','Média','Alta'].forEach((n,i)=>{
 const b=document.createElement('button');b.textContent=n;b.className=i===world.quality()?'primary':'';b.onclick=()=>{world.preset(i);menu()};$('quality').append(b)
 })
}
// The settings menu freezes the simulation while open.
click('boost',()=>{if(!dialog){toggleBoost(s,say);hud()}})
click('market',()=>{if(!dialog)tariffs(s,modal,close,say)})
click('contracts',()=>{if(!dialog)contracts(s,panel,close,say)})
click('train',()=>{if(!dialog)neural()})
click('phone',()=>{if(!dialog)ops.phone(!$('phone').classList.contains('unread'))})
for(let i=0;i<6;i++){
 click('r'+i,()=>modal('resource','Recursos do vale',names[i],'<p>'+info[i]+'</p>',[['Entendi',close,'primary']]))
}
click('r1',ops.grid)
click('r4',()=>{
 const r=rates(s),w=r.climate
 const water=n=>(n||0).toLocaleString('pt-BR',{maximumFractionDigits:4})
 const trend=(r.water+w.loss)/10
 const tap=waterSupply(s)
 const {temp,count}=riverStatus(s,w)
 const crowd=count===0?'Os banhistas foram embora.':count===1?'Só o poço do campus ainda tem banhistas.':count+' trechos com banhistas.'
 const waterInfo=`<div class="step">Temperatura da água <b>${s.river>0?temp.toLocaleString('pt-BR')+' °C':'Rio seco'}</b></div>
  <p class="fine">${crowd} Quando a água esquenta ou o rio fica raso, as famílias deixam as margens.</p>`
 const visit=()=>{close();const {z}=swimmingSpots[0];world.focus(stream(z)-.35,z,1.96)}
 const detail=(w.loss>0?'A seca baixa o rio mesmo com as máquinas paradas. ':w.loss<0?'A chuva repõe água no rio. ':'')+
  (tap<0?'Sem reserva conectada.':(s.river<=50&&trend>0?'Captando de ':'Reserva · ')+sources[tap].name+' · '+Math.ceil(s.land.stock[tap])+'%.')
 panel('river','Hoje · '+w.name,'Água do vale','<p>'+info[4]+'</p>'+waterInfo+'<div class="step">Consumo <b>'+water(r.water/10)+' ponto/s</b></div><div class="step">Efeito do tempo <b>'+water(-w.loss/10)+' ponto/s</b></div><div class="step">Saldo da rede <b>'+water(-trend)+' ponto/s</b></div><p class="fine">'+detail+' Amanhã, '+weather(s.time,1).name.toLowerCase()+'.</p>',[['Fontes de água e terrenos',()=>land.map(),'primary'],['Ver o poço do campus',visit],['Ver previsão no celular',()=>ops.phone()],['Voltar ao vale',close]])
})
click('r5',()=>{
 const r=rates(s)
 const teams=patrols(s)
 const list=teams.map(({p,guards,dispersing,remaining,blocked,hold})=>`<div class="step"><span>${p.count?p.count+' pessoas':p.large?'Grande':'Pequena'} · ${guards} guarda${guards===1?'':'s'}</span><b>${dispersing?'Dispersão em':blocked?'Gradil resiste por':'Chegada em'} ${Math.ceil(blocked?hold:remaining)} s</b></div>`).join('')
 const team=`<div class="step"><span>Aprovação das barreiras</span><b>+${num(barrierBonus(s))} pts</b></div><div class="step"><span>Guardas no vale</span><b>${guardCount(s)}</b></div>${list}
 <p>As guaritas chegam no nível 3. Abaixo de 20% de revolta, um guarda dispersa a marcha. A partir de 20%, são dois. Com 40% ou mais, a marcha é grande. Cada guarda dá mais 4 s para negociar, até seis por marcha.</p>`
 panel('protests','Aprovação pública · '+approval(s)+'%','Manifestações',team+'<p>'+info[5]+'</p><p>Energia e água acrescentam '+r.strain.toLocaleString('pt-BR',{maximumFractionDigits:3})+' ponto/s à revolta. Quanto maior a pressão, mais cedo a próxima marcha se organiza.</p>',[['Campanhas de marketing',ops.marketing,'primary'],['Abrir gradil',land.fence],['Ver o noticiário',()=>ops.phone()]])
})
document.onkeydown=e=>{
 if(!dialog&&e.code==='KeyO'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)$('boost').click()
 if(e.key==='Escape'){
 if(e.repeat||s.crisis||s.end)return
 if(dialog&&dialog!=='phone')close()
 else if(site.open()||site.moving()||site.tool()>=0||site.selected())choose(-1)
 else menu()
 }
}
const markers=new Map()
function flags(){
 const teams=patrols(s)
 for(const [a,el] of markers)if(!s.march.includes(a)&&!(s.tiles[key(a.x,a.z)]===a&&a.off>s.time)){el.remove();markers.delete(a)}
 for(const a of [...s.march,...Object.values(s.tiles).filter(v=>v.off>s.time)]){
 if(!markers.has(a)){
 const el=document.createElement('button');el.className='flag'
 el.onclick=()=>{if(a.k)say(negotiate(s,a)?'Acordo fechado por $30 mil.':'Você precisa de $30 mil.');else say('O servidor volta a funcionar automaticamente.')}
 $('markers').append(el);markers.set(a,el)
 }
 const el=markers.get(a),pos=a.k?a.screen:world.project(a.x,.94,a.z)
 const team=a.k&&teams.find(t=>t.p===a)
 const label=team?.blocked?'Retida · '+Math.ceil(team.hold)+'s · $30 mil':team?(a.large?'Grande':'Pequena')+' · '+Math.ceil(team.remaining)+'s'+(team.dispersing?' · Dispersando':' · $30 mil'):'Parado · '+Math.ceil(a.off-s.time)+'s'
 if(el.textContent!==label)el.textContent=label
 el.disabled=!!team?.dispersing
 el.style.left=Math.max(90,Math.min(innerWidth-90,pos[0]))+'px'
 el.style.top=Math.max(86,Math.min(innerHeight-84,pos[1]))+'px'
 }
}
document.onvisibilitychange=()=>last=performance.now()
function frame(now){
 const dt=Math.min(1,Math.max(0,(now-last)/1000));last=now
 if(!document.hidden){
 if(!dialog&&!site.open()&&!site.moving()){
 const before={...clock(s.time),boost:s.boost,locked:s.locked,contract:s.contract,time:s.time,ready:s.study?.ready,promo:s.promo,dispersed:s.dispersed,taps:s.land.taps.filter(Boolean).length,bulletin:s.bulletin}
 tick(s,dt);t+=dt
 if(s.end)events()
 changes(s,before,say);town.check()
 const today=weather(s.time)
 if(!s.end&&before.time<today.next-10&&s.time>=today.next-10)say('Previsão de amanhã · '+weather(s.time,1).name+'. Confira o celular.',4200)
 if(!s.end&&before.time<today.next-DAY)say('Correio do Ipê · '+today.name+' hoje. Amanhã, '+weather(s.time,1).name.toLowerCase()+'. Veja o celular.',5200)
 if(!s.end&&before.promo&&!s.promo)say('Fim da campanha · '+before.promo.name)
 if(!s.end&&!before.ready&&s.study?.ready)say('Estudo concluído! Escolha um atributo em Modelo de IA.',5000)
 if(!s.end&&before.contract&&!s.contract)say(s.lastContract.name+' · '+contractResult(s.lastContract),4000)
 if(Object.values(s.tiles).some(a=>a.t===8&&before.time<a.until&&s.time>=a.until)){
  if(site.selected()?.t===8)site.select(site.selected())
  say('Barreira inativa. Abra Bairro para fazer a manutenção.',4500)
 }
 if(before.dispersed<s.dispersed)say('Os guardas dispersaram a marcha pequena.')
 if(s.land.taps.filter(Boolean).length>before.taps)say('Nova fonte conectada! A rede usará a reserva quando o rio chegar a 50%.',5000)
 if(before.bulletin!==s.bulletin&&s.march.every(p=>p.start<=before.time)){
  const broken=Object.values(s.tiles).some(a=>a.t===8&&!a.hp&&a.until>before.time)
  if(broken&&site.selected()?.t===8)site.select(site.selected())
  say(broken?'O alambrado cedeu. Repare o trecho em Bairro.':'O gradil cedeu. Repare os trechos em Terrenos.',4000)
 }
 const march=s.march.at(-1)
 if(march&&march.start>before.time){
  const team=patrols(s).at(-1)
  say(team.dispersing?'Marcha pequena. A equipe já está cuidando disso.':(march.large?'Marcha grande! ':'Marcha pequena! ')+(team.guards?'Os guardas ganharam tempo. ':'')+'Toque na faixa para negociar.')
 }
 }
 if(now-frameStep>160){hud();frameStep=now}
 world.frame(s,t,dt);flags();site.position()
 if($('boot')){$('boot').remove();window.removeEventListener('error',window.bootError);last=performance.now()}
 }
 requestAnimationFrame(frame)
}
hud();last=performance.now();requestAnimationFrame(frame)
if(location.hash==='#test')window.audit={world,state:()=>s}
