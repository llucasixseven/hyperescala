import {district} from './district.js'
import {properties} from './land.js'

export function workStatus(s,p){
 const family=p.kind==='home',job=family?s.lots[p.id]:s.land.plots[p.root]
 if(!job||job.done||family&&(!job.sold||job.progress>=1))return
 const elapsed=s.time-(family?job.time:job.start)
 const progress=family?job.progress:elapsed/(job.until-job.start)
 const seconds=family?(1-progress)*district(s).duration:job.until-s.time
 const stage=elapsed>=p.duration?'Licença':p.kind==='trees'?'Desmatamento':p.kind==='farm'?'Limpeza':'Demolição'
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
   const [x,y]=world.project(p.cx,.42,p.cz)
   const size=world.project(p.cx+1,0,p.cz)[0]-world.project(p.cx,0,p.cz)[0]
   el.hidden=Math.abs(size)*Math.max(p.w,p.d)<90||x<0||y<0||x>innerWidth||y>innerHeight
   if(el.hidden)continue
   const job=workStatus(s,p)
   el.firstChild.textContent=job.stage+' · '+job.seconds+' s'
   el.lastChild.value=job.percent
   el.style.left=x+'px';el.style.top=y+'px'
  }
 }
}
