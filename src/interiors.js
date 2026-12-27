import * as T from 'three'
import {batch,release} from './models.js'
import {dome,pipe,rock} from './shapes.js'
import {worker,rounds} from './crew.js'

const {sin,cos,PI}=Math
const ink='#18293e',navy='#273c58',alloy='#95b3c4',ivory='#e8f0ef',aqua='!#66f7e3',amber='!#ffbc4d'
const accents=['#3c9dd9','#ef7236','#75b841','#40c4cd','#ce6793',null,'#67bf88','#9671ee',null,'#e5ae4b']
const roomNames=['Sala de servidores','Casa de máquinas','Campo fotovoltaico','Central de refrigeração','Estúdio de campanhas',null,'Banco de baterias','Sala de pesquisa',null,'Sala de vigilância']
const display=new T.PlaneGeometry(1,1)

function blackboard(scene,mkt,variant){
 const canvas=document.createElement('canvas')
 canvas.width=864;canvas.height=314
 const c=canvas.getContext('2d')
 c.fillStyle=mkt?'#182349':'#193e42';c.fillRect(0,0,864,314)
 c.fillStyle='#e7fff3';c.font='italic 54px Georgia'
 c.fillText(mkt?'Ipê +':variant?'f(x) = ∑ wᵢ xᵢ':'σ(x) = 1 / (1 + e⁻ˣ)',32,79)
 c.fillStyle='#ffcf75';c.font='italic 46px Georgia'
 c.fillText(mkt?'Alcance   + 42%':'∂L / ∂w  =  (ŷ − y) x',32,177)
 c.fillStyle='#87e9e8'
 c.fillText(mkt?'Campanha de verão':'X → h₁ → h₂ → ŷ',32,266)
 if(mkt){
  for(let i=0;i<6;i++)c.fillRect(526+i*50,275,35,-44-i*30)
 }else{
  c.strokeStyle='#c2ede9';c.lineWidth=4
  c.beginPath();c.moveTo(565,35);c.lineTo(565,270);c.lineTo(842,270);c.stroke()
  c.beginPath()
  for(let i=0;i<271;i++)c.lineTo(565+i,251-191/(1+Math.exp(-(i-132)/24)))
  c.strokeStyle='#ffc355';c.lineWidth=7;c.stroke()
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const board=new T.Mesh(display,new T.MeshBasicMaterial({map}))
 board.scale.set(5.7,2.07,1);board.position.set(-1.42,2.08,-3.29);scene.add(board)
 return ()=>{map.dispose();board.material.dispose()}
}

function studio(tile,variant){
 const scene=new T.Scene(),q=batch(),moves=[],dispose=[]
 const {b,cyl,round,shadow}=q,{t:type,level=1}=tile
 const tint=accents[type],lab=type===7,open=type===2,office=type===4
 const a=variant%2?1:-1
 let staff=variant
 function crew(role,seat=false){return worker(scene,staff++,role,seat)}
 function motor(x,y,z,create,spin){
  const parts=batch();create(parts)
  const obj=parts.done();obj.position.set(x,y,z);scene.add(obj)
  moves.push(t=>spin(obj,t))
  return obj
 }
 function led(x,y,z,phase){
  const color=phase%2?aqua:amber
  motor(x,y,z,p=>p.b(0,0,0,.091,.061,.036,color),(o,t)=>o.visible=sin(t*(3.1+phase*.14)+phase*13)>-.52)
 }
 function plant(x,z){
  cyl(x,.24,z,.6,.48,ivory)
  cyl(x,.474,z,.5,.052,'#664934')
  for(let i=0;i<7;i++)b(x+.16*cos(i*3),.79+.04*i,z+.17*sin(i*3),.27,.86,.25,i%2?'#539d54':'#91c547',.52*cos(i*3),0,.53*sin(i*3),rock)
 }
 function monitor(x,y,z,n=0){
  b(x,y+.23,z,.09,.49,.086,ink)
  round(x,y+.55,z,1.04,.68,.092,ink)
  b(x,y+.55,z+.051,.92,.556,.018,'#155689')
  for(let i=0;i<5;i++){
   const w=.25+.29*(.5+.5*cos(n+5*i))
   b(x-.391+w*.5,y+.739-i*.089,z+.064,w,.033,.012,i===2?amber:aqua)
  }
  for(let i=0;i<3;i++)b(x+.21+i*.072,y+.447+i*.034,z+.069,.041,.138+i*.067,.015,i%2?'!#ff92bd':aqua)
 }
 function seat(x,z,role){
  cyl(x,.225,z,.097,.45,ink);cyl(x,.069,z,.59,.07,ink)
  round(x,.47,z,.63,.13,.62,navy);round(x, .8,z+.31,.62,.82,.114,tint)
  const person=crew(role,true)
  moves.push(t=>person(t,x,z,PI))
 }
 function desk(x,z,role){
  round(x,.775,z,2.45,.126,1.04,ivory)
  for(const i of [-1,1])b(x+i*1.055,.38,z,.12,.76,.87,alloy)
  monitor(x-.31,.84,z-.164,x)
  b(x-.31,.857,z+.292,.664,.037,.21,ink)
  cyl(x+.814,.982,z+.17,.157,.285,tint)
  seat(x-.31,z+.85,role)
  shadow(x,.014,z,2.9,1.7)
 }
 function windowPane(x,width){
  b(x,2.12,-3.375,width+.21,2.35,.13,navy)
  b(x,2.13,-3.298,width,2.14,.032,'!#96dbe7')
  for(let i=0;i<6;i++){
   const h=.28+.138*((i*5+variant)%6)
   b(x+width*(i-2.5)/6,1.07+h*.5,-3.264,width/6,h,.017,i%2?'#6199aa':'#72aebe')
  }
  for(const d of [-1,1])b(x+d*width/6,2.14,-3.23,.063,2.17,.071,ivory)
  b(x,1.012,-3.24,width+.2,.09,.22,ivory)
 }
 // Open-front architectural cutaway. All animated parts use the same depth buffer.
 b(0,-.225,0,10.32,.31,7.34,ink)
 b(0,-.081,0,10.26,.14,7.28,open?'#828e4e':alloy)
 if(!open){
  for(let i=0;i<10;i++)for(let j=0;j<7;j++)b(i-4.5,-.014,j-3,.988,.028,.988,type===0?'#486379':(i+j)%2?'#b6c9cd':'#c3d4d6')
  b(0,1.91,-3.52,10.26,3.84,.18,lab||office?'#b8ccd2':'#607892')
  b(-5.05,1.91,0,.18,3.84,7.17,'#6e879f')
  b(0,3.8,-3.51,10.29,.15,.258,navy);b(-5.05,3.8,0,.25,.15,7.21,navy)
  b(0,.65,-3.391,10,.26,.1,tint);b(-4.93,.65,0,.108,.26,7,tint)
  for(const x of [-3,0,3])b(x,3.57,-3.36,2.31,.109,.168,'!#d9ffff')
  for(const z of [-2.3,0,2.3]){
   b(-4.91,2.56,z,.108,1.38,1.22,navy)
   for(let i=0;i<8;i++)b(-4.81,2.05+i*.144,z,.102,.061,1.08,alloy)
  }
  b(0,-.177,3.656,10.16,.077,.023,tint)
 }
 if(lab||office){
  windowPane(3.43,2.35);plant(4.3,-2.49)
  b(-1.42,2.08,-3.39,5.94,2.28,.15,ink)
  dispose.push(blackboard(scene,office,variant%2))
  desk(-2.85,.36+.47*a,office?'office':'lab')
  desk(.18,.36-.47*a,office?'tech':'lab')
  const lecturer=crew(office?'office':'lab')
  moves.push(rounds(lecturer,[[-1.13,-2.62,PI,'write',4,1.36],[.66,-2.47,-.4,'idle',3.1,1.36]]))
  if(lab){
   // Sample bench, glassware, pipettes and microscope.
   b(3.54,.48,.43,1.76,.94,3.87,alloy)
   b(3.54,.985,.43,1.92,.117,3.97,ivory)
   for(let i=0;i<4;i++)for(const x of [3.21,3.91]){
    const z=-1.04+i*.37
    cyl(x,1.226,z,.164,.352,'#c4f4f8')
    cyl(x,1.163,z,.173,.209,[aqua,'#bb68cc',amber,'#ef555d'][i])
    cyl(x,1.44,z,.105,.117,ivory)
   }
   b(3.6,1.101,1.44,.64,.115,.65,ink)
   b(3.73,1.471,1.44,.14,.627,.18,navy)
   b(3.51,1.677,1.44,.284,.57,.24,ivory,0,0,-.41)
   b(3.42,1.91,1.44,.17,.25,.21,ink,0,0,-.41)
   const assistant=crew('lab')
   moves.push(t=>assistant(t,2.04,.51+.26*sin(t*.87),PI/2,'write'))
  }else{
   plant(-4,2.46)
   const actor=crew('office')
   moves.push(t=>actor(t,3.25,-1.73,.04,sin(t*1.57)>.33?'write':'idle'))
   for(const j of [-1,1]){
    cyl(3.12+j,.92,.19,.058,1.8,ink)
    b(3.12+j,1.85,.19,.77,.777,.18,navy)
    b(3.12+j,1.85,.081,.684,.677,.094,'!#ffedbd')
   }
   cyl(3,.65,1.6,.081,1.32,ink)
   b(3,1.441,1.6,.52,.41,.47,ink);cyl(3,.075,1.6,.73,.129,ink)
  }
 }else if(type===0){
  const offline=tile.off>tile.now
  const columns=level+2
  for(let i=0;i<columns;i++){
   const x=-4.06+8.12*i/(columns-1)
   for(let j=0;j<3;j++){
    const z=-2.51+1.52*j+.16*sin(i+variant)
    round(x,1.35,z,1.15,2.69,1.336,ink)
    b(x,2.7,z,1.09,.049,1.28,navy)
    for(let l=0;l<10;l++){
     const y=.264+l*.24
     b(x,y,z+.667,.998,.17,.059,navy)
     if(!offline)b(x-.304,y,z+.704,.313,.044,.02,l%4?aqua:amber)
     b(x+.621,y,z,.055,.113,1.113,navy)
    }
    if(!offline)for(let r=0;r<3;r++)led(x+.17,.51+r*.72,z+.707,3*i+j*7+r)
   }
  }
  for(const z of [1.57,2.98])b(0,.018,z,9.4,.018,.056,'#ffc038')
  const tech=crew('tech')
  moves.push(rounds(tech,[[-4.06,2.22,PI,'write',2,4.7],[4.06,2.22,PI,'write',2.8,4.7]]))
 }else if(open){
  b(0,-.032,0,10.21,.055,7.23,'#87b14e')
  b(0,.004,1.92,9.87,.052,1.09,'#dfc594')
  b(3.71,.01,.1,1.84,.061,4.67,'#d2bc86')
  const pitch=-.38
  for(const row of [-2.42,.28])for(let j=0;j<4;j++){
   const x=-3.91+1.83*j
   for(const z of [-.56,.56])b(x,.426-.2*z,row+z,.127,.852-.4*z,.12,alloy)
   const panel=(dx,dz,w,d,y,c)=>b(x+dx,.93+sin(pitch)*dz+y,row+cos(pitch)*dz,w,.041,d,c,-pitch)
   panel(0,0,1.82,2.16,0,ivory);panel(0,0,1.74,2.1,.037,'#173477')
   for(let i=-2;i<=2;i++)panel(i*.29,0,.016,2.1,.061,'#708eda')
   for(let i=-3;i<=3;i++)panel(0,i*.262,1.74,.015,.062,'#6087d5')
  }
  for(const x of [3.19,4.33]){
   b(x,1.049,-.81,1.01,2.09,.696,ivory);b(x,1.32,-.435,.671,.46,.07,ink)
   b(x,1.36,-.391,.465,.173,.039,aqua);led(x,.81,-.446,x)
   pipe(q,[[x,.73,-.452],[x,.23,-.41],[x-.21,.179,-.32]],.087,'#eb6d33')
  }
  const route=rounds(crew('solar'),[[.62+a*.9,2.07,PI,'wash',5.4,2.2],[3.42,1.98,-PI,'idle',.25,1.1],[3.42,.27,PI,'write',3.2,1.1],[3.42,1.98,PI/2,'idle',.25,2.2]])
  let cleaning
  moves.push(t=>cleaning=route(t)==='wash')
  const base=.62+a*.9
  motor(base,0,0,p=>{
   p.b(0,.061,0,.874,.124,.191,'#e2fbff')
   p.b(0,.423,.71,.048,.048,1.594,alloy,-.456)
  },(o,t)=>{
   o.visible=cleaning
   const d=.11+.45*sin(t*3)
   o.position.set(base+.266*cos(t*2),.989+sin(pitch)*d,.28+cos(pitch)*d)
  })
  for(let j=0;j<11;j++)motor(base,0,0,p=>p.b(0,0,0,.07,.083,.074,'!#9de9ff',0,0,0,dome),(o,t)=>{
   o.visible=cleaning
   const u=(t*1.2+j*.13)%1
   o.position.set(base+.45*sin(17*j),1.08-u*.365+.11*sin(u*PI),.31+.94*u)
  })
  for(const x of [-4.38,4.27])plant(x,2.92)
 }else if(type===9){
  windowPane(-2.14,4.8)
  for(let j=0;j<2;j++)for(let i=0;i<3;i++)monitor(1.19+1.25*i,1.08+j, -3, i-j)
  desk(2.52,-.91,'guard')
  for(let i=1;i<level;i++)desk(2.22-2.91*i,-1.21,'guard')
  if(level===1)plant(-3.79,-1.5)
  b(0,.082,2.7,9.56,.145,.78,navy)
  for(let i=0;i<24;i++)b(-4.52+i*.39,.163,2.7,.17,.022,.775,'#fcd34a',0,.23)
  for(const x of [-3.91,3.91]){
   b(x,.71,2.7,.43,1.35,.53,tint)
   led(x,1.11,2.98,x)
   motor(x,1.25,2.7,p=>{
    for(let j=0;j<11;j++)p.b(-Math.sign(x)*(.17+j*.33),0,0,.33,.158,.139,j%2?'#d45336':ivory)
   },(o,t)=>o.rotation.z=-Math.sign(x)*.48*(1+sin(.91*t)))
  }
 }else{
  const hot=type===1,batteries=type===6
  for(let i=0;i<3;i++){
   const x=-3.7+2.54*i
   pipe(q,[[x,.28,-2.4],[x,2.81,-2.4],[x,3.1,-2.7],[x,3.1,-3.37]],.192,tint)
   shadow(x,.016,-.59,2.61,3.42)
   b(x,.2,-.68,2.28,.41,3.06,navy)
   if(batteries){
    round(x,1.56,-.67,2.12,2.51,2.84,ivory)
    for(let j=0;j<5;j++){
     b(x,.645+j*.434,.767,1.81,.37,.206,navy)
     b(x-.15,.645+j*.434,.879,1.27,.09,.04,j<level+2?aqua:'#647886')
     led(x+.688,.645+j*.434,.878,i*2+j)
    }
   }else if(hot){
    cyl(x,1.67,-.81,2,2.68,'#8f634e')
    for(const y of [.49,1.16,2.51,3.06])cyl(x,y,-.81,2.12,.158,alloy)
    b(x,1.34,.176,1.19,1.46,.242,ink)
    for(let j=-2;j<=2;j++)motor(x+j*.185,1.12,.306,p=>p.b(0,0,0,.133,.84,.079,j%2?amber:'!#ff7426'),(o,t)=>o.scale.y=.76+.24*sin(7*t+4*j+i))
   }else{
    round(x,1.47,-.6,2.198,2.21,2.79,alloy)
    b(x,1.466,.8,2.026,2.029,.1,ink)
    motor(x,1.46,.92,p=>{
     for(let k=0;k<7;k++){
      const v=k*2*PI/7
      p.b(.533*cos(v),.533*sin(v),0,.774,.208,.087,'#8fdbec',0,0,v+.32)
     }
     p.b(0,0,.063,.45,.45,.182,navy,0,0,0,dome)
    },(o,t)=>o.rotation.z=t*(2.5+i*.43+level))
   }
  }
  b(3.61,1.262,-1.02,1.85,2.5,1.26,ivory)
  monitor(3.64,1.14,-.327,variant)
  for(let i=0;i<5;i++)led(3.16+i*.21,1.057,-.343,i)
  const technician=crew(hot?'power':'tech')
  moves.push(rounds(technician,[[3.61,.429,PI,'write',3,1.24],[3.61,2.013,-PI/2,'idle',.2,3.3],[-1.16,2.013,PI,'write',2.61,3.3],[3.61,2.013,PI/2,'idle',.2,1.24]]))
 }
 scene.add(q.done(),new T.HemisphereLight(0xe2f3ff,0xc7c3ec,1.68))
 const sun=new T.DirectionalLight(open?0xffedbc:0xfff1e5,2.32)
 sun.position.set(4,9,5);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-7,top:7,near:1,far:25})
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.027;sun.shadow.bias=-.00035
 const fill=new T.DirectionalLight(0x8edcff,1.6)
 fill.position.set(-5,4,-4)
 scene.add(sun,fill)
 return {scene,animate(time){for(const move of moves)move(time)},dispose(){
  for(const fn of dispose)fn()
  sun.shadow.dispose();release(scene)
 }}
}

