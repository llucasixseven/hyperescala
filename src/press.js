import {approval,weather} from './systems.js'

// One issue per milestone. A sudden drop only prints the most severe threshold.
export function headlines(s){
 if(s.end||s.crisis)return
 const {temp,day}=weather(s.time),pop=approval(s)
 const issues=s.issues??=[]
 function print(kind,value){
  issues.unshift({kind,value,day,publishedAt:s.time,unread:true})
 }
 if(temp>42&&!issues.some(a=>!a.demo&&a.kind==='heat'&&a.value>=temp))print('heat',temp)
 for(const [kind,current,limits] of [['planet',s.planet,[10,25,50,75]],['public',pop,[10,25,40]]]){
  const threshold=limits.find(n=>current<=n)
  if(threshold!==undefined&&!issues.some(a=>!a.demo&&a.kind===kind&&a.value<=threshold))print(kind,threshold)
 }
}
export function article({kind,value}){
 if(kind==='heat')return {
  section:'Clima',title:'Até a sombra pediu sombra',metric:value+' °C',legend:'Recorde da década',
  lead:'O termômetro do Ipê bateu a maior marca dos últimos dez anos. Na praça, a fila do picolé já dobra a esquina.',
  story:'Na Boa Vista, as fileiras de milho estão perdendo a cor. No rio, o pessoal recolheu as boias e os pescadores voltaram com o balde vazio.',
  tip:'A onda de calor aumenta o gasto de água e acelera o aquecimento dos servidores.'}
 if(kind==='public')return {
  section:'Voz das ruas',title:value<=10?'O vale perdeu a paciência':value<=25?'Quem ainda bate palmas?':'Panelaço ganha a cidade',metric:(100-value)+'%',legend:'Rejeição recorde',
  lead:'A aprovação do campus caiu para '+value+'% ou menos. Até a banda da praça trocou os instrumentos por panelas.',
  story:'Na fila do mercado, os vizinhos somam as contas de luz e de água. O pessoal do bairro diz que uma noite sem o ronco das máquinas já seria motivo para festa.',
  tip:'Reveja o consumo, as fontes de energia e o isolamento dos prédios perto das casas.'}
 return {
  section:'Meio ambiente',title:value===75?'O verde perdeu um quarto':value===50?'Só resta meio planeta':value===25?'O último quarto de verde':'O vale pede ar',metric:value+'%',legend:'Saúde do planeta',
  lead:'A saúde do planeta chegou a '+value+'%. No Vale do Ipê, a fumaça virou assunto até no boletim do tempo.',
  story:'A turma do passeio de domingo levou binóculos para procurar o azul do céu. O bairro agora quer saber quanto verde ainda vai sobrar depois da próxima expansão.',
  tip:'Trocar térmicas por energia solar reduz a poluição. Se o índice zerar, a partida termina.'}
}
