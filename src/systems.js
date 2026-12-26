import {intercept,marchPath,park,parkIndex} from './land.js'
import {cash} from './money.js'
import {createNetwork,modifiers,owned} from './refinements.js'
// All durations use simulation seconds. The first day begins at 14:00.
export const HOUR=10,DAY=24*HOUR
const seasons=[
 ['Sol',26,'O guarda-chuva ganhou folga','Até o ipê abriu a janela. Hoje dá para trabalhar sem derreter.',1,1,0],
 ['Onda de calor',41,'O asfalto fritou o ovo antes do fogão','O sorveteiro pediu gelo emprestado. As máquinas vão esquentar num piscar de olhos.',1.5,1.35,0],
 ['Seca',36,'O rio já dá pé até pra formiga','Os peixes pediram vale-transporte. A água vai baixar mesmo com as máquinas desligadas.',1,1.2,.09],
 ['Chuva',21,'Sapo faz festa, varal pede demissão','Choveu até dentro do ônibus. O rio volta a encher se as máquinas derem uma folga.',1,1,-.18],
 ['Sol',28,'A praça lotou de cadeira de praia','Até o vendedor de picolé tirou a tarde de folga. Hoje o vale respira.',1,1,0],
 ['Seca',38,'Pescador fisga uma bicicleta','A prefeitura procura o dono e um pouquinho de água. O rio está baixando sozinho.',1,1.2,.09],
 ['Onda de calor',43,'O ventilador pediu outro ventilador','O pão já sai torrado da padaria. De olho nas máquinas, que hoje esquentam depressa.',1.5,1.35,0],
 ['Chuva',19,'A rua virou clube de natação','Os patos tomaram a faixa de pedestres. O rio agradece o banho.',1,1,-.18]
]
export function weather(time,ahead=0){
 const day=Math.floor((time+14*HOUR)/DAY)+1+ahead
 const [name,temp,title,story,heat,water,loss]=seasons[(day-1)%seasons.length]
 return {day,name,temp,title,story,heat,water,loss,next:day*DAY-14*HOUR}
}
// The shallow banks empty first. The main pool beside the campus is the
// deepest and the last one to close during a drought or a heat wave.
export const swimmingSpots=[
 {z:19.6,minLevel:45,limit:30},
 {z:-37.5,minLevel:56,limit:29},
 {z:26.4,minLevel:68,limit:27.5}
]
const baseTemp=(s,climate)=>10+climate.temp*.5+(s.boost?1.3:0)
export function riverStatus(s,climate=weather(s.time)){
 const temp=Math.round((baseTemp(s,climate)+(100-s.river)*.105)*10)/10
 const open=swimmingSpots.map(spot=>s.river>spot.minLevel&&temp<spot.limit)
 return {temp,open,count:open.filter(Boolean).length}
}
// The fishing association reacts to shallows and hot water even before the river dries.
export function fishing(s,climate=weather(s.time),rising=false){
 const limit=(level,temp)=>Math.max(level,100-(temp-.05-baseTemp(s,climate))/.105)
 const limits=[limit(65,28),limit(40,30)]
 const stage=limits.filter(l=>s.river<=l+(rising?-1:1)*1e-8).length
 return {stage,limits,penalty:stage*3,pressure:stage*.012,
  label:['Boa pescaria','Poucos peixes','Pesca suspensa'][stage]}
}

