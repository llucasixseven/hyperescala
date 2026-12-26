import {rates,eras,startStudy,addNeuron,train,availability,buildings} from './game.js'
import {badge} from './assistant.js'
import {neurons,graphNodes,byId,missingPath,effects,approval,studyPlan,qualified,qualifiedServers,level} from './systems.js'
import {owned,core} from './refinements.js'
import {cash,dollars} from './money.js'
import {brain} from './brain.js'

const $=id=>document.getElementById(id)
const signed=n=>(n>0?'+':'')+n.toLocaleString('pt-BR',{maximumFractionDigits:2})
const icons={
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
let current
export function stopBrain(){
 current?.dispose()
 current=null
}
function markers(){
 return [core,...neurons].map(n=>`<span id="node-${n.id}" class="synMarker" tabindex="0" role="button" aria-label="${n.label}">
  <i>${n===core?badge:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="${icons[n.id]}"/></svg>`}</i>
  <b>${n.label}${n===core?'<small id="synLevel"></small>':''}</b>
 </span>`).join('')
}

function stats(n,fx){
 if(n.tool)return `<div class="synStats"><b>${n.effect} ${signed(n.value)}${n.stat==='approval'?'':'%'}</b></div>`
 const mw=n.mw*(1+fx.efficiency/100),water=n.water*(1+fx.cooling/100)
 return `<p>${n.text}</p><div class="synStats"><b class="${n.approval<0?'negative':''}">${signed(n.approval)} aprovação</b><b>${signed(n.revenue)}% receita</b>
  <b class="usage">${signed(mw)} MW</b><b class="usage">${signed(water)} água/s</b></div>`
}

export function modelPanel(params,id,view){
 const {get,panel,close,choose,say,events,inspect,grid}=params
 const s=get()
 const next=eras[s.era+1]
 let selected=null
 panel('network','','',`<div class="synScene" tabindex="0" aria-label="Modelo de IA. Arraste para girar. Use as setas para escolher pontos.">
   <canvas aria-hidden="true"></canvas>${markers()}<span class="synTip" hidden></span>
   <div class="synHelp">Arraste para girar <i>·</i> Roda ou pinça para ampliar <i>·</i> Toque no fundo para sair</div>
  </div><aside id="synCard" aria-live="polite" hidden></aside>`)
 const scene=document.querySelector('.synScene'),card=$('synCard')
 const map=brain(scene,s,select,close,view)
 current=map
 scene.focus({preventScroll:true})
 for(const n of [core,...neurons]){
  const el=$('node-'+n.id)
  el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(n,true)}}
  el.onclick=e=>{if(!e.detail)select(n,true)}
 }
 function returnToGraph(){
  const pose=map.pose(),point=selected?.id
  return ()=>modelPanel(params,point,pose)
 }
 function status(){
  $('synLevel').textContent='Nível '+(s.era+1)+(s.nodes.length>s.era?' ↑':'')
 }
 status()
 if(id)select(byId.get(id),true)

 // Unmet requirements are actual links, shared by the point and study views.
 function checks(){
  const rows=[]
  const add=(ok,text,open)=>rows.push({ok,text,open})
  function money(price){
   add(s.cash>=price,'Custo · '+cash(price),()=>{
    const short=price-s.cash,income=rates(s).income
    panel('finance','Caixa · '+cash(s.cash),'Faltam '+cash(short),
     `<p>${income?'Cerca de '+Math.ceil(short/income)+' s a '+cash(income)+'/s.':'Ative um datacenter para gerar receita.'}</p>`,
     [['Retomar simulação',close,'primary'],['Voltar ao modelo',returnToGraph()]])
   })
  }
  function labs(plan){
   const total=qualified(s,plan)
   add(total>=plan.labs,`${Math.min(total,plan.labs)}/${plan.labs} laboratório${plan.labs>1?'s':''} · Nv. ${plan.level}`,()=>facility(7,plan.level,plan.labs))
   if(plan.servers){
    const active=qualifiedServers(s,plan)
    add(active>=plan.servers,`${Math.min(active,plan.servers)}/${plan.servers} DCs ativos · Nv. ${plan.serverLevel}`,()=>facility(0,plan.serverLevel,plan.servers))
   }
  }
  const html=()=>`<div class="synReq">${rows.map(({ok,text},i)=>ok?`<span>✓　${text}</span>`:
   `<button data-req="${i}">${text}<b>›</b></button>`).join('')}</div>`
  function bind(){
   document.querySelectorAll('#modal [data-req]').forEach(el=>el.onclick=rows[el.dataset.req].open)
  }
  return {add,money,labs,html,bind,ready:()=>rows.every(row=>row.ok)}
 }

 function facility(t,lv,count){
  const [name,cost]=buildings[t],limit=availability(s,t)
  const list=Object.entries(s.tiles).filter(([,tile])=>tile.t===t)
   .sort(([,a],[,b])=>Number(level(a)>=lv)-Number(level(b)>=lv))
  const rows=list.map(([k,tile],i)=>`<button id="facility-${i}" class="property"><span>${name} · Nv. ${level(tile)}<small>Lote ${k}</small></span><strong>${tile.off>s.time?'Parado':level(tile)<lv?'Melhorar ›':'✓'}</strong></button>`)
  const back=returnToGraph()
  const action=limit.reason?[limit.reason+' · Ver nível',()=>modelPanel(params,'core')]:
   ['Construir · '+cash(cost),()=>{close();choose(t)},'primary',s.cash<cost]
  panel('facilities','Modelo Ipê · '+cash(s.cash),name+(count>1?'s':'')+' · Nv. '+lv,
   `<p class="fine">${count} necessário${count===1?'':'s'} · ${limit.count}/${limit.limit} no vale</p>`+rows.join(''),[action,['Voltar ao modelo',back]])
  list.forEach(([k],i)=>$('facility-'+i).onclick=()=>inspect(k,back))
 }

 function study(){
  const c=checks(),plan=s.study||studyPlan(s),now=rates(s)
  c.labs(plan)
  if(!s.study)c.money(plan.cost)
  const seconds=Math.ceil((plan.duration-(plan.progress||0))/(now.studyRate||1+effects(s).speed/100))
  if(s.study&&!now.studyRate&&c.ready())c.add(false,'Confira a rede elétrica',grid)
  const back=returnToGraph()
  const process=s.study?`<div class="meter"><span style="width:${100*plan.progress/plan.duration}%"></span></div>`:''
  const action=s.study?['Retomar simulação',close,'primary']:['Estudar · '+cash(plan.cost),()=>{
   if(startStudy(s)){close();say('Estudo iniciado · '+seconds+' s com energia suficiente.')}
  },'primary',!c.ready()]
  panel('research','Laboratório · '+cash(s.cash),s.study?'Estudo em andamento':'Novo estudo',
   `<p class="fine">${seconds} s · +${plan.labs*2} MW · Libera uma ferramenta</p>${process}${c.html()}`,[action,['Voltar ao modelo',back]])
  c.bind()
 }

 function select(n,center=false){
  selected=n
  card.hidden=!n
  if(!n){map.focus(null);return}
  const c=checks(),fx=effects(s),done=owned(s,n)
  let tag,title,info,action
  if(n===core){
   tag=`Ipê ${s.nodes.length+1}.0 · ${s.nodes.length+s.upgrades.length}/${graphNodes.length-1} pontos`
   title=`Nível ${s.era+2} · ${next[0]}`
   info=`<div class="synStats"><b>${approval(s)}% aprovação</b><b>${dollars(fx.monthly)}/mês</b></div>`
   c.add(s.nodes.length>s.era,`${Math.min(s.nodes.length,s.era+1)}/${s.era+1} ferramenta${s.era?'s':''}`,()=>{
    const path=neurons.filter(a=>!owned(s,a)).map(a=>missingPath(s,byId.get(a.id))).sort((a,b)=>a.length-b.length)
    select(path[0][0],true)
   })
   const count=rates(s).dc
   c.add(count>=next[2],`${Math.min(count,next[2])}/${next[2]} datacenters`,()=>facility(0,1,next[2]))
   c.money(next[1])
   action=()=>{
    if(train(s))return
    choose(-1);close();events()
   }
  }else{
   tag=n.tool?byId.get(n.tool).label+' · Ajuste':done?'Ferramenta':'Nova ferramenta'
   title=n.label
   info=stats(n,fx)
   if(!done){
    const path=missingPath(s,n)
    if(path.length>1){
     const first=path[0]
     c.add(false,'Antes · '+(first.tool?byId.get(first.tool).label+' / ':'')+first.label,()=>select(first,true))
    }
    if(!n.tool){
     const plan=s.study||studyPlan(s)
     c.add(s.study?.ready,s.study?.ready?'Estudo concluído':s.study?'Estudo · '+Math.floor(100*plan.progress/plan.duration)+'%':'Estudo · '+cash(plan.cost),study)
     c.labs(plan)
    }else{
     c.labs(n)
     c.money(n.cost)
    }
    action=()=>{
     if(!addNeuron(s,n.id))return
     map.update(n.id)
     status()
     select(n)
    }
   }
  }
  const control=action?`<button id="${n===core?'evolve':'chooseNode'}" class="primary" ${c.ready()?'':'disabled'}>${n===core?'Avançar de nível':'Melhorar'}</button>`:
   `<div class="synDone">✓ Ativo</div>`
  card.innerHTML=`<div class="synTag">${tag}</div><strong>${title}</strong>${info}${c.html()}${control}`
  card.scrollTop=0
  if(action)card.querySelector('.primary').onclick=action
  c.bind()
  map.focus(n,center)
 }
}
