import {rates,eras,startStudy,addNeuron,train,availability} from './game.js'
import {neurons,connected,effects,approval,studyPlan,qualified,qualifiedServers,studyError} from './systems.js'

const $=id=>document.getElementById(id)
const on=(id,fn)=>{if($(id))$(id).onclick=fn}
import {cash,dollars} from './money.js'
const signed=n=>(n>0?'+':'')+n
const root={id:'core',label:'Ipê',col:0,row:0}
const icons={
 core:'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
 voz:'M3 10v4m4-9v14m5-17v20M17 6v12m4-8v4',
 arte:'M3 4h18v16H3zM3 17l6-7 5 5 2-3 5 5M16 8h.1',
 logica:'M12 3v18M8 6a3 3 0 0 1 4-3 3 3 0 0 1 5 3q9 5 2 10-1 8-7 4-6 4-7-4-7-6 3-10M5 16l3-2m11 2-3-2M8 6v3m9-3v3',
 traducao:'M2 6h12M8 3v3m4 0Q9 15 3 17m2-7 5 5m2 6 5-12 5 12m-8-4h6',
 narrador:'M5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8M9 5a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0z',
 editor:'M4 16 17 3l4 4L8 20H4zM14 6l4 4M13 20h8',
 video:'M2 6h13v12H2zM15 10l7-4v12l-7-4',
 codigo:'M7 6l-5 6 5 6m10-12 5 6-5 6M14 4l-4 16',
 busca:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
 libras:'M5 13V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v9l3-3q4-2 1 4l-5 6H8L2 14q-1-4 3-1',
 radio:'M3 8h18v12H3zM4 8l14-6M6 12h4m-4 4h2m6-2a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 restauro:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5m9-10q0 6 6 6-6 0-6 6 0-6-6-6 6 0 6-6z',
 cinema:'M3 9h18v11H3zM4 9 3 5l17-3 1 4zM7 5l3 3m3-4 3 3',
 agente:'M3 8h18v12H3zM12 3v5m-3-5h6M8 13h1m6 0h1m-6 4h4',
 tutor:'M1 9l11-6 11 6-11 6zM5 12v6q7 4 14 0v-6M22 10v8'
}
function graph(s,selected){
 const nodes=[root,...neurons]
 // Space the three families around Ipê. Offset the outer ring to keep labels off the spokes.
 const rings=[
  [[50,50]],
  [[50,32],[65,60],[35,60]],
  [[34,23],[66,23],[78,44],[62,76],[38,76],[22,44]],
  [[22,8],[78,8],[91,59],[78,91],[22,91],[9,59]]
 ]
 const point=n=>rings[n.col][n.col===1?(n.row-1)/2:Math.floor(n.row)]
 const x=n=>point(n)[0],y=n=>point(n)[1]
 const web=rings.slice(1).map(r=>`<polygon points="${r.map(pt=>pt.join(',')).join(' ')}"/>`).join('')
 const links=web+neurons.map(n=>{
  const p=nodes.find(v=>v.id===n.parent)
  const dx=x(n)-x(p),dy=y(n)-y(p)
  const midX=x(p)+dx*.5+dy*.1,midY=y(p)+dy*.5-dx*.1
  return `<path class="${s.nodes.includes(n.id)?'linked':connected(s,n)?'reach':''}" d="M${x(p)} ${y(p)} Q${midX} ${midY} ${x(n)} ${y(n)}"/>`
 }).join('')
 const dots=nodes.map(n=>{
  const active=n===root||s.nodes.includes(n.id)
  const status=active?'owned':connected(s,n)?'open':'locked'
  return `<button id="node-${n.id}" aria-pressed="${selected===n}" class="neuron ${status}" style="left:${x(n)}%;top:${y(n)}%">
  <i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="${icons[n.id]}"/></svg></i>
  <span>${n.label}</span></button>`
 }).join('')
 return `<div class="network"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${links}</svg>${dots}</div>
 <div class="netLegend"><span>Ativo</span><span>Disponível</span><span>Bloqueado</span></div>`
}
function attribute(s,n){
 const own=n===root||s.nodes.includes(n.id),ok=!own&&connected(s,n)
 const v=n===root?effects(s):n
 const text=n===root?'Efeito dos atributos e da campanha atual. Receita antes de descontos.':n.text+(n.credits&&s.promo?.id===2?' Créditos suspensos pela promoção.':'')
 const state=own?'Ativo':ok?'Disponível':'Requer '+neurons.find(a=>a.id===n.parent).label
 return `<div class="attribute"><div class="jobTitle"><b>${n===root?'Modelo atual':n.label}</b><small>${state}</small></div>
 <p class="fine">${text}</p><div class="nodeCost"><span class="${v.approval<0?'warn':''}">${signed(v.approval)} aprovação</span><span>+${v.revenue}% receita</span>
 <span>+${v.mw} MW</span><span>+${v.water} água/s</span></div>
 ${s.study?.ready&&ok?`<button class="primary" id="chooseNode">Adicionar ${n.label}</button>`:''}</div>`
}
export function modelPanel({get,panel,close,choose,say,events,inspect},id){
 const s=get(),r=rates(s),study=s.study,plan=study||studyPlan(s),labs=qualified(s,plan)
 const selected=[root,...neurons].find(n=>n.id===id)||neurons.find(n=>connected(s,n))||root
 const allLabs=Object.entries(s.tiles).filter(([,t])=>t.t===7)
 const next=eras[s.era+1],canTrain=s.nodes.length>s.era&&s.cash>=next[1]&&r.dc>=next[2]
 const ready=study?.ready,full=s.nodes.length===neurons.length
 const reason=studyError(s),labLimit=availability(s,7).reason
 const servers=qualifiedServers(s,plan)
 const paused=labs<plan.labs?'Faltam laboratórios qualificados.':servers<plan.servers?'Faltam datacenters ativos no nível exigido.':!r.on?'Ligue um datacenter.':!r.studyRate?'Falta energia.':''
 const title=ready?'Escolha um atributo':full?'Modelo completo':study?'Estudo em andamento':'Próximo estudo'
 const session=study?`<div class="meter"><span style="width:${study.progress/study.duration*100}%"></span></div>
 <p class="fine">${paused||'Faltam '+Math.ceil((study.duration-study.progress)/r.studyRate)+' s no ritmo atual.'}</p>`:
 `<button id="research" class="primary" ${reason?'disabled':''}>Estudar por ${cash(plan.cost)}</button>${reason?'<small>'+reason+'</small>':''}`
 const body=`<div class="netSummary"><b>${s.nodes.length}/${neurons.length} atributos</b><span>Aprovação ${approval(s)}%</span><span>Caixa ${cash(s.cash)}</span><span>Mensalidade ${dollars(effects(s).monthly)}</span></div>
 <div class="netLayout"><div>
 <div class="netCaption">${ready?'Estudo pronto! Toque em um ponto lilás e confirme.':'Toque nos neurônios para comparar os efeitos.'}</div>
 ${graph(s,selected)}${attribute(s,selected)}
 <div class="minor">Água em milésimos de unidade por segundo. Cada ponto do rio vale 10 unidades.</div></div>
 <div class="netSteps"><section class="jobCard"><div class="jobTitle"><b>${title}</b></div>
 ${full?'':ready?'<p class="fine">Cada estudo libera uma escolha permanente. Siga os ramos que já estão ativos.</p>':`
 <p class="fine">${labs}/${plan.labs} laboratórios de nível ${plan.level} ou superior<br>
 ${plan.servers?`${servers}/${plan.servers} datacenters ativos de nível ${plan.serverLevel} ou superior<br>`:''}
 ${plan.duration} s de processamento · ${2*plan.labs} MW extras</p>${session}`}
 <div class="smallButtons"><button id="getLab" ${labLimit?'disabled':''}>${labLimit||'Novo laboratório · $180 mil'}</button>${allLabs.length?'<button id="viewLabs">Laboratórios</button>':''}</div>
 </section>
 <section class="jobCard"><div class="jobTitle"><b>Nível ${s.era+2} · ${next[0]}</b></div>
 <p class="fine">${s.nodes.length}/${s.era+1} atributos · ${r.dc}/${next[2]} datacenters</p>
 <button id="evolve" class="primary" ${canTrain?'':'disabled'}>Avançar · ${cash(next[1])}</button></section>
 <button id="backNet">Voltar ao vale</button></div></div>`
 panel('network','Nível '+(s.era+1)+' · '+eras[s.era][0],'Modelo Ipê '+(1+s.nodes.length)+'.0',body,[])
 const params={get,panel,close,choose,say,events,inspect}
 for(const n of [root,...neurons])on('node-'+n.id,()=>{
  const scroll=$('modal').scrollTop
  modelPanel(params,n.id)
  $('modal').scrollTop=scroll
  $('modal').querySelector('.attribute').scrollIntoView({block:'nearest'})
 })
 on('getLab',()=>{close();choose(7)})
 on('viewLabs',()=>{
  panel('labs','Pesquisa · '+cash(s.cash),'Laboratórios',allLabs.map(([k,t],i)=>`<button class="property" id="lab${i}"><span>Laboratório ${i+1}<small>Lote ${k}</small></span><strong>Nível ${t.level} ›</strong></button>`).join(''),[['Voltar ao modelo',()=>modelPanel(params)]])
  allLabs.forEach(([k],i)=>on('lab'+i,()=>inspect(k)))
 })
 on('research',()=>{
  if(startStudy(s)){close();say('Estudo iniciado · '+plan.duration+' s com energia suficiente.')}
 })
 on('chooseNode',()=>{
  if(addNeuron(s,selected.id)){close();say('Ipê '+(s.nodes.length+1)+'.0 · '+selected.label+' já está no modelo.')}
 })
 on('evolve',()=>{
  const err=train(s)
  if(err)return
  choose(-1);close();events()
 })
 on('backNet',close)
}