// Soil holds heat for a while after the weather changes. Fields nearer the
// river and the irrigated patch keep their colour longer.
export function cropStress(s){
 const w=weather(s.time),prev=w.day>1?weather(s.time,-1):w
 const elapsed=DAY-(w.next-s.time)
 const heat=prev.temp+(w.temp-prev.temp)*Math.min(1,elapsed/(w.temp<prev.temp?68:48))
 const drought=heat+(100-s.river)*.062
 return [34,31,39,36,44,33].map(threshold=>Math.min(1,Math.max(0,(drought-threshold)/6)))
}
export const level=t=>t.level||1
export const upgradeCost=(tile,base)=>Math.ceil(base*level(tile)*.8)
const levels=[0,1,2].map(plus=>{
 return [
  {pf:1+plus*.5,mw:3+plus},
  {mw:9+4*plus,approval:-3-2*plus},
  {mw:5+3*plus,approval:4+2*plus},
  {cover:3+plus*2,mw:2+plus},
  {relief:15+plus*5,discount:10*plus},
  null,
  {capacity:120+80*plus,flow:6+3*plus},
  {level:plus+1},
  {radius:2+plus,cut:40+15*plus,approval:(3+plus)/4,service:(35+10*plus)/4,hp:18+12*plus},
  {guards:plus+1}
 ]
})
export const specs=(t,lv)=>levels[lv-1][t]
// Each entry describes a permanent choice in the model. Water uses thousandths of a river point/s.
export const neurons=[
 // id, parent, label, explanation, approval, MW, water, % revenue, tier, family position
 ['voz','core','Voz','Leia as respostas em voz alta sem cobrar dos usuários.',7,1,4,3,1,1],
 ['arte','core','Imagem','Gere ilustrações por 1 crédito por imagem.',-4,2,8,12,1,3,0,1],
 ['logica','core','Lógica','Resolva problemas com mais etapas. A mensalidade sobe $5.',-3,2,5,11,1,5,5],
 ['traducao','voz','Idiomas','Traduza conversas ao vivo no plano básico.',6,1,5,4,2,.5],
 ['narrador','voz','Narração','Narre livros inteiros por mais $4 na mensalidade.',-3,2,6,10,2,1.5,4],
 ['editor','arte','Edição','Inclua retoques grátis em fotos.',6,2,6,5,2,2.5],
 ['video','arte','Vídeo','Cobre 3 créditos por clipe de vídeo.',-6,4,14,19,2,3.5,0,3],
 ['codigo','logica','Código','Encontre erros de programação sem cobrar a mais.',5,2,7,6,2,4.5],
 ['busca','logica','Busca','Pesquise documentos longos por mais $6 na mensalidade.',-4,2,7,13,2,5.5,6],
 ['libras','traducao','Libras','Traduza vídeo em Libras no plano gratuito.',9,3,10,5,3,.5],
 ['radio','narrador','Rádio','Crie programas de rádio com vozes sob licença por 2 créditos por minuto.',-3,3,9,14,3,1.5,0,2],
 ['restauro','editor','Restauro','Restaure os álbuns de família do vale de graça.',8,2,7,5,3,2.5],
 ['cinema','video','Cinema','Gere filmes em alta definição por 8 créditos cada.',-8,5,18,25,3,3.5,0,8],
 ['agente','codigo','Agentes','Automatize tarefas das empresas por mais $8 na mensalidade.',-5,4,12,18,3,4.5,8],
 ['tutor','busca','Tutoria','Libere aulas personalizadas para as escolas públicas.',9,3,10,6,3,5.5],
 ['texto','core','Escrita','Revise textos e adapte o tom das respostas sem cobrar a mais.',5,1,3,4,1,4],
 ['dados','core','Dados','Analise planilhas por mais $3 na mensalidade.',-2,2,6,8,1,2,3],
 ['visao','core','Visão','Descreva cenas para pessoas com baixa visão.',6,1,5,3,1,6],
 ['resumo','texto','Resumo','Comprima conversas e aumente a cota diária em 300 tokens.',5,2,6,5,2,3.5],
 ['redacao','texto','Redação','Produza textos longos por 2 créditos cada.',-3,2,7,11,2,4.5,0,2],
 ['graficos','dados','Gráficos','Converta dados brutos em gráficos interativos.',4,2,6,6,2,1.5],
 ['previsao','dados','Previsão','Antecipe o clima de depois de amanhã no celular.',6,2,7,5,2,2.5],
 ['leitura','visao','Leitura','Extraia texto de fotos e recibos gratuitamente.',5,1,5,4,2,5.5],
 ['objetos','visao','Detecção','Identifique objetos em tempo real por 1 crédito.',-2,2,8,10,2,6.5,0,1],
 ['atas','resumo','Atas','Converta reuniões em tarefas por mais $4 ao mês.',-3,3,10,12,3,3.5,4],
 ['roteiros','redacao','Roteiros','Planeje cenas, diálogos e cortes por 3 créditos.',-4,3,9,14,3,4.5,0,3],
 ['painel','graficos','Painéis','Crie painéis ao vivo e compare séries de dados.',4,3,8,7,3,1.5],
 ['simulacao','previsao','Simulação','Teste hipóteses virtualmente. Estudos ficam 10% mais rápidos.',5,4,12,8,3,2.5],
 ['arquivo','leitura','Arquivo','Catalogue de graça o acervo histórico do vale.',8,2,7,5,3,5.5],
 ['mapas','objetos','Mapas','Reconstrua ambientes 3D por 5 créditos cada.',-5,4,14,19,3,6.5,0,5],
 ['privacidade','core','Privacidade','Oculte dados pessoais nas conversas.',6,1,4,4,1,7],
 ['projetos','core','Projetos','Desenhe plantas técnicas por 2 créditos.',-2,2,7,9,1,8,0,2],
 ['ciencia','core','Ciência','Pesquise em publicações com fontes abertas.',5,2,5,6,1,9],
 ['atendimento','core','Atendimento','Responda a pedidos de suporte a qualquer hora.',5,1,3,5,1,10],
 ['operacoes','core','Operações','Distribua tarefas entre equipes por mais $3 ao mês.',-2,2,6,9,1,11,3],
 ['design','core','Design','Crie identidades visuais por 1 crédito.',-2,2,6,8,1,12,0,1],
 ['anonimato','privacidade','Anonimização','Remova rostos e nomes de documentos compartilhados.',6,2,5,4,2,7],
 ['auditoria','privacidade','Auditoria','Mostre quem consultou cada registro.',5,2,7,6,2,7],
 ['maquete','projetos','Maquetes','Transforme plantas em maquetes 3D por 3 créditos.',-3,3,8,13,2,8,0,3],
 ['materiais','projetos','Materiais','Compare resistência, custo e desperdício das peças.',4,2,6,7,2,8],
 ['artigos','ciencia','Artigos','Cruze resultados de diferentes pesquisas.',4,2,6,7,2,9],
 ['clima','ciencia','Microclima','Modele as ilhas de calor em cada bairro.',6,3,9,6,2,9],
 ['triagem','atendimento','Triagem','Encaminhe cada chamado à equipe certa.',4,1,4,7,2,10],
 ['memoria','atendimento','Memória','Lembre preferências entre sessões. +200 tokens por dia.',5,2,7,6,2,10],
 ['cargas','operacoes','Cargas','Organize as filas dos servidores. +5% de processamento.',4,2,8,8,2,11],
 ['rotas','operacoes','Rotas','Planeje entregas por mais $4 por mês.',-4,3,8,14,2,11,4],
 ['animacao','design','Animação','Anime ilustrações por 3 créditos.',-3,3,10,13,2,12,0,3],
 ['interfaces','design','Interfaces','Gere protótipos de aplicativos por mais $4 por mês.',-3,2,7,12,2,12,4],
 ['consentimento','anonimato','Consentimento','Deixe cada morador escolher o que compartilhar.',8,2,6,5,3,7],
 ['rastreio','auditoria','Rastreabilidade','Identifique a origem dos dados de treinamento.',7,3,8,7,3,7],
 ['gemeos','maquete','Gêmeos digitais','Teste uma réplica da cidade por 6 créditos.',-4,4,13,18,3,8,0,6],
 ['prototipos','materiais','Prototipagem','Teste peças virtuais. Estudos ficam 10% mais baratos.',6,3,8,9,3,8],
 ['revisao','artigos','Revisão científica','Confira citações. +15% na velocidade dos estudos.',6,3,9,8,3,9],
 ['alertas','clima','Alertas de calor','Antecipe o calor e reduza o aquecimento do overclock em 15%.',7,3,8,6,3,9],
 ['ouvidoria','triagem','Ouvidoria','Priorize queixas urgentes. −0,05 de revolta por segundo.',7,2,5,5,3,10],
 ['contexto','memoria','Contexto longo','Comprima históricos. +400 tokens por dia.',4,3,9,11,3,10],
 ['despacho','cargas','Despacho inteligente','Otimize os inversores. +20% no fluxo das baterias.',5,3,7,9,3,11],
 ['entrega','rotas','Entrega expressa','Conclua pedidos prioritários. +15% nos novos contratos.',4,3,10,12,3,11],
 ['avatares','animacao','Avatares','Crie apresentadores virtuais por 5 créditos.',-5,4,13,18,3,12,0,5],
 ['acessibilidade','interfaces','Acessibilidade','Adapte sites para leitores de tela e navegação por voz.',9,2,7,6,3,12]
].map(([id,parent,label,text,approval,mw,water,revenue,col,row,fee=0,credits=0])=>({id,parent,label,text,approval,mw,water,revenue,col,row,fee,credits}))
export const graphNodes=createNetwork(neurons)
export const byId=new Map(graphNodes.map(n=>[n.id,n]))
export function missingPath(s,n){
 const path=[]
 for(let p=n;p&&!owned(s,p);p=byId.get(p.from))path.unshift(p)
 return path
}
export function restoreModel(s){
 if(Array.isArray(s.upgrades))return s
 // Saves from before refinements already own the research between their abilities.
 s.upgrades=[]
 for(const id of s.nodes){
  const parent=byId.get(byId.get(id)?.from)
  for(const p of missingPath(s,parent))if(p.tool)s.upgrades.push(p.id)
 }
 return s
}
export const campaigns=[
 ['Redefinir limites','Zere o uso acumulado de todo mundo. As cotas voltam cheias.',55,18,8,1,4,10],
 ['Dobro de tokens','Dobre a cota de tokens de todos os planos.',100,30,15,3,12,20],
 ['Ferramentas grátis','Libere os recursos pagos sem descontar créditos.',85,25,12,2,9,25],
 ['Primeiro uso','Ofereça a primeira sessão por conta da casa.',45,20,6,1,3,8]
].map(([name,text,cost,duration,approval,mw,water,discount])=>({name,text,cost,duration,approval,mw,water,discount}))
export function quota(s){
 const bonus=(s.nodes.includes('resumo')?300:0)+(s.nodes.includes('memoria')?200:0)+(s.nodes.includes('contexto')?400:0)
 return (1200+bonus)*(s.promo?.id===1?2:1)
}
export function effects(s){
 const c=s.promo
 const out={...modifiers(s,byId),mw:0,water:0,monthly:20,backlash:0,credits:0}
 for(const n of neurons)if(s.nodes.includes(n.id)){
  out.approval+=n.approval
  out.monthly+=n.fee
  out.backlash+=Math.max(0,-n.approval)
  if(n.credits)out.credits+=n.revenue
  out.mw+=n.mw
  out.water+=n.water
  out.revenue+=n.revenue
 }
 if(s.nodes.includes('simulacao'))out.speed+=10
 if(s.nodes.includes('revisao'))out.speed+=15
 if(s.nodes.includes('cargas'))out.throughput+=5
 out.mw=out.mw*(1+out.efficiency/100)+(c?.mw||0)
 out.water=out.water*(1+out.cooling/100)+(c?.water||0)
 out.approval+=c?.approval||0
 return out
}
export function energyOpinion(s){
 let score=0
 for(const t of Object.values(s.tiles))if(t.t===1||t.t===2)score+=specs(t.t,level(t)).approval
 return score
}
export const SERVICE_TIME=180
export function activeBarriers(s){
 return Object.values(s.tiles).filter(t=>t.t===8&&t.until>s.time)
}
export function barrierBonus(s){
 return activeBarriers(s).reduce((sum,t)=>sum+specs(8,level(t)).approval,0)
}
export function serviceBarrier(s,k){
 const tile=s.tiles[k]
 if(s.end||s.crisis||tile?.t!==8||tile.until>s.time)return false
 const cost=specs(8,level(tile)).service
 if(s.cash<cost)return false
 s.cash-=cost
 tile.until=s.time+SERVICE_TIME
 tile.hp=specs(8,level(tile)).hp
 s.land.version++
 return true
}
export const approval=s=>Math.max(0,Math.min(100,Math.round(65+effects(s).approval+energyOpinion(s)+barrierBonus(s)-s.anger*.25-(s.tokens>=quota(s)?5:0)-(s.land.taps[parkIndex]?park.penalty:0)-fishing(s).penalty)))
export function guardCount(s){
 return Object.values(s.tiles).reduce((sum,t)=>sum+(t.t===9?specs(9,level(t)).guards:0),0)
}
// The oldest march gets the first available team. A guard cannot cover two marches.
export function patrols(s){
 if(!s.march.length)return []
 let free=guardCount(s)
 const teams=s.march.map(p=>{
  const guards=Math.min(free,p.required)
  free-=guards
  const dispersing=!p.large&&guards>=p.required
  const path=marchPath(s,p),duration=16*path.factor+guards*4
  const hit=dispersing?null:intercept(s,p,path)
  const damage=p.large?6:p.required===2?2:1
  const blocked=hit&&hit.u<=p.progress+1e-7
  const remaining=dispersing?3-p.response:(1-p.progress)*duration+(hit?hit.edge.hp/damage:0)
  return {p,path,guards,dispersing,duration,remaining,hit,blocked,damage}
 })
 for(const team of teams)if(team.blocked){
  const force=teams.reduce((n,t)=>n+(t.blocked&&t.hit.edge===team.hit.edge?t.damage:0),0)
  team.hold=team.hit.edge.hp/force
  team.remaining=(1-team.p.progress)*team.duration+team.hold
 }
 return teams
}
// These cumulative milestones keep research equipment within each era's
// building limits, including when the player studies ahead of the next era.
const milestones=[1,2,3,5,7,9,11,13,16,19,22,25,28,32,36]
export const requiredTools=s=>milestones[s.era]??milestones.at(-1)
export function studyPlan(s){
 const n=milestones.slice(0,-1).filter(goal=>goal<=s.nodes.length).length
 const major=Math.max(0,n-2)
 return {labs:n===0?1:n<5?2:n<10?3:4,level:n<2?1:n<7?2:3,
  servers:major?2+major:0,serverLevel:n<3?1:n<8?2:3,
  cost:(120+n*90+major*major*65)*(1+modifiers(s,byId).discount/100)*(s.nodes.includes('prototipos')?.9:1),duration:12+5*n+major*major*2}
}
export function qualifiedServers(s,plan){
 return Object.values(s.tiles).filter(t=>t.t===0&&level(t)>=plan.serverLevel&&t.off<=s.time).length
}
export function qualified(s,plan){
 return Object.values(s.tiles).filter(t=>t.t===7&&level(t)>=plan.level).length
}
export function studyError(s){
 const plan=studyPlan(s)
 if(s.study)return 'Já existe um estudo em andamento.'
 if(s.nodes.length>=neurons.length)return 'Árvore completa.'
 if(qualified(s,plan)<plan.labs)return 'Faltam laboratórios no nível exigido.'
 if(qualifiedServers(s,plan)<plan.servers)return 'Faltam datacenters ativos no nível exigido.'
 if(s.cash<plan.cost)return 'Faltam '+cash(Math.ceil(plan.cost-s.cash))+' para o estudo.'
 return ''
}
export function connected(s,n){
 const point=byId.get(n.id)
 return !!point?.from&&!owned(s,point)&&owned(s,byId.get(point.from))
}
export function campaignCost(s,id){
 const best=Math.max(0,...Object.values(s.tiles).filter(t=>t.t===4).map(level))
 if(!best||!Number.isInteger(id)||!campaigns[id])return null
 return Math.ceil(campaigns[id].cost*(100-specs(4,best).discount)/100)
}
export const PROTEST_MIN=20
export function protestReport(s,r){
 const marching=s.march.length>0
 const risk=!marching&&s.anger<PROTEST_MIN?0:marching||s.anger>=65||s.next<=10?2:s.anger>=30||s.next<=24?1:0
 const trend=r.anger>.05?'Piorando':r.anger<-.02?'Melhorando':'Estável'
 const headline=marching?'O panelaço já virou bloco de rua!':[
  'As panelas ainda estão no fogão',
  'O pessoal já está ensaiando o coro',
  'Acabou o papelão na papelaria!'
 ][risk]
 const story=marching?(patrols(s).every(t=>t.dispersing)?'A vizinhança já saiu de casa, mas a equipe está convencendo a turma a voltar pro bingo.':'A vizinhança já saiu de casa. Corra para negociar antes que puxem a tomada.'):[
  'O megafone está emprestado pro bingo. Por enquanto, o bairro só quer sossego.',
  'Dona Ivone já separou a colher de pau. Tem gente de olho na conta de luz e no rio.',
  'Tem cartaz secando em todo varal. Um empurrãozinho e a turma invade a avenida.'
 ][risk]
 return {risk:['Baixo','Médio','Alto'][risk],trend,headline,story,marching}
}
