import {rates,eras,startStudy,addNeuron,train,availability,buildings} from './game.js'
import {neurons,graphNodes,byId,missingPath,effects,approval,studyPlan,qualified,qualifiedServers,level,requiredTools} from './systems.js'
import {owned,core} from './refinements.js'
import {cash,dollars} from './money.js'
import {brain} from './brain.js'
import {cue} from './sound.js'

const $=id=>document.getElementById(id)
const signed=n=>(n>0?'+':'')+n.toLocaleString('pt-BR',{maximumFractionDigits:2})
let current
export function stopBrain(){
 current?.dispose()
 current=null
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
   <canvas aria-hidden="true"></canvas><div class="synTotals" aria-label="Pontos por área" role="group"></div><span class="synTip" hidden></span>
  </div><aside id="synCard" aria-live="polite" hidden></aside>
  <button id="synBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>Voltar</button>`)
 $('synBack').onclick=()=>close()
 const scene=document.querySelector('.synScene'),card=$('synCard')
 const map=brain(scene,s,select,close,view)
 current=map
 scene.focus({preventScroll:true})
 function returnToGraph(){
  const pose=map.pose(),point=selected?.id
  return ()=>modelPanel(params,point,pose)
 }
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
   if(startStudy(s)){cue('signal');close();say('Estudo iniciado · '+seconds+' s com energia suficiente.')}
  },'primary',!c.ready()]
  panel('research','Laboratório · '+cash(s.cash),s.study?'Estudo em andamento':'Novo estudo',
   `<p class="fine">${seconds} s · +${plan.labs*2} MW · Libera uma ferramenta</p>${process}${c.html()}`,[action,['Voltar ao modelo',back]])
  c.bind()
 }

 function select(n,center=false){
  cue(n?'select':'close',0)
  selected=n
  card.hidden=!n
  if(!n){map.focus(null);return}
  const c=checks(),fx=effects(s),done=owned(s,n)
  let tag,title,info,action
  if(n===core){
   const goal=requiredTools(s)
   tag=`${s.nodes.length}/${neurons.length} ferramentas · ${s.upgrades.length}/${graphNodes.length-1-neurons.length} ajustes`
   title=`Nível ${s.era+2} · ${next[0]}`
   info=`<div class="synStats"><b>${approval(s)}% aprovação</b><b>${dollars(fx.monthly)}/mês</b></div>`
   if(!s.sandbox?.free)c.add(s.nodes.length>=goal,`${Math.min(s.nodes.length,goal)}/${goal} ferramenta${s.era?'s':''}`,()=>{
    const path=neurons.filter(a=>!owned(s,a)).map(a=>missingPath(s,byId.get(a.id))).sort((a,b)=>a.length-b.length)
    select(path[0][0],true)
   })
   const count=rates(s).dc
   if(!s.sandbox?.free)c.add(count>=next[2],`${Math.min(count,next[2])}/${next[2]} datacenters`,()=>facility(0,1,next[2]))
   c.money(next[1])
   action=()=>{
    if(train(s))return
    cue('upgrade')
    choose(-1);close();events()
   }
  }else{
   tag=n.tool?byId.get(n.tool).label+' · Ajuste':done?'Ferramenta':'Nova ferramenta'
   title=n.label
   info=stats(n,fx)
   if(!done){
    const path=missingPath(s,n)
    if(s.sandbox?.free){
     if(path.length>1)info+=`<p>Ativa também ${path.length-1} conexões anteriores.</p>`
    }else{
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
    }
    action=()=>{
     if(!addNeuron(s,n.id))return
     cue('signal')
     map.update(path)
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
