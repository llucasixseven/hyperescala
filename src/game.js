import {newDistrict,homeAt,advancePermits} from './district.js'
export const buildings=[
 ['Datacenter',100,'Base de $7/s e 1 PF por 3 MW. O pico paga 50% a mais.'],
 ['Térmica',80,'Gera 9 MW. A fumaça reduz a saúde do planeta.'],
 ['Solar',160,'Gera 5 MW sem poluição.'],
 ['Ar frio',140,'Poupa 80% da água de até 3 datacenters e prolonga o overclock. Usa 2 MW.'],
 ['Marketing',220,'Reduz a revolta em 0,15 ponto por segundo.'],
 ['Demolir',0,'Remove uma construção sem reembolso.']
]
export const eras=[
 ['Garagem',0,0],
 ['Startup',350,2,'Demissões em massa','Sua IA substituiu uma equipe inteira. Agora os ex-funcionários querem saber quem vai pagar as contas.'],
 ['Big Tech',1100,4,'Deepfake na eleição','Um vídeo fabricado pelo seu modelo virou o debate eleitoral de cabeça para baixo.'],
 ['Império',2600,6,'Contrato de vigilância','Seu maior cliente quer identificar qualquer pessoa que passe por uma câmera pública.'],
 ['Quase AGI',5000,9,'Sede de energia','O novo treinamento deixou metade da cidade no escuro. As luzes dos servidores continuam acesas.'],
 ['AGI',9000,12]
]
export const endings={
 colapso:['Colapso','O planeta chegou a zero. O último relatório trimestral prevê crescimento infinito.'],
 revolucao:['Revolução','A população desligou os servidores. Desta vez, o botão de reiniciar ficou do lado de fora.'],
 agi:['AGI','Sua IA resolveu o problema da gestão. A primeira decisão foi demitir você.'],
 marte:['Fuga para Marte','Você trocou o vale por uma cratera. O ar é vendido por assinatura.'],
 segredo:['Desacelerar','Você desligou o último datacenter. Pela primeira vez em anos, dá para ouvir o rio.']
}
export const key=(x,z)=>x+','+z
export const inside=(x,z)=>Number.isInteger(x)&&Number.isInteger(z)&&Math.abs(x)<=3&&Math.abs(z)<=2
export function fresh(){
 const s={lots:newDistrict(),cash:650,planet:100,river:100,anger:4,era:0,time:0,heat:0,boost:false,locked:false,autoPeak:false,peakBonus:0,lastBonus:0,tiles:{},march:[],next:46,crisis:false,end:null}
 for(const [x,z,t] of [[0,0,0],[-1,-1,1],[1,-1,2]])s.tiles[key(x,z)]={x,z,t,off:0}
 return s
}
// One hour in the valley is five seconds of simulation. Start at 14:00.
export const HOUR=5,DAY=24*HOUR,START=4*HOUR,END=8*HOUR
export function clock(time){
 const pos=time%DAY,peak=pos>=START&&pos<END
 const edge=pos<START?START:pos<END?END:DAY+START
 const hour=(14+pos/HOUR)%24
 return {hour,peak,left:edge-pos,price:peak?1.5:1}
}
export function rates(s,requested=s.boost){
 const count=[0,0,0,0,0];let on=0,urban=0
 for(const t of Object.values(s.tiles)){count[t.t]++;if(!t.t&&t.off<=s.time){on++;if(homeAt[key(t.x,t.z)])urban++}}
 const [dc,coal,solar,cold,pr]=count
 const power=9*coal+5*solar,baseNeed=3*on+2*cold,boostNeed=baseNeed+3*on
 const shortfall=Math.max(0,boostNeed-power)
 const active=!!(requested&&on&&!shortfall&&!s.locked)
 const need=active?boostNeed:baseNeed,factor=need?Math.min(1,power/need):1
 const baseCompute=on*factor,compute=baseCompute*(active?1.6:1)
 const water=Math.max(on*.2,on-cold*2.4)*factor*(active?2:1)
 const coverage=on?Math.min(1,3*cold/on):0
 const heating=100/(16*(1+coverage)),cooling=100/12
 const {price}=clock(s.time)
 const billable=on+.25*urban,baseIncome=7*billable*factor
 return {dc,on,need,power,compute,income:baseIncome*(active?1.6:1)*price,pollution:coal*.055+compute*.004,
 water:water*.048,anger:compute*.022-pr*.15+(s.river<=0?.12:0),
 active,heating,cooling,shortfall,baseNeed,boostNeed,baseIncome,urban,
 boostIncome:7*billable*1.6*price}
}
export function boostReason(s){
 const r=rates(s)
 if(s.locked)return 'Resfriando por mais '+Math.ceil(s.heat/r.cooling)+' s.'
 if(!r.on)return 'É preciso um datacenter em operação.'
 if(r.shortfall)return 'Faltam '+r.shortfall+' MW para o overclock.'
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
export function invalid(s,x,z,t){
 const h=homeAt[key(x,z)]
 if(h){
 if(!s.lots[h.id].sold)return 'Negocie a casa em Bairro antes de construir.'
 if(s.lots[h.id].progress<1)return 'Licença em análise. Acompanhe em Bairro.'
 if(t!==0&&t!==5)return 'A licença deste lote vale para datacenter.'
 }else if(!inside(x,z))return 'Escolha um terreno na grade.'
 const b=s.tiles[key(x,z)]
 if(t===5)return b?'':'Toque em uma construção para demolir.'
 if(b)return 'Terreno ocupado.'
 if(s.cash<buildings[t][1])return 'Saldo insuficiente.'
 return ''
}
export function build(s,x,z,t){
 const error=invalid(s,x,z,t)
 if(error||s.crisis||s.end)return error||'Partida interrompida.'
 const k=key(x,z)
 if(t===5){
 const old=s.tiles[k];delete s.tiles[k];s.march=s.march.filter(p=>p.k!==k)
 if(!old.t&&s.era>=2&&!rates(s).dc)s.end='segredo'
 }else{ s.cash-=buildings[t][1];s.tiles[k]={x,z,t,off:0} }
 regulate(s)
 return ''
}
export function train(s){
 if(s.end||s.crisis)return
 const [,price,n]=eras[s.era+1]
 if(rates(s).dc<n)return 'Você precisa de '+n+' datacenters.'
 if(s.cash<price)return 'Faltam $'+Math.ceil(price-s.cash)+' para o treino.'
 s.cash-=price
 if(++s.era===5)s.end='agi';else s.crisis=true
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
export function tick(s,dt,rng=Math.random){
 if(s.crisis||s.end||!Number.isFinite(dt)||dt<=0)return
 // Split frames at tariff, heat and protest boundaries so 2× never skips an event.
 const target=s.time+dt
 while(s.time<target&&!s.end){
 regulate(s)
 const r=rates(s),c=clock(s.time)
 let until=target
 const edge=s.time+c.left
 until=Math.min(until,edge)
 const limit=r.active?s.time+(100-s.heat)/r.heating:s.locked?s.time+s.heat/r.cooling:Infinity
 until=Math.min(until,limit)
 if(s.next>0)until=Math.min(until,s.time+s.next)
 for(const p of s.march)until=Math.min(until,p.start+16)
 for(const tile of Object.values(s.tiles))if(tile.off>s.time)until=Math.min(until,tile.off)
 const step=Math.max(0,until-s.time)
 advancePermits(s,step,r.active)
 s.time=until
 s.cash+=step*r.income
 if(c.peak)s.peakBonus+=step*(r.income-r.baseIncome)
 s.planet=clamp(s.planet-r.pollution*step)
 s.river=clamp(s.river-r.water*step)
 s.anger=clamp(s.anger+r.anger*step)
 s.heat=clamp(s.heat+step*(r.active?r.heating:-r.cooling))
 if(until>=limit||s.heat>=100-1e-8&&r.active||s.locked&&s.heat<1e-8){
 s.heat=r.active?100:0;s.locked=r.active;s.boost=false
 }
 check(s)
 if(s.end)return
 s.next-=step
 if(s.next<=1e-8){
 const list=Object.keys(s.tiles).filter(k=>!s.tiles[k].t&&s.tiles[k].off<=s.time)
 if(list.length)s.march.push({k:list[Math.floor(rng()*list.length)],start:s.time})
 s.next=48-.29*s.anger
 }
 for(const p of s.march)if(s.time>=p.start+16)s.tiles[p.k].off=s.time+10
 s.march=s.march.filter(p=>s.time<p.start+16)
 if(until===edge){
 if(c.peak){s.lastBonus=s.peakBonus;s.boost=false}
 else {s.peakBonus=0;if(s.autoPeak)setBoost(s,true)}
 }
 regulate(s)
 }
}
