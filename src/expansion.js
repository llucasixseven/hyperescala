import {cash} from './money.js'
import {parcels,sources,cleared,adjacent,buyLand,route,fenceQuote,workFence} from './land.js'
const $=id=>document.getElementById(id)
export function expansion({get,world,panel,close,events,town,say}){
 let lake=2
 function focus(x,z,scale=1.35){close();world.focus(x,z,scale)}
 function parcel(p){
  const s=get()
  if(p.kind==='home')return town.house(p.id)
  const job=s.land.plots[p.k],ok=adjacent(s,p)
  const house=p.kind==='house',title=house?'Casa de bairro':'Área de mata'
  const text=house?'A compra inclui a mudança dos moradores. A escavadeira remove a casa em 6 s. A revolta sobe 2 pontos.':'A equipe corta as árvores, retira a madeira e prepara o terreno em 4 s. O desmatamento afeta o planeta.'
  const info=job?'Máquinas no local. Faltam '+Math.ceil(job.until-s.time)+' s de simulação.':!ok?'Compre e limpe primeiro um lote vizinho ligado ao campus. Ruas e trilhos permitem passagem.':text
  const buttons=[]
  if(!job&&ok)buttons.push(['Comprar e '+(house?'demolir':'limpar')+' · '+cash(p.cost),()=>{
   if(buyLand(s,p.k)){
    focus(p.x,p.z,2.5);events()
    if(!s.end)say('Obra iniciada · '+p.duration+' s de simulação')
   }
  },'primary',s.cash<p.cost])
  buttons.push(['Mapa de terrenos',map],['Ver no vale',()=>focus(p.x,p.z)])
  panel('parcel','Lote '+p.k+' · Caixa '+cash(s.cash),title,'<p>'+info+'</p>'+
   (p.shore!=null?'<p class="fine">Este lote conecta a rede à fonte de água '+sources[p.shore].name+'.</p>':'')+
   (!job&&ok&&s.cash<p.cost?'<p class="warn">Faltam '+cash(p.cost-s.cash)+'.</p>':''),buttons)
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
   <p class="fine">Cada trecho custa ${cash((q.current||q.next).cost)} e suporta ${(q.current||q.next).hp} de dano. Uma marcha pequena causa 1 ou 2 por segundo. Uma grande causa 6. Se o trecho ceder, a marcha continua.</p>
   <p class="fine">Ao expandir, os trechos internos saem do mapa. Estenda o gradil pelas novas bordas. Melhorar renova todo o perímetro.</p>`
  panel('fence',status+' · '+cash(s.cash),'Gradil',text,[...buttons,['Voltar aos terrenos',map]])
 }
 function map(index){
  if(Number.isInteger(index))lake=index
  const s=get(),path=route(s,lake),next=path[0],goal=sources[lake]
  const tiles=parcels.map(p=>{
   const color=cleared(s,p)?'#bdf55f':s.land.plots[p.k]?'#ffc453':p.kind==='trees'?'#3c805d':'#bd8564'
   return `<rect x="${p.x-.455}" y="${p.z-.455}" width=".91" height=".91" fill="${color}"/>`
  }).join('')
  const water=sources.map((a,i)=>`<circle cx="${a.x}" cy="${a.z}" r="1.44" fill="#4abcec" stroke="${i===lake?'white':'none'}" stroke-width=".18"/>`).join('')
  const trail=path.map(p=>`<circle cx="${p.x}" cy="${p.z}" r=".27" fill="#fff"/>`).join('')
  const lots=parcels.filter(p=>cleared(s,p)).length
  const cards=sources.map((a,i)=>`<button id="lake${i}" class="${i===lake?'chosen':''}">${a.name}<small>${s.land.taps[i]?'Conectada · '+Math.ceil(s.land.stock[i])+'%':route(s,i).length+' lotes até a margem'}</small></button>`).join('')
  const plot=`<svg id="townMap" viewBox="-4 -16 25 31" aria-label="Mapa de expansão, caminho em branco"><rect x="-4" y="-16" width="25" height="31" fill="#27394a"/>${tiles+water+trail}</svg>`
  const content=`<div class="landMap"><div>${plot}<small>Verde claro · área livre<br>Branco · caminho sugerido</small></div><div>${cards}
   <button id="nextLot" class="primary">${next?'Próximo lote ›':'Ver captação'}</button><button id="seeLake">Localizar lago</button></div></div>
   <p class="fine">Compre lotes vizinhos até a margem. A captação é automática quando o rio chega a 50%. As reservas são finitas. Toque em uma casa ou árvore no vale para escolher outro caminho.</p>`
  panel('land',lots+' de '+parcels.length+' lotes · '+cash(s.cash),'Terrenos',content,[['Gradil · '+(s.land.fence.level?'Nível '+s.land.fence.level:'Instalar'),fence],['Ver cidade inteira',()=>focus(8,0,0)]])
  sources.forEach((p,i)=>$('lake'+i).onclick=()=>{lake=i;map()})
  $('nextLot').onclick=()=>next?parcel(next):focus(goal.x,goal.z,.82)
  $('seeLake').onclick=()=>focus(goal.x,goal.z,.82)
 }
 return {map,parcel,fence}
}
