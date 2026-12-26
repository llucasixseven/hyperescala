import {bridgeX as cx,bridgeZ as z,bridgeHalf as reach,bridgeHeight,approachLength,roadHeight} from './river.js'

// Each verge and its markings share the exact endpoints of the asphalt.
export function approach(q,side,road,edge,paint){
 const count=52,step=approachLength/count
 for(let i=0;i<count;i++){
  const x=cx+side*(reach+i*step),x2=x+side*step
  const y=roadHeight(x),y2=roadHeight(x2),slope=Math.atan((y2-y)/(x2-x))
  const line=(dz,dy,h,w,c)=>q.b((x+x2)/2,(y+y2)/2+dy,z+dz,Math.hypot(step,y2-y)+.003,h,w,c,0,0,slope)
  line(0,-.014,.065,.777,edge)
  line(0,.022,.018,.594,road)
  if(i%2===0)line(0,.034,.008,.024,paint)
  for(const dir of [-1,1])line(dir*.263,.034,.008,.013,paint)
 }
}

// Flat deck at street level. Only the suspension cables change elevation.
export function suspension(q){
 const red='#d24728',edge='#f46b37',rust='#9e392a'
 q.at(0,bridgeHeight,0)
 const tower=reach*.57
 const cable=x=>Math.abs(x)<tower?1.61+2.36*(x/tower)**2:
  .24+3.73*((reach-Math.abs(x))/(reach-tower))**1.4
 const n=80,len=2*reach/n
 const beam=(x1,y1,x2,y2,off,w,h,c)=>q.b(cx+(x1+x2)/2,(y1+y2)/2,z+off,Math.hypot(x2-x1,y2-y1)+.005,h,w,c,0,0,Math.atan2(y2-y1,x2-x1))
 for(let i=0;i<n;i++){
  const a=-reach+i*len,b=a+len
  beam(a,-.054,b,-.054,0,.794,.149,rust)
  beam(a,.017,b,.017,0,.666,.034,'#4b505e')
  if(i%3!==0)beam(a,.039,b,.039,0,.023,.009,'#ffe7a6')
  for(const dir of [-1,1]){
   beam(a,.039,b,.039,.268*dir,.015,.009,'#fff2cf')
   beam(a,.056,b,.056,.36*dir,.088,.11,red)
   beam(a,.163,b,.163,.36*dir,.045,.029,edge)
   beam(a,cable(a),b,cable(b),.414*dir,.064,.062,red)
   if(!(i%2)){
    const top=cable(a)
    q.b(cx+a,top/2,z+dir*.414,.021,top,.022,edge)
   }
  }
 }
 for(const sign of [-1,1]){
  const x=cx+sign*tower
  q.b(x,-.99,z,.619,2.02,1.345,'#877d73')
  q.b(x,-.09,z,.664,.138,1.393,'#cbb59a')
  for(const j of [-1,1]){
   for(let i=0;i<4;i++)q.b(x,.494+i*1.04,z+j*.415,.264-.034*i,1.049,.217-.023*i,red)
   q.b(x,4.091,z+j*.415,.207,.078,.201,rust)
   q.b(x,4.18,z+j*.415,.078,.091,.078,'!#ffcf91')
   q.b(cx+reach*sign,.142,z+j*.407,.393,.298,.235,rust)
  }
  for(const y of [.98,1.84,2.61,3.24,3.919]){
   q.b(x,y,z,.175,.154,.824,red)
   for(const j of [-1,1])q.b(x,y-.104,z+j*.307,.145,.241,.099,edge,j*.74)
  }
 }
 q.at()
}
