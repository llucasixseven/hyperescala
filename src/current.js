import * as T from 'three'

// Attach the current to the water itself. The cross-channel coordinate follows
// the banks, and the longitudinal coordinate measures travel along the bends.
// Nothing projects onto dry ground when the waterline recedes.
export function current(mesh,stride,{width,speed,reverse=false,rush=0,fallTime=0,crest=false,calm=false}){
 const g=mesh.geometry,p=g.getAttribute('position'),rows=p.count/stride
 const uv=new Float32Array(p.count*2)
 const left=new T.Vector3(),right=new T.Vector3(),center=new T.Vector3(),last=new T.Vector3()
 let distance=0
 for(let j=0;j<rows;j++){
  const i=(reverse?rows-1-j:j)*stride
  left.fromBufferAttribute(p,i)
  right.fromBufferAttribute(p,i+stride-1)
  center.lerpVectors(left,right,.5)
  const span=right.x-left.x
  const rate=T.MathUtils.clamp((width/span)**.42,.69,1.17)
    +rush*(1-T.MathUtils.smoothstep(rows-1-j,0,12))
  // The falling sheet is sampled at equal intervals of time, so its texture
  // accelerates along the same parabola as the individual droplets.
  if(j)distance+=fallTime?speed*fallTime/(rows-1):last.distanceTo(center)/rate
  for(let k=i;k<i+stride;k++){
   uv[2*k]=(p.getX(k)-center.x)*width/span
   uv[2*k+1]=distance
  }
  last.copy(center)
 }
 // The last row of the headwater and the first row of the falling sheet
 // share phase zero. Highlights travel through the rim without restarting.
 if(crest)for(let k=1;k<uv.length;k+=2)uv[k]-=distance
 g.setAttribute('course',new T.BufferAttribute(uv,2))
 const flow={value:new T.Vector3(0,width,speed)}
 const material=mesh.material
 if(calm)material.defines.CALM_RIVER=1
 if(crest||fallTime)material.defines.MOUNTAIN_RIVER=1
 material.onBeforeCompile=shader=>{
  shader.uniforms.currentFlow=flow
  shader.vertexShader='attribute vec2 course; varying vec2 reach;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\nreach=course;')
  shader.fragmentShader=waterShader+shader.fragmentShader.replace(
   '#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=runningWater(diffuseColor.rgb);')
  if(crest||fallTime)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
   'outgoingLight=mix(outgoingLight,diffuseColor.rgb,.94*smoothstep(-.36,.66,reach.y));\n#include <opaque_fragment>')
 }
 return time=>{flow.value.x=time}
}

const waterShader=`
 varying vec2 reach;
 uniform vec3 currentFlow;

 // Small, irregular highlights slide through the water at two speeds. Soften
 // their edges as the camera pulls away to avoid sparkling between pixels.
 float flecks(vec2 p,float t){
  vec2 cell=floor(p);
  vec3 seed=fract(vec3(cell.xyx)*vec3(.1931,.1797,.2337));
  seed+=dot(seed,seed.yzx+24.37);
  seed=fract((seed.xxy+seed.yzz)*seed.zyx);
  vec2 d=fract(p)-.5-(seed.xy-.5)*vec2(.69,.32);
  d.x+=d.y*(seed.z-.5)*.38;
  vec2 pixel=max(fwidth(p),vec2(.002));
  float halfWidth=.046+.043*seed.y;
  float taper=1.-smoothstep(.035,.12+seed.z*.21,abs(d.y));
  float glint=1.-smoothstep(halfWidth*taper-.55*pixel.x,halfWidth*taper+.55*pixel.x,abs(d.x));
  return glint*taper*min(1.,.23/pixel.x)*(.56+.44*sin(t*1.83+seed.z*61.))*smoothstep(.1,.54,seed.x);
 }

 vec3 runningWater(vec3 base){
  float t=currentFlow.x;
  float run=t*currentFlow.z;
  float x=reach.x,z=reach.y;
  float bank=1.-smoothstep(.37,.5,abs(x)/currentFlow.y);
  #ifdef CALM_RIVER
   // Slow, soft colour changes carry the current across the broad river.
   // There is no grid of individual reflections on this surface.
   float v=z-run;
   float a=sin(.71*x+.54*v+.46*sin(.8*v-.27*x));
   float b=cos(.51*x-.83*v+.62*a);
   float c=sin(1.19*x+.97*v-.33*run+.56*b);
   float shimmer=.54*a+.32*b+.14*c;
   return base*(1.+(.045+.026*bank)*shimmer)+vec3(.002,.012,.012)*bank*smoothstep(.28,.97,shimmer);
  #else
  float bend=.047*sin(2.8*z-1.2*run+3.*x)+.032*cos(5.*x+1.9*z-run);
  float u=x+bend;
  float swell=sin(6.2*u+1.7*(z-run))*.52+sin(12.8*u-3.8*(z-.76*run))*.26
              +.22*cos(21.*u+5.2*(z-1.09*run));
  vec2 p=vec2(u*3.4,(z-run)*.94);
  float light=flecks(p,t)+.43*flecks(vec2(5.3*(x-bend*.47)+13.,(z-.71*run)*1.52),t+.73);
  light*=.69+.25*sin(2.43*u+.56*(z-run))+.16*cos(1.7*u-2.3*(z-run));
  vec3 shade=base*(1.+.115*swell*(.25+.75*bank));
  #ifdef MOUNTAIN_RIVER
   float white=smoothstep(-1.15,.72,z+.12*sin(9.*x+.68*run));
   float threads=sin(19.*x+1.6*swell+.55*sin(8.*(z-run)))+.45*cos(37.*x-3.*(z-run));
   shade=mix(shade,base*(1.+.086*threads+.071*swell),white);
   light*=.63+.22*white;
  #endif
  return mix(shade,vec3(.71,1.,.96),min(.82,light*.86)*bank);
  #endif
 }
`