let renderer,visit=0
export function watchRoom(host,tile){
 const variant=(Math.abs(tile.x*3+tile.z*17)+visit++)%37
 const {scene,animate,dispose}=studio(tile,variant)
 renderer??=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.setPixelRatio(Math.min(1.65,devicePixelRatio))
 const lens=new T.OrthographicCamera(-1,1,1,-1,.1,100)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const name=roomNames[tile.t]
 host.innerHTML='<span>Ao vivo</span><strong>'+name+'</strong>'
 renderer.domElement.setAttribute('aria-label',name)
 host.append(renderer.domElement)
 const start=performance.now()
 let id,last=-100,w=0,h=0
 function frame(now){
  id=requestAnimationFrame(frame)
  const W=host.clientWidth,H=host.clientHeight
  if(!W||!H)return
  if(w!==W||h!==H){
   w=W;h=H
   renderer.setSize(w,h,false)
   const half=Math.max(6.42,4.47*w/h)
   Object.assign(lens,{left:-half,right:half,top:half*h/w,bottom:-half*h/w})
   lens.updateProjectionMatrix()
  }else if(reduced.matches||now-last<38)return
  last=now
  const t=(now-start)*.001
  const angle=.396+.112*cos(variant*1.7)+.069*sin(t*.493)
  const pitch=(tile.t===2?.695:.465)+.033*sin(t*.32+variant)
  const center=tile.t===2?.7:1.39
  lens.position.set(sin(angle)*18,center+18*Math.tan(pitch),cos(angle)*18)
  lens.lookAt(0,center,0)
  animate(t+variant*.817)
  renderer.render(scene,lens)
 }
 frame(start)
 return ()=>{cancelAnimationFrame(id);dispose()}
}
