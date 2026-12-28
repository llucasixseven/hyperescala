import {district,permitSeconds} from './district.js'
import {properties,jobFor,workElapsed,workDuration} from './land.js'

export function workStatus(s,p){
 const family=p.kind==='home',job=jobFor(s,p)
 if(!job||job.done||family&&(!job.sold||job.progress>=1))return
 const elapsed=s.time-(family?job.time:job.start)
 const progress=family?job.progress:(elapsed-(job.hold||0))/(job.until-job.start-(job.hold||0))
 const seconds=family?(1-progress)*permitSeconds(job,district(s).duration):job.until-s.time
 const active=workElapsed(s,job)
 const stage=active<0?'Desocupação':active>=workDuration(p)?'Licença':p.kind==='trees'?'Desmatamento':p.kind==='farm'?'Limpeza':'Demolição'
 return {stage,seconds:Math.ceil(Math.max(0,seconds)),percent:Math.min(99,Math.max(0,Math.floor(progress*100)))}
}
export function workPanel(job){
 return `<div class="step"><b>${job.stage} · ${job.percent}%</b>Faltam ${job.seconds} s</div>
  <progress class="workProgress" value="${job.percent}" max="100" aria-label="Liberação do lote"></progress>
  <p class="fine">O tempo avança com o painel fechado.</p>`
}
export function workLabels(host,world,open){
 const labels=new Map()
 let land,version
 return s=>{
  if(land!==s.land||version!==s.land.version){
   land=s.land;version=land.version
   for(const [p,el] of labels)if(!workStatus(s,p)){el.remove();labels.delete(p)}
   for(const p of properties){
    if(labels.has(p)||!workStatus(s,p))continue
    const el=document.createElement('button')
    el.className='workLabel'
    el.innerHTML='<span></span><progress class="workProgress" max="100" aria-label="Liberação do lote"></progress>'
    el.onclick=()=>open(p)
    host.append(el);labels.set(p,el)
   }
  }
  for(const [p,el] of labels){
   const [x,y]=world.project(p.cx,0,p.cz)
   // Limit the marker to the space actually available on the ground,
   // independent of camera rotation. Keep the digits at a readable size.
   const [u,v]=world.project(p.cx+1,0,p.cz),[r,t]=world.project(p.cx,0,p.cz+1)
   const span=Math.min(Math.hypot(u-x,v-y)*p.w,Math.hypot(r-x,t-y)*p.d)
   const job=workStatus(s,p)
   el.hidden=!job||span<36||x<0||y<0||x>innerWidth||y>innerHeight
   if(el.hidden)continue
   const label=job.stage+' · '+job.seconds+' s'
   el.classList.toggle('compact',span<220)
   el.classList.toggle('distant',span<85)
   el.setAttribute('aria-label',label)
   el.firstChild.textContent=span<220?job.seconds+' s':label
   el.lastChild.value=job.percent
   el.style.left=x+'px'
   el.style.top=(y+Math.min(innerHeight*.23,span*.215))+'px'
  }
 }
}
