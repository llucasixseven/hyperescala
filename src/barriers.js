import {districts,cleared,key} from './land.js'
import {level,specs} from './systems.js'

// A segment is identified by its midpoint. Only its normal axis is half-integral.
// This gives adjoining cells the same address for their shared boundary.
export function edgeRotation(x){
 return Number.isInteger(x)?0:1
}
export function isEdge(x,z){
 return Number.isFinite(x)&&Number.isFinite(z)&&Number.isInteger(2*x)&&Number.isInteger(2*z)&&Number.isInteger(x)!==Number.isInteger(z)
}
export function snapEdge(x,z){
 const i=Math.round(x)||0,j=Math.round(z)||0
 return Math.abs(x-i)>Math.abs(z-j)?{x:Math.floor(x)+.5,z:j}:{x:i,z:Math.floor(z)+.5}
}
export function usableEdge(s,x,z){
 if(!isEdge(x,z))return false
 return cleared(s,districts[key(Math.floor(x),Math.floor(z))])||
  cleared(s,districts[key(Math.ceil(x),Math.ceil(z))])
}
export function sides(x,z){
 return [{x:x-.5,z},{x:x+.5,z},{x,z:z-.5},{x,z:z+.5}]
}
export function restoreBarriers(s){
 for(const [k,t] of Object.entries(s.tiles)){
  if(t.t!==8)continue
  t.hp??=specs(8,level(t)).hp
  if(isEdge(t.x,t.z))continue
  delete s.tiles[k]
  for(const {x,z} of sides(t.x,t.z)){
   const id=key(x,z),prior=s.tiles[id]
   if(!prior||t.level>prior.level||t.level===prior.level&&t.until>prior.until)
    s.tiles[id]={...t,x,z,rotation:edgeRotation(x)}
  }
 }
 return s
}
