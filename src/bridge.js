import {bridgeX as cx,bridgeHalf as reach,deckHeight} from './river.js'

// The deck, lane markings, guard rails and vehicle suspension all sample
// the same gentle arch. Two pairs of stepped towers support the main cables.
export function suspension(q){
 const red='#d24728',edge='#f46b37',rust='#9e392a',z=-4
 const rise=x=>deckHeight(cx+x)
 const tower=reach*.57
 const cable=x=>Math.abs(x)<tower?1.61+2.36*(x/tower)**2:
  .24+3.73*((reach-Math.abs(x))/(reach-tower))**1.4
 const n=80,len=2*reach/n
 const beam=(x1,y1,x2,y2,off,w,h,c)=>q.b(cx+(x1+x2)/2,(y1+y2)/2,z+off,Math.hypot(x2-x1,y2-y1)+.005,h,w,c,0,0,Math.atan2(y2-y1,x2-x1))
 for(let i=0;i<n;i++){
  const a=-reach+i*len,b=a+len,h=rise(a),k=rise(b)
  beam(a,h-.054,b,k-.054,0,.794,.149,rust)
  beam(a,h+.017,b,k+.017,0,.666,.034,'#4b505e')
  if(i%3!==0)beam(a,h+.039,b,k+.039,0,.023,.009,'#ffe7a6')
  for(const dir of [-1,1]){
   beam(a,h+.039,b,k+.039,.268*dir,.015,.009,'#fff2cf')
   beam(a,h+.056,b,k+.056,.36*dir,.088,.11,red)
   beam(a,h+.163,b,k+.163,.36*dir,.045,.029,edge)
   beam(a,cable(a),b,cable(b),.414*dir,.064,.062,red)
   if(!(i%2)){
    const top=cable(a)
    q.b(cx+a,(h+top)/2,z+dir*.414,.021,top-h,.022,edge)
   }
  }
 }
 for(const sign of [-1,1]){
  const x=cx+sign*tower
  q.b(x,-.21,z,.619,.94,1.345,'#877d73')
  q.b(x,.236,z,.664,.138,1.393,'#cbb59a')
  for(const j of [-1,1]){
   for(let i=0;i<4;i++)q.b(x,.738+i*.95,z+j*.415,.264-.034*i,.965,.217-.023*i,red)
   q.b(x,4.091,z+j*.415,.207,.078,.201,rust)
   q.b(x,4.18,z+j*.415,.078,.091,.078,'!#ffcf91')
   q.b(cx+reach*sign,.142,z+j*.407,.393,.298,.235,rust)
  }
  for(const y of [.394,1.26,2.34,3.24,3.919]){
   q.b(x,y,z,.175,.154,.824,red)
   for(const j of [-1,1])q.b(x,y-.104,z+j*.307,.145,.241,.099,edge,j*.74)
  }
 }
}
