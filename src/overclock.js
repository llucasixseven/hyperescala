import {rates,clock,boostReason,setBoost,DAY,START,END} from './game.js'
const $=id=>document.getElementById(id)
const digits=value=>String(value).padStart(2,'0')
const money=value=>'$'+value.toLocaleString('pt-BR',{maximumFractionDigits:1})
const timeText=hour=>digits(Math.floor(hour))+':'+digits(Math.floor(hour*60+1e-7)%60)
export function readout(s){
 const c=clock(s.time),r=rates(s),heat=Math.floor(s.heat),time=Math.ceil(c.left)
 $('dispatch').dataset.peak=c.peak?'yes':'no'
 $('hour').textContent=timeText(c.hour)
 $('tariff').textContent=c.peak?'PICO ×1,5':s.autoPeak?'AUTO':'BASE'
 $('now').style.left=c.hour/24*98+'%'
 $('interval').textContent=c.peak?'Até 22h · '+time+' s':(c.left<=10?'Pico em '+time+' s':'Pico 18–22h')+' · '+(s.autoPeak?'Auto':'Ver ›')
 const btn=$('boost')
 const state=r.active?'active':s.locked?'cooling':(!r.on||r.shortfall)?'blocked':'ready'
 btn.dataset.state=state
 btn.setAttribute('aria-pressed',String(r.active))
 const readout={
 active:heat+'% calor · '+Math.ceil((100-s.heat)/r.heating)+' s',
 cooling:'Resfriando · '+Math.ceil(s.heat/r.cooling)+' s',
 blocked:r.on?'Faltam '+(+r.shortfall.toFixed(2)).toLocaleString('pt-BR')+' MW':'Sem servidores',
 ready:heat>0?heat+'% calor · Ligar':'Ligar · +60% PF'
 }[state]
 $('ocReadout').textContent=readout
 $('heat').style.width=s.heat+'%'
 btn.title=(r.active?'Desligar':'Ligar')+' overclock · '+readout
}
export function toggleBoost(s,say){
 const want=!s.boost,why=setBoost(s,want)
 const r=rates(s)
 say(why||(want?'Overclock ligado · '+money(r.income)+'/s · '+r.need+' MW':'Overclock desligado · '+money(r.income)+'/s'))
}
export function tariffs(s,modal,close,say){
 const r=rates(s),c=clock(s.time),why=boostReason(s)
 const rows=[
 ['Normal',money(r.baseIncome*c.price)+'/s · '+r.baseNeed+' MW'],
 ['Com overclock',why||money(r.boostIncome)+'/s · '+r.boostNeed+' MW'],
 ['Tempo até o limite',s.locked?'Resfriando':Math.ceil((100-s.heat)/r.heating)+' s'],
 [c.peak?'Extra neste pico':'Extra no último pico','+'+money(c.peak?s.peakBonus:s.lastBonus)]
 ]
 const card='<div class="peakTable">'+rows.map(([k,v],i)=>'<div class="step '+(i===3?'peakText':'')+'"><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div>'
 modal('market',timeText(c.hour)+' • '+(c.peak?'Pico ativo':'Próximo pico às 18h'),'Horário de pico',
 '<p class="fine">Das <b class="peakText">18h às 22h</b>, cada PF rende 50% a mais. Lotes do bairro têm mais 25% pela fibra local. O pico dura '+(END-START)+' segundos de simulação. Um dia dura '+DAY/60+' minutos.</p>'+card+
 '<p class="fine">O overclock dá +60% de processamento e dobra a energia e a água dos servidores. Ao atingir 100% de calor, volta à potência normal por 12 s. Ar frio prolonga o impulso. Em ondas de calor, as máquinas aquecem 50% mais rápido.</p>'+
 '<p class="fine">Reserva de '+Math.floor(s.charge)+' MJ. Toque em Energia para reservar carga para o pico e o overclock.</p>'+
 '<p class="fine">No automático, o jogo tenta ligar o overclock às 18h de cada dia. Às 22h ele desliga, mesmo no modo manual.</p>',
 [[s.autoPeak?'Cancelar agendamento':'Agendar overclock às 18h',()=>{
 s.autoPeak=!s.autoPeak;close()
 say(s.autoPeak?'Agendado para o próximo pico às 18h.':'Agendamento cancelado.')
 },'primary'],['Voltar ao vale',close]])
}
export function changes(s,before,say){
 const c=clock(s.time)
 if(s.end)return
 if(c.peak!==before.peak){
 if(!c.peak)say('Fim do pico · '+money(s.lastBonus)+' extras',4000)
 else say('Pico até 22h · +50% na receita'+(s.autoPeak?' · '+(s.boost?'Overclock ligado':boostReason(s)):''),3800)
 }else if(!before.locked&&s.locked)say('Limite térmico · Potência normal por 12 s.',3500)
 else if(before.boost&&!s.boost)say('Overclock desligado. '+boostReason(s))
 else if(before.locked&&!s.locked)say('Servidores resfriados. Overclock disponível.')
 else if(!c.peak&&before.left>8&&c.left<=8)say('Pico em 8 s · '+(s.autoPeak?'Overclock agendado.':'Prepare os servidores.'))
}
