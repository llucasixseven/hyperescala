import {newDistrict,homeAt,advancePermits} from './district.js'
import {key,inside,districts,cleared,newLand,finishLand,waterSupply,routeTo,sources,parkIndex} from './land.js'
import {headlines} from './press.js'
import {cash} from './money.js'
import {edgeRotation,usableEdge,sides} from './barriers.js'
export {key,inside}
import {DAY,HOUR,weather,level,upgradeCost,specs,effects,qualified,qualifiedServers,studyPlan,requiredTools,studyError,byId,connected,campaigns,campaignCost,quota,SERVICE_TIME,patrols,fishing,PROTEST_MIN} from './systems.js'
export {DAY,HOUR}
export const buildings=[
 ['Datacenter',100,'Base de $7 mil/s e 1 PF por 3 MW. O pico paga 50% a mais.'],
 ['Térmica',80,'Gera 9 MW. A fumaça polui o vale e custa 3 pontos de aprovação.'],
 ['Solar',220,'Gera 5 MW sem fumaça. A aprovação sobe 4 pontos.'],
 ['Ar frio',140,'Poupa 80% da água de até 3 datacenters e prolonga o overclock. Usa 2 MW.'],
 ['Marketing',220,'Reduz a revolta em 0,15 ponto/s e libera campanhas de promoção.'],
 ['Demolir',0,'Remove uma construção sem reembolso.'],
 ['Bateria',150,'Armazena 120 MJ e entrega até 6 MW. Toque em Energia para ajustar a rede.'],
 ['Laboratório',180,'Permite estudar novos atributos no painel Modelo de IA.'],
 ['Barreira',32.5,'Segura manifestações e reduz o ruído em 40% num raio de 2 lotes. Repare trechos rompidos em Bairro.'],
 ['Guarita',320,'Acomoda um guarda por nível, até três. Dispersa marchas pequenas e atrasa as grandes.']
]
export const eras=[
 ['Garagem',0,0],
 ['Startup',350,2,'Demissões em massa','Sua IA substituiu uma equipe inteira. Agora os ex-funcionários querem saber quem vai pagar as contas.'],
 ['Big Tech',1100,4,'Deepfake na eleição','Um vídeo fabricado pelo seu modelo virou o debate eleitoral de cabeça para baixo.'],
 ['Império',2600,6,'Contrato de vigilância','Seu maior cliente quer identificar qualquer pessoa que passe por uma câmera pública.'],
 ['Polo digital',5000,9,'Sede de energia','O novo treinamento deixou metade da cidade no escuro. As luzes dos servidores continuam acesas.'],
 ['Rede regional',8000,10,'Pico de chamadas','A central telefônica do vale saiu do ar durante seu lançamento.'],
 ['Nuvem nacional',12000,11,'Fila digital','As escolas ficaram sem acesso durante a semana de provas.'],
 ['Multimodal',18000,12,'Retratos sem licença','Um acervo de retratos da cidade apareceu nos dados de treino.'],
 ['Rede continental',24000,13,'Uma conta salgada','Moradores questionam o desconto da empresa na conta de luz.'],
 ['Agentes autônomos',32000,14,'Piloto automático','Um agente comprou todo o estoque de mudas do viveiro municipal.'],
 ['Pesquisa global',43000,15,'Revisão pendente','Pesquisadores encontraram citações inventadas pelo Ipê.'],
 ['Simulação',55000,16,'Mapa do futuro','A simulação de enchentes esqueceu a rua mais baixa do bairro.'],
 ['Supercomputação',68000,17,'Resfriamento','O sindicato dos pescadores pediu uma auditoria nas bombas.'],
 ['Fronteira',82000,20,'Voz emprestada','Uma locutora reconheceu a própria voz na campanha do Ipê.'],
 ['Síntese',98000,23,'Última votação','O conselho do vale exige voz na decisão de ativar a nova IA.'],
 ['AGI',120000,27]
]
export const endings={
 colapso:['Colapso','O planeta chegou a zero. O último relatório trimestral prevê crescimento infinito.'],
 revolucao:['Revolução','A população desligou os servidores. Desta vez, o botão de reiniciar ficou do lado de fora.'],
 agi:['AGI','Sua IA resolveu o problema da gestão. A primeira decisão foi demitir você.'],
 marte:['Fuga para Marte','Você trocou o vale por uma cratera. O ar é vendido por assinatura.'],
 segredo:['Desacelerar','Você desligou o último datacenter. Pela primeira vez em anos, dá para ouvir o rio.']
}
// Each column is a player level, starting with Garagem. Initial buildings use slots too.
const capacityByEra=[
 [2,4,6,9,14,18], [2,3,4,6,8,10], [0,4,7,10,14,16], [1,2,3,4,6,8],
 [0,0,1,2,3,4], null, [0,1,2,4,6,8], [1,2,3,4,5,6],
 null, [0,0,1,2,3,4]
]
export const catalog=[0,7,1,3,2,6,8,4,9]
for(const t of catalog){
 if(t===8)continue
 const row=capacityByEra[t]
 while(row.length<eras.length)row.push(row.at(-1)+([0,1,2].includes(t)?2:1))
}
capacityByEra[8]=capacityByEra[0].map(limit=>4*limit)
export function availability(s,t){
 const limits=capacityByEra[t],limit=limits[s.era]
 const count=Object.values(s.tiles).filter(a=>a.t===t).length
 const next=limits.findIndex(v=>v>limit)+1
 const reason=!limit?'Libera no nível '+next:count>=limit?'Limite de '+limit+(next?' · Mais no nível '+next:''):''
 return {count,limit,next,reason}
}
export function fresh(){
 const s={lots:newDistrict(),cash:650,planet:100,river:100,anger:4,era:0,time:0,heat:0,boost:false,locked:false,autoPeak:false,peakBonus:0,lastBonus:0,tiles:{},march:[],next:46,crisis:false,end:null,
 issues:[],contract:null,lastContract:null,nodes:[],upgrades:[],study:null,promo:null,lastPromo:null,tokens:0,charge:0,allocation:30,mode:'peak',readDay:0,dispersed:0,land:newLand(),bulletin:0,readBulletin:0}
 for(const [x,z,t] of [[0,0,0],[-1,-1,1]])s.tiles[key(x,z)]={x,z,t,off:0,level:1}
 return s
}
// Start at 14:00. Peak tariff applies from 18:00 to 22:00.
export const START=4*HOUR,END=8*HOUR
export function clock(time){
 const pos=time%DAY,peak=pos>=START&&pos<END
 const edge=pos<START?START:pos<END?END:DAY+START
 const hour=(14+pos/HOUR)%24
 return {hour,peak,left:edge-pos,price:peak?1.5:1}
}
export function rates(s,requested=s.boost){
 let dc=0,on=0,urban=0,pf=0,billable=0,servers=0,generation=0,coal=0,cover=0,coldMW=0,relief=0,capacity=0,flow=0
 for(const t of Object.values(s.tiles)){
  const a=specs(t.t,level(t))
  if(t.t===0){
   dc++
   if(t.off>s.time)continue
   on++;pf+=a.pf;servers+=a.mw;billable+=a.pf
   if(homeAt[key(t.x,t.z)]){urban++;billable+=.25*a.pf}
  }else if(t.t===1||t.t===2){
   generation+=a.mw
   if(t.t===1)coal+=a.mw/9
  }else if(t.t===3){cover+=a.cover;coldMW+=a.mw}
  else if(t.t===4)relief+=a.relief/100
  else if(t.t===6){capacity+=a.capacity;flow+=a.flow}
 }
 if(s.nodes.includes('despacho'))flow*=1.2
 if(s.nodes.includes('ouvidoria'))relief+=.05
 const {peak,price}=clock(s.time),climate=weather(s.time),fx=effects(s)
 const studying=!!(on&&s.study&&!s.study.ready&&qualified(s,s.study)>=s.study.labs&&qualifiedServers(s,s.study)>=s.study.servers)
 const studyMW=studying?s.study.labs*2:0
 const extra=on?fx.mw+studyMW:0
 const baseNeed=servers+coldMW+extra,boostNeed=baseNeed+servers
 // Automatic dispatch prioritizes peak and overclock. Manual storage can ration the valley.
 function dispatch(need,boost){
  const release=s.mode==='use'||(s.mode==='peak'&&(peak||boost))
  const input=release||s.charge>=capacity?0:Math.min(flow,generation*s.allocation/100)
  const output=release&&s.charge>0?Math.min(flow,Math.max(0,need-generation)):0
  const power=generation-input+output
  return {power,input,output,factor:need?Math.min(1,power/need):1}
 }
 const normal=dispatch(baseNeed,false),boosted=dispatch(boostNeed,true)
 const shortfall=Math.max(0,boostNeed-boosted.power)
 const active=!!(requested&&on&&!shortfall&&!s.locked)
 const {power,input,output,factor}=active?boosted:normal,need=active?boostNeed:baseNeed
 const compute=pf*factor*(active?1.6:1)*(1+fx.throughput/100)
 const coverage=on?Math.min(1,cover/on):0
 const heating=(s.nodes.includes('alertas')?85:100)*climate.heat/(16*(1+coverage)),cooling=100/12
 const usage=pf*(1-.8*coverage)*.048*(active?2:1)+(on?fx.water/1000+studyMW*.004:0)
 const water=usage*factor*climate.water
 const gross=7*billable*(1+fx.revenue/100)
 const unit=(gross-(s.promo?.id===2?7*billable*fx.credits/100:0))*(1-(s.promo?.discount||0)/100)
 const waived=(gross-unit)*factor*(active?1.6:1)*price
 const tokens=on?factor*(s.promo?.id===1?24:12):0
 const baseIncome=unit*normal.factor
 const takingParkWater=s.river<=50&&water+climate.loss>0&&waterSupply(s)===parkIndex
 const strain=(need*factor+input)*.003+water*.09+(takingParkWater?.04:0)
 const dry=s.river<=0&&waterSupply(s)<0&&water+climate.loss>=0
 const club=fishing(s,climate,water+climate.loss<0)
 const anger=compute*.009+strain-relief+(dry?.12:0)+fx.backlash*.002+club.pressure
 return {dc,on,need,power,compute,income:unit*factor*(active?1.6:1)*price,pollution:(coal*.055+compute*.004)/20,
  water,anger,strain,club,active,heating,cooling,shortfall,baseNeed,boostNeed,baseIncome,urban,waived,tokens,
 boostIncome:unit*1.6*price,generation,capacity,flow,input,output,factor,climate,studyRate:studying?factor*(1+fx.speed/100):0}
}
export function boostReason(s){
 const r=rates(s)
 if(s.locked)return 'Resfriando por mais '+Math.ceil(s.heat/r.cooling)+' s.'
 if(!r.on)return 'É preciso um datacenter em operação.'
 if(r.shortfall)return 'Faltam '+(+r.shortfall.toFixed(2)).toLocaleString('pt-BR')+' MW para o overclock.'
 return ''
}
export function setBoost(s,want){
 if(s.crisis||s.end)return 'Partida interrompida.'
 const why=want?boostReason(s):''
 s.boost=!!want&&!why
 return why
}
function regulate(s){
 if(s.boost&&!rates(s).active)s.boost=false
}
const check=s=>{if(s.planet<=0)s.end='colapso';else if(s.anger>=100)s.end='revolucao'}
const clamp=v=>Math.min(100,Math.max(0,v))
function parcelError(s,x,z,t){
 if(t===8)return usableEdge(s,x,z)?'':'Use uma aresta de um terreno liberado.'
 if(t===5&&s.tiles[key(x,z)]?.t===8)return ''
 const h=homeAt[key(x,z)]
 if(h){
 if(!s.lots[h.id].sold)return 'Negocie a casa em Bairro antes de construir.'
 if(s.lots[h.id].progress<1)return 'Licença em análise. Acompanhe em Bairro.'
 if(t!==0&&t!==5)return 'A licença deste lote vale para datacenter.'
 }else if(!cleared(s,districts[key(x,z)]))return districts[key(x,z)]?'Compre e limpe o terreno antes de construir.':'Escolha um terreno na grade.'
 return ''
}
export function invalid(s,x,z,t){
 if(!Number.isInteger(t)||!buildings[t])return 'Construção inválida.'
 const err=parcelError(s,x,z,t)
 if(err)return err
 const b=s.tiles[key(x,z)]
 if(t===5)return b?'':'Toque em uma construção para demolir.'
 if(b)return t===8?'Já existe uma barreira nesta aresta.':'Terreno ocupado.'
 const {reason}=availability(s,t)
 if(reason)return reason
 if(s.cash<buildings[t][1])return 'Saldo insuficiente.'
 return ''
}
export function moveError(s,from,x,z){
 const tile=s.tiles[from]
 if(!tile||s.end||s.crisis)return 'Movimento indisponível.'
 const err=parcelError(s,x,z,tile.t)
 if(err)return err
 return s.tiles[key(x,z)]&&key(x,z)!==from?'Terreno ocupado.':''
}
export function relocate(s,from,x,z,rotation){
 const error=moveError(s,from,x,z)
 if(error)return error
 if(!Number.isInteger(rotation)||rotation<0||rotation>3)return 'Rotação inválida.'
 const tile=s.tiles[from],to=key(x,z)
 delete s.tiles[from]
 Object.assign(tile,{x,z,rotation:tile.t===8?edgeRotation(x):rotation})
 if(tile.t===8)s.land.version++
 s.tiles[to]=tile
 for(const p of s.march)if(p.k===from)p.k=to
 return ''
}
export function build(s,x,z,t){
 const error=invalid(s,x,z,t)
 if(error||s.crisis||s.end)return error||'Partida interrompida.'
 const k=key(x,z)
 if(t===5){
 const old=s.tiles[k];delete s.tiles[k];s.march=s.march.filter(p=>p.k!==k)
 if(old.t===8)s.land.version++
 if(!old.t&&s.era>=2&&!rates(s).dc)s.end='segredo'
 if(old.t===6)s.charge=Math.min(s.charge,rates(s).capacity)
 }else{
  s.cash-=buildings[t][1];s.tiles[k]={x,z,t,off:0,level:1}
  if(t===8){
   Object.assign(s.tiles[k],{until:s.time+SERVICE_TIME,rotation:edgeRotation(x),hp:specs(8,1).hp})
   s.land.version++
  }
 }
 regulate(s)
 return ''
}
export function enclosure(s,k){
 const tile=s.tiles[k]
 if(tile?.t!==0)return null
 const edges=sides(tile.x,tile.z).filter(p=>!s.tiles[key(p.x,p.z)])
 const {count,limit}=availability(s,8),cost=edges.length*buildings[8][1]
 const allowed=edges.length>0&&!s.crisis&&!s.end&&count+edges.length<=limit&&s.cash>=cost&&
  edges.every(p=>usableEdge(s,p.x,p.z))
 return {edges,cost,allowed,remaining:limit-count}
}
export function enclose(s,k){
 const plan=enclosure(s,k)
 if(!plan?.allowed)return false
 for(const p of plan.edges)build(s,p.x,p.z,8)
 return true
}
export function upgrade(s,k){
 const tile=s.tiles[k]
 if(!tile||s.end||s.crisis||level(tile)>=3)return false
 const cost=upgradeCost(tile,buildings[tile.t][1])
 if(s.cash<cost)return false
 s.cash-=cost
 tile.level=level(tile)+1
 if(tile.t===8&&tile.hp>0)tile.hp+=specs(8,tile.level).hp-specs(8,tile.level-1).hp
 regulate(s)
 return true
}
export function setGrid(s,mode,allocation){
 if(s.crisis||s.end||!['peak','use','store'].includes(mode)||!Number.isInteger(allocation)||allocation<0||allocation>100)return false
 s.mode=mode;s.allocation=allocation
 regulate(s)
 return true
}
export function startStudy(s){
 if(s.end||s.crisis||studyError(s))return false
 s.study={...studyPlan(s),progress:0,ready:false}
 s.cash-=s.study.cost
 regulate(s)
 return true
}
export function addNeuron(s,id){
 const n=byId.get(id)
 if(s.end||s.crisis||!n?.from||!connected(s,n))return false
 const plan=n.tool?n:s.study
 if(!plan||qualified(s,plan)<plan.labs||qualifiedServers(s,plan)<plan.servers)return false
 if(n.tool){
  if(s.cash<n.cost)return false
  s.cash-=n.cost
  s.upgrades.push(n.id)
 }else{
  if(!plan.ready)return false
  s.nodes.push(n.id)
  s.study=null
 }
 regulate(s)
 return true
}
export function promote(s,id){
 const cost=campaignCost(s,id)
 if(s.end||s.crisis||s.promo||cost===null||s.cash<cost)return false
 const campaign=campaigns[id]
 if(id===0)s.tokens=0
 s.promo={...campaign,id,cost,waived:0,until:s.time+campaign.duration}
 s.cash-=cost
 regulate(s)
 return true
}
export function train(s){
 if(s.end||s.crisis)return
 const [,price,n]=eras[s.era+1]
 if(s.nodes.length<requiredTools(s))return 'A próxima era exige '+requiredTools(s)+' atributo(s) no modelo.'
 if(rates(s).dc<n)return 'Você precisa de '+n+' datacenters.'
 if(s.cash<price)return 'Faltam '+cash(Math.ceil(price-s.cash))+' para o treino.'
 s.cash-=price
 if(++s.era===eras.length-1)s.end='agi';else s.crisis=true
}
export function decide(s,hide){
 if(!s.crisis)return
 const price=s.era*100
 if(hide&&s.cash<price)return
 if(hide)s.cash-=price
 s.anger=clamp(s.anger+(hide?4:18));s.crisis=false;check(s)
}
export function mars(s){if(s.era>=3&&s.cash>=8000&&!s.end&&!s.crisis){s.cash-=8000;s.end='marte'}}
export function negotiate(s,p){
 if(!s.march.includes(p)||s.cash<30||s.end||s.crisis)return false
 s.march.splice(s.march.indexOf(p),1);s.cash-=30;return true
}
export function contractOffers(s){
 const scale=Math.max(1,eras[s.era][2])
 const bonus=s.nodes.includes('entrega')?1.15:1
 return [
  {name:'Arquivo municipal',description:'Digitalize os jornais antigos do Vale do Ipê.',target:20*scale,duration:25,bonus:30*scale*bonus,deposit:0},
  {name:'Previsão de cheias',description:'Calcule onde o rio pode transbordar antes da próxima chuva.',target:27*scale,duration:18,bonus:75*scale*bonus,deposit:25*scale}
 ]
}
export function acceptContract(s,index){
 if(s.contract||s.crisis||s.end||!Number.isInteger(index))return false
 const offer=contractOffers(s)[index]
 if(!offer||s.cash<offer.deposit)return false
 s.cash-=offer.deposit
 s.contract={...offer,progress:0,deadline:s.time+offer.duration}
 return true
}
function advanceContract(s,step,compute){
 const job=s.contract
 if(!job)return
 // Count actual work in PF·s. Neither peak prices nor local fiber add processing.
 job.progress=Math.min(job.target,job.progress+step*compute)
 const delivered=job.progress>=job.target-1e-8
 if(!delivered&&s.time<job.deadline-1e-8)return
 if(delivered){
  job.progress=job.target
  s.cash+=job.bonus+job.deposit
 }
 s.lastContract={...job,delivered}
 s.contract=null
}
export function tick(s,dt,rng=Math.random){
 if(s.crisis||s.end||!Number.isFinite(dt)||dt<=0)return
 // Split frames at deadlines, tariff, heat and protest boundaries so 2× never skips an event.
 let target=s.time+dt
 while(s.time<target&&!s.end){
 regulate(s)
 const r=rates(s),c=clock(s.time)
 const edge=s.time+c.left
 // Close small rounding gaps when fractional frames land at a tariff change or midnight.
 const boundary=Math.min(edge,r.climate.next)
 if(Math.abs(target-boundary)<1e-9)target=boundary
 let until=Math.min(target,boundary)
 if(r.input>0)until=Math.min(until,s.time+(r.capacity-s.charge)/r.input)
 if(r.output>0)until=Math.min(until,s.time+s.charge/r.output)
 if(s.promo)until=Math.min(until,s.promo.until)
 if(r.studyRate>0)until=Math.min(until,s.time+(s.study.duration-s.study.progress)/r.studyRate)
 const drain=(r.water+r.climate.loss)/10
 const supply=drain>0?waterSupply(s):-1
 const floor=supply<0?0:50
 const tap=supply>=0&&s.river<=floor
 const draw=tap?drain/(sources[supply].capacity||1):0
 if(tap)until=Math.min(until,s.time+s.land.stock[supply]/draw)
 else if(s.river>floor&&drain>0)until=Math.min(until,s.time+(s.river-floor)/drain)
 if(!tap&&drain)for(const level of r.club.limits){
  if(level>100||Math.abs(s.river-level)<1e-8)continue
  const change=(s.river-level)/drain
  if(change>0)until=Math.min(until,s.time+change)
 }
 for(const job of Object.values(s.land.plots))if(!job.done)until=Math.min(until,job.until)
 if(s.contract)until=Math.min(until,s.contract.deadline)
 const limit=r.active?s.time+(100-s.heat)/r.heating:s.locked?s.time+s.heat/r.cooling:Infinity
 until=Math.min(until,limit)
 const organizing=s.anger>PROTEST_MIN||s.anger===PROTEST_MIN&&r.anger>=0
 const crossing=(PROTEST_MIN-s.anger)/r.anger
 if(crossing>1e-8)until=Math.min(until,s.time+crossing)
 if(organizing&&s.next>0)until=Math.min(until,s.time+s.next)
 if(s.land.council.until>s.time)until=Math.min(until,s.land.council.until)
 const teams=patrols(s)
 const blows=new Map()
 for(const {hit,blocked,p,path,duration,damage,remaining} of teams){
  p.path=path
  if(blocked)blows.set(hit.edge,(blows.get(hit.edge)||0)+damage)
  else until=Math.min(until,s.time+(hit?(hit.u-p.progress)*duration:remaining))
 }
 for(const [edge,force] of blows)until=Math.min(until,s.time+edge.hp/force)
 for(const tile of Object.values(s.tiles)){
  if(tile.off>s.time)until=Math.min(until,tile.off)
  if(tile.t===8&&tile.until>s.time)until=Math.min(until,tile.until)
 }
 const step=Math.max(0,until-s.time)
 advancePermits(s,step,r.active)
 s.time=until
 s.cash+=step*r.income
 advanceContract(s,step,r.compute)
 if(c.peak)s.peakBonus+=step*(r.income-r.baseIncome)
 s.planet=clamp(s.planet-r.pollution*step)
 if(tap){
  s.land.stock[supply]-=draw*step
  if(s.land.stock[supply]<1e-8)s.land.stock[supply]=0
 }else s.river=clamp(s.river-drain*step)
 if(Math.abs(s.river-50)<1e-8)s.river=50
 finishLand(s)
 if(s.river<1e-8)s.river=0
 s.charge+=step*(r.input-r.output)
 if(s.charge<1e-8)s.charge=0
 if(s.charge>=r.capacity-1e-8)s.charge=r.capacity
 s.tokens=until===r.climate.next?0:Math.min(quota(s),s.tokens+step*r.tokens)
 if(s.promo){
  s.promo.waived+=step*r.waived
  if(until>=s.promo.until-1e-8){
   s.lastPromo=s.promo;s.promo=null
   s.tokens=Math.min(s.tokens,quota(s))
  }
 }
 if(r.studyRate>0){
  s.study.progress+=step*r.studyRate
  if(s.study.progress>=s.study.duration-1e-8){s.study.progress=s.study.duration;s.study.ready=true}
 }
 s.anger=clamp(s.anger+r.anger*step)
 if(Math.abs(s.anger-PROTEST_MIN)<1e-9)s.anger=PROTEST_MIN
 s.heat=clamp(s.heat+step*(r.active?r.heating:-r.cooling))
 if(until>=limit||s.heat>=100-1e-8&&r.active||s.locked&&s.heat<1e-8){
 s.heat=r.active?100:0;s.locked=r.active;s.boost=false
 }
 check(s)
 if(s.end)return
 for(const [edge,force] of blows){
  edge.hp-=force*step
  if(edge.hp<=1e-7){
   edge.hp=0
   if(edge.t===8)edge.until=s.time
   s.land.version++;s.bulletin++
  }
 }
 for(const {p,duration,dispersing,remaining,blocked,hit} of teams){
  if(blocked)continue
  if(dispersing)p.response+=step
  else p.progress+=step/duration
  if(!hit&&step>=remaining-1e-8){
   if(dispersing)s.dispersed++
   else s.tiles[p.k].off=s.time+10
   s.march.splice(s.march.indexOf(p),1)
  }
 }
 if(organizing)s.next-=step
 if(s.anger>=PROTEST_MIN&&s.next<=1e-8){
 const list=Object.keys(s.tiles).filter(k=>!s.tiles[k].t&&s.tiles[k].off<=s.time)
 if(list.length){
  const large=s.anger>=40
  const k=list[Math.floor(rng()*list.length)]
  const origin=routeTo(s.tiles[k],s,rng)
  const formation=((s.lastMarch?.formation??-1)+1+Math.floor(rng()*(s.lastMarch?3:4)))%4
  const count=large?8+Math.floor(rng()*7):3+Math.floor(rng()*4)
  const seed=Math.floor(rng()*4294967296)
  s.lastMarch={side:origin.side,formation}
  s.march.push({k,origin,formation,count,seed,start:s.time,progress:0,response:0,large,required:large?6:s.anger>=30?2:1})
  s.bulletin++
 }
 s.next=Math.max(14,48-.29*s.anger-14*r.strain)
 }
 if(until===edge){
 if(c.peak){s.lastBonus=s.peakBonus;s.boost=false}
 else {s.peakBonus=0;if(s.autoPeak)setBoost(s,true)}
 }
 regulate(s)
 headlines(s)
 }
}
