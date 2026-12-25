import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

export const bevel=new RoundedBoxGeometry(1,1,1,1,.14)
export const sphere=new T.IcosahedronGeometry(.5,1)
export const rock=new T.DodecahedronGeometry(.5,0)
export const shrub=new T.IcosahedronGeometry(.5,0)
export const pine=new T.ConeGeometry(.5,1,9,1,false).toNonIndexed()
pine.computeVertexNormals()
export const silo=new T.CylinderGeometry(.5,.5,1,18)
export const ring=new T.TorusGeometry(.48,.02,5,24).rotateX(Math.PI/2)
export const dome=new T.SphereGeometry(.5,14,6)
export const waist=new T.LatheGeometry([[.50,-.50],[.485,-.43],[.38,-.23],[.306,.01],[.30,.22],[.34,.50]].map(([r,y])=>new T.Vector2(r,y)),24)
export const blade=new T.CylinderGeometry(.49,.48,1,5)
export const soft=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
function gradient(){
 const tex=new Uint8Array(64*64*4)
 for(let i=0;i<4096;i++){
 const r=Math.hypot((i%64)-31.5,Math.floor(i/64)-31.5)/32
 tex.set([255,255,255,Math.round(255*Math.max(0,1-r*r)**2)],i*4)
 }
 const m=new T.DataTexture(tex,64,64,T.RGBAFormat)
 m.minFilter=m.magFilter=T.LinearFilter;m.needsUpdate=true
 return m
}
export const ao=new T.MeshBasicMaterial({color:0x102439,transparent:true,opacity:.44,map:gradient(),depthWrite:false})
export const pipe=(p,points,r,c)=>{
 const v=new T.Vector3(),up=new T.Vector3(0,1,0),q=new T.Quaternion(),e=new T.Euler()
 for(let i=1;i<points.length;i++){
 const [x,y,z]=points[i-1],[X,Y,Z]=points[i]
 v.set(X-x,Y-y,Z-z)
 const h=v.length()
 q.setFromUnitVectors(up,v.normalize());e.setFromQuaternion(q)
 p.b((x+X)/2,(y+Y)/2,(z+Z)/2,r,h,r,c,e.x,e.y,e.z,silo)
 if(i<points.length-1)p.b(X,Y,Z,r*1.1,r*1.1,r*1.1,c,0,0,0,dome)
 }
}
