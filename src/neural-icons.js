import {CanvasTexture} from 'three'
import {badge} from './assistant.js'
const icons={
 voz:'M3 10v4m4-9v14m5-17v20M17 6v12m4-8v4',
 arte:'M3 4h18v16H3zM3 17l6-7 5 5 2-3 5 5M16 8h.1',
 logica:'M12 3v18M8 6a3 3 0 0 1 4-3 3 3 0 0 1 5 3q9 5 2 10-1 8-7 4-6 4-7-4-7-6 3-10M5 16l3-2m11 2-3-2M8 6v3m9-3v3',
 traducao:'M2 6h12M8 3v3m4 0Q9 15 3 17m2-7 5 5m2 6 5-12 5 12m-8-4h6',
 narrador:'M5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8M9 5a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0z',
 editor:'M4 16 17 3l4 4L8 20H4zM14 6l4 4M13 20h8',
 video:'M2 6h13v12H2zM15 10l7-4v12l-7-4',
 codigo:'M7 6l-5 6 5 6m10-12 5 6-5 6M14 4l-4 16',
 busca:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
 libras:'M5 13V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v9l3-3q4-2 1 4l-5 6H8L2 14q-1-4 3-1',
 radio:'M3 8h18v12H3zM4 8l14-6M6 12h4m-4 4h2m6-2a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 restauro:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5m9-10q0 6 6 6-6 0-6 6 0-6-6-6 6 0 6-6z',
 cinema:'M3 9h18v11H3zM4 9 3 5l17-3 1 4zM7 5l3 3m3-4 3 3',
 agente:'M3 8h18v12H3zM12 3v5m-3-5h6M8 13h1m6 0h1m-6 4h4',
 tutor:'M1 9l11-6 11 6-11 6zM5 12v6q7 4 14 0v-6M22 10v8',
 texto:'M4 7V4H20V7M12 4V20M8 20H16',
 dados:'M4 6C4 1 20 1 20 6S4 11 4 6V18C4 23 20 23 20 18V6M4 12C4 17 20 17 20 12',
 visao:'M1 12Q12 -4 23 12Q12 28 1 12M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
 resumo:'M4 6H20M4 12H16M4 18H12M17 15L20 18L17 21',
 redacao:'M4 5H12M4 10H8M4 20L5 15L17 3L21 7L9 19ZM14 6L18 10',
 graficos:'M4 3V21H21M9 16V10M14 16V5M19 16V8',
 previsao:'M5 10a5 5 0 0 1 10-2M17 6L20 3M2 5L4 7M12 1V3M6 20C0 20 0 12 7 12C9 5 20 8 19 13C24 13 24 20 18 20Z',
 leitura:'M3 8V3H8M16 3H21V8M21 16V21H16M8 21H3V16M7 9H17M7 13H17M7 17H13',
 objetos:'M3 7L12 2L21 7V17L12 22L3 17ZM3 7L12 12L21 7M12 12V22',
 atas:'M8 5H4V21H20V5H16M8 3H16V7H8ZM8 14L11 17L17 11',
 roteiros:'M3 4H15V16H3ZM8 8L11 10L8 12ZM19 8H21V20H7',
 painel:'M3 3H10V11H3ZM14 3H21V7H14ZM3 15H10V21H3ZM14 11H21V21H14Z',
 simulacao:'M9 3H15M10 3V10L4 19Q3 21 6 21H18Q21 21 20 19L14 10V3M7 15H17',
 arquivo:'M2 5H10L13 8H22V20H2ZM2 11H22',
 mapas:'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22',
 privacidade:'M12 2L21 5V11Q21 18 12 22Q3 18 3 11V5ZM8 11L11 14L16 8',
 projetos:'M3 3H21V21H3ZM3 10H10V3M15 16H21M10 21V15H6',
 ciencia:'M8 3H16M10 3V10L4 18Q3 21 6 21H18Q21 21 20 18L14 10V3M8 14H16M11 17H12',
 atendimento:'M3 14V11A9 9 0 0 1 21 11V15M3 11H7V17H3ZM21 11H17V17H21Q21 21 12 21',
 operacoes:'M3 6H21M3 12H21M3 18H21M7 3V9M17 9V15M10 15V21',
 design:'M4 20L8 9L18 4L21 8L15 17ZM4 20L12 13M14 12A1 1 0 1 0 12 12A1 1 0 1 0 14 12',
 anonimato:'M2 7Q12 11 22 7Q21 22 12 15Q3 22 2 7ZM7 12H9M15 12H17',
 auditoria:'M12 20A8 8 0 1 0 4 12A8 8 0 0 0 12 20M9 11L12 14L16 9M18 18L22 22',
 maquete:'M12 2L21 7V17L12 22L3 17V7ZM12 22V12L3 7M12 12L21 7',
 materiais:'M2 8L12 3L22 8L12 13ZM2 12L12 17L22 12M2 16L12 21L22 16',
 artigos:'M3 3H10L12 5L14 3H21V19H14L12 21L10 19H3ZM12 5V21M6 8H9M15 8H18M6 12H9',
 clima:'M5 15A3 3 0 1 1 8 9A6 6 0 0 1 19 11A3 3 0 0 1 19 17H15M3 19H11M5 15H13',
 triagem:'M2 4H22L15 12V18L9 21V12ZM8 8H16',
 memoria:'M4 6Q4 3 8 3H20V17H10L4 21ZM8 8H16M8 12H13',
 cargas:'M4 4H20V11H4ZM4 14H20V21H4ZM7 7H9M7 17H9',
 rotas:'M6 3A3 3 0 1 0 6 9A3 3 0 0 0 6 3M9 6H18Q24 12 17 12H7Q0 12 6 18H20M16 15L20 18L16 21',
 animacao:'M8 4L21 12L8 20ZM3 4V20',
 interfaces:'M2 3H22V20H2ZM2 8H22M9 8V20M5 5H6',
 consentimento:'M4 3H20V21H4ZM8 12L11 15L17 8',
 rastreio:'M3 3H9V9H3ZM15 15H21V21H15ZM9 6H18V10M14 6L18 10L22 6M15 18H6V14',
 gemeos:'M2 4H14V16H2ZM10 8H22V20H10ZM6 8V12',
 prototipos:'M4 20L13 2L21 20ZM8 12H17M13 2V20',
 revisao:'M15 3H4V21H20V14M9 11L12 14L22 3M8 6H11',
 alertas:'M4 17Q6 15 6 9A6 6 0 0 1 18 9Q18 15 20 17ZM10 21H14M12 7V11',
 ouvidoria:'M5 9A7 7 0 0 1 19 9C19 14 14 14 14 18Q13 23 8 20M9 9A3 3 0 0 1 15 9Q15 12 12 12V15',
 contexto:'M2 3H17V14H9L5 18V14H2ZM17 7H22V18H19V22L14 18H12M6 8H13',
 despacho:'M3 6H19V10M19 14V18H3V6M22 10V14M13 3L8 13H14L11 21',
 entrega:'M2 5H14V17H2ZM14 9H19L22 13V17H14M5 17V20H8V17M16 17V20H19V17',
 avatares:'M12 13A5 5 0 1 0 12 3A5 5 0 0 0 12 13M3 21Q12 8 21 21ZM10 8H10.2M14 8H14.2',
 acessibilidade:'M12 2A2 2 0 1 0 12 6A2 2 0 0 0 12 2M3 8L12 10L21 8M12 10V14L7 22M12 14L17 22',
 speed:'M12 5a8 8 0 1 0 .01 0M12 9V13L16 15M9 2H15',
 throughput:'M3 17L9 12L3 7M12 17L18 12L12 7',
 efficiency:'M14 2L4 14H11L10 22L20 9H13Z',
 cooling:'M12 2Q4 11 5 15A7 7 0 0 0 19 15Q20 11 12 2M9 15Q9 18 12 18',
 discount:'M6 18L18 6M4 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M14 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
 revenue:'M18 6C12 1 5 5 6 9S18 10 18 15S11 22 6 18M12 2V22',
 approval:'M12 21L3 12C-2 3 9 1 12 8C15 1 26 3 21 12Z'
}

