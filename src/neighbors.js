import {homes,complaintsNow,noisy,district,pressure,purchase,insulate,terms,INSULATION,PRESSURE,MOVING} from './district.js'
import {workPanel,workStatus} from './work-status.js'
import {cue} from './sound.js'
import {build,buildings,availability} from './game.js'
import {specs,level,serviceBarrier} from './systems.js'
const $=id=>document.getElementById(id)
import {cash} from './money.js'
import {adjacent,districts} from './land.js'
import {noAccess} from './cadastre.js'
const signed=n=>(n>0?'+':'')+n
const labels=['Mudança amparada','Mudança sem apoio','Deslocamento forçado']
const people=n=>n===1?'1 pessoa':n+' pessoas'
const badge=(n,word)=>'<div><b>'+n+'</b><small>'+word+'</small></div>'
const metric=(a,b,c)=>'<div class="metrics">'+a+b+c+'</div>'
const button=(id,txt,style='')=>'<button id="'+id+'" class="'+style+'">'+txt+'</button>'
const link=(txt,sub,last)=>'<span><b>'+txt+'</b><small>'+sub+'</small></span><strong>'+last+' ›</strong>'
const remaining=(a,m)=>Math.ceil((1-a.progress)*m.duration)
export function community({get,panel,close,world,events,choose,select,say}){
 const on=(id,fn)=>$(id).onclick=fn
 function open(title,body,kicker='Vale do Ipê'){
 panel('neighbors',kicker,title,body)
 }
 function focus(h){close();choose(-1);world.focus(h.x,h.z)}
 function hub(tab=0){
 const s=get(),m=district(s)
 const titles=['Casas','Isolamento','Impacto']
 const tabs='<div class="districtTabs">'+titles.map((t,i)=>button('tab'+i,t,i===tab?'currentTab':'')).join('')+'</div>'
 const totals=metric(badge(m.mood+'%','Satisfação'),badge(m.level+'/100','Ruído'),badge(m.duration+' s','Licença'))
 let html=''
 const sources=Object.entries(s.tiles).filter(([,t])=>noisy(t.t))
 const barriers=Object.entries(s.tiles).filter(([,t])=>t.t===8)
 const repair=barriers.reduce((total,[,t])=>total+(t.until<=s.time?specs(8,level(t)).service:0),0)
 if(tab===0){
 html='<p class="fine">Compre uma casa e aguarde a licença. Um datacenter ligado à fibra do bairro rende <b>25% a mais</b>. O prazo diminui com a satisfação.</p>'
 for(const h of homes){
 const a=s.lots[h.id],progress=a.sold?(s.tiles[h.key]?'Construído':a.progress>=1?'Licenciado':remaining(a,m)+' s'):(a.pressured?'Sob pressão':cash(h.value))
 html+=button('lot'+h.id,link(h.name,h.address+' · '+people(h.people),progress),'property'+(a.sold?' acquired':''))
 }
 }else if(tab===1){
 html='<p class="fine">Use Cercar no datacenter ou coloque trechos na grade. A proteção acústica dura 3 minutos. A tela segura as marchas até romper. A manutenção restaura os dois efeitos.</p>'
 if(repair)html+=button('repairAll','Reparar todos os trechos · '+cash(repair),'primary')
 barriers.forEach(([,t],i)=>{
  const a=specs(8,level(t)),due=t.until<=s.time
  html+=button('barrier'+i,link('Barreira '+(i+1)+' · Nv. '+level(t),!t.hp?'Trecho rompido':due?'Manutenção acústica vencida':'−'+a.cut+'% de ruído · Manutenção em '+Math.ceil(t.until-s.time)+' s',due?'Reparar '+cash(a.service):'Localizar'),'property'+(due?' due':''))
 })
 if(!sources.length)html+='<p>Sem máquinas barulhentas no vale.</p>'
 sources.forEach(([k,t],i)=>{
 const after=district(s,k)
 html+=button('source'+i,link(buildings[t.t][0]+' · '+(i+1),t.quiet?'Isolador instalado':'Satisfação '+signed(after.mood-m.mood)+' pts · Licença '+after.duration+' s',t.quiet?'Isolado':cash(INSULATION)),'property')
 })
 }else{
 html='<p class="fine">'+m.sales+' de 9 casas vendidas. '+people(m.people)+' em mudança ou já realocadas. '+m.staffed+' com mudança amparada.</p>'
 const history=homes.filter(h=>s.lots[h.id].sold||s.lots[h.id].pressured).sort((a,b)=>(s.lots[b.id].time||0)-(s.lots[a.id].time||0))
 const reports=complaintsNow(s,m)
 if(reports.length){
 html+='<h3>Quem ficou no bairro</h3>'
 for(const r of reports)html+='<div class="story alert"><strong>'+r.name+' · Ruído '+r.noise+'/100</strong><br>“'+r.text+'”</div>'
 html+=button('relief','Comparar isoladores')
 }
 if(history.length)html+='<h3>Histórico de negociações</h3>'
 if(!history.length)html+='<p>O bairro ainda tem todas as famílias. O histórico de cada negociação aparece aqui.</p>'
 for(const h of history){
 const a=s.lots[h.id]
 html+=button('story'+h.id,link(h.name,a.sold?labels[a.outcome]:'Rumor em circulação',people(h.people)),'property')
 html+='<div class="story">'+(a.sold?h.stories[a.outcome]:'A família ainda mora aqui. O boato abalou a confiança dos vizinhos.')+(a.pressured?' <strong>Houve pressão da empresa.</strong>':'')+'</div>'
 }
 }
 open('Bairro',totals+tabs+'<div class="records">'+html+'</div>','Vale do Ipê · '+cash(s.cash))
 if($('repairAll')){
  $('repairAll').disabled=s.cash<repair
  on('repairAll',()=>{for(const [k] of barriers)serviceBarrier(s,k);hub(1)})
 }
 if($('relief'))on('relief',()=>hub(1))
 titles.forEach((_,i)=>on('tab'+i,()=>hub(i)))
 for(const h of homes)for(const id of ['lot','story'])if($(id+h.id))on(id+h.id,()=>house(h.id))
 sources.forEach(([k],i)=>{if($('source'+i))on('source'+i,()=>acoustic(k))})
 if(tab===1)barriers.forEach(([k,t],i)=>{
  $('barrier'+i).disabled=t.until<=s.time&&s.cash<specs(8,level(t)).service
  on('barrier'+i,()=>{
   if(t.until>s.time){focus(t);select(t)}
   else if(serviceBarrier(s,k))hub(1)
  })
 })
 }
 function acoustic(k){
 const s=get(),t=s.tiles[k],m=district(s),next=district(s,k)
 if(!t)return hub(1)
 const report=metric(badge(m.level+' → '+next.level,'Ruído'),badge(m.mood+' → '+next.mood+'%','Satisfação'),badge(m.duration+' → '+next.duration+' s','Licença'))
 open(buildings[t.t][0],'<p class="fine">'+buildings[t.t][2]+'</p>'+report+'<p class="fine">'+(t.quiet?'O isolamento acústico está instalado. As placas verdes reduzem em 78% o ruído desta máquina.':'A barreira reduz em 78% o ruído desta máquina até a demolição. O cálculo considera a distância das casas e a carga atual.')+'</p>'+
 (!t.quiet?button('install','Instalar isolador · '+cash(INSULATION),'primary'):'')+button('locate','Ver no mapa')+button('sources','Outras máquinas'),'Isolamento acústico · '+cash(s.cash))
 if(!t.quiet){
 $('install').disabled=s.cash<INSULATION
 if($('install').disabled)$('install').textContent='Faltam '+cash(Math.ceil(INSULATION-s.cash))
 on('install',()=>{if(insulate(s,k)){world.sync(s);close();choose(-1);say('Isolador instalado · Satisfação '+next.mood+'% · Licença '+next.duration+' s',4000)}})
 }
 on('locate',()=>focus(t));on('sources',()=>hub(1))
 }
 function house(id,note=''){
 const s=get(),h=homes[id],a=s.lots[id],m=district(s)
 const plot=districts[h.key],size=plot.w+' × '+plot.d+' · '+plot.cells.length+' espaços'
 if(a.sold){
 const built=!!s.tiles[h.key],ready=a.progress>=1
 const status=built?'Datacenter construído':ready?'Licença aprovada':''
 const desc=ready?size+'. O ponto central tem fibra local exclusiva para datacenter. Os outros espaços estão disponíveis para construção.':'Feche o painel para o tempo avançar. Instalar isoladores pode reduzir a espera.'
 open(h.name,'<div class="story result '+(a.outcome===2?'alert':'')+'"><strong>'+labels[a.outcome]+' · '+people(h.people)+'</strong><p>'+h.stories[a.outcome]+'</p></div>'+
 '<div class="step">Pago pela empresa <b>'+cash(a.price+(a.pressured?PRESSURE:0))+'</b></div><div class="step">Revolta gerada <b>+'+(a.revolt+(a.pressured?6:0))+' pts</b></div>'+
 (ready?'<h3>'+status+'</h3><p class="fine">'+desc+'</p>':workPanel(workStatus(s,plot)))+
 (!built&&ready?button('commission','Construir datacenter · $100 mil','primary'):!ready?button('silence','Ver isoladores'):'')+
 button('locate','Ver no mapa')+button('backHub','Voltar ao bairro'),h.address+' · '+cash(s.cash))
 if($('commission')){
 const {reason}=availability(s,0)
 $('commission').disabled=!!reason||s.cash<100
 if(reason)$('commission').textContent=reason
 else if(s.cash<100)$('commission').textContent='Faltam '+cash(Math.ceil(100-s.cash))+' para construir'
 on('commission',()=>{
 const was=s.boost,err=build(s,h.x,h.z,0)
 if(err)return
 world.sync(s);focus(h);say(was&&!s.boost?'Datacenter ligado. Overclock desligado por falta de potência.':'Datacenter conectado · receita local +25%')
 })
 }
 if($('silence'))on('silence',()=>hub(1))
 on('locate',()=>focus(h));on('backHub',()=>hub(0));return
 }
 const asking=h.value+h.extra-(a.pressured?70:0)
 const photo=`<img class="lotPreview" src="${world.lotPreview(plot)}" alt="Casa de ${h.name}">`
 if(!adjacent(s,plot)){
  open(h.name,photo+noAccess+'<button class="unreachable" disabled>Fazer proposta · '+cash(a.pressured?asking:h.value)+'</button>'+button('locate','Ver no mapa')+button('backHub','Voltar ao bairro'),h.address+' · '+size)
  on('locate',()=>focus(h));on('backHub',()=>hub(0));return
 }
 open(h.name,photo+'<div class="minor">'+people(h.people)+' · Ruído local '+m.local[id]+'/100 · Valor de referência '+cash(h.value)+'<br>Terreno de '+size+'</div>'+
 '<blockquote>“'+(a.pressured?'Se o bairro vai mesmo acabar, é melhor vender agora. Mas para onde a gente vai?':h.quote)+'”</blockquote>'+
 '<label for="bid" class="bidbar">Sua oferta <b id="price"></b></label><input type="range" id="bid" min="'+(h.value-100)+'" max="'+(h.value+120)+'" step="10" value="'+(a.pressured?asking:h.value)+'">'+
 '<label class="move"><input type="checkbox" id="move">Custear a mudança no bairro (+'+cash(MOVING)+')</label>'+
 '<div class="outcome" id="preview"></div><div id="answer" role="status">'+note+'</div>'+
 button('offer','Fazer proposta','primary')+(a.pressured?'<div class="pressureNote">O boato já custou 5 pontos de satisfação e gerou 6 de revolta.</div>':button('coerce','Pressionar com boato · '+cash(PRESSURE),'danger'))+
 '<div class="smallButtons">'+button('locate','Ver no mapa')+button('backHub','Voltar ao bairro')+'</div>',h.address+' · '+cash(s.cash))
 const quote=()=>terms(s,id,Number($('bid').value),$('move').checked)
 const refresh=()=>{
 const q=quote()
 $('price').textContent=cash($('bid').value)
 $('preview').textContent='Se vender · '+labels[q.outcome]+' · +'+q.revolt+' de revolta'
 $('offer').disabled=q.price>s.cash
 $('offer').textContent=q.price>s.cash?'Faltam '+cash(Math.ceil(q.price-s.cash)):'Fazer proposta · '+cash(q.price)
 }
 $('move').onchange=$('bid').oninput=()=>{$('answer').textContent='';refresh()}
 refresh()
 on('offer',()=>{
 const result=purchase(s,id,Number($('bid').value),$('move').checked)
 cue(result==='sold'?'confirm':'error')
 if(result==='refused'){$('answer').textContent='“Por esse valor não dá. O mínimo é '+cash(quote().minimum)+'.”';return}
 if(result!=='sold')return
 world.sync(s);choose(-1)
 if(s.end){close();events();return}
 focus(h)
 })
 if(!a.pressured)on('coerce',()=>{
 open('Espalhar um boato?', '<p>A empresa vai inventar que o bairro será abandonado. Com medo de perder a casa, a família de '+h.name+' pode aceitar até $70 mil a menos.</p><div class="story">O boato custa $25 mil, reduz a satisfação em 5 pontos e soma 6 de revolta, mesmo que a compra não aconteça. Uma venda muito abaixo do valor de referência pode deslocar a família para longe.</div>'+button('confirmPressure','Espalhar o boato · $25 mil','danger')+button('cancelPressure','Voltar sem pressionar','primary'),h.address+' · Relações públicas')
 $('confirmPressure').disabled=s.cash<PRESSURE
 on('confirmPressure',()=>{if(pressure(s,id)){if(s.end){close();events()}else house(id,'A família baixou o mínimo para '+cash(asking-70)+'.')}})
 on('cancelPressure',()=>house(id))
 })
 on('backHub',()=>hub());on('locate',()=>focus(h))
 }
 const maintenance=s=>Object.values(s.tiles).some(t=>t.t===8&&t.until<=s.time)
 function hud(){
 const s=get(),m=district(s)
 $('mood').textContent=m.mood+'%'
 $('townNoise').textContent='Ruído '+m.level
 const pending=s.lots.filter(a=>a.sold&&a.progress<1)
 const due=maintenance(s)
 $('townLicense').textContent=due?'Manutenção':m.ready?m.ready+' livre'+(m.ready>1?'s':''):pending.length?'Licença '+Math.min(...pending.map(a=>remaining(a,m)))+' s':'Casas ›'
 $('town').classList.toggle('ready',due||m.ready>0)
 }
 function check(){
 const s=get(),arr=homes.filter(h=>s.lots[h.id].progress>=1&&!s.lots[h.id].reported)
 if(!arr.length)return
 for(const h of arr)s.lots[h.id].reported=true
 world.sync(s);hud()
 say(arr.length>1?arr.length+' licenças aprovadas. Abra Bairro.':'Licença aprovada · '+arr[0].address+' · Abra Bairro',5000)
 }
 on('town',()=>hub(maintenance(get())?1:0))
 return {hud,hub,house,acoustic,check}
}
