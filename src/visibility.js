import * as T from 'three'

// At valley scale, doors, window frames and shrubs are smaller than a pixel.
// Draw the larger pieces together, retaining each deed's transform for hover.
export function distantLots(scene,models){
 const close=new T.Group(),far=new T.Group(),groups=new Map()
 scene.add(close,far)
 for(const obj of models.values()){
  close.add(obj)
  for(const mesh of obj.children){
   if(mesh.material.transparent)continue
   const id=mesh.geometry.id+'-'+mesh.material.id
   if(!groups.has(id))groups.set(id,{mesh,spans:[],size:0})
   const g=groups.get(id),indices=[],m=mesh.instanceMatrix.array
   for(let i=0;i<mesh.count;i++){
    const j=i*16
    const area=m[j]**2+m[j+1]**2+m[j+2]**2+m[j+4]**2+m[j+5]**2+m[j+6]**2+m[j+8]**2+m[j+9]**2+m[j+10]**2
    if(area>.26)indices.push(i)
   }
   if(indices.length)g.spans.push({obj,mesh,indices,first:g.size})
   g.size+=indices.length
  }
 }
 const matrix=new T.Matrix4(),color=new T.Color()
 for(const g of groups.values()){
  if(!g.size)continue
  const mesh=g.combined=new T.InstancedMesh(g.mesh.geometry,g.mesh.material,g.size)
  mesh.frustumCulled=false;mesh.receiveShadow=mesh.castShadow=g.mesh.castShadow
  for(const span of g.spans)span.indices.forEach((i,k)=>{
   span.mesh.getColorAt(i,color)
   mesh.setColorAt(span.first+k,color)
  })
  far.add(mesh)
 }
 return camera=>{
  far.visible=camera.right/camera.zoom>23
  close.visible=!far.visible
  if(!far.visible)return
  for(const {combined,spans} of groups.values())for(const span of spans){
   const {obj,mesh,indices,first}=span
   const scale=obj.visible?obj.scale.x:0
   if(span.last===scale)continue
   span.last=scale
   obj.updateMatrix()
   for(let k=0;k<indices.length;k++){
    mesh.getMatrixAt(indices[k],matrix)
    if(scale)matrix.premultiply(obj.matrix)
    else matrix.makeScale(0,0,0)
    combined.setMatrixAt(first+k,matrix)
   }
   combined.instanceMatrix.needsUpdate=true
  }
 }
}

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
