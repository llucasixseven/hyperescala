// The light leads the motion. Slower particles integrate the same target
// with their own spring frequency, so a turn bends the tail instead of
// scaling a single image. Coordinates are in units of a 200-wide portrait.
const tau=2*Math.PI,{sin,cos}=Math
export const lights=[
 {name:'Fluxo',colors:['#052755','#1a83fa','#4efaff','#cbffff','#faffff'],streams:4,shards:38,
  glyph:'M16 6l3 7 7 3-7 3-3 7-3-7-7-3 7-3ZM3 18Q-1 7 19 2Q6 7 3 18ZM29 14Q33 25 13 30Q26 25 29 14ZM7 22l2 3-4 1Zm18-12-2-3 4-1Z'},
 {name:'Brasa',colors:['#320e28','#f0233e','#ff593a','#ffac68','#fffbdc'],streams:3,shards:62,
  glyph:'M4 9l9-7-4 12Zm13 1 4-9 7 8Zm5 6 8-4-2 11ZM4 18l10 5-7 4Zm11 12-2-4 10-4Zm1-19 2 4 4 1-4 2-2 4-2-4-4-2 4-1Z'},
 {name:'Aurora',colors:['#311660','#7650ff','#ed84ff','#6ffbff','#fffbff'],streams:5,shards:22,
  glyph:'M1 17Q6 8 23 3Q15 7 1 22ZM5 26Q15 12 31 9Q17 15 12 26ZM15 30Q21 21 31 19Q26 26 15 30ZM4 5l4-2-1 5Zm19 24 4-5 2 4Z'},
 {name:'Pólen',colors:['#553517','#f79519','#ffe13c','#c1ffbc','#fffdeb'],streams:3,shards:42,
  glyph:'M12 8l4-8 3 6-3 6ZM7 6l4 7-8-1Zm11 6 5-8 4 5-5 5ZM8 16l8-3 4 6-7 3ZM1 17l5-2 2 8Zm21 1 8-6-2 8-5 2ZM9 25l8-2-4 8Zm10 1 5-2 2 6Z'}
]
export function followers(n=24){
 const points=Array.from({length:n},(_,i)=>({x:0,y:0,vx:0,vy:0,frequency:5.5+34*(1-i/(n-1))**2}))
 function reset(x,y){
  for(const p of points){p.x=x;p.y=y;p.vx=p.vy=0}
 }
 function step(x,y,dt){
  // Exact critically damped response to a step. Stable even after a slow frame.
  for(const p of points){
   const f=p.frequency,e=Math.exp(-dt*f),dx=p.x-x,dy=p.y-y
   const ax=p.vx+f*dx,ay=p.vy+f*dy
   p.x=x+(dx+ax*dt)*e;p.y=y+(dy+ay*dt)*e
   p.vx=(p.vx-f*ax*dt)*e;p.vy=(p.vy-f*ay*dt)*e
  }
 }
 return {points,reset,step}
}

function glowTexture(color){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=128
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [pos,a] of [[0,'ff'],[.12,'cc'],[.32,'68'],[.56,'28'],[1,'00']])g.addColorStop(pos,color+a)
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 return canvas
}

