import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const read=p=>readFileSync(p,'utf8')
const result=await build({entryPoints:['src/main.js'],loader:{'.mp3':'dataurl'},bundle:true,write:false,minify:true,target:'es2020',legalComments:'inline'})
let css=['style','expansion','controls','city','press','assistant','network','cadastre','welcome'].map(name=>read('src/'+name+'.css')).join('\n')
for(const [f,w,s] of [['barlow',900,'italic'],['inter',500,'normal'],['inter',600,'normal'],['inter',700,'normal'],['inter',800,'normal']]){
 const data=readFileSync('node_modules/@fontsource/'+f+'/files/'+f+'-latin-'+w+'-'+s+'.woff2').toString('base64')
 css+='@font-face{font-family:'+f+';font-weight:'+w+';font-style:'+s+';src:url(data:font/woff2;base64,'+data+') format("woff2")}'
}
const license=['three','@fontsource/barlow','@fontsource/inter'].map(f=>read('node_modules/'+f+'/LICENSE')).join('\n')
writeFileSync('Hyperescala-V4-Mobile.html',read('src/index.html').replace('/*STYLE*/',()=>css).replace('/*CODE*/',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script'))+'\n<!--\n'+license+'\n-->')
