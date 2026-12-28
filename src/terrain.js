import * as T from 'three'
import {batch} from './models.js'
import {current} from './current.js'
import {passGround} from './mountain-road.js'
import {shrub,rock} from './shapes.js'
import {roads,campus,bounds,park} from './land.js'
import {headwaterHeight} from './uplands.js'

import {clearingDistance,roadside} from './outskirts.js'
import {stream,halfWidth,shallows,bankHeight,bridgeHeight,waterY} from './river.js'
export function height(x,z){
 const ground=bankHeight(x,z)-.012
 const d=Math.max(0,Math.min(-x-10.6,stream(z)-halfWidth(z)-x-1.6),bounds.north-1.7-z,z-bounds.south-1.7,x-bounds.right-1.7)
 if(!d||x>81&&x<87&&Math.abs(z)<3.2)return ground
 const smooth=T.MathUtils.smoothstep
 const edge=Math.max(-x-47,x-92,Math.abs(z)-52,0)
 const distant=smooth(edge,0,39)
 // Feather the foothills into the river banks and the settlements.
 const valley=smooth(Math.abs(x-stream(z))-halfWidth(z),.58,5+7*distant)
 const clear=smooth(clearingDistance(x,z),.84,5)
 const shoulder=smooth(roadside(x,z),1.25,5.5)
 const ridge=Math.min(2.15,d*.16)*(.72+.24*Math.sin(x*.162+z*.096)+.22*Math.cos(z*.233-x*.113))
 const peaks=7.4+2.36*Math.sin(x*.148+z*.077)+2.85*Math.cos(z*.11-x*.073)+1.65*Math.sin(.29*x-.214*z)+.8*Math.cos(.39*z+.22*x)
 // Blend the source of the park stream into the northern high country.
 const headwaters=smooth(-z,83,102)*(1-smooth(Math.abs(x-24),6,19))
 const y=ground+Math.max(ridge+distant*peaks,headwaters*10)*valley*clear*shoulder
 return z<park.z-30?headwaterHeight(x-park.x,z-park.z,y):passGround(x,z,y)
}
function ribbon(scene,cols,sample,water=false){
 const north=252,rows=north*2+106
 const pos=[],colors=[],idx=[]
 const tmp=new T.Color()
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
 // Retain close sampling through the hairpins before widening the southern strips.
 const u=Math.abs(j-north),t=Math.min(u,158)*62/158
 const extra=Math.max(0,u-158),far=Math.max(0,extra-120)
 const z=j<north?-t-extra*(.42+.022*extra):t+Math.min(extra,120)*.4+far*(1.47+.009*far)
 const [x,y,v,c,brightness]=sample(i,z)
 pos.push(x,y,v);tmp.set(c).multiplyScalar(brightness||1);colors.push(tmp.r,tmp.g,tmp.b)
 if(i<cols&&j<rows){const a=j*(cols+1)+i,b=a+cols+1;idx.push(a,b,a+1,b,b+1,a+1)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(idx);g.computeVertexNormals()
 const mat=water?new T.MeshStandardMaterial({vertexColors:true,roughness:.27,metalness:.08}):new T.MeshLambertMaterial({vertexColors:true})
 const o=new T.Mesh(g,mat)
 o.receiveShadow=true
 scene.add(o)
 return o
}
// Reuse the campus lawn on every cleared deed. Clumps stay in the same
// places when a neighbour is purchased or the save is reloaded.
export function lawn(batch,rand,left,top,w,d){
 for(let i=0;i<Math.round(w*d*5.625);i++){
  const x=rand()*w+left,z=rand()*d+top,size=.029+rand()*.11
  batch.b(x,-.006,z,size,.019,size*.67,i%3?'#80b249':'#add667',0,rand()*3,0,shrub)
  if(i%4===0)for(let j=0;j<3;j++)batch.b(x+j*.017,.005,z+rand()*.034,.017,.04+rand()*.026,.015,j%2?'#568e35':'#86be39',0,.1,j*.42-.43,shrub)
 }
}
export function buildGrid(guide,left,top,w,d){
 for(let i=0;i<=w;i++)guide.b(left+i,.01,top+d/2,.012,.004,d,'!#e5f8ae')
 for(let j=0;j<=d;j++)guide.b(left+w/2,.01,top+j,w,.004,.012,'!#e5f8ae')
}
export function terrain(scene,p,rand){
 const grass=new T.Color(),light=new T.Color('#a2cb62'),deep=new T.Color('#56944a')
 const rockFace=['#66574d','#85746a','#afa47e'].map(c=>new T.Color(c))
 const bed=['#805d3d','#b28d5b','#d1ae79']
 const mix=(x,z)=>.55+.16*Math.sin(x*1.64)*Math.cos(z*1.48)+.07*Math.cos(x*6+z*1.8)+.1*rand()
 
 for(const side of [-1,1]){
 const n=side===1?260:119,cols=n+79
 ribbon(scene,cols,(i,z)=>{
 const k=side<0?cols-i:i,w=halfWidth(z),cx=stream(z),margin=cx+side*w
 if(k<6){
 const beach=shallows(side,z)
 const rise=bankHeight(margin,z)
 const x=cx+side*w*[0,.49,.8-.085*beach,.94-.065*beach,.964,.979][k]
 const y=[-.58,-.427,-.231,-.051,-.037,-.024][k]+rise*[0,0,0,0,.58,.89][k]
 const sand=beach>.41?'#f4da9e':'#afbc72'
 const color=k<3?bed[k]:
  grass.set(k===5?'#9fae67':sand).lerp(rockFace[k-3],Math.min(1,rise*2.2))
 return [x,y,z,color,.89+rand()*.11]
 }
 const extra=Math.max(0,k-6-n),end=side===1?120:-74
 const x=margin+(end-margin)*Math.min(1,(k-6)/n)+side*extra*(.52+.027*extra)
 const y=height(x,z)
 grass.copy(deep).lerp(light,mix(x,z)+(x>bounds.left-.5&&x<bounds.right+.5&&z>roads[0]&&z<bounds.south+.5?.13:0))
 const distance=Math.max(-x-55,x-94,Math.abs(z)-54)
 const shade=T.MathUtils.smoothstep(distance,0,45)
 grass.lerp(deep,shade*.62).lerp(rockFace[1],T.MathUtils.smoothstep(y,9,13)*.77)
 return [x,y,z,grass,1-shade*.18]
 })
 }
 const backdrop=new T.Mesh(new T.PlaneGeometry(500,500),new T.MeshLambertMaterial({color:'#679754'}))
 backdrop.rotation.x=-Math.PI/2;backdrop.position.y=-1.9;scene.add(backdrop)
 const colors=['#7cd8c8','#71e0cf','#37bcc0','#1699ae','#167f9f','#198ca4','#219ea6','#3fc0b7','#75d7bc']
 const riverMesh=ribbon(scene,8,(i,z)=>{
 const w=halfWidth(z),x=stream(z)+(i-4)*w*.25
 return [x,waterY(100),z,colors[i],.546+.08*w+rand()*.065-.12*bankHeight(x,z)/bridgeHeight]
 },true)
 riverMesh.name='Rio principal'
 const flow=current(riverMesh,9,{width:12.6,speed:.67})
 const grassClumps=batch()
 for(let j=0;j<1030;j++){
 const z=rand()*105-56,side=rand()<.5?1:-1
 const w=halfWidth(z),x=stream(z)+side*w
 if(j%3===0&&shallows(side,z)<.69){
 const size=.055+rand()**2*.226
 p.b(x+side*(rand()*.154-.08),bankHeight(x,z)-.052,z,size,size*.89,size*1.4,['#838782','#ada68d','#657881','#b4b19d'][j%4],rand(),rand(),rand(),rock)
 }
 if(j%5===0&&shallows(side,z)<.55){
 for(let k=0;k<6;k++)grassClumps.b(x+side*(.05+rand()*.14),bankHeight(x,z)+.023,z+rand()*.09,.018,.09+rand()*.12,.026,k%2?'#b5c932':'#649246',rand()*.53,0,rand()-.5,shrub)
 }
 }
 // Irregular turf, small flowers and tall grasses replace the square fill of each lot.
 const {x,z,w,d}=campus,left=x-.5,top=z-.5
 lawn(grassClumps,rand,left,top,w,d)
 for(let k=0;k<156;k++){
 const x=rand()*w+left,z=top+(k%2?campus.d:0)+rand()*.085-.043
 for(let j=0;j<4;j++)grassClumps.b(x+.028*j,.008,z+rand()*.04,.025,.047,.024,j%2?'#ffd744':'#f6f5df',0,0,0,shrub)
 }
 const turf=grassClumps.done()
 turf.traverse(m=>m.castShadow=false)
 scene.add(turf)
 const guide=batch()
 buildGrid(guide,left,top,w,d)
 const guideMesh=guide.done();scene.add(guideMesh)
 return {riverMesh,flow,guideMesh,turf}
}