export function constellation(style,small=false){
 const {colors,streams,shards}=lights[style],trail=followers()
 const light=colors.map(glowTexture)
 let seed=9034+style*39
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const range=()=>rand()*2-1
 const sparks=small?91:415
 const motes=Array.from({length:sparks+(small?14:shards)},(_,i)=>{
  const plate=i>=sparks,hot=rand(),size=rand()**3
  return {id:i,plate,band:i%streams,phase:tau*rand(),radius:.25+.83*rand(),
   speed:.28+.54*rand(),wander:range(),scatter:range()*rand()**2,spin:tau*rand(),
   size:plate?(style===1?5:3.9)+size*(style===1?11:8):(.34+size*1.38)*(small?1.85:1),
   color:hot>.76?4:hot>.39?3:2,delay:Math.floor(rand()**1.38*trail.points.length)}
 })
 const parts=[...motes],slice=small?24:60
 const strands=Array.from({length:streams},()=>Array.from({length:slice+1},()=>({dx:range()*3,dy:range()*3,seed:rand()*tau})))
 // Each ribbon bends and precesses in three dimensions. The perspective
 // projection also changes the size of fragments passing in front of the core.
 function ribbon(p,i,a,r,spread,time,delay){
  const twist=.51*sin(time*.68+i*2.73)+i*1.91
  const theta=a+.22*sin(time*.71+a*2+i)+.26*cos(3*a+time*.23)
  const radius=r*(59+10*sin(a*3+i+time*.78)+11*cos(a*2-time*.49+i))
  let x=radius*cos(theta),y=radius*sin(theta),z=radius*.24*sin(a*3-time+i)+spread
  if(style===1){x*=.9;y*=.87;z+=13*sin(i+theta*2)}
  if(style===2){x*=1.26;y=.58*y+19*sin(theta*2+time*.71+i);z+=16*sin(2*a+time)}
  if(style===3){x*=1+.28*sin(5*theta-time*.65);y*=1+.24*sin(4*theta+time*.75)}
  const tilt=.94+.48*sin(i*1.83+time*.51),v=y*cos(tilt)+z*sin(tilt)
  p.z=y*sin(tilt)-z*cos(tilt)
  const f=285/(285-p.z)
  const index=Math.floor(delay),weight=delay-index
  const o=trail.points[index],next=trail.points[index+1]||o
  p.x=o.x+(next.x-o.x)*weight+(x*cos(twist)-v*sin(twist))*f
  p.y=o.y+(next.y-o.y)*weight+(x*sin(twist)+v*cos(twist))*f
  p.scale=f
 }
 function draw(ctx,time,pulse=0){
  const core=trail.points[0],tail=trail.points.at(-1)
  const stretching=Math.min(1,Math.hypot(core.x-tail.x,core.y-tail.y)/95)
  const bloom=1+.058*sin(3.4*time)+.21*pulse
  function glow(x,y,w,h,c,alpha){
   ctx.globalAlpha=alpha
   ctx.drawImage(light[c],x-w,y-h,2*w,2*h)
  }
  ctx.save()
  // A translucent shadow well keeps highlights readable over the daytime valley.
  const mid=trail.points[10]
  glow(mid.x,mid.y,141,129,0,.89)
  glow(core.x,core.y,104,97,0,.91)
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<strands.length;i++){
   const path=strands[i],phase=time*(i%2?-.55:.62)+2.67*i
   for(let j=0;j<=slice;j++){
    const u=j/slice
    const a=phase+(u-.5)*4.64
    ribbon(path[j],i,a,(.64+.43*sin(u*2.52))*(1+.05*pulse),5*sin(a*3+i),time,u*20)
   }
   for(let j=1;j<=slice;j++){
    const p=path[j-1],q=path[j],strength=sin(Math.PI*j/slice)**2
    if(j%3===0)glow(p.x,p.y,22,22,1,strength*.19)
    ctx.strokeStyle=colors[i%2?2:3]
    ctx.globalAlpha=strength*(style===1?.15:.34)
    ctx.lineWidth=small?2.1:.54+.75*strength
    ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()
    if(!small&&style!==1){
     const flicker=.55+.45*sin(time*3+p.seed)
     glow(q.x+p.dx,q.y+p.dy,2+3*flicker,2+3*flicker,3,strength*flicker*.69)
     ctx.globalAlpha=strength*flicker
     ctx.fillStyle=colors[4]
     ctx.fillRect(q.x+p.dx,q.y+p.dy,1.17,1.17)
    }
   }
  }
  for(const p of motes){
   const a=p.phase+time*p.speed*(p.band%2?-1:1)
   ribbon(p,p.band,a,p.radius*(1+.17*sin(time+p.spin)+.17*pulse),p.scatter*47+8*sin(p.spin+time),time,p.delay)
   const jitter=p.scatter*(p.plate?15:31)
   p.x+=jitter*cos(time*.93+p.spin);p.y+=jitter*sin(time*1.3+p.spin)
  }
  parts.sort((a,b)=>a.z-b.z)
  function nucleus(){
   // Luminous clouds trail the fast centre, with no opaque silhouette.
   for(let i=20;i>=0;i-=4){
    const o=trail.points[i],k=(1-i/28)*bloom
    glow(o.x+9*sin(time+i),o.y+8*cos(time*.87+i),k*83,k*77,1,.19+stretching*.22)
   }
   glow(core.x,core.y,49*bloom,43*bloom,2,.69)
   glow(core.x-2,core.y+2,22*bloom,17*bloom,3,.83)
  }
  let lit=false
  for(const p of parts){
   if(p.z>=0&&!lit){nucleus();lit=true}
   const {x,y}=p
   const flash=.5+.5*sin(time*(1.4+p.speed*4)+p.spin)
   const r=p.size*p.scale*(.7+.41*flash)
   if(p.plate){
    // Tumbling splinters have a dark reverse and two differently lit faces.
    const angle=p.spin+time*p.wander*1.6,face=cos(2*angle+time*.73)
    const w=r*(.17+.4*Math.abs(face))
    const dx=r*cos(angle),dy=r*sin(angle),nx=-w*sin(angle),ny=w*cos(angle)
    ctx.globalCompositeOperation='source-over'
    ctx.globalAlpha=Math.min(.99,.55+.33*p.scale)
    ctx.fillStyle=colors[face>.35?1:0]
    ctx.beginPath();ctx.moveTo(x-dx,y-dy);ctx.lineTo(x+nx-.42*dx,y+ny-.42*dy)
    ctx.lineTo(x+dx,y+dy);ctx.lineTo(x-nx+.24*dx,y-ny+.24*dy);ctx.closePath();ctx.fill()
    ctx.fillStyle=colors[face>.82?4:face>.22?3:face>-.43?2:1]
    ctx.beginPath();ctx.moveTo(x-dx,y-dy);ctx.lineTo(x+nx-.42*dx,y+ny-.42*dy)
    ctx.lineTo(x+dx,y+dy);ctx.fill()
    ctx.globalCompositeOperation='lighter'
    if(face>.35)glow(x+dx,y+dy,r*1.9,r*1.9,p.color,.36*flash)
   }else{
    const brightness=Math.min(1,(.15+.84*flash)*p.scale)
    if(r>.84)glow(x,y,r*5,r*5,p.color,brightness*.48)
    ctx.globalAlpha=brightness;ctx.fillStyle=colors[p.color]
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
    if(r>1.62&&flash>.87&&!small){
     glow(x,y,11,.9,4,.76);glow(x,y,.85,9,4,.78)
    }
   }
  }
  if(!lit)nucleus()
  for(const i of [0,1,2]){
   const x=core.x+i*6*cos(time*2+i*3),y=core.y+i*4*sin(time*3+i)
   glow(x,y,11*bloom,10*bloom,4,.94)
  }
  glow(core.x,core.y,(style===1?97:64)*bloom,1.8+pulse*2,3,.88)
  glow(core.x,core.y,1.5,20*bloom,4,.69)
  ctx.restore()
 }
 return {trail,draw}
}
