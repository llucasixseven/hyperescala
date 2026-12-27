import {acceptContract,contractOffers,rates} from './game.js'
import {cue} from './sound.js'

const $=id=>document.getElementById(id)
const number=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:2})
import {cash as money} from './money.js'
const seconds=(s,job)=>Math.ceil(job.deadline-s.time)
const percent=job=>Math.min(99,Math.floor(100*job.progress/job.target))
export function contractResult(job){
 if(job.delivered)return 'Entregue · +'+money(job.bonus)
 return job.deposit?'Prazo vencido · −'+money(job.deposit):'Prazo vencido · sem custo'
}
export function contractHud(s,compute){
 const job=s.contract
 $('contractBar').hidden=!job
 $('contractTime').textContent=job?seconds(s,job)+' s':'›'
 $('contractInfo').textContent=job?percent(job)+'% · +'+money(job.bonus):'Ver propostas'
 if(job){
  $('contractBar').firstElementChild.style.width=percent(job)+'%'
  $('contracts').dataset.pace=onTrack(job,compute,job.deadline-s.time)?'ok':'slow'
 }else delete $('contracts').dataset.pace
}
function onTrack(job,compute,left){
 return compute*left+1e-8>=job.target-(job.progress||0)
}
function pace(job,compute,left){
 const required=(job.target-(job.progress||0))/left
 const ok=onTrack(job,compute,left)
 return '<div class="jobPace '+(ok?'':'slow')+'">'+(ok?'Ritmo suficiente':'Acelere')+' · Meta de '+number(required)+' PF em média</div>'
}
function offerCard(job,i,s,compute){
 const enough=s.cash>=job.deposit
 return '<section class="jobCard"><div class="jobTitle"><b>'+job.name+'</b><strong>+'+money(job.bonus)+'</strong></div>'+
 '<p class="fine">'+job.description+'</p><b>'+job.target+' PF·s em '+job.duration+' s</b>'+
 pace(job,compute,job.duration)+
 (job.deposit?'<p class="fine">Você paga '+money(job.deposit)+' de caução e recebe de volta se entregar no prazo.</p>':'')+
 '<button id="accept'+i+'" class="'+(job.deposit?'':'primary')+'" '+(enough?'':'disabled')+'>'+
 (enough?(job.deposit?'Aceitar com caução de '+money(job.deposit):'Aceitar sem custo'):'Faltam '+money(Math.ceil(job.deposit-s.cash))+' para a caução')+'</button></section>'
}
function activeCard(s,job,compute){
 const left=job.deadline-s.time
 return '<section class="jobCard"><div class="jobTitle"><b>'+percent(job)+'% entregue</b><strong>'+seconds(s,job)+' s restantes</strong></div>'+
 '<div class="meter"><span style="width:'+percent(job)+'%"></span></div>'+
 '<div class="step">Trabalho <b>'+number(Math.floor(job.progress*100)/100)+' / '+job.target+' PF·s</b></div>'+
 '<div class="step">Bônus <b>+'+money(job.bonus)+'</b></div>'+
 (job.deposit?'<div class="step">Caução em jogo <b>'+money(job.deposit)+'</b></div>':'')+
 pace(job,compute,left)+'</section>'+
 '<p class="fine">O overclock acelera a entrega. Confira o calor e a energia disponível. Servidores parados por protestos deixam de produzir.</p>'+
 '<p class="fine">Ao atingir a meta, você recebe o bônus'+(job.deposit?' e recupera a caução':'')+'. Se o prazo vencer, '+(job.deposit?'perde a caução.':'não há cobrança.')+'</p>'
}
export function contracts(s,panel,close,say){
 const job=s.contract,last=s.lastContract,compute=rates(s).compute
 const offers=contractOffers(s)
 const intro='<p class="fine">Com 1 PF, você entrega 1 PF·s por segundo. Escolha um contrato por vez e ganhe um bônus além da receita normal.</p>'
 const history=last?'<p class="fine">Último contrato · '+last.name+'<br><b>'+contractResult(last)+'</b></p>':''
 const body=job?activeCard(s,job,compute):intro+offers.map((o,i)=>offerCard(o,i,s,compute)).join('')+history
 panel('contracts','Produção de '+number(compute)+' PF · Caixa '+money(Math.floor(s.cash)),job?job.name:'Contratos',body,[['Voltar ao vale',close,job?'primary':'']])
 if(!job)offers.forEach((offer,i)=>{
  $('accept'+i).onclick=()=>{
   if(!acceptContract(s,i))return
   cue('confirm')
   close()
   say(offer.name+' · '+offer.target+' PF·s em '+offer.duration+' s')
  }
 })
}
