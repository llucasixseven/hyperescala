import {buildings,build,invalid} from './game.js'
import {office} from './office.js'
import {cue} from './sound.js'
import {workStatus,workPanel} from './work-status.js'
import {cropStress} from './systems.js'
import {cadastre,sheet,noAccess} from './cadastre.js'
import {cash} from './money.js'
import {PATH_TOOL,ENTRY_TOOL,gates,adjacent,buyLand,fenceQuote,workFence,BRIBE,landQuote,
 favored,payCouncil,park,parkIndex,connectPark,sources} from './land.js'
const $=id=>document.getElementById(id)
export function expansion({get,choose,world,panel,close,events,town,say}){
 let plan,preserve=false
 function focus(x,z,scale=1.35){close();world.focus(x,z,scale)}
 function council(rain=false){
  const s=get(),c=s.land.council,active=favored(s)
  const info=office(active,rain===true)+`<section class="deal">
   <div class="metrics"><div><b>−25%</b><small>Terrenos</small></div><div><b>−60%</b><small>Multas</small></div><div><b>+6 pts</b><small>Revolta</small></div></div>
   <div class="step">Compras diretas <b>Sem espera de licença</b></div>
   <div class="step">Multas pagas <b>${cash(c.fines)}</b></div>
   <div class="step">Economia <b>${cash(c.saved)}</b></div>
   ${active?`<div class="agreement">Acordo ativo · ${Math.ceil(c.until-s.time)} s</div>`:''}</section>`
  const buttons=active?[]:[['Subornar · '+cash(BRIBE)+' · 180 s',()=>{
   if(payCouncil(s)){
    cue('paper')
    if(s.end){close();events()}else council(true)
   }
  },'primary',s.cash<BRIBE]]
  panel('council','Gabinete do prefeito · '+cash(s.cash),'Prefeitura',info,buttons)
 }
 function parcel(p){
  const s=get()
  if(p.kind==='home')return town.house(p.id)
  if(p.kind==='hall')return council()
  const job=s.land.plots[p.root],ok=adjacent(s,p),q=landQuote(s,p)
  const title=p.name||(p.kind==='house'?'Casa de bairro':'Área de mata')
  if(job&&!job.done){
   const size=Math.max(p.w,p.d)*1.36
   const image=world.photo(s,p.cx,p.cz,size*1.6,.18,.47,.78)
   return panel('parcel','Liberação do terreno',title,
    '<img class="lotPreview" alt="Obra no terreno" src="'+image+'">'+workPanel(workStatus(s,p)),
    [['Ver no vale',()=>focus(p.cx,p.cz,Math.min(1.58,13/size)),'primary']])
  }
  const text={
   house:'Mudança inclusa · +2 de revolta.',
   shop:'Comércio fechado · +5 de revolta.',
   museum:'Perda do acervo · +22 de revolta.',
   trees:'Desmatamento · multa e dano ao planeta.'
  }[p.kind]
  const info=job?(s.time<job.start+p.duration?'Máquinas no terreno. ':'Aguardando licença. ')+'Faltam '+Math.ceil(job.until-s.time)+' s para liberar o lote.':text
  const buttons=[]
  if(!job)buttons.push(['Comprar e '+(p.kind==='trees'?'limpar':'demolir')+' · '+cash(q.cost),()=>{
   if(buyLand(s,p.k)){
    cue('remove')
    focus(p.cx,p.cz,Math.min(1.58,10/Math.max(p.w,p.d)));events()
   }
  },ok?'primary':'unreachable',!ok||s.cash<q.cost])
  if(p.kind==='museum'&&!job)buttons.push(['Preservar e ver o desvio',()=>{preserve=true;map(2)}])
  const rural=p.kind==='farm'
  buttons.push([rural?'Ver fazenda':'Ver no vale',()=>focus(p.cx,p.cz,rural?.45:1.72)])
  if(p.civic&&!job){
   const detail={plaza:'Monumento às famílias fundadoras.',park:'Praça com chafariz.',court:'Sede do campeonato de basquete.',skate:'Pista de skate do bairro.',chapel:'Ponto de encontro da comunidade.'}[p.kind]
   let body
   if(rural){
    const stress=cropStress(s)
    const fields=stress.map(n=>`<i style="background:hsl(${90-68*n} 45% 51%)"></i>`).join('')
    body=`<img class="lotPreview" alt="Vista da fazenda" src="${world.photo(s,3,-11.4,25,.3,.23,.81)}">
     <div class="step">Campos secos <b>${stress.filter(n=>n>=.5).length} de 6</b></div><div class="fields">${fields}</div>`
   }else body=`<img class="lotPreview" src="${world.lotPreview(p)}" alt="${p.name}"><p>${detail}</p>`
   const warning=!ok?noAccess:s.cash<q.cost?'<p class="warn">Faltam '+cash(q.cost-s.cash)+'.</p>':''
   return panel(rural?'farm':'civic',(rural?'Zona rural':'Espaço comunitário')+' · '+p.w+' × '+p.d,p.name,
    body+'<p class="fine">Demolição · +2 de revolta</p>'+warning,buttons)
  }
  const costs=`<div class="step">Terreno · ${p.w} × ${p.d} (${p.cells.length} espaços) <b>${cash(q.price)}</b></div>
   <div class="step">Multa ambiental <b>${cash(q.fine)}</b></div>
   ${p.departure?'<div class="step">Desocupação <b>'+p.departure+' s</b></div>':''}
   <div class="step">Obra · ${p.duration-p.departure} s <b>${q.wait?'Licença +'+q.wait+' s':'Liberação imediata'}</b></div>`
  const photo=job?'':`<img class="lotPreview" src="${world.lotPreview(p)}" alt="Vista do lote · ${title}">`
  panel('parcel','Lote '+p.k+' · Caixa '+cash(s.cash),title,photo+(!ok&&!job?noAccess:'<p>'+info+'</p>')+(!job?costs:'')+
   (p.shore===parkIndex?'<p class="fine">Este terreno dá acesso ao lago. A instalação da bomba é opcional e provoca uma reação forte no bairro.</p>':p.shore!=null?'<p class="fine">A liberação conecta a rede à fonte '+sources[p.shore].name+'.</p>':'')+
   (!job&&ok&&s.cash<q.cost?'<p class="warn">Faltam '+cash(q.cost-s.cash)+'.</p>':''),buttons)
 }
 function fence(id){
  const s=get(),f=s.land.fence,q=fenceQuote(s)
  const status=q.current.name+' · Nível '+f.level
  const doors=gates(s)
  const tool=t=>()=>{close();choose(t)}
  const selected=doors.find(d=>d.k===id&&!d.staffed)
  const buttons=[
   ['Editar caminhos',tool(PATH_TOOL),selected?'pathChoice':'pathChoice primary'],
   ['Mover entrada',tool(ENTRY_TOOL),'pathChoice']
  ]
  if(selected){
   const {x,z}=selected.part,tx=x-selected.dx/2,tz=z-selected.dz/2
   const err=invalid(s,tx,tz,9)
   buttons.unshift(['Adicionar guarita · '+cash(buildings[9][1])+(err?' · '+err:''),()=>{
    const error=build(s,tx,tz,9)
    if(error)return say(error)
    cue('build');world.sync(s);close();events()
   },'primary',!!err])
  }
  const action=(label,id,locked=false)=>buttons.push([label+' · '+cash(q[id]),()=>{
   if(workFence(s,id)){cue('build');fence()}
  },'',locked||s.cash<q[id]])
  if(q.repair)action('Reparar danos','repair')
  if(q.next)action('Melhorar · '+q.next.name+' (nível '+q.next.era+')','upgrade',!s.sandbox?.free&&s.era+1<q.next.era)
  const total=Object.values(f.parts).reduce((n,a)=>n+a.hp,0)
  const hp=Math.round(total/(q.current.hp*q.count)*100)
  const text=`<div class="step">Portões <b>${doors.length} · ${doors.filter(d=>d.staffed).length} com guarita</b></div>
   <div class="step">Gradil · ${q.count} trechos <b>${hp}% íntegro${q.broken?' · '+q.broken+' rompidos':''}</b></div>
   <div class="meter"><span style="width:${hp}%"></span></div>
   <p class="fine">Um caminho junto ao gradil abre um portão. A guarita pode ser instalada ali ou em outra borda.</p>`
  panel('fence',status+' · '+cash(s.cash),'Acessos do campus',text,buttons)
 }
 function intake(){
  const s=get()
  const message=`<p>Reserva de 5 lagos · instalação permanente.</p>
   <div class="step">Revolta imediata <b>+${park.revolt} pontos</b></div>
   <div class="step">Aprovação pela perda do parque <b>−${park.penalty} pontos</b></div>
   <p class="warn">Marcha em até 8 s · +0,04 de revolta/s ao captar.</p>
   ${s.anger+park.revolt>=100?'<p class="warn">Com a revolta atual, essa decisão encerra a partida.</p>':''}`
  panel('intake','Parque da Serra · '+cash(s.cash),'Captar água do lago?',message,[
   ['Instalar bomba · '+cash(park.price),()=>{
    if(!connectPark(s))return
    cue('build')
    focus(park.x,park.z-1,world.parkZoom());events()
    if(!s.end)say('Bomba instalada. Os moradores estão se mobilizando.',4500)
   },'danger',s.cash<park.price],
   ['Preservar o lago',()=>map(parkIndex),'primary']
  ])
 }
 function map(index){
  panel('land','','Planta do vale',sheet)
  plan=cadastre(get(),world,{focus,fence,parcel,intake,preserve},index)
 }
 function leave(){plan?.leave();plan=null}
 return {map,parcel,council,fence,leave,paint:()=>plan?.paint()}
}