// Rasterize once per scene. Only the glass shader reads these glyphs.
export function iconAtlas(){
 const ids=['core',...Object.keys(icons)],size=128
 const image=document.createElement('canvas')
 image.width=8*size;image.height=16*size
 const ctx=image.getContext('2d')
 ctx.fillStyle=ctx.strokeStyle='white';ctx.lineCap='round';ctx.lineJoin='round'
 ids.forEach((id,i)=>{
  ctx.save()
  ctx.translate((i%8+.5)*size,(Math.floor(i/8)+.5)*size)
  const box=id==='core'?32:24
  ctx.scale(size/box*.86,size/box*.86)
  ctx.translate(-box/2,-box/2)
  if(i===0){
   const [body,eyes]=[...badge.matchAll(/ d="([^"]+)"/g)].map(m=>new Path2D(m[1]))
   ctx.fill(body)
   if(eyes){
    ctx.globalCompositeOperation='destination-out'
    ctx.lineWidth=3.5;ctx.stroke(eyes)
   }
  }else{
   ctx.lineWidth=2.2
   ctx.stroke(new Path2D(icons[id]))
  }
  ctx.restore()
 })
 const texture=new CanvasTexture(image)
 texture.flipY=false
 return {texture,index:n=>ids.indexOf(n.stat||n.id)}
}
