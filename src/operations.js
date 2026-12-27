import {media,illustrate} from './photos.js'
import {article} from './press.js'
import {cue} from './sound.js'
import {cropStress,fishing,DAY} from './systems.js'
import {buildings,rates,upgrade,setGrid,promote,clock,availability,enclose,enclosure} from './game.js'
import {approval,campaigns,campaignCost,level,specs,upgradeCost,weather,protestReport,quota,riverStatus} from './systems.js'
import {noisy,district} from './district.js'
import {contracts} from './contracts.js'
import {favored,museum,parkIndex,farmLot} from './land.js'
import {energyOpinion,studyPlan,neurons,qualified,qualifiedServers,effects,serviceBarrier,SERVICE_TIME,patrols,guardCount} from './systems.js'
const $=id=>document.getElementById(id)
const on=(id,fn)=>{if($(id))$(id).onclick=fn}
const num=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:2})
// Only changes in a story's stage raise a new notification. Continuous
// values such as the balance, temperatures and timers are kept out of it.
export function newsTopics(s,r){
 const water=riverStatus(s,r.climate),tiles=Object.values(s.tiles)
 const repairs=tiles.some(t=>t.t===8&&t.until<=s.time)
 return {
  streets:s.anger>=20?Math.floor(s.anger/20):0,
  fish:fishing(s).stage,crops:s.land.plots[farmLot.k]?0:cropStress(s).filter(n=>n>=.5).length,
  noise:repairs?2:district(s).level>=30?1:0,
  energy:r.power<r.need?3:energyOpinion(s)>0?2:r.active||r.dc>1?1:0,
  river:s.river<=0?4:s.river<=30?3:s.river<=60?2:s.river<90||water.temp>=28?1:0,port:3-water.count,
  science:s.study?.ready?'ready':s.study?'research':s.nodes.at(-1)||(tiles.some(t=>t.t===7)?'lab':''),
  promo:s.promo?'campaign'+s.promo.until:s.tokens>=quota(s)?'limit':s.lastPromo?.until>s.time-DAY/3?'end'+s.lastPromo.until:'',
  watch:s.march.length?'march'+s.march.at(-1).start:s.dispersed?'quiet'+s.dispersed:guardCount(s)?1:0,
  market:s.contract?'order'+s.contract.deadline:s.lastContract?.deadline>s.time-DAY/4?'result'+s.lastContract.deadline:clock(s.time).peak?'peak'+r.climate.day:'',
  park:s.land.taps[parkIndex],heritage:!!s.land.plots[museum.k],
  deal:s.land.council.deals&&s.land.council.deals+(favored(s)?'on':'off')
 }
}
// Keep an expired signature until the underlying event changes. Otherwise a
// permanent change (e.g. a demolished museum) would be republished every day.
export function updateFeed(s,r,read=false){
 const topics=newsTopics(s,r),history=s.feed??={},posts=[]
 for(const [key,value] of Object.entries(topics)){
  const previous=history[key]
  if(previous?.value!==value){
   const recovery=previous?.value&&!value&&['port','fish','crops'].includes(key)
   history[key]={value,at:s.time,recovery:!!recovery,read:!previous&&s.readTopics?.[key]===value}
  }
  const item=history[key]
  if(!value&&!item.recovery)continue
  if(key==='crops'&&s.land.plots[farmLot.k])continue
  const ongoing=(key==='watch'||key==='streets')&&s.march.length
  if(!ongoing&&s.time-item.at>=(item.recovery?DAY/3:DAY))continue
  if(read||value&&s.readTopics?.[key]===value)item.read=true
  posts.push({key,...item})
 }
 // Migrate the previous save format once.
 delete s.readTopics
 return {topics,posts:posts.sort((a,b)=>b.at-a.at)}
}
export const hasNews=(s,r)=>updateFeed(s,r).posts.some(item=>!item.read)
export function recentIssues(s){
 const day=weather(s.time).day
 return (s.issues||[]).filter(issue=>{
  const age=issue.publishedAt==null?day-issue.day:(s.time-issue.publishedAt)/DAY
  return !issue.delivered||age<(issue.unread?3:1)
 })
}
import {cash,dollars} from './money.js'
const row=(label,value)=>`<div class="step"><span>${label}</span><b>${value}</b></div>`
const meter=p=>`<div class="meter"><span style="width:${p}%"></span></div>`
function attributes(t,lv){
 const a=specs(t,lv)
 if(t===0)return [['Computação',num(a.pf)+' PF'],['Receita base',cash(a.pf*7)+'/s'],['Energia',a.mw+' MW'],['Água por segundo',num(a.pf*48)+' milésimos']]
 if(t===1)return [['Geração',a.mw+' MW'],['Aprovação',a.approval+' pts'],['Poluição por segundo',(a.mw*.055/180).toLocaleString('pt-BR',{maximumFractionDigits:4})]]
 if(t===2)return [['Energia limpa',a.mw+' MW'],['Aprovação','+'+a.approval+' pts']]
 if(t===3)return [['Servidores cobertos',a.cover],['Energia',a.mw+' MW']]
 if(t===4)return [['Redução de revolta',num(a.relief/100)+'/s'],['Desconto em campanhas',a.discount+'%']]
 if(t===6)return [['Capacidade',a.capacity+' MJ'],['Carga e descarga',a.flow+' MW']]
 if(t===8)return [['Resistência máxima',a.hp+' pts'],['Redução de ruído',a.cut+'%'],['Raio',a.radius+' lotes'],['Aprovação','+'+num(a.approval)+' pts'],['Manutenção',cash(a.service)]]
 if(t===9)return [['Guardas na guarita',a.guards+' / 3'],['Atraso em marchas grandes','+'+4*a.guards+' s']]
 return [['Estudos permitidos','Até nível '+lv]]
}
export function operations({get,panel,close,world,choose,say,town,neural,settings,openPaper,fishingPanel}){
 let disconnect
 function stopPhotos(){disconnect?.();disconnect=null}
 function place(t){close();choose(t)}
 function inspect(k,back){
  const s=get(),a=s.tiles[k]
  if(!a)return
  const t=a.t,lv=level(a),[name,base]=buildings[t],cost=upgradeCost(a,base),max=lv===3
  const special={4:['Campanhas',marketing],6:['Rede elétrica',grid],7:['Modelo de IA',neural],2:['Rede elétrica',grid],1:['Rede elétrica',grid]}[t]
  const figure=l=>`<figure><img alt="${name} no nível ${l}" src="${world.preview(a,l)}"><figcaption>Nível ${l}</figcaption></figure>`
  const after=max?null:attributes(t,lv+1)
  const expired=t===8&&a.until<=s.time
  const stats=attributes(t,lv).map(([label,v],i)=>`<div class="statDiff"><span>${label}</span><b>${v}</b>${max?'':`<i>→</i><strong>${after[i][1]}</strong>`}</div>`).join('')
  const body=`<div class="comparison">${figure(lv)}${max?'':'<span>→</span>'+figure(lv+1)}</div>
   <div class="upgradeStats">${stats}
   ${t===8?`<p class="minor">Resistência atual · ${Math.ceil(a.hp)} pts. ${!a.hp?'Trecho rompido. Repare para conter as marchas.':expired?'Manutenção acústica vencida.':'Manutenção em '+Math.ceil(a.until-s.time)+' s.'}</p>`:''}
   ${t===9?`<p class="minor">Guardas no vale · ${guardCount(s)}. 1 ou 2 dispersam marchas pequenas. +4 s por guarda nas grandes.</p>`:''}
   ${a.off>s.time?`<p class="warn">Parado por mais ${Math.ceil(a.off-s.time)} s.</p>`:''}
   ${noisy(t)&&!max?'<p class="minor">O ruído aumenta em 12% da emissão original.</p>':''}
   ${!max&&s.cash<cost?`<p class="warn">Faltam ${cash(Math.ceil(cost-s.cash))} para melhorar.</p>`:''}</div>`
  const buttons=[]
  if(expired)buttons.push(['Fazer manutenção · '+cash(specs(t,lv).service),()=>{
   if(serviceBarrier(s,k)){close();say('Barreira ativa por mais '+SERVICE_TIME+' s.')}
  },'primary',s.cash<specs(t,lv).service])
  if(!max)buttons.push(['Melhorar · '+cash(cost),()=>{
   if(!upgrade(s,k))return
   cue('upgrade')
   world.sync(s)
   inspect(k,back)
  },expired?'':'primary',s.cash<cost])
  if(back)buttons.push(['Voltar ao modelo',back])
  else if(special)buttons.push([special[0],()=>special[1]()])
  if(t===0){
   const {edges,cost,allowed,remaining}=enclosure(s,k)
   const n=edges.length
   const label=!n?'Alambrado completo':n>remaining?'Limite de barreiras':'Cercar · '+n+(n===1?' trecho':' trechos')+' · '+cash(cost)
   buttons.push([label,()=>{
    if(!enclose(s,k))return
    cue('build')
    world.sync(s);close();say('Alambrado completo · '+cash(cost))
   },'',!allowed])
  }
  if(noisy(t))buttons.push(['Isolamento acústico',()=>town.acoustic(k)])
  buttons.push(['Ver no mapa',()=>{close();world.focus(a.x,a.z)}])
  panel('building',(max?'Nível máximo':'Melhoria')+' · Caixa '+cash(s.cash),name,body,buttons)
  const links=document.createElement('div')
  links.className='buildingLinks'
  links.append(...$('modal').querySelectorAll('button:not(.primary,.dismiss)'))
  $('modal').append(links)
 }
 function grid(){
  const s=get(),r=rates(s),opinion=energyOpinion(s)
  let mode=s.mode,allocation=s.allocation
  const options=[['peak','Pico e OC'],['use','Usar agora'],['store','Guardar']]
  const body=`<div class="cellPack"><div class="jobTitle"><b>Reserva de energia</b><strong>${num(s.charge)} / ${r.capacity} MJ</strong></div>
   ${meter(r.capacity?s.charge/r.capacity*100:0)}
   <small>Limite de carga e descarga · ${r.flow} MW</small></div>
   ${row('Geração',r.generation+' MW')}${row('Demanda atual',r.need+' MW')}
   ${row('Aprovação das fontes',(opinion>0?'+':'')+opinion+' pts')}
   ${r.capacity?`<h3>Prioridade da rede</h3>
   <div class="districtTabs">${options.map(([m,name])=>`<button id="mode-${m}">${name}</button>`).join('')}</div>
   <p class="fine" id="modeDesc"></p>
   <label class="bidbar" for="allocation">Parte da geração para guardar <b id="allocationText"></b></label>
   <input id="allocation" type="range" min="0" max="100" step="5" value="${allocation}">
   <div id="balance"></div>`:`<p>Instale uma bateria para guardar energia.</p>`}
   <p class="fine">Déficit elétrico reduz produção e pesquisa.</p>`
  const buttons=[]
  if(r.capacity)buttons.push(['Aplicar distribuição',()=>{
   setGrid(s,mode,allocation);cue('confirm');close()
   say('Rede ajustada · '+options.find(a=>a[0]===mode)[1])
  },'primary'])
  const lock=availability(s,6).reason
  buttons.push([lock?'Bateria · '+lock:'Construir bateria · $150 mil',()=>place(6),r.capacity?'':'primary',!!lock],['Voltar ao vale',close])
  panel('grid','Central de energia · '+cash(s.cash),'Rede elétrica',body,buttons)
  if(!r.capacity)return
  function preview(){
   const temp={...s,mode,allocation},f=rates(temp)
   for(const [m] of options){
    $('mode-'+m).className=mode===m?'currentTab':''
    $('mode-'+m).setAttribute('aria-pressed',String(mode===m))
   }
   $('modeDesc').textContent={
    peak:'Guarda a fração escolhida fora do pico. Das 18h às 22h ou em overclock, a bateria cobre o que faltar.',
    use:'Interrompe a carga. A bateria passa a cobrir o que faltar em qualquer horário.',
    store:'Reserva a fração escolhida mesmo no pico. Pode faltar energia para os servidores até a bateria encher.'
   }[mode]
   $('allocation').disabled=mode==='use'
   $('allocationText').textContent=(mode==='use'?0:allocation)+'%'
   const action=f.input?`Carregando a ${num(f.input)} MW · cheia em ${Math.ceil((r.capacity-s.charge)/f.input)} s`:
    f.output?`Fornecendo ${num(f.output)} MW · esgota em ${Math.ceil(s.charge/f.output)} s`:s.charge>=r.capacity?'Reserva cheia':'Bateria em espera'
   $('balance').innerHTML=row('Uso imediato',num(f.power)+' MW')+row('Produção estimada',num(f.compute)+' PF')+
    `<div class="story ${f.factor<1||s.boost&&!f.active?'alert':''}">${action}${f.factor<1?'<br>Faltam '+num(f.need-f.power)+' MW.':''}${s.boost&&!f.active?'<br>O overclock vai desligar.':''}</div>`
  }
  for(const [m] of options)on('mode-'+m,()=>{mode=m;preview()})
  $('allocation').oninput=e=>{allocation=Number(e.target.value);preview()}
  preview()
 }
 function marketing(){
  const s=get(),p=s.promo,available=campaignCost(s,0)!==null
  let body=`<div class="cellPack"><div class="jobTitle"><b>Tokens por conta</b><strong>${Math.floor(s.tokens)} / ${quota(s)}</strong></div>
   ${meter(s.tokens/quota(s)*100)}<small>${s.tokens>=quota(s)?'Limite atingido · −5 de aprovação. ':''}A cota é renovada à meia-noite.</small></div>
   <p class="fine">A empresa paga a oferta. Cota esgotada custa 5 pontos de aprovação.</p>`
  if(p)body+=`<div class="story"><strong>${p.name} · ${Math.ceil(p.until-s.time)} s restantes</strong><br>${p.text}<br>+${p.approval} de aprovação · −${p.discount}% de receita<br>Custo até agora · ${cash(p.cost+p.waived)}</div>`
  else if(s.lastPromo)body+=`<p class="fine">Última campanha · ${s.lastPromo.name}<br>${cash(s.lastPromo.cost)} de lançamento e ${cash(s.lastPromo.waived)} em receita cedida.</p>`
  if(!available)body+='<p class="warn">Construa um escritório de marketing para lançar uma campanha.</p>'
  for(const [i,c] of campaigns.entries()){
   const cost=campaignCost(s,i)??c.cost
   body+=`<section class="jobCard"><div class="jobTitle"><b>${c.name}</b><strong>+${c.approval} pts</strong></div>
    <p class="fine">${c.text}</p><div class="burden">+${c.mw} MW · +${c.water} de água · −${c.discount}% de receita</div>
    <button id="promo${i}" ${!available||p||s.cash<cost?'disabled':''}>${s.cash<cost?'Faltam '+cash(Math.ceil(cost-s.cash)):'Lançar por '+cash(cost)} · ${c.duration} s</button></section>`
  }
  const lock=availability(s,4).reason
  const buttons=available?[]:[[lock?'Marketing · '+lock:'Construir marketing · $220 mil',()=>place(4),'primary',!!lock]]
  panel('marketing','Aprovação '+approval(s)+'% · '+cash(s.cash),'Marketing',body+'<p class="fine">Água em milésimos de unidade por segundo. Cada ponto do rio vale 10 unidades. Só uma campanha por vez.</p>',[...buttons,['Voltar ao vale',close]])
  campaigns.forEach((c,i)=>on('promo'+i,()=>{
   if(promote(s,i)){cue('confirm');close();say(c.name+' · +'+c.approval+' de aprovação por '+c.duration+' s')}
  }))
 }
 function phone(indices=false){
  const s=get(),r=rates(s),w=r.climate,next=weather(s.time,1),report=protestReport(s,r)
  const {topics,posts:recent}=updateFeed(s,r,indices!==true)
  if(indices!==true){
   s.readDay=w.day;s.readBulletin=s.bulletin
   if(w.next-s.time<=10)s.forecastRead=w.day
  }
  const stamp=$('hour').textContent
  const pop=approval(s),power=energyOpinion(s),region=district(s)
  const plan=s.study||studyPlan(s),labs=qualified(s,plan),last=neurons.find(n=>n.id===s.nodes.at(-1))
  const post=(icon,author,tag,title,text,link='',extra='')=>`<article class="storyPost">
   <div class="postMeta"><i>${icon}</i><b>${author}</b><small>${tag}</small></div>
   ${media(icon,author)}<h3>${title}</h3><p>${text}</p>${extra}
   ${link?`<button id="${link[0]}">${link[1]} <span>›</span></button>`:''}</article>`
  const later=s.nodes.includes('previsao')?weather(s.time,2):null
  const today=`<article class="frontPage storyPost" data-weather="${w.name}">
   <div class="postMeta"><b>Tempo no Ipê</b><small>Hoje</small></div>
   ${media('weather','Tempo no vale')}
   <h3>${w.title}</h3><p>${w.story}</p><div class="tomorrow">Amanhã · ${next.name} · ${next.temp}°
   ${later?`<br>Depois de amanhã · ${later.name} · ${later.temp}°`:''}</div></article>`
  const issues=recentIssues(s)
  const extra=issues.map((issue,i)=>{
   const story=article(issue)
   return `<article class="storyPost archived"><div class="postMeta"><b>${issue.unread?'LER AGORA':'EDIÇÃO EXTRA'}</b><small>Dia ${issue.day}</small></div>
    <h3>${story.title}</h3><button id="issue${i}">${story.legend} · ${story.metric} <span>›</span></button></article>`
  })
  const dry=topics.crops
  const crops=post('FA','Boa Vista',dry+' de 6 campos secos',dry?'Nem o espantalho aguenta':'Deu verde na porteira',
   dry?'A palha está tomando conta dos canteiros. O vizinho pergunta se a nuvem dos servidores também faz chover.':'A lavoura está de pé. O milho da festa junina está garantido por enquanto.')
  const f=fishing(s)
  const fish=post('PE','Clube de pesca',f.label,['O almoço mordeu a isca','Cadê o peixe que estava aqui?','A turma pendurou as varas'][f.stage],
   f.stage?'O rio mudou e o peixe sumiu. A turma do píer cobra água fresca. A aprovação caiu '+f.penalty+' pontos.':'O pessoal do píer jura que a maior tilápia do vale escapou por um triz.',
   ['newsFish','Ver pesqueiro'])
  const guards=guardCount(s),teams=patrols(s),repairs=topics.noise===2
  const streets=post('VR','Voz das Ruas',report.trend,report.headline,report.story,['newsTown','Ver manifestações'],
   `<div class="riskBand"><b>${report.marching?'Marcha nas ruas':'Risco de protesto · '+report.risk.toLowerCase()}</b><span>Aprovação ${pop}%</span></div>`)
  const energy=post('NL','Na tomada',power>0?'Ar mais limpo':power<0?'Fumaça':'Rede',
   r.power<r.need?'As luzes piscaram de novo!':power>0?'Roupa branca voltou pro varal':power<0?'O varal ganhou cheiro de churrasco':'E a luz do fim da tarde?',
   (r.power<r.need?'Falta luz para os servidores. Vale usar a reserva ou construir outra usina. ':r.output?'A bateria está segurando a bronca. ':'')+
   (power>0?'O sol anda pagando a conta. O bairro gosta dos painéis, mesmo que cada um entregue menos energia.':
    power<0?'A térmica é barata e dá conta do recado. A fumaça é que não respeita o muro. Os painéis solares custam mais, mas ganham a vizinhança.':'Sem fumaça nova na pauta de hoje. Fique de olho na demanda do fim da tarde.')+
   (s.era===0?' A solar chega no nível 2.':''),['newsGrid','Ajustar a rede'])
  const bathing=riverStatus(s,w)
  const port=post('CA','Mercado do Cais',['Fechado','Sem feira','Sem passeios','Aberto'][bathing.count],
   ['Até a canoa foi pra casa','Só sobrou o remo','O barqueiro deu meia-volta','A feira chegou de barco'][bathing.count],
   ['Os vendedores recolheram as barracas. Nem as canoas ficaram.','A feira fechou. Só os canoeiros continuam no rio.','O passeio está suspenso. A feira ainda abre de manhã.','Tem fruta no cais e passeio na curva do rio. O barco já sai lotado!'][bathing.count],
   ['newsPort','Ver o cais'])
  const river=post('RI','Rádio Ribeirinha','Rio em '+Math.ceil(s.river)+'%',
   s.river<=0?'O último peixe foi embora':!bathing.count?'As boias penduraram as chuteiras':bathing.count<3?'Todo mundo na Prainha do Cais!':'A bola caiu no rio. De novo.',
   (s.river<=0?'O leito virou uma estrada de poeira. O povo está perdendo a paciência. ':!bathing.count?(bathing.temp>=30?'O rio virou uma sopa. A turma levou as boias para casa. ':'O rio mal cobre o chinelo. Até o pessoal da boia foi embora. '):bathing.count<3?'A turma está espremida nos trechos mais fundos e frescos. ':'O jogo de bola na água só parou pra buscar o picolé. ')+
   'Torre de ar frio poupa água. E quando o overclock liga, os servidores bebem por dois. Quem mora na margem percebe.',
   ['newsRiver','Conferir o rio'])
  const science=post('LI','Laboratório Ipê','Modelo '+(1+s.nodes.length)+'.0',
   s.study?.ready?'O caderno de descobertas está cheio!':s.study?'Café passado e jaleco a postos':last?'Ipê aprendeu '+last.label.toLowerCase()+'!':labs?'Jalecos à espera do primeiro estudo':'Procura-se um laboratório',
   s.study?.ready?'Escolha uma nova habilidade. Vale ler as letras miúdas antes de bater o martelo.':
   s.study?(r.studyRate?'O estudo está rodando. Se a luz cair, a equipe guarda o trabalho para depois.':'A equipe está de braços cruzados. Confira a energia, os servidores e os laboratórios.'):
   s.nodes.length===neurons.length?'Todas as ferramentas estão no ar. Ainda dá para ajustar os detalhes!':
   (last?last.text+' ':'')+(labs<plan.labs?'Para a próxima descoberta, precisamos de '+(plan.labs-labs)+(plan.labs-labs===1?' laboratório':' laboratórios')+' de nível '+plan.level+'.':
    qualifiedServers(s,plan)<plan.servers?'A pesquisa cresceu! A equipe pediu '+plan.servers+' datacenters ligados de nível '+plan.serverLevel+' ou superior.':s.cash<plan.cost?'Tem café e tem máquina. Agora falta a verba para começar.':'A equipe já pode começar outro estudo.'),
   ['newsModel','Explorar a teia'])
  const watch=post('GP','Plantão da Praça',guards===1?'1 guarda':guards+' guardas',
   teams.some(t=>t.p.large)?'A avenida ficou pequena!':guards?'De olho nas panelas':'Guarita procura terreno',
   teams.map(({p,guards,dispersing,blocked})=>dispersing?'A turma é pequena e já está guardando os cartazes.':
    blocked?'A turma encostou no alambrado. A tela está segurando o tranco, mas já perdeu uns parafusos!':
    p.large?(guards?'Os guardas estão ganhando tempo, mas essa multidão só para com um acordo.':'Marcha grande sem guardas por perto. É hora de negociar!'):
    'A marcha é pequena, mas faltou gente na guarita. Ainda dá tempo de conversar.').join(' ')||
   (guards?'A equipe já dispersou '+s.dispersed+' manifestações pequenas. Cada guarita tem espaço para até três guardas, um por nível.':
    'A partir do nível 3, cada guarita traz um guarda. Ele dispersa grupos pequenos e ganha tempo quando o bairro inteiro sai de casa.'))
  const publicPost=post('AP','Associação da Praça',repairs?'Manutenção pendente':'Satisfação '+region.mood+'%',
   repairs?'A barreira voltou a roncar':region.level>30?'O coral das ventoinhas perdeu o tom':'Dá até pra ouvir os passarinhos',
   repairs?'Dona Ivone voltou a dormir de fone. A barreira precisa de um conserto para abafar as máquinas e recuperar a aprovação.':
   'As máquinas mais perto das casas incomodam mais. A barreira acústica ajuda a vizinhança a dormir e rende aprovação. Só não esqueça da manutenção a cada três minutos.',
   ['newsNoise','Ver isolamento'])
  const promo=post('DB','Defesa do Bolso','Planos',
   s.promo?s.promo.name+' no vale!':s.tokens>=quota(s)?'Acabaram os tokens no meio da frase!':'Fim da oferta, de volta ao plano',
   (s.promo?'A oferta acaba em '+Math.ceil(s.promo.until-s.time)+' segundos. A empresa paga a diferença. ':
    'O plano custa '+dollars(effects(s).monthly)+' por mês. A cota volta à meia-noite. ')+
   (s.era<2?'No nível 3, o marketing pode oferecer um agrado à clientela.':'Promoções animam a clientela, mas a conta de água e luz também cresce.'),['newsAds','Ver campanhas'])
  const market=post('BM','Balcão de negócios',clock(s.time).peak?'Pico':'Economia',
   s.contract?'Tem entrega no forno':topics.market.toString().startsWith('peak')?'A hora de ouro dos servidores':s.lastContract?.delivered?'Chegou o bônus!':'A entrega perdeu o prazo',
   (s.contract?'O pedido de '+s.contract.name+' vence em '+Math.ceil(s.contract.deadline-s.time)+' segundos. ':topics.market.toString().startsWith('result')?s.lastContract.name+(s.lastContract.delivered?' rendeu '+cash(s.lastContract.bonus)+' de bônus. ':' ficou sem bônus. '):'Os contratos dão bônus por serviço entregue no prazo. ')+
   'Das seis às dez da noite a computação rende mais. O relógio não dá desconto se os servidores pararem.', ['newsContracts','Ver contratos'])
  const dockButton=(id,name,path)=>`<button id="${id}" aria-label="${name}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>${name}</button>`
  const tabs=`<nav id="phoneTabs">${dockButton('newsTab','Notícias','M4 3h13v17H4zM17 8h4v10q0 2-4 2M7 7h7m-7 4h7m-7 4h4')}
   ${dockButton('dataTab','Índices','M4 19h16M6 15V9m6 6V4m6 11v-4')}
   ${dockButton('settingsTab','Ajustes','M10 2h4l.6 2.7 2 .9 2.5-1.3 2.4 3.5-2.1 2 .3 2.3L22 14l-1.9 3.8-2.8-.5-1.7 1.4L15 22H9l-.6-3.3-1.7-1.4-2.8.5L2 14l2.3-1.9.3-2.3-2.1-2 2.4-3.5 2.5 1.3 2-.9ZM8.5 12a3.5 3.5 0 1 0 7 0 3.5 3.5 0 0 0-7 0')}
   ${dockButton('exitPhone','Sair','M3 10 12 3l9 7v11h-7v-7h-4v7H3z')}</nav>`
  const heritage=s.land.plots[museum.k]?post('ML','Memória da Lagoa','Patrimônio','Até o fóssil foi despejado',
   'A demolição do museu custou 22 pontos de revolta. O acervo está de mudança e os vizinhos querem saber quem vai guardar o dinossauro.'):''
  const deal=s.land.council.deals?post('FO','Folha do Ipê',favored(s)?'Acordo ativo':'Acordo encerrado','Carimbo da prefeitura bate recorde de velocidade',
   'O último envelope rendeu 6 pontos de revolta. '+(favored(s)?'Compras diretas saem 25% mais baratas e as multas caem 60%.':'O balcão voltou a cobrar o preço cheio.')):''
  const parkNews=s.land.taps[parkIndex]?post('PS','Voz da Serra','Parque','Até o pedalinho entrou em greve',
   'A empresa puxou um cano até a cachoeira. Os banhistas trocaram as boias por cartazes e o clube de pesca agora se reúne na porta do datacenter.'):''
  const saved=unread=>extra.filter((_,i)=>issues[i].unread===unread).join('')
  const stories={streets,fish,crops,park:parkNews,heritage,deal,noise:publicPost,energy,river,port,science,promo,watch,market}
  const posts=[saved(true),report.marching&&streets+watch,today,
   ...recent.filter(({key})=>!report.marching||!['watch','streets'].includes(key)).map(({key})=>stories[key]),
   saved(false)].filter(Boolean)
  const body=`<section class="edition" aria-label="Feed do Vale">${posts.join('')}
   ${posts.length>2?'<button id="topFeed">Voltar ao início ↑</button>':''}</section>`
  const data=`<div id="phoneData"><section><small>NÍVEL ${s.era+1}</small><h3>Vale do Ipê</h3>
   <b>${pop}%</b> aprovação<br><b>${region.mood}%</b> satisfação<br><b>${region.level}</b> ruído
   <div class="dataNote">${w.temp}° · ${w.name}</div>
   <button id="toTown">Bairro</button></section></div>`
  const status=`<span>${stamp}</span><i></i><span>Dia ${w.day} <svg viewBox="0 0 42 13" fill="currentColor"><path d="M1 11V9h2v2m2 0V7h2v4m2 0V4h2v7m2 0V1h2v10"/><rect x="19" y="1" width="20" height="11" rx="2" fill="none" stroke="currentColor"/><rect x="21" y="3" width="14" height="7" rx="1"/><path d="M40 5h2v4h-2z"/></svg></span>`
  panel('phone',status,indices===true?'Painel do vale':'O Correio do Ipê','<div id="phoneScroll">'+(indices===true?data:body)+'</div>'+tabs,[])
  on('settingsTab',settings);on('exitPhone',close)
  $(indices===true?'dataTab':'newsTab').className='active'
  on('newsTab',()=>phone());on('dataTab',()=>phone(true))
  if(indices===true){
   $('phoneData').append($('stats'));$('stats').hidden=false
   on('toTown',()=>town.hub())
   return
  }
  on('newsGrid',grid);on('newsAds',marketing);on('newsModel',neural)
  on('newsFish',fishingPanel)
  on('newsPort',()=>$('r4').click())
  issues.forEach((issue,i)=>{
   on('issue'+i,()=>openPaper(issue,true))
   const el=$('issue'+i)
   if(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(issue.photo)){
    const img=document.createElement('img')
    img.src=issue.photo;img.alt=article(issue).section;el.before(img)
   }
  })
  disconnect=illustrate(world,s,$('phoneScroll'))
  on('newsTown',()=>$('r5').click());on('newsNoise',()=>town.hub(1))
  on('newsRiver',()=>$('r4').click());on('newsContracts',()=>contracts(s,panel,close,say))
  on('topFeed',()=>$('phoneScroll').scrollTop=0)
 }
 return {inspect,grid,marketing,phone,stopPhotos}
}
