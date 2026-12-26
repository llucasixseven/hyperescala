// Long bends and quiet reaches alternate with short rocky narrows. Each knot
// gives the downstream coordinate, centre line and high-water half-width.
const course=[
 [-124,-21,1.1],[-87,-13,1.8],[-74,-16,1.1],[-59,-7,1.36],
 [-48,-8.38,1.1],[-40,-14,2.04],[-33,-14.6,1.46],[-28,-14,1.02],
 [-22,-16.4,.78],[-18,-19.15,1.22],[-15,-20.6,2.17],[-12,-21.7,1.53],
 [-8,-22.65,.68],[-4,-22.4,.91],[-1.8,-22.06,1.23],[1.6,-21.54,2.02],
 [3.8,-20.54,1.69],[6.7,-18.79,.87],[8.4,-17.68,.79],[11.4,-15.96,1.24],
 [14.9,-13.9,1.02],[18.5,-13.17,.71],[20.7,-13.34,.88],[24,-11.7,1.44],
 [26.4,-10.56,1.94],[29.5,-10.1,1.03],[33,-9.25,.73],[37,-10.65,.99],
 [43,-17.5,1.26],[48,-18.62,2.22],[57,-14,1.72],[76,-9,1.15],[124,-21,1.58]
]
function interpolate(z,column){
 let i=0
 while(i<course.length-2&&course[i+1][0]<z)i++
 const a=course[i],b=course[i+1],length=b[0]-a[0]
 const t=Math.min(1,Math.max(0,(z-a[0])/length))
 const slope=j=>{
  if(!j||j===course.length-1)return 0
  const prev=course[j-1],point=course[j],next=course[j+1]
  const left=(point[column]-prev[column])/(point[0]-prev[0])
  const right=(next[column]-point[column])/(next[0]-point[0])
  return left*right>0?2*left*right/(left+right):0
 }
 return a[column]+(b[column]-a[column])*t*t*(3-2*t)+length*t*(1-t)*((1-t)*slope(i)-t*slope(i+1))
}
// Open up the narrow reaches towards the wooded bank, away from the lots.
export const stream=z=>interpolate(z,1)-5.9+.17*interpolate(z,2)+.058*Math.sin(z*1.43)+.039*Math.sin(z*.81)
export const halfWidth=z=>4.85+1.18*interpolate(z,2)+.049*Math.sin(2.34*z)+.032*Math.cos(z*3.86)
export const bridgeZ=-4,bridgeX=stream(bridgeZ),bridgeHalf=halfWidth(bridgeZ)+1.08
export const bridgeHeight=1.45,approachLength=12.6
function easeDown(d,length){
 const t=Math.min(1,Math.max(0,d/length))
 return 1-t*t*(3-2*t)
}
// Vehicles, pavement and banks share a flat span and smooth approaches.
// The grade ends before the buildable lots on the town side.
export const roadHeight=x=>bridgeHeight*easeDown(Math.abs(x-bridgeX)-bridgeHalf,approachLength)
export const bankHeight=(x,z)=>roadHeight(x)*easeDown(Math.abs(z-bridgeZ)-1.65,18)
export const quayZ=19.1
export const quayX=stream(quayZ)+halfWidth(quayZ)
export const fishingZ=-33.2
export const fishingX=stream(fishingZ)-halfWidth(fishingZ)
export const waterY=level=>-.07-(100-level)*.00458
export const byRiver=(x,z)=>Math.abs(x-stream(z))<halfWidth(z)+.48
// A broad sandy margin on the inside of a bend; steep, stony banks elsewhere.
export const shallows=(side,z)=>Math.max(0,Math.min(1,.28+.58*side*Math.sin(.37*z-1.72)+.32*Math.cos(.73*z)))
