import {fresh,eras,catalog,buildings,tick} from './game.js'
import {DAY,HOUR,weather,graphNodes} from './systems.js'
import {gates,park,workFence,fenceQuote,hall} from './land.js'
import {quayX,quayZ,bridgeX,bridgeZ,fishingX,fishingZ} from './river.js'
import {headlines} from './press.js'

export function playground(){
 const s=fresh()
 s.sandbox={free:true,speed:1}
 s.cash=1000000
 s.era=eras.length-2
 for(const [t,x,z] of [[7,2,0],[2,-3,0],[3,0,2],[4,2,2],[6,-2,2],[9,-4,-3]]){
  s.tiles[x+','+z]={x,z,t,level:1,off:0}
 }
 s.charge=66
 return s
}

// A jump across calendar days changes light and weather without expiring a
// running contract or prematurely completing a demolition.
export function jumpClock(s,dayOffset,hour){
 if(!s.sandbox)return
 const day=weather(s.time).day
 const target=((day-1+dayOffset)*24+hour-14)*HOUR
 const delta=target-s.time
 const shift=(item,...fields)=>{
  if(item)for(const k of fields)if(Number.isFinite(item[k]))item[k]+=delta
 }
 for(const p of Object.values(s.land.plots))shift(p,'start','until')
 for(const a of s.lots)if(a.sold)shift(a,'time')
 for(const p of s.march)shift(p,'start')
 for(const a of Object.values(s.tiles))a.off=a.off>s.time?a.off+delta:0
 const council=s.land.council
 council.until=council.until>s.time?council.until+delta:0
 for(const item of [s.promo,s.lastPromo])shift(item,'until')
 for(const item of [s.contract,s.lastContract])shift(item,'deadline')
 s.time=target
 if(dayOffset)s.tokens=0
 s.bulletin++
}

export function setModel(s,all){
 if(!s.sandbox)return
 s.nodes=[];s.upgrades=[];s.study=null
 if(all)for(const n of graphNodes)if(n.from)(n.tool?s.upgrades:s.nodes).push(n.id)
}

const editions={
 heat:['Calor recorde',43],
 planet:['Meio ambiente',50],
 public:['Rejeição popular',10]
}
export function deliverTestPaper(s,kind){
 if(!s.sandbox||!Object.hasOwn(editions,kind))return
 s.sandbox.edition=kind
 // Replay through the regular delivery queue, keeping one copy per demo.
 s.issues=s.issues.filter(issue=>!issue.demo||issue.kind!==kind)
 s.issues.unshift({kind,value:editions[kind][1],day:weather(s.time).day,publishedAt:s.time,unread:true,demo:true})
}

