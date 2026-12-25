import * as T from 'three'

// Static instances share one draw per material and geometry. Repack the visible
// subset only when the orthographic projection changes, never during the simulation tick.
export function sceneryVisibility(roots){
 const batches=[]
 for(const root of roots)root.traverse(o=>{
 if(!o.isInstancedMesh||o.count<30)return
 const m=o.instanceMatrix.array.slice(),c=o.instanceColor.array.slice(),n=o.count
 const radii=new Float32Array(n)
 for(let i=0;i<n;i++){
 const j=i*16
 radii[i]=Math.max(.11,Math.hypot(m[j],m[j+1],m[j+2],m[j+4],m[j+5],m[j+6],m[j+8],m[j+9],m[j+10])*.56)
 }
 o.frustumCulled=false
 batches.push({o,m,c,n,radii})
 })
 const clip=new T.Matrix4(),prev=new T.Matrix4()
 let full=true,afterShadow=false
 return (camera,shadows)=>{
 if(shadows){
 if(!full)for(const {o,m,c,n} of batches){
 o.instanceMatrix.array.set(m);o.instanceColor.array.set(c);o.count=n
 o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true
 }
 full=true;afterShadow=true;return
 }
 // The shadow pass in Three r170 uses the next frame ID for GPU buffer updates.
 // Keep the full instance count until that upload has reached the color pass.
 if(afterShadow){afterShadow=false;return}
 clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 if(!full&&prev.equals(clip))return
 full=false;prev.copy(clip)
 const e=clip.elements,sx=camera.zoom/camera.right,sy=camera.zoom/camera.top
 for(const {o,m,c,n,radii} of batches){
 let count=0
 for(let i=0;i<n;i++){
 const j=16*i,x=m[j+12],y=m[j+13],z=m[j+14],r=radii[i]+.24
 if(Math.abs(e[0]*x+e[4]*y+e[8]*z+e[12])>1+sx*r||Math.abs(e[1]*x+e[5]*y+e[9]*z+e[13])>1+sy*r)continue
 const dst=o.instanceMatrix.array,col=o.instanceColor.array
 for(let h=0;h<16;h++)dst[16*count+h]=m[j+h]
 for(let h=0;h<3;h++)col[3*count+h]=c[i*3+h]
 count++
 }
 o.count=count
 o.instanceColor.needsUpdate=o.instanceMatrix.needsUpdate=true
 }
 }
}
