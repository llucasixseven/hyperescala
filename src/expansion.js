import {office} from './office.js'
import {cropStress} from './systems.js'
import {cadastre,sheet} from './cadastre.js'
import {cash} from './money.js'
import {adjacent,buyLand,fenceQuote,workFence,BRIBE,landQuote,
 favored,payCouncil,park,parkIndex,connectPark,sources} from './land.js'
const $=id=>document.getElementById(id)
export function expansion({get,world,panel,close,events,town,say}){
 let plan,preserve=false
 function focus(x,z,scale=1.35){close();world.focus(x,z,scale)}
 function goHome(){close();world.reset()}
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
    if(s.end){close();events()}else council(true)
   }
  },'primary',s.cash<BRIBE]]
  panel('council','Gabinete do prefeito · '+cash(s.cash),'Prefeitura',info,buttons)
 }
 function parcel(p){
  const s=get()
  if(p.kind==='home')return town.house(p.id)
  if(p.kind==='hall')return council()
  if(p.kind==='farm'){
   const stress=cropStress(s)
   const fields=stress.map(n=>`<i style="background:hsl(${90-68*n} 45% 51%)"></i>`).join('')
   return panel('farm','Zona rural · '+p.w+' × '+p.d,p.name,
    `<img class="lotPreview" alt="Vista da fazenda" src="${world.photo(s,3,-11.4,25,.3,.23,.81)}">
    <div class="step">Campos secos <b>${stress.filter(n=>n>=.5).length} de 6</b></div><div class="fields">${fields}</div>
    <p class="fine">Calor e pouca água secam a lavoura. A chuva ajuda na recuperação.</p>`,
    [['Ver fazenda',()=>focus(p.cx,p.cz,.45),'primary']])
  }
  if(p.civic){
   const detail={plaza:'O monumento homenageia as famílias que fundaram o vale.',park:'A vizinhança se encontra à sombra das árvores e junto ao chafariz.',court:'A quadra recebe o campeonato de basquete do bairro.',skate:'A antiga área ferroviária virou uma pista de skate.',chapel:'A capela é ponto de encontro da comunidade.'}[p.kind]
   return panel('civic','Patrimônio protegido',p.name,`<img class="lotPreview" src="${world.lotPreview(p)}" alt="${p.name}"><p>${detail}</p>`,[['Ver no vale',()=>focus(p.cx,p.cz),'primary']])
  }
  const job=s.land.plots[p.root],ok=adjacent(s,p),q=landQuote(s,p)
  const title=p.name||(p.kind==='house'?'Casa de bairro':'Área de mata')
  const text={
   house:'Mudança inclusa · +2 de revolta.',
   shop:'Comércio fechado · +5 de revolta.',
   museum:'Perda do acervo · +22 de revolta.',
   trees:'Desmatamento · multa e dano ao planeta.'
  }[p.kind]
  const info=job?(s.time<job.start+p.duration?'Máquinas no terreno. ':'Aguardando licença. ')+'Faltam '+Math.ceil(job.until-s.time)+' s para liberar o lote.':!ok?'Conecte um lote vizinho ao campus.':text
  const buttons=[]
  if(!job&&ok)buttons.push(['Comprar e '+(p.kind==='trees'?'limpar':'demolir')+' · '+cash(q.cost),()=>{
   if(buyLand(s,p.k)){
    focus(p.cx,p.cz,1.24);events()
    if(!s.end)say('Obra e liberação · '+(p.duration+q.wait)+' s')
   }
  },'primary',s.cash<q.cost])
  if(p.kind==='museum'&&!job)buttons.push(['Preservar e ver o desvio',()=>{preserve=true;map(2)}])
  buttons.push(['Ver no vale',()=>focus(p.cx,p.cz,1.72)])
  const costs=`<div class="step">Terreno · ${p.w} × ${p.d} (${p.cells.length} espaços) <b>${cash(q.price)}</b></div>
   <div class="step">Multa ambiental <b>${cash(q.fine)}</b></div>
   <div class="step">Obra · ${p.duration} s <b>${q.wait?'Licença +'+q.wait+' s':'Liberação imediata'}</b></div>`
  const photo=job?'':`<img class="lotPreview" src="${world.lotPreview(p)}" alt="Vista do lote · ${title}">`
  panel('parcel','Lote '+p.k+' · Caixa '+cash(s.cash),title,photo+'<p>'+info+'</p>'+(!job?costs:'')+
   (p.shore===parkIndex?'<p class="fine">Este terreno dá acesso ao lago. A instalação da bomba é opcional e provoca uma reação forte no bairro.</p>':p.shore!=null?'<p class="fine">A liberação conecta a rede à fonte '+sources[p.shore].name+'.</p>':'')+
   (!job&&ok&&s.cash<q.cost?'<p class="warn">Faltam '+cash(q.cost-s.cash)+'.</p>':''),buttons)
 }
 function fence(){
  const s=get(),f=s.land.fence,q=fenceQuote(s)
  const status=q.current?q.current.name+' · Nível '+f.level:'Sem gradil'
  const buttons=[]
  const action=(label,id,locked=false)=>buttons.push([label+' · '+cash(q[id]),()=>{
   if(workFence(s,id))fence()
  },buttons.length?'':'primary',locked||s.cash<q[id]])
  if(q.missing)action((f.level?'Estender':'Instalar')+' em '+q.missing+' trechos','install')
  if(q.repair)action('Reparar danos','repair')
  if(f.level&&q.next)action('Melhorar · '+q.next.name+' (nível '+q.next.era+')','upgrade',s.era+1<q.next.era)
  const total=Object.values(f.parts).reduce((n,a)=>n+a.hp,0)
  const hp=q.current?Math.round(total/(q.current.hp*q.count)*100):0
  const text=`<div class="step">Perímetro limpo <b>${q.count} trechos</b></div>
   <div class="step">Trechos sem proteção <b>${q.missing+q.broken}</b></div>
   <div class="step">Integridade do perímetro <b>${hp}%</b></div>
   <div class="meter"><span style="width:${hp}%"></span></div>
   <div class="step">Por trecho <b>${cash((q.current||q.next).cost)} · ${(q.current||q.next).hp} de resistência</b></div>
   <p class="fine">Marchas procuram brechas. Um cerco fechado perde 1 a 6 pontos por segundo de ataque.</p>`
  panel('fence',status+' · '+cash(s.cash),'Gradil',text,buttons)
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
    focus(park.x,park.z-1,world.parkZoom());events()
    if(!s.end)say('Bomba instalada. Os moradores estão se mobilizando.',4500)
   },'danger',s.cash<park.price],
   ['Preservar o lago',()=>map(parkIndex),'primary']
  ])
 }
 function map(index){
  panel('land','','Planta do vale',sheet)
  plan=cadastre(get(),world,{focus,home:goHome,fence,parcel,intake,preserve},index)
 }
 function leave(){plan?.leave();plan=null}
 return {map,parcel,fence,council,leave,paint:()=>plan?.paint()}
}
