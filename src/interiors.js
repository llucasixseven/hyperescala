import * as T from 'three'
import {batch,release} from './models.js'
import {dome,pipe,rock} from './shapes.js'
import {worker,rounds} from './crew.js'
import {hall,serverAisle,roomCamera} from './halls.js'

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
 hall(scene,q,type,tint)
 if(lab||office){
  // Other work groups, shelves and sample stations continue behind the board.
  for(let j=0;j<5;j++){
   const z=-6.34-j*3.9
   for(let i=-5;i<4;i++){
    const x=i*3.18+j%2*.79
    b(x,.73,z,2.7,.15,1.14,ivory)
    for(const side of [-1,1])b(x+side*1.12,.36,z,.18,.71,1,alloy)
    monitor(x-.44,.81,z,i+j)
    b(x+.75,1.21,z,.69,.79,.67,tint)
   }
  }
  for(const side of [-1,1]){
   const x=5.7*side
   for(const z of [-3.74,1.79]){
    for(const p of [-1,1])b(x+side*.65,1.49,z+1.72*p,.16,2.97,.14,navy)
    for(let i=0;i<4;i++){
     const y=.42+.68*i
     b(x+side*.64,y,z,1.17,.119,3.68,ivory)
     for(let k=0;k<5;k++){
      const paint=[tint,alloy,'#49978f','#ea9146'][(k+i)%4]
      b(x+.41*side,y+.29,z+(k-2)*.691,.76,.462,.599,paint)
      b(x+.022*side,y+.31,z+(k-2)*.691,.026,.099,.36,ivory)
     }
    }
   }
  }
  for(const x of [-3.62,2.74])seat(x,-5.53,office?'office':'lab')
  for(const x of [-3.89,1.03]){
   b(x,.53,-3.39,.092,1.031,.15,navy)
   b(x,.086,-3.39,.15,.129,1.06,navy)
  }
  b(-1.42,.96,-3.21,5.93,.07,.32,alloy)
  for(let i=0;i<4;i++)b(-3.96+.39*i,1.029,-3.13,.254,.05,.052,i%2?amber:ivory)
  plant(4.3,-2.49)
  plant(-4.41,-2.57)
  for(const x of [-2.9,.45,3.83]){
   b(x,.83,4.35,2.97,.161,1.66,ivory)
   for(const dx of [-1.25,1.25])b(x+dx,.38,4.35,.14,.76,1.61,alloy)
   b(x-.47,.938,4.13,.94,.04,.69,tint)
   b(x-.47,.967,4.13,.82,.02,.62,'#e2eaf2')
   cyl(x+.72,1.05,4.04,.18,.28,tint)
  }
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
  serverAisle({q,scene,moves,crew,level,variant,offline:tile.off>tile.now,dispose})
 }else if(open){
  b(0,.004,2.28,78,.052,1.84,'#dfc594')
  for(const x of [-8.33,3.71,15.75])b(x,.01,0,1.9,.061,76,'#d2bc86')
  const pitch=-.38
  for(let k=-8;k<4;k++)for(let j=-13;j<10;j++){
   const x=-3.91+1.83*j,row=.28+2.92*k+(k>0?2.18:0)
   if(Math.abs(x-3.71)<1.69||Math.abs(x+8.33)<1.48||Math.abs(x-15.75)<1.48)continue
   for(const z of [-.56,.56])b(x,.426-.2*z,row+z,.127,.852-.4*z,.12,alloy)
   const panel=(dx,dz,w,d,y,c)=>b(x+dx,.93+sin(pitch)*dz+y,row+cos(pitch)*dz,w,.041,d,c,-pitch)
   panel(0,0,1.82,2.16,0,ivory);panel(0,0,1.74,2.1,.037,'#173477')
   if(k< -5||j< -9||j>7)continue
   for(let i=-2;i<=2;i++)panel(i*.29,0,.016,2.1,.061,'#708eda')
   for(let i=-3;i<=3;i++)panel(0,i*.262,1.74,.015,.062,'#6087d5')
  }
  for(const x of [3.19,4.33]){
   b(x,1.049,-.81,1.01,2.09,.696,ivory);b(x,1.32,-.435,.671,.46,.07,ink)
   b(x,1.36,-.391,.465,.173,.039,aqua);led(x,.81,-.446,x)
   for(let j=0;j<5;j++)b(x,1.72+.046*j,-.452,.668,.018,.02,alloy)
   for(let j=0;j<3;j++)b(x-.15+.154*j,1.18,-.381,.055,.047,.026,j===level-1?amber:aqua)
   pipe(q,[[x,.73,-.452],[x,.23,-.41],[x-.21,.179,-.32]],.087,'#eb6d33')
  }
  const cleaner=crew('solar')
  const route=rounds(cleaner,[[.62+a*.9,2.07,PI,'wash',5.4,2.2],[3.42,1.98,-PI,'idle',.25,1.1],[3.42,.27,PI,'write',3.2,1.1],[3.42,1.98,PI/2,'idle',.25,2.2]])
  let cleaning
  moves.push(t=>cleaning=route(t)==='wash')
  const base=.62+a*.9
  const brush=motor(base,0,0,p=>{
   p.b(0,.061,0,.874,.124,.191,'#e2fbff')
  },(o,t)=>{
   o.visible=cleaning
   const d=.11-.45*sin(t*3)
   o.position.set(base+.266*cos(t*2),.989+sin(pitch)*d,.28+cos(pitch)*d)
  })
  const left=new T.Vector3(),right=new T.Vector3(),grip=new T.Vector3()
  for(const bar of [true,false])motor(0,0,0,p=>p.b(0,0,0,.055,.055,1,bar?ink:alloy),(o,t)=>{
   o.visible=cleaning
   if(!cleaning)return
   if(bar){
    cleaner.grip(0,left);cleaner.grip(1,right)
    grip.lerpVectors(left,right,.5)
   }
   const from=bar?left:grip,to=bar?right:brush.position
   o.position.lerpVectors(from,to,.5)
   o.scale.z=from.distanceTo(to)
   o.lookAt(to)
  })
  for(let j=0;j<11;j++)motor(base,0,0,p=>p.b(0,0,0,.07,.083,.074,'!#9de9ff',0,0,0,dome),(o,t)=>{
   o.visible=cleaning
   const u=(t*1.2+j*.13)%1
   o.position.set(base+.45*sin(17*j),1.08-u*.365+.11*sin(u*PI),.31+.94*u)
  })
  for(const x of [3.68,-8.33,15.75])for(const z of [-6.7,-12.54,-18.38]){
   b(x,.82,z,1.25,1.63,.788,ivory)
   b(x,1.07,z+.4,.811,.329,.06,navy)
  }
 }else if(type===9){
  // Freestanding surveillance consoles and the lanes of the entry gate.
  for(let i=-3;i<=2;i++){
   const x=2.45+5.43*i
   b(x,2.08,-3.28,5.31,2.47,.25,ink)
   for(const dx of [-1.83,1.83])b(x+dx,.48,-3.32,.17,1,.16,alloy)
   if(Math.abs(i+.5)>.5||!tile.security){
    for(let j=0;j<2;j++)for(let k=-1;k<=1;k++)monitor(x+1.5*k,1.03+j,-3,k+j)
   }else{
    // One campus snapshot per visit, split into independent monitor views.
    for(let j=0;j<2;j++)for(let k=0;k<2;k++){
     const feed=new T.CanvasTexture(tile.security)
     feed.colorSpace=T.SRGBColorSpace
     feed.repeat.set(.36,.36);feed.offset.set(.21*(2*(i+1)+k),.16+.36*j)
     const screen=new T.Mesh(display,new T.MeshBasicMaterial({map:feed,color:0xcceeff}))
     screen.scale.set(2.41,1.019,1);screen.position.set(x+(k-.5)*2.57,1.5+1.135*j,-3.13)
     scene.add(screen)
     dispose.push(()=>{feed.dispose();screen.material.dispose()})
    }
   }
   for(let j=0;j<3;j++){
    b(x,1.53,-7.15-4.16*j,4.41,3.04,1.44,'#364962')
    b(x,2.71,-6.41-4.16*j,3.76,.15,.034,aqua)
   }
  }
  b(0,.035,3.44,62,.058,2.37,navy)
  for(let j=-25;j<=25;j++)b(j*.979,.077,4.39,.61,.014,.086,ivory)

  for(let i=0;i<level;i++)desk(.37+(i-(level-1)/2)*2.95,-.83,'guard')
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
  // Repeat the production line in depth. Only the working bank needs motors.
  for(let j=0;j<5;j++){
   const z=-.68-5.94*j
   for(let i=-5;i<=5;i++){
    if(!j&&i>=0&&i<4)continue
    const x=-3.7+2.54*i
    b(x,.21,z,2.32,.42,3.02,navy)
    if(hot){
     cyl(x,1.67,z,2,2.68,'#995738')
     for(const y of [.49,1.16,2.51,3.06])cyl(x,y,z,2.12,.158,alloy)
     b(x,1.35,z+1,1.02,1.28,.12,ink)
     for(const k of [-1,0,1])b(x+.225*k,1.35,z+1.07,.122,.92,.03,amber)
    }else{
     b(x,1.67,z,2.21,2.68,2.93,batteries?ivory:alloy)
     for(let k=0;k<5;k++){
      b(x,.681+.466*k,z+1.47,1.91,.34,.1,ink)
      b(x,.681+.466*k,z+1.53,1.37,.061,.025,aqua)
     }
    }
    b(x,2.16,z-1.63,.18,4.18,.186,tint)
   }
   for(let k=0;k<2;k++){
    const y=3.48+.37*k
    pipe(q,[[-25,y,z-1.67],[17,y,z-1.67]],.281,k?alloy:tint)
   }
  }
  for(const z of [1.3,3.02]){
   b(0,.032,z,60,.036,.117,'#efb62f')
   for(let k=-16;k<15;k++)b(k*.61,.055,z,.177,.017,.133,navy,0,.4)
  }
  for(let i=0;i<3;i++){
   const x=-3.7+2.54*i
   pipe(q,[[x,.28,-2.4],[x,2.81,-2.4],[x,3.48,-2.4],[x,3.48,-2.29]],.192,tint)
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
  moves.push(rounds(technician,[[3.61,.31,PI,'write',3,1.16],[3.61,1.75,-PI/2,'idle',.2,3.3],[-1.16,1.75,PI,'idle',2.61,3.3],[3.61,1.75,PI/2,'idle',.2,1.16]]))
 }
 scene.add(q.done(),new T.HemisphereLight(0xe2f3ff,0xc7c3ec,1.68))
 const sun=new T.DirectionalLight(open?0xffedbc:type===0?0x9cdcff:0xfff1e5,open?2.32:type===0?.86:1.49)
 sun.position.set(open?4:2,9,open?5:2.51);sun.castShadow=true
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
 const lens=new T.PerspectiveCamera(48,1,.06,85)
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
   lens.aspect=w/h
   // Keep the active work area in frame even in a narrow landscape panel.
   const span=tile.t===0?.453:tile.t===2?.456:.435
   lens.fov=2*Math.atan(span*Math.max(1,1.23/lens.aspect))*180/PI
   lens.updateProjectionMatrix()
  }else if(reduced.matches||now-last<38)return
  last=now
  const t=(now-start)*.001
  roomCamera(lens,tile.t,variant,t)
  animate(t+variant*.817)
  renderer.render(scene,lens)
 }
 frame(start)
 return ()=>{cancelAnimationFrame(id);dispose()}
}
