import {effects,level as buildingLevel,specs,activeBarriers} from './systems.js'
import {residences,trimFence,favored,adjacent,districts} from './land.js'
// Fictional household stories and game units. The noise index is not a physical measurement.
const residents=[
 ['Célia e Davi',3,220,0,'Meu filho vai a pé pra escola. A gente teria que mudar a rotina toda.','Davi manteve a escola e ainda joga bola com os amigos da rua.','Davi agora passa 40 minutos no ônibus para chegar à escola.','Sem vaga perto da casa nova, Davi perdeu um mês de aula.'],
 ['Seu Nivaldo',1,180,20,'Faz trinta anos que conserto bicicleta aqui na garagem.','Nivaldo abriu uma oficina na rua de trás. Os clientes foram junto.','Nivaldo paga aluguel por uma oficina menor, longe de casa.','Sem garagem, Nivaldo vendeu as ferramentas e perdeu a renda da oficina.'],
 ['Lia e Beto',4,260,40,'Minha mãe mora na esquina. É ela que fica com as meninas no meu plantão.','O apartamento novo fica a duas quadras da avó. Lia continuou no hospital.','A creche passou a consumir boa parte do salário de Lia.','Sem a ajuda da avó, Lia deixou os plantões e a renda da família caiu.'],
 ['Dona Ivone',2,200,10,'O posto de saúde é logo ali. Meu marido faz fisioterapia toda terça.','O casal encontrou uma casa térrea na rota da ambulância.','O casal precisa de duas conduções para cada consulta.','O casal interrompeu a fisioterapia até conseguir transporte.'],
 ['André e Caio',2,240,0,'A primeira fornada sai às seis. Quem compra nosso pão vem a pé.','A nova padaria abriu perto da praça e manteve os dois funcionários.','Na nova rua, o movimento caiu e a padaria cortou o turno da tarde.','A padaria fechou. Dois funcionários perderam o emprego.'],
 ['Rita e Júlia',2,190,30,'A Júlia ensaia no centro cultural daqui. Ela toca violino.','Júlia continuou na orquestra e agora tem espaço para ensaiar em casa.','Júlia só consegue voltar ao bairro para ensaiar aos sábados.','A distância fez Júlia deixar a orquestra do bairro.'],
 ['Família Nunes',5,300,20,'São três gerações no mesmo quintal. Tem espaço assim por perto?','Os Nunes conseguiram duas casas vizinhas e seguem almoçando juntos.','Os avós ficaram no vale. O resto da família se mudou para outra cidade.','Os Nunes se dividiram entre três casas de parentes.'],
 ['Marina e Sol',3,230,10,'A gente entrega marmita no vale. O fogão industrial vai junto?','A mudança cobriu a instalação da cozinha e a clientela foi mantida.','O frete das marmitas ficou mais caro. A margem caiu pela metade.','A cozinha não coube na casa nova. Marina voltou a procurar emprego.'],
 ['Seu Joel',1,160,0,'Toda tarde eu abro o portão para os vizinhos cuidarem da horta.','Joel transferiu as mudas para um terreno comunitário na mesma rua.','Joel mora de aluguel. A horta se perdeu com a mudança.','Joel foi morar de favor com um sobrinho e deixou de encontrar os vizinhos.']
]
export const homes=residents.map(([name,people,value,extra,quote,good,plain,bad],i)=>{
 const {x,z}=residences[i]
 return {id:i,x,z,key:x+','+z,name,people,value,extra,quote,stories:[good,plain,bad],address:(i<5?'Rua do Ipê, ':'Rua da Estação, ')+(i<5?i+1:i-4)*10}
})
export const homeAt=Object.fromEntries(homes.map(h=>[h.key,h]))
export const newDistrict=()=>homes.map(()=>({pressured:false,sold:false,progress:0,reported:false}))
export const INSULATION=70, PRESSURE=25, MOVING=80
export const noisy=t=>[0,1,3].includes(t)
const limit=v=>Math.max(0,Math.min(100,v))
export function district(s,preview='',active=s.boost){
 let total=0,trust=0,people=0,sales=0,staffed=0,ready=0
 const noise=homes.map(()=>0)
 const screens=activeBarriers(s)
 for(const [k,t] of Object.entries(s.tiles)){
 if(!noisy(t.t)||t.off>s.time)continue
 let reduction=0
 for(const wall of screens){
  const a=specs(8,buildingLevel(wall))
  if(Math.hypot(t.x-wall.x,t.z-wall.z)<=a.radius)reduction=Math.max(reduction,a.cut)
 }
 const intensity=(t.t===1?22:t.t===3?9:active?34:19)*(t.quiet||preview===k?.22:1)*(1+.12*(buildingLevel(t)-1))*(1-reduction/100)
 for(const h of homes){
 const d=Math.hypot(h.x-t.x,h.z-t.z)
 noise[h.id]+=intensity/(.65+.19*d)
 }
 }
 for(const h of homes){
 const a=s.lots[h.id]
 total+=noise[h.id]
 if(a.pressured)trust-=5
 if(a.sold){
 sales++;people+=h.people
 trust+=[2,-2,-4][a.outcome]
 if(a.outcome===0)staffed+=h.people
 if(a.progress>=1&&!s.tiles[h.key])ready++
 }
 }
 const level=Math.round(limit(total/homes.length))
 const mood=Math.round(limit(98-level*.98+trust+effects(s).approval))
 // Every application advances, even if public support falls to zero.
 const duration=favored(s)?6:Math.round(6+(100-mood)*.34)
 return {level,mood,duration,people,sales,staffed,ready,local:noise.map(n=>Math.round(limit(n)))}
}
export function insulate(s,k){
 const t=s.tiles[k]
 if(!t||s.crisis||s.end||!noisy(t.t)||t.quiet||s.cash<INSULATION)return false
 t.quiet=true;s.cash-=INSULATION
 return true
}
export function pressure(s,id){
 const a=s.lots[id]
 if(!a||a.sold||a.pressured||s.crisis||s.end||s.cash<PRESSURE)return false
 a.pressured=true;s.cash-=PRESSURE;s.anger=limit(s.anger+6)
 if(s.anger>=100)s.end='revolucao'
 return true
}
export function terms(s,id,offer,move){
 const h=homes[id],a=s.lots[id]
 const minimum=h.value+h.extra-(a.pressured?70:0)-(move?20:0)
 const price=offer+(move?MOVING:0)
 const outcome=move||offer>=h.value+80?0:offer<h.value-20?2:1
 const revolt=[0,3,10][outcome]
 return {minimum,price,outcome,revolt,accepted:offer>=minimum}
}
export function purchase(s,id,offer,move=false){
 const h=homes[id],a=s.lots[id]
 if(!h||!a||s.end||s.crisis||a.sold||!Number.isInteger(offer)||offer<0||typeof move!=='boolean')return 'invalid'
 if(!adjacent(s,districts[h.key]))return 'inaccessible'
 const contract=terms(s,id,offer,move)
 if(!contract.accepted)return 'refused'
 if(s.cash<contract.price)return 'funds'
 s.cash-=contract.price
 Object.assign(a,contract,{sold:true,offer,move,time:s.time})
 s.land.version++
 s.anger=limit(s.anger+contract.revolt)
 if(s.anger>=100)s.end='revolucao'
 return 'sold'
}
export function advancePermits(s,dt,active){
 if(!s.lots.some(a=>a.sold&&a.progress<1))return
 const speed=1/district(s,'',active).duration
 for(const a of s.lots)if(a.sold&&a.progress<1){
 a.progress+=dt*speed
 if(a.progress>=1-1e-8){
  a.progress=1;s.land.version++;trimFence(s)
 }
 }
}
// Residents who stay have their own reactions, independent of the sales history.
const complaints=[
 'Davi tenta estudar com o travesseiro nas orelhas. Nem fechando a janela resolve.',
 'Tenho que desligar o rádio para ouvir o cliente na oficina.',
 'Quando chego do plantão, deito e fico ouvindo as ventoinhas. Dormi duas horas hoje.',
 'A gente parou de sentar na varanda depois do café.',
 'O pessoal da padaria já não ouve a campainha do balcão.',
 'A Júlia parou de ensaiar em casa. Não escuta o próprio violino.',
 'A gente precisa gritar na mesa do almoço para a minha avó entender.',
 'Perdi outro pedido porque não ouvi o telefone tocar.',
 'A horta ficou vazia. Ninguém aguenta o barulho no quintal.'
]
export function complaintsNow(s,m=district(s)){
 return homes.filter(h=>!s.lots[h.id].sold&&m.local[h.id]>=30)
 .sort((a,b)=>m.local[b.id]-m.local[a.id])
 .map(h=>({id:h.id,name:h.name,people:h.people,noise:m.local[h.id],text:complaints[h.id]}))
}
