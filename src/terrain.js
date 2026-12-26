import * as T from 'three'
import {batch} from './models.js'
import {shrub,rock} from './shapes.js'
import {avenues,roads,roadStart,roadEnd,avenueEnd,railZ,campus,bounds} from './land.js'

export const stream=z=>-9.26+.69*Math.sin(z*.7+.2)
const half=z=>.79+.07*Math.sin(2.6*z+.7)+.027*Math.sin(5.8*z)
export function height(x,z){
 const d=Math.max(0,-x-10.6,bounds.north-1.7-z,z-bounds.south-1.7,x-bounds.right-1.7)
 if(!d||x>81&&x<87&&Math.abs(z)<3.2)return -.012
 let streets=Math.abs(z-railZ)
 for(const v of avenues)if(z>=roads[0]-1&&z<=avenueEnd(v)+1)streets=Math.min(streets,Math.abs(x-v))
 for(const v of roads)if(x>=roadStart(v)-1&&x<=roadEnd(v)+1)streets=Math.min(streets,Math.abs(z-v))
 // Leave enough flat ground for a full mesh cell beyond either road shoulder.
 const ridge=Math.min(7.5,d*.42)*(.68+.28*Math.sin(x*.36+z*.15)+.26*Math.cos(z*.45-x*.19)+.115*Math.sin(x*1.9+z))
 return ridge*Math.min(1,Math.max(0,(streets-1.15)/2))*Math.min(1,Math.max(0,Math.abs(x-stream(z))-1.32))-.012
}
function ribbon(scene,rows,cols,sample,water=false){
 const pos=[],colors=[],idx=[]
 const tmp=new T.Color()
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
 const t=j/rows*124-62
 const [x,y,z,c,brightness]=sample(i,t+Math.sign(t)*Math.max(0,Math.abs(t)-52)**2*.62)
 pos.push(x,y,z);tmp.set(c).multiplyScalar(brightness||1);colors.push(tmp.r,tmp.g,tmp.b)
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
export function terrain(scene,p,rand){
 const grass=new T.Color(),light=new T.Color('#a2cb62'),deep=new T.Color('#56944a')
 const mix=(x,z)=>.55+.16*Math.sin(x*1.64)*Math.cos(z*1.48)+.07*Math.cos(x*6+z*1.8)+.1*rand()
 
 for(const side of [-1,1]){
 const n=side===1?212:56
 ribbon(scene,254,n+4,(i,z)=>{
 const k=side<0?n+4-i:i,margin=stream(z)+side*half(z)
 if(k<4){
 const x=margin+side*[-.3,-.125,-.059,0][k]
 return [x,[-.56,-.157,-.071,-.029][k],z,['#73644f','#c6a06e','#ead2a1','#b3bf61'][k],.86+rand()*.15]
 }
 const raw=margin+((side===1?111:-40)-margin)*(k-4)/n
 const x=raw+side*Math.max(0,Math.abs(raw-37)-61)**2*.26
 const y=height(x,z)
 grass.copy(deep).lerp(light,mix(x,z)+(x>campus.x-.5&&x<campus.x+campus.w-.5&&z>campus.z-.5&&z<campus.z+campus.d-.5?.13:0))
 return [x,y,z,grass,1]
 })
 }
 ribbon(scene,1,1,(i,z)=>[i?112:-66,-.55,z,'#a3825a'])
 const backdrop=new T.Mesh(new T.PlaneGeometry(500,500),new T.MeshLambertMaterial({color:'#679754'}))
 backdrop.rotation.x=-Math.PI/2;backdrop.position.y=-.58;scene.add(backdrop)
 const colors=['#7cd8c8','#71e0cf','#37bcc0','#1699ae','#167f9f','#198ca4','#219ea6','#3fc0b7','#75d7bc']
 const riverMesh=ribbon(scene,370,8,(i,z)=>{
 const x=stream(z)+(i-4)*half(z)*.249
 return [x,-.092+Math.sin(z*4+x*6)*.003,z,colors[i],.927+rand()*.076]
 },true)
 const rip=batch(),grassClumps=batch()
 for(let j=0;j<470;j++){
 const z=rand()*40-20,side=rand()<.5?1:-1
 const x=stream(z)+side*half(z)
 if(j%3===0){
 const size=.055+rand()**2*.226
 p.b(x+side*(rand()*.154-.08),-.052,z,size,size*.89,size*1.4,['#838782','#ada68d','#657881','#b4b19d'][j%4],rand(),rand(),rand(),rock)
 }
 if(j%2===0){
 const len=rand()*.18+.035
 rip.b(stream(z)+(rand()-.5)*1.19,-.084,z,len,.004,.009,rand()<.6?'!#87e5eb':'!#d4ffef',0,-.1+rand()*.15,0,shrub)
 }
 if(j%5===0){
 for(let k=0;k<6;k++)grassClumps.b(x+side*(.05+rand()*.14),.023,z+rand()*.09,.018,.09+rand()*.12,.026,k%2?'#b5c932':'#649246',rand()*.53,0,rand()-.5,shrub)
 }
 }
 // Irregular turf, small flowers and tall grasses replace the square fill of each lot.
 const {x,z,w,d}=campus,left=x-.5,top=z-.5
 for(let i=0;i<900;i++){
 const x=rand()*w+left,z=rand()*campus.d+top,d=.029+rand()*.11
 grassClumps.b(x,-.006,z,d,.019,d*.67,i%3?'#80b249':'#add667',0,rand()*3,0,shrub)
 if(i%4===0)for(let j=0;j<3;j++)grassClumps.b(x+j*.017,.005,z+rand()*.034,.017,.04+rand()*.026,.015,j%2?'#568e35':'#86be39',0,.1,j*.42-.43,shrub)
 }
 for(let k=0;k<156;k++){
 const x=rand()*w+left,z=top+(k%2?campus.d:0)+rand()*.085-.043
 for(let j=0;j<4;j++)grassClumps.b(x+.028*j,.008,z+rand()*.04,.025,.047,.024,j%2?'#ffd744':'#f6f5df',0,0,0,shrub)
 }
 const glints=rip.done(),turf=grassClumps.done()
 turf.traverse(m=>m.castShadow=false);glints.traverse(m=>m.castShadow=false)
 scene.add(glints,turf)
 const guide=batch()
 for(let i=0;i<=w;i++)guide.b(left+i,.01,top+d/2,.012,.004,d,'!#e5f8ae')
 for(let j=0;j<=d;j++)guide.b(left+w/2,.01,top+j,w,.004,.012,'!#e5f8ae')
 const guideMesh=guide.done();scene.add(guideMesh)
 return {riverMesh,glints,guideMesh,turf}
}
