import {playground,tools} from './sandbox.js'
import {construction} from './construction.js'
import {community} from './neighbors.js'
import {homeAt,district} from './district.js'
import {operations,hasNews,recentIssues} from './operations.js'
import {modelPanel,stopBrain} from './network.js'
import {DAY,weather,approval,guardCount,patrols,riverStatus,swimmingSpots,fishing,restoreModel,requiredTools} from './systems.js'
import {stream,fishingX,fishingZ,bridgeX,bridgeZ,quayX,quayZ} from './river.js'
import {article} from './press.js'
import {issuePhoto} from './photos.js'
import {panelMotion} from './motion.js'
import {companion,badge,wardrobe} from './assistant.js'
import {readout,toggleBoost,tariffs,changes} from './overclock.js'
import {contracts,contractHud,contractResult} from './contracts.js'
import {clock,eras,endings,key,fresh,build,tick,mars,rates,negotiate,decide} from './game.js'
import {view} from './view.js'
import {expansion} from './expansion.js'
import {PATH_TOOL,ENTRY_TOOL,editPath,districts,cleared,lakeAt,waterSupply,sources,restoreLand} from './land.js'
import {cash} from './money.js'
import {workLabels} from './work-status.js'
import {installAudio,listen,cue,mixer,bindMixer} from './sound.js'
import music from './audio/vale.mp3'
import river from './audio/river.mp3'
import motor from './audio/motor.mp3'
import cow from './audio/cow.mp3'
import whistle from './audio/whistle.mp3'
import step from './audio/step.mp3'
import diesel from './audio/diesel.mp3'
installAudio({river,motor,music,cow,whistle,step,diesel})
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
const info=['Cada PF rende $7 mil/s. No pico, rende $10,50 mil/s.','Se faltar energia, a produção cai.','1 PF por datacenter básico. Com overclock, 1,6 PF.','A fumaça das térmicas e a expansão desgastam o planeta. A zero, a partida termina.','Ar frio reduz o uso de água dos servidores cobertos em 80%.','Negocie por $30 mil ou perca 10 s de produção. Com 100% de revolta, a partida termina.']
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
 if(site.open()){cue('close');return site.clear()}
 if(site.moving())return site.place(x,z)
 const tool=site.tool()
 if(tool===PATH_TOOL||tool===ENTRY_TOOL){
  const err=editPath(s,x,z,tool)
  if(err){cue('error');return say(err)}
  world.sync(s);cue('build')
  if(tool===ENTRY_TOOL)choose(-1)
  return
 }
 if(tool<0&&Math.abs(x-fishingX-.32)<1.24&&Math.abs(z-fishingZ)<1.05)return fishingPanel()
 if(tool<0&&x<quayX+.85&&x>quayX-4&&Math.abs(z-quayZ)<2.2)return $('r4').click()
 const lot=districts[key(x,z)],lake=lakeAt(x,z)
 if(lake>=0)return land.map(lake)
 if(lot&&!cleared(s,lot))return land.parcel(districts[lot.root])
 const parcel=homeAt[key(x,z)]
 if(parcel&&!s.tiles[parcel.key]&&(tool<0&&!s.land.paths[lot.k]||s.lots[parcel.id].progress<1)){
 choose(-1);town.house(parcel.id);return
 }
 if(tool<0){
 const a=s.tiles[key(x,z)]
 if(a){site.select(a);cue('select')}
 else if(cleared(s,lot))land.fence(lot.k)
 else site.clear()
 return
 }
 const boosting=s.boost
 const err=build(s,x,z,tool)
 if(err){cue('error');return say(err)}
 cue('build')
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
const town=community({get:()=>s,panel,close,world,events,choose,say})
const land=expansion({get:()=>s,choose,panel,close,world,town,events,say})
click('territory',()=>land.map())
const motion=panelMotion($('modal'),$('overlay'),$('phone'))
const guide=companion()
function advise(text,mood){
 if(dialog||site.open()||site.moving()||site.tool()>=0||!guide.warn(text,mood))say(text,4800)
 else say('')
}
const ops=operations({get:()=>s,openPaper,fishingPanel,panel,close,world,choose,say,town,neural,settings:menu})
function neural(){modelPanel({get:()=>s,panel,close,choose,say,events,inspect:ops.inspect,grid:ops.grid})}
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
 const freshPost=hasNews(s,r)
 const unread=freshPost||recentIssues(s).some(i=>i.unread)||w.day>s.readDay||forecast&&s.forecastRead!==w.day
 if(unread&&!dialog&&!$('phone').classList.contains('unread'))cue('news',0)
 $('phone').classList.toggle('unread',unread)
 $('reserve').hidden=!r.capacity
 if(r.capacity)$('reserve').firstElementChild.style.width=s.charge*100/r.capacity+'%'
 $('promoBar').hidden=!s.promo
 if(s.promo)$('promoBar').firstElementChild.style.width=(s.promo.until-s.time)*100/s.promo.duration+'%'
 const percent=s.study?Math.floor(s.study.progress*100/s.study.duration):Math.min(100,Math.floor(100*s.nodes.length/requiredTools(s)))
 put('train','<strong>'+badge+'Modelo de IA</strong><i class="modelTrack"><i style="width:'+percent+'%"></i></i>')
 $('train').setAttribute('aria-label','Modelo de IA · '+percent+'% · Nível '+(s.era+1))
 $('train').classList.toggle('ready',!!s.study?.ready)
 if(!r.on&&s.cash<100&&!r.dc&&!dialog&&!$('notice').className)say('Sem servidores e sem caixa. Reinicie em Ajustes no celular.',7000)
}
function close(toPhone=false){
 cue(dialog==='phone'||toPhone===true?'pocket':'close',1)
 if(dialog==='land')land.leave()
 stopBrain()
 ops.stopPhotos()
 motion.hide(toPhone===true)
 dialog='';last=performance.now();hud()
}
function modal(id,k,h,body,buttons){
 if(id!==dialog)cue(({phone:'phone',paper:'paper',network:'signal',end:'down',crisis:'warning'})[id]||'open',1)
 if(dialog==='land'&&id!=='land')land.leave()
 stopBrain()
 guide.dismiss()
 ops.stopPhotos()
 motion.show(id,id===dialog)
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
 if(id==='network')return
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
let currentIssue
function openPaper(issue,reading=false){
 currentIssue=issue
 const {section,title,lead,story,tip,metric,legend}=article(issue)
 const photo=issuePhoto(world,s,issue)
 issue.delivered=true
 if(reading)issue.unread=false
 const content=`<div class="paperFold">
  <div class="masthead">O Correio do Ipê</div>
  <div class="folio"><b>EDIÇÃO EXTRA</b><span>Vale do Ipê &nbsp; • &nbsp; Dia ${issue.day}</span><b>${section}</b></div>
  <h1>${title}</h1>
  <div class="columns"><figure><img src="${photo}" alt="${section} no vale"><figcaption>${legend} &nbsp; / &nbsp; Vale do Ipê</figcaption></figure>
   <div><strong>${metric}</strong><em>${legend}</em><p>${lead}</p></div></div>
  ${reading?`<div class="inDepth"><p>${story}</p><p>${tip}</p></div>`:''}
  </div>`
 const buttons=reading?[['Concluir leitura',close,'primary']]:[['Ler agora',()=>openPaper(issue,true),'primary'],['LER MAIS TARDE',()=>close(true)]]
 modal('paper','','',content,buttons)
 $('modal').dataset.area='paper'
 $('modal').classList.toggle('reading',reading)
 if(reading)$('modal').querySelector('.inDepth').animate([{opacity:0},{opacity:1}],250)
}
function fishingPanel(){
 const f=fishing(s),{temp}=riverStatus(s)
 const photo=world.photo(s,fishingX+.62,fishingZ,4.12,.23,.88,.48)
 const summary=['O clube saiu cedo. Hoje tem peixe na brasa!','A água mudou. Metade da turma voltou com o balde vazio.','O clube suspendeu a pesca e cobra a recuperação do rio.'][f.stage]
 panel('fishing','Clube de pesca · '+f.label,'Pesqueiro do Ipê',
  `<img src="${photo}" class="lotPreview" alt="Pescadores no píer"><p>${summary}</p>
   <div class="step">Rio <b>${Math.ceil(s.river)}% · ${s.river?num(temp)+' °C':'Leito seco'}</b></div>
   <div class="step">Aprovação <b>${-f.penalty} pts</b></div><div class="step">Revolta <b>+${f.pressure.toLocaleString('pt-BR')}/s</b></div>`,
  [['Ver píer',()=>{close();world.focus(fishingX+.58,fishingZ,2.55)},'primary']])
}
function restart(){
 if(s.sandbox){begin(playground());return}
 begin(fresh())
}
function events(){
 if(s.end){
 const [h,txt]=endings[s.end]
 modal('end','Final • '+eras[s.era][0],h,'<p>'+txt+'</p><p>Caixa '+cash(s.cash)+' · '+rates(s).dc+' datacenters · '+Math.floor(s.time/60)+' min '+Math.floor(s.time%60)+' s</p><p>'+district(s).sales+' casas vendidas · '+district(s).people+' pessoas realocadas · '+district(s).mood+'% de satisfação</p>',[['Jogar de novo',restart,'primary'],['Tela inicial',home]])
 }else if(s.crisis){
 const [, , ,h,txt]=eras[s.era]
 const resolve=hide=>{decide(s,hide);close();events()}
 modal('crisis','Crise • '+eras[s.era][0],h,'<p>'+txt+'</p><p>Caixa '+cash(s.cash)+' · Revolta '+Math.floor(s.anger)+'%</p>',[['Abafar por '+cash(s.era*100)+' · +4 de revolta',()=>resolve(true),'primary',s.cash<s.era*100],['Assumir · +18 de revolta',()=>resolve(false)]])
 }
}
function progress(){
 const items=eras.map(([n,p,d],i)=>'<div class="step '+(s.era===i?'current':'')+'"><span>'+(i+1)+' · '+n+'</span><span>'+(s.era===i?'Era atual':s.era>i?'Concluída':cash(p)+' · '+d+' DC · '+i+' atributo'+(i===1?'':'s'))+'</span></div>').join('')
 modal('progress','Progresso','Corrida pela AGI',items+'<p>Cada nível aumenta os limites da loja. O gradil acompanha as compras de terrenos. O nível 2 libera solar e bateria. O nível 3 libera marketing e guarita. Pesquise atributos na teia de IA para avançar. A partir de Império, você também pode fugir para Marte.</p>',[['Modelo de IA',neural,'primary'],['Voltar ao vale',close],['Fugir para Marte · $8 mi',()=>{mars(s);events()},'',s.era<3||s.cash<8000]])
}
const saveKey='hyperescala.vale.v5'
function readSave(){
 try{
  const slot=JSON.parse(localStorage.getItem(saveKey))
  if(slot?.version===1&&!slot.game?.sandbox&&slot.game?.land&&Array.isArray(slot.game.nodes)&&slot.game.era<eras.length-1)return restoreModel(restoreLand(slot.game))
 }catch{}
 return null
}
let titleScreen=true,suspended,postcardTime=0,frozen=false
window.addEventListener('resize',()=>frozen=false)
function home(){
 if(dialog)close()
 if(!titleScreen&&!s.sandbox&&!s.end)suspended=s
 s=fresh();t=0;titleScreen=true
 site.clear();guide.dismiss();say('')
 document.body.classList.add('titleScreen')
 $('testTools').hidden=true
 const saved=suspended||readSave()
 $('continueGame').hidden=!saved
 if(saved){
  $('continueGame').querySelector('small').textContent='Dia '+weather(saved.time).day+' · Nível '+(saved.era+1)+' · '+cash(saved.cash)
  click('continueGame',()=>begin(saved))
 }
 world.sync(s)
}
function begin(state,tutorial=false){
 if(dialog)close()
 titleScreen=false
 document.body.classList.remove('titleScreen')
 s=state;t=0;frozen=false
 if(!s.sandbox)suspended=null
 $('testTools').hidden=!s.sandbox
 choose(-1);say('');world.reset();world.sync(s);hud()
 if(tutorial)guide.start()
 events()
 last=performance.now()
 cue('confirm')
}
click('newGame',()=>begin(fresh(),true))
click('tryGame',()=>begin(playground()))
$('testTools').prepend($('tryGame').querySelector('svg').cloneNode(true))
click('testTools',()=>{
 if(!s.sandbox||dialog||guide.active())return
 tools({s,world,panel,close,inspect:ops.inspect,council:land.council,neural,events,menu,reset:restart,home,guide})
})
function menu(){
 const saved=!s.sandbox&&readSave()
 const save=()=>{
  if(s.sandbox)return
  try{
   localStorage.setItem(saveKey,JSON.stringify({version:1,game:s},(k,v)=>k==='screen'?undefined:v))
   menu()
   $('saveStatus').textContent='Partida salva neste navegador.'
   cue('confirm')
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
 const body=`<div id="preferences"><section><p id="saveStatus" class="fine">${saved?'Última partida salva · Dia '+weather(saved.time).day+' · Nível '+(saved.era+1):'Salve neste navegador antes de fechar a partida.'}</p>
  <div class="smallButtons"><button id="saveGame">Salvar partida</button><button id="restoreGame" ${saved?'':'disabled'}>Retomar partida</button></div>
  <button id="toHome">Tela inicial</button>
  ${mixer}
  </section><section>
  <div class="kicker artTitle">Pipê · Assistente <button id="artSet"></button></div>
  ${wardrobe}
  <div class="smallButtons"><button id="replayGuide">Ver tutorial</button><button id="botSound"></button><button id="botTips"></button></div>
  <div class="kicker">Qualidade gráfica</div><div class="row" id="quality"></div></section></div>`
 modal('menu','Hyperescala · Pausa','Configurações',body,[
  ['Continuar',close,'primary'],
  ['Ver eras e viagem a Marte',progress],
  ['Reiniciar partida',()=>modal('reset','Reiniciar','Começar de novo?','<p>O progresso sem salvar será perdido.</p>',[['Cancelar',menu,'primary'],['Reiniciar',restart,'danger']]),'danger']
 ])
 click('toHome',home)
 if(s.sandbox){
  $('saveStatus').textContent='Modo de testes · A campanha fica separada.'
  $('saveGame').parentElement.remove()
 }else{
  click('saveGame',saveGame);click('restoreGame',restore)
 }
 guide.controls(close)
 bindMixer()
 ;['Baixa','Média','Alta'].forEach((n,i)=>{
 const b=document.createElement('button');b.textContent=n;b.className=i===world.quality()?'primary':'';b.onclick=()=>{world.preset(i);menu()};$('quality').append(b)
 })
}
// The settings menu freezes the simulation while open.
click('boost',()=>{if(!dialog){const before=s.boost;toggleBoost(s,say);cue(s.boost===before?'error':s.boost?'boost':'down');hud()}})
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
 const crowd=count===0?'Os banhistas foram embora.':count===1?'Só a Prainha do Cais ainda tem banhistas.':count+' trechos com banhistas.'
 const waterInfo=`<div class="step">Temperatura da água <b>${s.river>0?temp.toLocaleString('pt-BR')+' °C':'Rio seco'}</b></div>
  <div class="step">Pesca <b>${fishing(s).label}</b></div>
  <div class="step">Cais <b>${['Atividades suspensas','Só canoas','Feira e canoas','Feira e passeios'][count]}</b></div><p class="fine">${crowd}</p>`
 const visit=()=>{close();const {z}=swimmingSpots[0];world.focus(stream(z)-.35,z,1.96)}
 const detail=(w.loss>0?'A seca baixa o rio mesmo com as máquinas paradas. ':w.loss<0?'A chuva repõe água no rio. ':'')+
  (tap<0?'Sem reserva conectada.':(s.river<=50&&trend>0?'Captando de ':'Reserva · ')+sources[tap].name+' · '+Math.ceil(s.land.stock[tap])+'%.')
 const photo=`<img class="lotPreview" alt="Mercado e Prainha do Cais" src="${world.photo(s,quayX-3,quayZ,12,.3,-.56,.69)}">`
 panel('river',w.name+' · Rio em '+Math.ceil(s.river)+'%','Água do vale',photo+waterInfo+'<div class="step">Saldo da rede <b>'+water(-trend)+' ponto/s</b></div><p class="fine">'+detail+'</p>',[
  ['Ver o mercado',()=>{close();world.focus(quayX-2,quayZ,1.08)},'primary'],
  ['Prainha do Cais',visit],['Clube de pesca',fishingPanel],
  ['Ver a ponte',()=>{close();world.focus(bridgeX,bridgeZ-1,.51)}]])
})
click('r5',()=>{
 const r=rates(s)
 const teams=patrols(s)
 const list=teams.map(({p,guards,dispersing,remaining,blocked,hold})=>`<div class="step"><span>${p.count?p.count+' pessoas':p.large?'Grande':'Pequena'} · ${guards} guarda${guards===1?'':'s'}</span><b>${dispersing?'Dispersão em':blocked?'Gradil resiste por':'Chegada em'} ${Math.ceil(blocked?hold:remaining)} s</b></div>`).join('')
 const team=`<div class="step"><span>Guardas no vale</span><b>${guardCount(s)}</b></div>${list}
 <div class="step">Pescadores <b>${-fishing(s).penalty} de aprovação</b></div>
 <div class="step">20% de revolta <b>1 guarda dispersa</b></div><div class="step">30% <b>2 guardas dispersam</b></div>
 <div class="step">40% · marcha grande <b>+4 s por guarda</b></div>`
 panel('protests','Aprovação pública · '+approval(s)+'%','Manifestações',team+'<p>'+info[5]+'</p><div class="step">Consumo extra <b>+'+r.strain.toLocaleString('pt-BR',{maximumFractionDigits:3})+'/s</b></div>',[['Campanhas de marketing',ops.marketing,'primary'],['Ver o noticiário',()=>ops.phone()]])
})
document.onkeydown=e=>{
 if(titleScreen)return
 if(guide.active()){
  if(e.key==='Escape')guide.dismiss()
  if((e.key==='Enter'||e.key==='ArrowRight')&&!e.repeat){e.preventDefault();$('nextGuide').click()}
  return
 }
 if(!dialog&&site.moving()&&e.key.toLowerCase()==='r'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  e.preventDefault()
  if(!e.repeat)site.rotateBuilding()
  return
 }
 if(!dialog&&e.code==='KeyO'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)$('boost').click()
 if(e.key==='Escape'){
 if(e.repeat||s.crisis||s.end)return
 if(dialog==='paper')close(currentIssue.unread)
 else if(dialog)close()
 else if(site.open()||site.moving()||site.tool()>=0||site.selected())choose(-1)
 else menu()
 }
}
const markers=new Map()
const markWorks=workLabels($('markers'),world,land.parcel)
function flags(){
 markWorks(s)
 const placed=[]
 const teams=patrols(s)
 for(const [a,el] of markers)if(!s.march.includes(a)&&!(s.tiles[key(a.x,a.z)]===a&&a.off>s.time)){el.remove();markers.delete(a)}
 for(const a of [...s.march,...Object.values(s.tiles).filter(v=>v.off>s.time)]){
 if(!markers.has(a)){
 const el=document.createElement('button');el.className='flag'
 el.onclick=()=>{
  if(!a.k)return say('O servidor volta a funcionar automaticamente.')
  const ok=negotiate(s,a);cue(ok?'confirm':'error')
  say(ok?'Acordo fechado por $30 mil.':'Você precisa de $30 mil.')
 }
 $('markers').append(el);markers.set(a,el)
 }
 const el=markers.get(a),pos=a.k?a.screen:world.project(a.x,.94,a.z)
 const team=a.k&&teams.find(t=>t.p===a)
 const label=team?.path.viaGap&&!team.atGate&&!team.blocked&&!team.dispersing?'Desvio · '+Math.ceil(team.remaining)+'s · $30 mil':team?.blocked?'Retida · '+Math.ceil(team.hold)+'s · $30 mil':team?(a.large?'Grande':'Pequena')+' · '+Math.ceil(team.remaining)+'s'+(team.dispersing?' · Dispersando':' · $30 mil'):'Parado · '+Math.ceil(a.off-s.time)+'s'
 if(el.textContent!==label)el.textContent=label
 el.disabled=!!team?.dispersing
 const x=Math.max(90,Math.min(innerWidth-90,pos[0]))
 const minY=x<340?126:86
 const at=Math.max(minY,Math.min(innerHeight-84,pos[1]))
 let y=at
 for(let n=1;n<=placed.length*2;n++){
  if(!placed.some(p=>Math.abs(p.x-x)<179&&Math.abs(p.y-y)<37))break
  const offset=Math.ceil(n/2)*38
  y=Math.max(minY,Math.min(innerHeight-84,at+(n%2?-offset:offset)))
 }
 placed.push({x,y})
 el.style.left=x+'px';el.style.top=y+'px'
 }
}
document.onvisibilitychange=()=>last=performance.now()
function frame(now){
 const dt=Math.min(1,Math.max(0,(now-last)/1000));last=now
 if(!document.hidden){
 if(titleScreen){
  postcardTime+=dt
  world.postcard(postcardTime)
  world.frame(s,postcardTime,dt)
  listen(now,world,s,false)
 }else{
 if(!guide.active()&&!dialog&&!site.open()&&!site.moving()){
 const before={...clock(s.time),boost:s.boost,locked:s.locked,contract:s.contract,time:s.time,ready:s.study?.ready,promo:s.promo,dispersed:s.dispersed,taps:s.land.taps.filter(Boolean).length,bulletin:s.bulletin,anger:s.anger,river:s.river}
 const step=dt*(s.sandbox?.speed||1)
 tick(s,step);t+=step
 if(s.end)events()
 changes(s,before,say);town.check()
 const today=weather(s.time)
 if(today.next-DAY>before.time||!before.ready&&s.study?.ready)cue('news')
 if(!before.boost&&s.boost)cue('boost')
 if(before.bulletin!==s.bulletin)cue('warning',1)
 if(before.contract&&!s.contract)cue(s.lastContract.delivered?'confirm':'error')
 if(!before.locked&&s.locked)cue('down')
 if(!s.end&&before.time<today.next-10&&s.time>=today.next-10){
  const next=weather(s.time,1)
  if(next.temp>=36)advise('Amanhã, '+next.temp+' °C! Vou fritar meus circuitos. Prepare o ar frio e poupe água.')
  else say('Previsão de amanhã · '+next.name+'. Confira o celular.',4200)
 }
 if(!s.end&&before.anger<20&&s.anger>=20)advise('Ouvi panelas! Com 20% de revolta já podem surgir marchas. Confira as brechas no gradil.')
 if(!s.end&&!before.locked&&s.locked)advise('Ufa! Bati no limite de calor. Preciso de 12 s para esfriar.')
 if(!s.end&&before.river>56&&s.river<=56)advise('A feira fechou! Abra Rio no celular e confira o consumo de água.')
 if(!s.end&&before.time<today.next-DAY)say('Correio do Ipê · '+today.name+' hoje. Amanhã, '+weather(s.time,1).name.toLowerCase()+'. Veja o celular.',5200)
 if(!s.end&&before.promo&&!s.promo)say('Fim da campanha · '+before.promo.name)
 if(!s.end&&!before.ready&&s.study?.ready)advise('Terminei o estudo! Escolha meu próximo atributo em Modelo de IA.','happy')
 if(!s.end&&before.contract&&!s.contract)say(s.lastContract.name+' · '+contractResult(s.lastContract),4000)
 if(before.dispersed<s.dispersed)say('Os guardas dispersaram a marcha pequena.')
 if(s.land.taps.filter(Boolean).length>before.taps)say('Nova fonte conectada! A rede usará a reserva quando o rio chegar a 50%.',5000)
 if(before.bulletin!==s.bulletin&&s.march.every(p=>p.start<=before.time)){
  say('O gradil cedeu. Repare em Terrenos → Campus.',4000)
 }
 const march=s.march.at(-1)
 if(march&&march.start>before.time){
  cue('warning')
  const team=patrols(s).at(-1)
  say(team.dispersing?'Marcha pequena. A equipe já está cuidando disso.':(march.large?'Marcha grande! ':'Marcha pequena! ')+(team.guards?'Os guardas ganharam tempo. ':'')+'Toque na faixa para negociar.')
 }
 }
 if(now-frameStep>160){hud();frameStep=now}
 // During the tour and interior views the city is static. Keep the GPU
 // available for the close-up, repainting the background after resizes.
 const pauseMap=guide.active()||dialog==='building'
 if(!(frozen&&pauseMap)&&dialog!=='network'&&!$('phone').classList.contains('inHand')){
  world.frame(s,t,dt);flags();site.position()
 }
 frozen=pauseMap
 if(dialog==='land')land.paint()
 listen(now,world,s,!!dialog||guide.active()||site.open()||!!site.moving())
 guide.paint(now)
 if(!guide.active()&&!dialog&&$('overlay').hidden&&!site.open()&&!site.moving()&&site.tool()<0&&!s.end&&!s.crisis){
  const pending=s.issues?.find(i=>!i.delivered)
  if(pending){say('');openPaper(pending)}
 }
 }
 if($('boot')){$('boot').remove();window.removeEventListener('error',window.bootError);last=performance.now()}
 }
 requestAnimationFrame(frame)
}
home();last=performance.now();requestAnimationFrame(frame)
if(location.hash==='#test')window.audit={world,state:()=>s}