export function tools(options){
 const {s,panel,close,world,inspect,council,neural,events,menu,reset,home,guide}=options
 const buttons=[],groups=[]
 function row(name,entries){
  const content=entries.map(([label,fn,state=false])=>{
   const id=buttons.push(fn)-1
   return '<button data-action="'+id+'" '+(!fn?'disabled':'')+' class="'+(state?'chosen':'')+'">'+label+'</button>'
  }).join('')
  groups.push('<section><h3>'+name+'</h3><div>'+content+'</div></section>')
 }
 const refresh=()=>{
  const modal=document.getElementById('modal'),top=modal.scrollTop
  tools(options)
  modal.scrollTop=top
 }
 const apply=fn=>()=>{
  fn();world.sync(s);close();events()
 }
 const goto=(x,z,zoom)=>()=>{close();world.focus(x,z,zoom)}
 const jump=(days,hour)=>apply(()=>{jumpClock(s,days,hour);headlines(s)})
 const sky=weather(s.time)
 const speeds=[1,3,8].map(n=>[n+'×',()=>{s.sandbox.speed=n;refresh()},s.sandbox.speed===n])
 row('Simulação',[
  ...speeds,['+10 s',apply(()=>tick(s,10))],['+ $1 bi',()=>{s.cash+=1000000;refresh()}],
  [s.sandbox.free?'Acesso livre ✓':'Regras normais',()=>{s.sandbox.free=!s.sandbox.free;refresh()},s.sandbox.free]
 ])
 const deliver=buttons.push(apply(()=>deliverTestPaper(s,document.getElementById('sandboxEdition').value)))-1
 groups.push(`<section><h3>Jornal · edição extra</h3><div>
  <select id="sandboxEdition" aria-label="Manchete do jornal">${Object.entries(editions).map(([key,[label]])=>
   `<option value="${key}" ${s.sandbox.edition===key?'selected':''}>${label}</option>`).join('')}</select>
  <button class="chosen" data-action="${deliver}">Entregar jornal</button>
 </div></section>`)
 row('Câmera',[
  ['Campus',()=>{close();world.reset()}],['Portões',()=>{
   const doors=gates(s),door=doors.find(d=>d.k===s.land.entrance)||doors[0]
   close()
   if(door)world.focus(door.part.x,door.part.z,1.56)
   else world.reset()
  }],['Cidade',goto(33,2,0)],['Ponte',goto(bridgeX,bridgeZ,.44)],
  ['Pesca',goto(fishingX,fishingZ,1.23)],['Cais',goto(quayX-1,quayZ,.88)],['Parque',goto(park.x,park.z-1,world.parkZoom())],
  ['Fazenda',goto(5,-10,.43)],['Prefeitura',goto(hall.cx,hall.cz,1.12)],
  ['Rio da Serra',goto(22,-60,.31)],['Estrada da Serra',goto(51,76,.31)],
  ['Camping',goto(14,62,.81)],['Hotel',goto(94,-7,.94)],['Pista de skate',goto(24,11.5,1.64)],
  ['Praça',goto(57,-1,1.65)],['Cruzamento',goto(40,7,1.96)]
 ])
 row('Tempo · '+sky.name+' · '+sky.temp+' °C',[
  ['Manhã',jump(1,8)],['Pico',jump(0,19)],['Noite',jump(0,23)],
  ...['Sol','Chuva','Seca','Onda de calor'].map(name=>{
   const days=Array.from({length:8},(_,i)=>i).find(i=>weather(s.time+i*DAY).name===name)
   return [name,jump(days,14)]
  })
 ])
 row('Rio e planeta',[
  ...[100,45,0].map(n=>['Rio '+n+'%',apply(()=>{s.river=n;s.bulletin++})]),
  ['Degradar',apply(()=>{s.planet=24;headlines(s)})],['Restaurar',apply(()=>{s.river=s.planet=100;s.anger=4;s.land.stock.fill(100)})]
 ])
 const fence=fenceQuote(s)
 row('Manifestações',[
  ...[['Pequena',23],['Média',34],['Grande',58]].map(([label,n])=>[label,apply(()=>{
   s.anger=n;s.next=0;world.focus(0,1,.63)
  })]),['Dispersar',apply(()=>{s.anger=4;s.march=[];s.next=46})],
  ['Reparar gradil',fence.repair&&s.cash>=fence.repair?apply(()=>workFence(s,'repair')):null],
  ['Reforçar',fence.next&&s.cash>=fence.upgrade&&(s.sandbox.free||s.era+1>=fence.next.era)?apply(()=>workFence(s,'upgrade')):null]
 ])
 row('Edifícios · ver interior',catalog.map(t=>[buildings[t][0],()=>{
  const entry=Object.entries(s.tiles).find(([,tile])=>tile.t===t)
  if(entry)inspect(entry[0])
  else{close();document.getElementById('shop').click();document.getElementById('b'+t).click()}
 }]))
 row('Modelo de IA',[
  ['Abrir rede',neural],['Ativar tudo',()=>{setModel(s,true);neural()}],['Zerar rede',()=>{setModel(s,false);neural()}],
  ['Concluir estudo',s.study&&!s.study.ready?apply(()=>{s.study.progress=s.study.duration;s.study.ready=true}):null]
 ])
 groups.push('<section><h3>Nível do vale</h3><select aria-label="Nível do vale" id="sandboxLevel">'+eras.slice(0,-1).map(([name],i)=>
  '<option value="'+i+'" '+(s.era===i?'selected':'')+'>'+(i+1)+' · '+name+'</option>').join('')+'</select></section>')
 row('Demonstrações',[
  ['Prefeito',()=>council()],
  ['Recolher vacas',apply(()=>{jumpClock(s,0,18.4);world.focus(10.6,-7.6,1.84)})],
  ['Soltar vacas',apply(()=>{jumpClock(s,1,5.8);world.focus(10.6,-7.6,1.84)})],
  ['Crise',apply(()=>{s.era=Math.max(1,s.era);s.crisis=true})],
  ['Superaquecer',apply(()=>{s.boost=true;s.heat=98;s.locked=false;world.reset()})],
  ['Abrir brecha',apply(()=>{
   const f=s.land.fence.parts
   const edge=gates(s)[0]?.part||Object.values(f)[0]
   edge.hp=0;s.land.version++;world.focus(edge.x,edge.z,.95)
  })]
 ])
 row('Partida',[
  ['Tutorial',()=>{close();guide.show()}],['Ajustes',menu],['Reiniciar testes',reset],['Tela inicial',home]
 ])
 panel('tests','Sem gravação na campanha','Modo de testes','<div class="testGroups">'+groups.join('')+'</div>')
 document.getElementById('sandboxLevel').onchange=e=>{s.era=+e.target.value;refresh()}
 for(const btn of document.querySelectorAll('.testGroups button'))btn.onclick=buttons[+btn.dataset.action]
}
