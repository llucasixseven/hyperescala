import {office} from './office.js'
import {cropStress} from './systems.js'
import {shores} from './ponds.js'
import {cash} from './money.js'
import {parcels,sources,cleared,adjacent,buyLand,route,fenceQuote,workFence,BRIBE,landQuote,
 favored,payCouncil,districts,properties,museum,bounds,park,parkIndex,connectPark,lakeAt} from './land.js'
const $=id=>document.getElementById(id)
export function expansion({get,world,panel,close,events,town,say}){
 let lake=2,preserve=false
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
  if(Number.isInteger(index))lake=index
  const s=get(),path=route(s,lake,preserve),next=path[0],goal=sources[lake]
  const colors={trees:'#3f7955',farm:'#e6be61',shop:'#feaf55',park:'#8fcf89',hall:'#ece7bd',museum:'#e393f6',skate:'#5dacc1',court:'#5dacc1',plaza:'#c9c5ab',chapel:'#dad7c1'}
  const tiles=properties.map(p=>{
   const color=cleared(s,p)?'#bdf55f':s.land.plots[p.k]?'#ffc453':colors[p.kind]||'#bd8564'
   return `<rect x="${p.cx-p.w/2+.055}" y="${p.cz-p.d/2+.055}" width="${p.w-.11}" height="${p.d-.11}" fill="${color}"/>`
  }).join('')
  const water=sources.map((a,i)=>{
   const shape=i===parkIndex?`ellipse cx="${a.x}" cy="${a.z}" rx="${a.rx}" ry="${a.rz}"`:
    `polygon points="${shores[i].map(v=>(a.x+v.x).toFixed(2)+','+(a.z+v.z).toFixed(2)).join(' ')}"`
   return `<${shape} fill="#4abcec" stroke="${i===lake?'white':'none'}" stroke-width=".45"/>`
  }).join('')
  const trail=path.map(p=>`<circle cx="${p.cx}" cy="${p.cz}" r=".72" fill="#fff"/>`).join('')
  const lots=parcels.filter(p=>cleared(s,p)).length
  const atPark=lake===parkIndex,ready=atPark&&!next&&!s.land.taps[lake]
  const cards=sources.map((a,i)=>{
   const n=route(s,i,preserve).length
   const desc=s.land.taps[i]?'Conectada · '+Math.ceil(s.land.stock[i])+'%':!n?'Acesso liberado':n===1?'1 terreno até a margem':n+' terrenos até a margem'
   return `<button id="lake${i}" class="${i===lake?'chosen':''}">${a.name}${a===park?' · 5×':''}<small>${desc}</small></button>`
  }).join('')
  const x=bounds.left-1,z=bounds.north-1,w=bounds.right-x+2,d=bounds.south-z+2
  const plot=`<svg id="townMap" viewBox="${x} ${z} ${w} ${d}" aria-label="Mapa de expansão, caminho em branco"><rect x="${x}" y="${z}" width="${w}" height="${d}" fill="#27394a"/>${tiles+water+trail}
   <g font-size="3.1" font-weight="800" text-anchor="middle" fill="#283523"><text x="3" y="-10">Fazenda</text><text x=".5" y="2.6">Campus</text></g></svg>`
  const dilemma=lake===2&&!s.land.plots[museum.k]&&!s.land.taps[2]&&route(s,2).includes(museum)
  const total=path.reduce((sum,p)=>sum+(s.land.plots[p.root]||p.kind==='home'?0:landQuote(s,p).cost),0)
  const content=`<div class="smallButtons landActions"><button id="openCouncil">Prefeitura${favored(s)?' · Acordo ativo':''}</button><button id="openFence">Gradil · ${s.land.fence.level?'Nível '+s.land.fence.level:'Instalar'}</button></div>
   <div class="landMap"><div>${plot}<small>Verde claro · área liberada<br>Branco · caminho sugerido</small></div><div>${cards}
   <button id="nextLot" class="primary">${next?'Próximo lote ›':ready?'Avaliar captação':'Ver captação'}</button><button id="seeLake">${atPark?'Ver cachoeira':'Localizar lago'}</button></div></div>
   ${atPark?`<p class="fine">Parque da Serra · A cachoeira alimenta uma reserva cinco vezes maior. ${s.land.taps[lake]?'Bomba instalada. A população perdeu parte da área de lazer.':'Bomba opcional de '+cash(park.price)+' · +'+park.revolt+' de revolta e −'+park.penalty+' de aprovação direta.'}</p>`:''}
   ${dilemma?`<p class="fine">${preserve?'Desvio pela mata':'Rota curta pelo Museu da Lagoa'} · ${cash(total)} em compras e multas.</p>
   <button id="detour">${preserve?'Comparar rota pelo museu':'Contornar o museu'}</button>`:''}
   <p class="fine">Toque no mapa para consultar um terreno. A rede usa as reservas conectadas quando o rio chega a 50%.</p>`
  panel('land',lots+' espaços liberados · '+cash(s.cash),'Terrenos',content,[['Ver cidade inteira',()=>focus((bounds.left+bounds.right)/2,(bounds.north+bounds.south)/2,0)],['Voltar ao campus',goHome]])
  $('openCouncil').onclick=council
  $('openFence').onclick=fence
  if($('detour'))$('detour').onclick=()=>{preserve=!preserve;map()}
  const svg=$('townMap')
  svg.onclick=e=>{
   const at=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
   const water=lakeAt(at.x,at.y)
   if(water>=0)return map(water)
   const tile=districts[Math.round(at.x)+','+Math.round(at.y)]
   if(tile){
    if(cleared(s,tile))focus(tile.x,tile.z)
    else parcel(districts[tile.root])
   }
  }
  sources.forEach((p,i)=>$('lake'+i).onclick=()=>{lake=i;map()})
  const locate=()=>focus(goal.x,goal.z-(atPark?1:0),atPark?world.parkZoom():.82)
  $('nextLot').onclick=()=>next?parcel(next):ready?intake():locate()
  $('seeLake').onclick=locate
 }
 return {map,parcel,fence,council}
}
