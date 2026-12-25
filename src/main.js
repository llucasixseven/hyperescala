import thumbs from './thumbs.json'
import {community} from './neighbors.js'
import {homeAt,noisy,district} from './district.js'
import {readout,toggleBoost,tariffs,changes} from './overclock.js'
import {clock,buildings,eras,endings,inside,key,fresh,build,tick,train,mars,rates,negotiate,decide} from './game.js'
import {view} from './view.js'
const $=id=>document.getElementById(id), click=(id,fn)=>$(id).onclick=fn
const paths={
 money:'M2 5h20v14H2z M2 10q5 0 5-5 M17 19q0-5 5-5 M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7z',
 chip:'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
 planet:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M5 5l6 2-1 4-4 1-1 3-3-2 M20 6l-4 3 1 3 4 1 M10 15l5-1 2 3-4 5z',
 water:'M12 2Q4 11 5 15a7.1 7.1 0 0 0 14 0Q20 11 12 2M9 15l1 2',
 people:'M15 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0M6 20v-2a6 5 0 0 1 12 0v2zM5 6a3 3 0 0 0 0 6m14-6a3 3 0 0 1 0 6M2 19v-2l2-2m18 4v-2l-2-2',
 pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8z',menu:'M4 6h16M4 12h16M4 18h16',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 home:'M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5 M15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
 rotate:'M3 12a9 9 0 1 1 3 7M3 5v7h7',close:'M6 6l12 12M18 6 6 18',next:'M9 6l6 6-6 6',
 ai:'M4 12c0-3 4-4 6-4 1-3 2-4 2-6 1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10zM19 2v5m-2.5-2.5h5'
}
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='pause'?4:2)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
for(const id of ['pause','menu','rotate','plus','minus','home'])$(id).innerHTML=icon(id)
const names=['Caixa','Energia','Cálculo','Planeta','Rio','Revolta']
const info=['Seu saldo paga as obras, treinamentos e negociações. Cada PF rende $7/s. Das 18h às 22h, o valor sobe para $10,50/s. Abra Bairro para comprar casas, ver o impacto nas famílias e instalar isoladores. Toque no relógio para agendar o overclock.','A tela mostra os MW disponíveis, descontado o consumo. Um saldo negativo reduz o desempenho dos datacenters. Construa térmicas ou painéis solares.','Cada datacenter ativo produz até 1 PF ou 1,6 PF com overclock. A renda acompanha a computação disponível.','Térmicas e datacenters poluem o vale. Se o planeta chegar a zero, a partida acaba.','Os servidores consomem água. Cada instalação de ar frio economiza 80% do consumo de até 3 datacenters. Sem água, a revolta sobe.','Toque na faixa vermelha para negociar por $30 antes que os manifestantes parem um datacenter por 10 segundos. Marketing reduz a revolta. A 100%, o povo assume o controle.']
$('stats').innerHTML=names.map((n,i)=>'<button id="r'+i+'" aria-label="'+n+'" style="--accent:'+['#befb54','#ffcd43','#bb9bff','#74eaa1','#55cfff','#ff806a'][i]+'">'+icon(['money','bolt','chip','planet','water','people'][i])+'<small>'+n+'</small><strong id="v'+i+'"></strong>'+(i>2?'<i><span id="g'+i+'"></span></i>':'')+'</button>').join('')
$('dock').innerHTML=buildings.map(([n,p],i)=>'<button id="b'+i+'" class="card"><img draggable="false" alt="" id="thumb'+i+'">'+n+'<span>'+(p?'$'+p:'Grátis')+'</span></button>').join('')
let s=fresh(),tool=-1,selected=null,speed=1,paused=false,t=0,dialog='',timer=0,last=performance.now(),frameStep=0
function say(text,ms=2400){
 clearTimeout(timer);$('notice').textContent=text;$('notice').className=text?'visible':''
 timer=setTimeout(()=>$('notice').className='',ms)
}
function hint(label,txt){
 $('hint').hidden=!label
 $('hint').innerHTML='<b>'+label+'</b>'+txt+'<button id="cancel" aria-label="Cancelar">'+icon('close')+'</button>'
 click('cancel',()=>choose(-1))
}
function choose(i){
 tool=tool===i?-1:i;selected=null
 document.querySelectorAll('.card').forEach((b,j)=>b.classList.toggle('active',tool===j))
 $('map').style.cursor=tool<0?'grab':'crosshair'
 if(tool<0)hint('','')
 else hint(buildings[tool][0],buildings[tool][2])
}
function pick(x,z){
 if(dialog)return
 const parcel=homeAt[key(x,z)]
 if(parcel&&!s.tiles[parcel.key]&&(tool<0||s.lots[parcel.id].progress<1)){
 choose(-1);town.house(parcel.id);return
 }
 if(tool<0){
 const a=s.tiles[key(x,z)]
 if(a&&noisy(a.t)){selected={x,z};town.acoustic(key(x,z));return}
 if(a){selected={x,z};hint(buildings[a.t][0],buildings[a.t][2])}
 else {choose(-1);if(inside(x,z))say('Escolha uma construção na barra de baixo.')}
 return
 }
 const boosting=s.boost
 const err=build(s,x,z,tool)
 if(err)return say(err)
 if(boosting&&!s.boost)say('Overclock interrompido. Confira a energia e os servidores.')
 world.sync(s);choose(-1);hud();events()
}
thumbs.forEach((src,i)=>$('thumb'+i).src=src)
let world
try{
 world=view($('map'),{tool:()=>tool,selected:()=>selected,pick})
 world.sync(s)
}catch(error){
 window.bootError()
 throw error
}
const town=community({get:()=>s,modal,close,world,events,choose,say})
const fmt=v=>Math.floor(v).toLocaleString('pt-BR')
const num=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:1})
function put(id,v){if($(id).innerHTML!==v)$(id).innerHTML=v}
function hud(){
 readout(s);town.hud()
 const r=rates(s),a=eras[s.era+1]||eras[5]
 const vals=['$'+fmt(s.cash)+'<em>+'+num(r.income)+'/s</em>',(r.power-r.need)+' MW',num(r.compute)+' PF',Math.ceil(s.planet)+'%',Math.ceil(s.river)+'%',Math.floor(s.anger)+'%']
 vals.forEach((v,i)=>{put('v'+i,v);if(i>2)$('g'+i).style.width=v})
 $('v1').style.color=r.need>r.power?'#ff9379':'white'
 put('era','<small>Era 0'+(s.era+1)+' / 06</small><strong>'+eras[s.era][0]+icon('next')+'</strong><span class="meter"><span style="width:'+Math.min(100,r.dc/a[2]*100)+'%"></span></span>')
 put('train','<strong>'+icon('chip')+'Treinar IA</strong><span>$'+fmt(a[1])+' &nbsp;·&nbsp; '+r.dc+'/'+a[2]+' datacenters</span>')
 if(!r.on&&s.cash<100&&!r.dc&&!dialog&&!$('notice').className)say('Sem servidores e sem caixa. Reinicie pelo menu.',7000)
}
function close(){dialog='';$('overlay').hidden=true;last=performance.now();hud()}
function modal(id,k,h,body,buttons){
 delete $('modal').dataset.area
 dialog=id;$('overlay').hidden=false
 $('modal').innerHTML='<div class="kicker">'+k+'</div><h2>'+h+'</h2>'+body
 for(const [label,fn,cls,disabled] of buttons){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn;b.className=cls||'';b.disabled=!!disabled;$('modal').appendChild(b)
 }
 $('modal').scrollTop=0
}
function restart(){
 s=fresh();paused=false;speed=1;t=0;world.reset();world.sync(s);choose(-1);say('');close();syncPlay()
}
function events(){
 if(s.end){
 const [h,txt]=endings[s.end]
 modal('end','Final • '+eras[s.era][0],h,'<p>'+txt+'</p><p>Caixa $'+fmt(s.cash)+' · '+rates(s).dc+' datacenters · '+Math.floor(s.time/60)+' min '+Math.floor(s.time%60)+' s</p><p>'+district(s).sales+' casas vendidas · '+district(s).people+' pessoas realocadas · '+district(s).mood+'% de satisfação</p>',[['Jogar de novo',restart,'primary']])
 }else if(s.crisis){
 const [, , ,h,txt]=eras[s.era]
 const resolve=hide=>{decide(s,hide);close();events()}
 modal('crisis','Crise • '+eras[s.era][0],h,'<p>'+txt+'</p><p>Caixa $'+fmt(s.cash)+' · Revolta '+Math.floor(s.anger)+'%</p>',[['Abafar por $'+s.era*100+' · +4 de revolta',()=>resolve(true),'primary',s.cash<s.era*100],['Assumir · +18 de revolta',()=>resolve(false)]])
 }
}
function progress(){
 const items=eras.map(([n,p,d],i)=>'<div class="step '+(s.era===i?'current':'')+'"><span>'+n+'</span><span>'+(s.era===i?'Era atual':s.era>i?'Concluída':'$'+fmt(p)+' · '+d+' DC')+'</span></div>').join('')
 modal('progress','Progresso','Corrida pela AGI',items+'<p>Construa os datacenters exigidos e junte dinheiro para treinar a IA. A partir de Império, você também pode fugir para Marte.</p>',[['Voltar ao vale',close,'primary'],['Fugir para Marte · $8.000',()=>{mars(s);events()},'',s.era<3||s.cash<8000]])
}
function menu(){
 modal('menu','Hyperescala • Pausa','Controle do vale','<p>Escolha um prédio e toque na grade. Arraste o mapa para explorar. Use dois dedos ou a roda do mouse para ajustar o zoom. Abra Bairro para comprar casas, ver o impacto nas famílias e instalar isoladores. Toque no relógio para agendar o overclock e nos recursos para consultar as regras.</p><div class="kicker">Qualidade gráfica</div><div class="row" id="quality"></div>',[['Continuar',()=>{paused=false;syncPlay();close()},'primary'],['Ver eras e viagem a Marte',progress],['Reiniciar partida',()=>modal('reset','Reiniciar','Começar de novo?','<p>Seu progresso nesta partida será perdido.</p>',[['Cancelar',menu,'primary'],['Reiniciar',restart,'danger']]),'danger']])
 ;['Baixa','Média','Alta'].forEach((n,i)=>{
 const b=document.createElement('button');b.textContent=n;b.className=i===world.quality()?'primary':'';b.onclick=()=>{world.preset(i);menu()};$('quality').append(b)
 })
}
function syncPlay(){
 $('speed').textContent=speed+'×';$('pause').innerHTML=icon(paused?'play':'pause')
 $('pause').setAttribute('aria-label',paused?'Continuar':'Pausar')
}
click('pause',()=>{paused=!paused;syncPlay();say(paused?'Em pausa • Toque em ▶ para continuar.':'Simulação retomada.',paused?5000:1600)})
click('speed',()=>{speed=speed===1?2:1;paused=false;syncPlay();say('Velocidade '+speed+'×',1100)})
click('boost',()=>{if(!dialog){toggleBoost(s,say);hud()}})
click('market',()=>{if(!dialog)tariffs(s,modal,close,say)})
click('menu',menu);click('era',progress)
click('train',()=>{
 const err=train(s)
 if(err)return say(err)
 choose(-1);hud();events()
})
click('plus',()=>world.magnify(1.25));click('minus',()=>world.magnify(.8));click('rotate',()=>world.rotate());click('home',()=>world.reset())
for(let i=0;i<6;i++){
 click('b'+i,()=>choose(i))
 click('r'+i,()=>modal('resource','Recursos do vale',names[i],'<p>'+info[i]+'</p>',[['Entendi',close,'primary']]))
}
document.onkeydown=e=>{
 if(!dialog&&e.code==='KeyO'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)$('boost').click()
 if(e.key==='Escape'){
 if(!dialog)choose(-1)
 else if(!s.crisis&&!s.end)close()
 }else if(!dialog&&e.key===' '&&e.target===document.body)$('pause').click()
}
const markers=new Map()
function flags(){
 for(const [a,el] of markers)if(!s.march.includes(a)&&!(s.tiles[key(a.x,a.z)]===a&&a.off>s.time)){el.remove();markers.delete(a)}
 for(const a of [...s.march,...Object.values(s.tiles).filter(v=>v.off>s.time)]){
 if(!markers.has(a)){
 const el=document.createElement('button');el.className='flag'
 el.onclick=()=>{if(a.k)say(negotiate(s,a)?'Acordo fechado por $30.':'Você precisa de $30.');else say('O servidor volta a funcionar automaticamente.')}
 $('markers').append(el);markers.set(a,el)
 }
 const el=markers.get(a),pos=a.k?a.screen:world.project(a.x,.94,a.z)
 el.textContent=a.k?'! Negociar $30':'Parado · '+Math.ceil(a.off-s.time)+'s'
 el.style.left=pos[0]+'px';el.style.top=pos[1]+'px'
 }
}
document.onvisibilitychange=()=>last=performance.now()
function frame(now){
 const dt=Math.min(1,Math.max(0,(now-last)/1000));last=now
 if(!document.hidden){
 if(!paused&&!dialog){
 const count=s.march.length,before={...clock(s.time),boost:s.boost,locked:s.locked}
 tick(s,dt*speed);t+=dt
 if(s.end)events()
 changes(s,before,say);town.check()
 if(s.march.length>count)say('Protesto a caminho! Toque na faixa para negociar.')
 }
 if(now-frameStep>160){hud();frameStep=now}
 world.frame(s,t,dt);flags()
 if($('boot')){$('boot').remove();window.removeEventListener('error',window.bootError);last=performance.now()}
 }
 requestAnimationFrame(frame)
}
hud();last=performance.now();requestAnimationFrame(frame)
if(location.hash==='#test')window.audit={world,state:()=>s}
