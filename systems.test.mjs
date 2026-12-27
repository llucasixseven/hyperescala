import test from 'node:test'
import assert from 'node:assert/strict'
import {START,END,contractOffers,fresh,rates,build,tick,setBoost,setGrid,upgrade,train,startStudy,addNeuron,promote} from './src/game.js'
import {DAY,approval,weather,studyPlan,requiredTools,campaigns,neurons,campaignCost,protestReport,quota,effects,graphNodes,missingPath,byId,restoreModel} from './src/systems.js'
import {makeFibers,openingPulse,signal,distance,sprouting,branchTotals,strandTip} from './src/synapses.js'
import {newsTopics,hasNews} from './src/operations.js'
import {district} from './src/district.js'
import {headlines} from './src/press.js'
import {fishing,cropStress} from './src/systems.js'
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' ≠ '+b)
function sandbox(){
 const s=fresh()
 s.era=2
 assert.equal(build(s,1,-1,2),'')
 s.cash=100000
 s.next=10000
 return s
}
test('Cada tipo evolui por lote até o nível 3 com custo, saldo e demolição',()=>{
 for(const t of [0,1,2,3,4,6,7]){
  const s=sandbox()
  assert.equal(build(s,2,1,t),'')
  const base=rates(s),money=s.cash
  assert.ok(upgrade(s,'2,1'))
  assert.ok(upgrade(s,'2,1'))
  assert.equal(s.tiles['2,1'].level,3)
  assert.equal(s.tiles['0,0'].level,1)
  assert.ok(s.cash<money)
  const after=rates(s)
  if(t===0)assert.equal(after.compute,base.compute+1)
  if(t===1||t===2)assert.ok(after.power>base.power)
  if(t===3)assert.equal(after.need,base.need+2)
  if(t===4)assert.ok(after.anger<base.anger)
  if(t===6)assert.equal(after.capacity,280)
  assert.ok(!upgrade(s,'2,1'))
  build(s,2,1,5);build(s,2,1,t)
  assert.equal(s.tiles['2,1'].level,1)
  s.cash=0
  assert.ok(!upgrade(s,'2,1'))
 }
})
test('Controle de carga raciona, enche, guarda, descarrega e respeita a capacidade',()=>{
 const s=sandbox()
 build(s,2,1,6)
 build(s,-1,-1,5)
 assert.ok(!setGrid(s,'store',101))
 assert.ok(!setGrid(s,'use',-1))
 setGrid(s,'store',80)
 assert.equal(rates(s).power,1)
 near(rates(s).compute,1/3)
 tick(s,31)
 near(s.charge,120)
 near(rates(s).compute,1)
 build(s,1,-1,5)
 tick(s,4)
 near(s.charge,120)
 setGrid(s,'use',0)
 assert.equal(rates(s).output,3)
 tick(s,41)
 near(s.charge,0);near(rates(s).compute,0)
 build(s,1,-1,2)
 setGrid(s,'store',100)
 tick(s,10)
 near(s.charge,50)
 build(s,2,1,5)
 assert.equal(s.charge,0)
 assert.equal(rates(s).power,5)
})
test('Reserva sustenta overclock até o último MJ e respeita a potência máxima',()=>{
 const s=sandbox()
 build(s,2,1,6);build(s,-1,-1,5)
 setGrid(s,'peak',20)
 tick(s,4)
 near(s.charge,4)
 assert.equal(setBoost(s,true),'')
 assert.equal(rates(s).output,1)
 tick(s,4)
 near(s.charge,0)
 assert.equal(s.boost,false)
 near(rates(s).compute,1)
 tick(s,6)
 build(s,0,1,0)
 assert.equal(s.charge,6)
 assert.match(setBoost(s,true),/1 MW/)
})
test('Agenda usa as baterias no pico e o relógio não perde a virada do tempo',()=>{
 const run=n=>{
  const s=sandbox()
  build(s,2,1,6);build(s,-1,-1,5)
  s.autoPeak=true;setGrid(s,'peak',40)
  for(let i=0;i<START*n;i++)tick(s,1/n)
  assert.ok(s.boost);near(s.charge,80)
  for(let i=0;i<(END-START)*n;i++)tick(s,1/n)
  assert.ok(!s.boost);near(s.charge,64)
  return s
 }
 const a=run(1),b=run(60)
 for(const k of ['cash','river','charge','heat','anger','lastBonus'])near(a[k],b[k])
})
test('Estudos exigem caixa e laboratórios qualificados e param sem infraestrutura',()=>{
 const s=sandbox()
 assert.ok(!startStudy(s))
 build(s,1,1,7)
 s.cash=119
 assert.ok(!startStudy(s))
 s.cash=120
 assert.ok(startStudy(s))
 assert.equal(s.cash,0)
 assert.ok(!startStudy(s))
 tick(s,6)
 assert.ok(!addNeuron(s,'voz'))
 build(s,1,1,5);tick(s,8)
 near(s.study.progress,6)
 s.cash=5000
 assert.equal(build(s,1,1,7),'')
 build(s,-1,-1,5);build(s,1,-1,5);tick(s,5)
 near(s.study.progress,6)
 build(s,1,-1,2);tick(s,6)
 assert.ok(s.study.ready)
 assert.ok(!addNeuron(s,'video'))
 assert.ok(addNeuron(s,'arte'))
 assert.ok(!addNeuron(s,'voz'))
 assert.ok(!startStudy(s))
 assert.equal(studyPlan(s).labs,2)
 build(s,2,1,7)
 assert.ok(startStudy(s));tick(s,40)
 assert.ok(!addNeuron(s,'arte'))
 assert.ok(!addNeuron(s,'video'))
 for(const n of missingPath(s,byId.get('video')).slice(0,-1))assert.ok(addNeuron(s,n.id))
 assert.ok(s.study.ready)
 assert.ok(addNeuron(s,'video'))
 assert.equal(studyPlan(s).level,2)
 assert.ok(!startStudy(s))
 upgrade(s,'1,1');upgrade(s,'2,1')
 assert.ok(startStudy(s))
})
test('As 60 ferramentas são alcançáveis e alteram aprovação, renda, demanda e pressão',()=>{
 for(const n of neurons){
  const s=sandbox()
  build(s,3,2,1)
  let p=n.parent
  while(p!=='core'){s.nodes.unshift(p);p=neurons.find(a=>a.id===p).parent}
  for(let x=1;x<4;x++){build(s,x,1,7);upgrade(s,x+',1');upgrade(s,x+',1')}
  for(const a of missingPath(s,byId.get(n.id)).slice(0,-1))assert.ok(addNeuron(s,a.id))
  assert.ok(startStudy(s))
  tick(s,s.study.duration)
  const before=rates(s),pop=approval(s)
  assert.ok(addNeuron(s,n.id))
  const after=rates(s)
  assert.equal(approval(s)-pop,n.approval)
  assert.equal(after.need-before.need,n.mw)
  near(after.water-before.water,n.water/1000)
  assert.ok(after.income>before.income)
  assert.ok(after.strain>before.strain)
 }
})
test('Fios 3D contínuos e pulso adaptativo a partir do núcleo',()=>{
 const fibers=makeFibers(),s=fresh()
 assert.equal(fibers.length,1261)
 assert.equal(fibers.filter(p=>p.depth===1).length,12)
 // Check both the outside silhouette and the distribution of internal
 // points along the axes and diagonals. No angle should flatten the network.
 for(const [x,y,z] of [[1,0,0],[0,1,0],[0,0,1],[1,1,0],[0,1,-1],[1,-1,1],[1,1,1]]){
  const projection=fibers.map(({point:p})=>(p.x*x+p.y*y+p.z*z)/Math.hypot(x,y,z))
  const rms=Math.sqrt(projection.reduce((sum,p)=>sum+p*p,0)/projection.length)
  assert.ok(rms>1500&&rms<1850)
  assert.ok(Math.min(...projection)<-3120&&Math.max(...projection)>3120)
 }
 const root=fibers[0]
 for(const f of fibers.slice(1)){
  const p=f.point,k=1-p.z/distance
  assert.ok(Math.hypot(p.x,p.y)>root.radius*k+f.radius)
 }
 assert.equal(openingPulse(s,fibers).duration,0)
 s.nodes.push('arte')
 const first=openingPulse(s,fibers)
 assert.ok(first.duration>0&&first.duration<300)
 for(const f of fibers)f.active=f.n.id==='arte'||f.n.id==='arte-1'
 const totals=branchTotals(fibers)
 assert.equal(totals.length,12)
 assert.equal(totals.find(t=>t.label==='Imagem').active,2)
 assert.equal(totals.reduce((sum,r)=>sum+r.total,0),fibers.length-1)
 for(const f of fibers.slice(1)){
  assert.equal(f.parent.n.id,f.n.from)
  assert.ok(f.parent.point.distanceTo(f.line[0])<1e-6)
  assert.ok(f.point.distanceTo(f.line.at(-1))<1e-6)
  assert.ok(f.line.every(v=>Number.isFinite(v.length())))
  for(const [k,line] of f.strands.entries()){
   const j=strandTip(k)*(line.length-1)
   assert.deepEqual(line[j],f.strands[k-k%3][j])
   assert.ok(f.parent.point.distanceTo(line[0])<1e-6)
   assert.ok(f.point.distanceTo(line.at(-1))<1e-6)
  }
 }
 s.nodes=neurons.map(n=>n.id)
 s.upgrades=graphNodes.filter(n=>n.tool).map(n=>n.id)
 const full=openingPulse(s,fibers)
 assert.ok(full.duration>first.duration&&full.step<first.step)
 assert.ok(Math.max(...fibers.map(p=>p.depth*full.step))+65+190<=1000)
})
test('Os filamentos só brotam após a chegada do pulso, sem reiniciar a cada brilho',()=>{
 const f={active:true,depth:1,family:0,start:80,duration:260,growTime:370}
 assert.equal(sprouting(f,339),0)
 assert.equal(sprouting(f,340),0)
 assert.equal(sprouting(f,525),.5)
 for(const t of [710,1540,6640])assert.equal(sprouting(f,t),1)
 f.duration=0
 assert.equal(sprouting(f,0),1)
 f.active=false
 assert.equal(sprouting(f,1540),0)
})
test('Só conexões ativas acendem, com avanço gradual e pulsos periódicos',()=>{
 const f={active:false,depth:1,family:0,start:80,duration:220}
 for(const t of [0,175,1500,6700])assert.deepEqual(signal(f,t),{progress:0,spark:-1})
 f.active=true
 assert.deepEqual(signal(f,190),{progress:.5,spark:.5})
 assert.deepEqual(signal(f,480),{progress:1,spark:-1})
 for(const t of [1555,7505])assert.deepEqual(signal(f,t),{progress:1,spark:.5})
 assert.equal(signal(f,1660).spark,-1)
 assert.equal(signal({...f,depth:2},1660).spark,0)
})
test('Resumo altera a cota, Simulação acelera pesquisas e especializações mantêm a exigência da última era',()=>{
 const s=fresh()
 assert.equal(quota(s),1200)
 s.nodes=['texto','dados','resumo','previsao','simulacao']
 assert.equal(quota(s),1500)
 assert.equal(effects(s).speed,10)
 s.promo={id:1}
 assert.equal(quota(s),3000)
 s.nodes=neurons.slice(0,32).map(n=>n.id)
 const final=studyPlan(s)
 s.nodes=neurons.slice(0,59).map(n=>n.id)
 assert.deepEqual(studyPlan(s),{...final,cost:final.cost*.9})
})
test('Os novos recursos alteram suporte, cota, contratos, bateria, aquecimento e estudos',()=>{
 const s=fresh()
 assert.equal(requiredTools(s),1)
 s.era=14
 assert.equal(requiredTools(s),36)
 s.nodes=neurons.slice(0,15).map(n=>n.id)
 assert.match(train(s),/36/)
 s.tiles['3,0']={t:6,level:1,x:3,z:0}
 const before=rates(s),bonus=contractOffers(s)[0].bonus
 s.nodes=neurons.map(n=>n.id)
 const after=rates(s)
 near(after.flow,before.flow*1.2)
 near(after.heating,before.heating*.85)
 near(contractOffers(s)[0].bonus,bonus*1.15)
 assert.equal(quota(s),2100)
 assert.equal(effects(s).speed,25)
 assert.equal(effects(s).throughput,5)
})
test('Partidas antigas recebem só as conexões das ferramentas já aprendidas',()=>{
 const s=fresh()
 delete s.upgrades
 s.nodes=['voz','traducao','narrador','radio']
 const study=s.study={progress:8,ready:false}
 restoreModel(s)
 assert.equal(s.upgrades.length,20)
 assert.equal(new Set(s.upgrades).size,20)
 assert.equal(s.study,study)
 assert.deepEqual(missingPath(s,byId.get('narrador-8')),[])
 assert.deepEqual(missingPath(s,byId.get('voz-13')).map(n=>n.id),['voz-13'])
 assert.equal(restoreModel(s).upgrades.length,20)
})
test('A rede inteira é alcançável e os ajustes custam caixa, sem consumir estudos',()=>{
 const s=sandbox()
 s.era=14;s.cash=1e6
 for(let i=0;i<18;i++)s.tiles['test'+i]={t:i<4?7:0,level:3,off:0}
 assert.equal(byId.size,1261)
 assert.equal(graphNodes.length,1261)
 for(const n of graphNodes.slice(1)){
  if(!n.tool){
   assert.ok(startStudy(s))
   s.study.ready=true
  }
  const before=s.cash
  assert.ok(addNeuron(s,n.id),n.id)
  assert.equal(s.cash,before-(n.cost||0))
  assert.ok(!addNeuron(s,n.id))
 }
 assert.equal(s.nodes.length,60)
 assert.equal(s.upgrades.length,1200)
 assert.ok(effects(s).water>0&&effects(s).mw>0)
})
test('Refinamentos modificam o processamento, a pesquisa e o consumo do modelo',()=>{
 const s=sandbox()
 s.nodes=['voz']
 assert.ok(!addNeuron(s,'voz-1'))
 build(s,1,1,7);build(s,2,1,7)
 s.cash=11
 assert.ok(!addNeuron(s,'voz-1'))
 s.cash=5000
 const before=rates(s),cost=studyPlan(s).cost
 for(const i of [1,2,3,4,13,14])assert.ok(addNeuron(s,'voz-'+i))
 assert.ok(studyPlan(s).cost<cost)
 const after=rates(s)
 assert.ok(after.income>before.income&&after.compute>before.compute)
 assert.ok(after.need<before.need&&after.water<before.water)
 startStudy(s);tick(s,1)
 assert.ok(s.study.progress>1)
})
test('O financiamento não substitui os atributos exigidos para avançar',()=>{
 const s=sandbox()
 s.era=0
 build(s,1,1,0)
 assert.match(train(s),/atributo/)
 build(s,1,2,7);startStudy(s);tick(s,12)
 assert.match(train(s),/atributo/)
 addNeuron(s,'voz')
 train(s)
 assert.equal(s.era,1)
 assert.ok(s.crisis)
})
test('As quatro promoções consomem caixa e recursos, sobem a aprovação e expiram',()=>{
 for(const [id,c] of campaigns.entries()){
  const s=sandbox()
  assert.ok(!promote(s,id))
  build(s,2,1,4)
  s.cash=c.cost-1
  assert.ok(!promote(s,id))
  s.cash=1000
  upgrade(s,'2,1')
  assert.ok(campaignCost(s,id)<c.cost)
  const before=rates(s),cash=s.cash,pop=approval(s),mood=district(s).mood
  assert.ok(promote(s,id))
  assert.ok(!promote(s,id))
  assert.equal(s.cash,cash-campaignCost(s,id))
  assert.equal(approval(s),pop+c.approval)
  assert.ok(district(s).mood>mood)
  assert.ok(rates(s).income<before.income)
  assert.ok(rates(s).water>before.water)
  assert.ok(rates(s).anger>before.anger)
  tick(s,c.duration)
  assert.equal(s.promo,null)
  assert.equal(rates(s).need,before.need)
  near(rates(s).water,before.water)
 }
})
test('A previsão muda à meia-noite e afeta calor, consumo, seca e recuperação',()=>{
 const s=sandbox(),base=rates(s)
 s.era=0
 assert.equal(weather(0).name,'Sol')
 assert.deepEqual(weather(0,1),weather(100))
 tick(s,100)
 assert.equal(rates(s).climate.name,'Onda de calor')
 near(rates(s).heating,1.5*base.heating)
 near(rates(s).water,1.35*base.water)
 tick(s,DAY)
 assert.equal(weather(s.time).name,'Seca')
 build(s,0,0,5)
 const river=s.river;tick(s,DAY)
 near(s.river,river-DAY*.009)
 assert.equal(weather(s.time).name,'Chuva')
 tick(s,20);near(s.river,river-DAY*.009+20*.018)
})
test('Abaixo de 20% não há marcha nem contagem regressiva. O prazo começa ao atingir o limite',()=>{
 const s=fresh()
 s.next=1
 tick(s,97)
 assert.equal(s.march.length,0)
 assert.equal(s.next,1)
 assert.equal(protestReport(s,rates(s)).risk,'Baixo')
 s.anger=20-rates(s).anger*.5
 tick(s,1.49)
 assert.equal(s.march.length,0)
 tick(s,.01)
 assert.equal(s.march.length,1)
 s.anger=8;s.next=.1;tick(s,3)
 assert.equal(s.march.length,1)
})
test('O jornal reserva edições para marcos inéditos e respeita os exemplares guardados',()=>{
 const s=fresh()
 for(const time of [0,100,340,580,820]){s.time=time;headlines(s)}
 assert.deepEqual(s.issues,[])
 s.time=1340;headlines(s)
 assert.equal(s.issues[0].value,43)
 s.issues[0].delivered=true
 s.time+=DAY*8;headlines(s)
 s.planet=75;headlines(s)
 s.planet=50;headlines(s)
 s.anger=96;headlines(s)
 const copy=JSON.parse(JSON.stringify(s))
 copy.anger=23;headlines(copy)
 copy.anger=97;headlines(copy)
 assert.deepEqual(copy.issues.map(a=>a.kind),['public','planet','planet','heat'])
 assert.ok(copy.issues.at(-1).unread&&copy.issues.at(-1).delivered)
})
test('A pesca reage ao calor e à vazão. A lavoura seca aos poucos e se recupera na chuva',()=>{
 const s=fresh(),initial=approval(s)
 s.river=60
 assert.equal(approval(s),initial-3)
 assert.ok(rates(s).anger>rates(fresh()).anger)
 s.river=100;s.time=101
 assert.equal(fishing(s).stage,2)
 assert.equal(approval(s),initial-6)
 assert.ok(cropStress(s).every(n=>n===0))
 s.time=170
 assert.ok(cropStress(s).some(n=>n>.9)&&cropStress(s).some(n=>n<.1))
 s.time=719
 assert.ok(cropStress(s).every(n=>n===0))
 assert.equal(approval(s),initial)
})
test('A pressão dos pescadores muda no mesmo instante em quadros longos e curtos',()=>{
 for(const [time,river] of [[0,65.04],[0,40.04],[600,39.91],[600,65-.03]]){
  const s=Object.assign(fresh(),{time,river}),copy=structuredClone(s)
  tick(s,23)
  for(let i=0;i<230;i++)tick(copy,.1)
  near(s.anger,copy.anger)
 }
})
test('O feed começa com o tempo e só avisa em mudanças de pauta',()=>{
 const s=fresh()
 const topics=()=>newsTopics(s,rates(s))
 const unread=()=>hasNews(s,rates(s))
 assert.ok(!Object.values(topics()).some(Boolean))
 s.readTopics=topics()
 s.cash+=2000;s.anger=19.9
 assert.equal(unread(),false)
 s.anger=20
 assert.ok(unread()&&topics().streets)
 s.readTopics=topics()
 s.anger=21
 assert.equal(unread(),false)
 s.river=36
 assert.ok(unread()&&topics().fish&&topics().port)
 s.readTopics=topics()
 build(s,1,1,7)
 assert.ok(unread()&&topics().science==='lab')
})
test('O noticiário acompanha a revolta, o risco da marcha e as campanhas',()=>{
 const s=fresh()
 s.era=2
 const report=()=>protestReport(s,rates(s))
 assert.equal(report().risk,'Baixo')
 setBoost(s,true)
 assert.ok(rates(s).strain>rates(fresh()).strain)
 s.anger=40
 assert.equal(report().risk,'Médio')
 s.anger=90
 assert.equal(report().risk,'Alto')
 build(s,1,1,4);assert.equal(report().trend,'Melhorando')
 tick(s,46);assert.ok(report().marching)
})
test('Tokens por conta, redefinição do uso e bônus temporário respeitam o dia do vale',()=>{
 const s=sandbox()
 build(s,1,1,4)
 tick(s,10);near(s.tokens,120)
 promote(s,0);near(s.tokens,0)
 tick(s,18)
 assert.ok(s.lastPromo.waived>0)
 tick(s,50)
 const used=s.tokens
 promote(s,1)
 assert.equal(quota(s),2400)
 tick(s,10);near(s.tokens,used+240)
 tick(s,12);near(s.tokens,0)
 tick(s,8);near(s.tokens,192)
 assert.equal(quota(s),1200)
 tick(s,90);near(s.tokens,1200)
 const pop=approval(s)
 promote(s,0)
 assert.equal(approval(s),pop+5+campaigns[0].approval)
})
test('Ferramentas grátis suspendem a receita por créditos e contabilizam o custo absorvido',()=>{
 const s=sandbox()
 build(s,1,1,4)
 s.nodes=['arte','logica']
 assert.equal(effects(s).monthly,25)
 const before=s.cash
 const control=structuredClone(s)
 promote(s,2)
 near(rates(s).income,7*1.11*.75)
 tick(s,25);tick(control,25)
 assert.ok(s.cash>before)
 near(control.cash-s.cash,s.lastPromo.cost+s.lastPromo.waived)
 near(rates(s).income,rates(control).income)
})
test('Vários dias com clima, bateria, promoção e estudo independem do tamanho do quadro',()=>{
 function run(step){
  const s=sandbox()
  s.river=1
  build(s,1,1,4);build(s,1,2,7);build(s,2,2,6)
  build(s,-1,-1,5);setGrid(s,'peak',35)
  startStudy(s);promote(s,1);s.autoPeak=true
  for(let i=0;i<Math.round(740/step);i++)tick(s,step)
  return s
 }
 const a=run(740),b=run(1/30)
 for(const key of ['time','cash','river','charge','anger','heat','tokens','lastBonus'])near(a[key],b[key])
 near(a.lastPromo.waived,b.lastPromo.waived)
 assert.deepEqual(a.study,b.study)
})
test('Tempo, ações, estudos e orçamento congelam em crises e finais',()=>{
 for(const stop of [{crisis:true},{end:'agi'}]){
  const s=sandbox()
  build(s,1,1,4);build(s,1,2,7);build(s,2,2,6)
  startStudy(s);promote(s,2);tick(s,3)
  Object.assign(s,stop)
  const before=structuredClone(s)
  assert.ok(!upgrade(s,'1,1'))
  assert.ok(!setGrid(s,'store',90))
  tick(s,400)
  assert.deepEqual(s,before)
 }
})
