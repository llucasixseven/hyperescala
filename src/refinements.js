// One stem and four specializations per ability. The first two may lead to new tools.
const specialities={
 voz:['Dicção','Sotaques','Expressão','Respiração','Timbre'],
 arte:['Traço','Máscaras','Perspectiva','Paleta','Texturas'],
 logica:['Inferência','Algoritmos','Contexto','Memória','Validação'],
 traducao:['Vocabulário','Gestos','Gírias','Legendas','Dialetos'],
 narrador:['Ritmo','Locução','Diálogos','Pausas','Personagens'],
 editor:['Recorte','Nitidez','Contraste','Retoque','Camadas'],
 video:['Quadros','Enquadramento','Movimento','Transições','Sincronia'],
 codigo:['Sintaxe','Automação','Depuração','Testes','Bibliotecas'],
 busca:['Índice','Explicações','Fontes','Citações','Filtros'],
 libras:['Sinais','Expressão facial','Postura','Soletração','Fluência'],
 radio:['Mixagem','Vinhetas','Entrevistas','Programação','Transmissão'],
 restauro:['Cor','Arranhões','Detalhes','Retratos','Granulação'],
 cinema:['Direção','Roteiro','Montagem','Lentes','Iluminação'],
 agente:['Planejamento','Agenda','Delegação','Revisão','Relatórios'],
 tutor:['Didática','Exercícios','Avaliação','Revisão','Exemplos'],
 texto:['Gramática','Concisão','Estilo','Vocabulário','Pontuação'],
 dados:['Tabelas','Escalas','Tendências','Amostragem','Limpeza'],
 visao:['Contornos','Caracteres','Rastreamento','Foco','Exposição'],
 resumo:['Síntese','Pautas','Citações','Hierarquia','Recortes'],
 redacao:['Estrutura','Narrativa','Coesão','Rascunhos','Reescrita'],
 graficos:['Eixos','Indicadores','Rótulos','Séries','Legendas'],
 previsao:['Projeções','Cenários','Sazonalidade','Tolerância','Calibração'],
 leitura:['Alfabeto','Indexação','Caligrafia','Digitalização','Colunas'],
 objetos:['Regiões','Profundidade','Categorias','Silhuetas','Trajetórias'],
 atas:['Transcrição','Decisões','Prazos','Pessoas','Tarefas'],
 roteiros:['Arcos','Elenco','Planos','Cenas','Diálogos'],
 painel:['Métricas','Painéis ao vivo','Filtros','Alertas','Exportação'],
 simulacao:['Amostras','Hipóteses','Variáveis','Precisão','Experimentos'],
 arquivo:['Metadados','Catálogo','Pesquisa','Preservação','Coleções'],
 mapas:['Relevo','Distâncias','Rotas','Pontos de interesse','Texturas'],
 privacidade:['Máscaras','Permissões','Sessões','Exclusão','Filtros'],
 projetos:['Croquis','Escala','Medição','Geometria','Cotas'],
 ciencia:['Bibliografia','Evidências','Amostras','Hipóteses','Métodos'],
 atendimento:['Saudações','Prioridades','Personalização','Respostas','Retorno'],
 operacoes:['Agenda','Demanda','Distâncias','Prazos','Recursos'],
 design:['Composição','Movimento','Layout','Tipografia','Texturas'],
 anonimato:['Nomes','Preferências','Retratos','Endereços','Metadados'],
 auditoria:['Consultas','Origens','Registros','Relatórios','Histórico'],
 maquete:['Volumes','Réplicas','Câmera','Perspectiva','Materiais'],
 materiais:['Resistência','Amostras','Composição','Descarte','Durabilidade'],
 artigos:['Leitura','Citações','Versões','Periódicos','Autores'],
 clima:['Temperatura','Previsões','Vento','Vazão','Umidade'],
 triagem:['Filas','Reclamações','Prioridades','Incidentes','Categorias'],
 memoria:['Perfil','Histórico','Preferências','Resumo','Prazos'],
 cargas:['Tarefas','Fluxo','Recursos','Picos','Escalonamento'],
 rotas:['Mapas','Expedição','Tempo','Desvios','Trânsito'],
 animacao:['Quadros','Expressão','Ritmo','Passos','Luz'],
 interfaces:['Componentes','Leitores','Grades','Botões','Toques'],
 consentimento:['Aceite','Validade','Revogação','Avisos','Controle'],
 rastreio:['Catálogo','Autoria','Revisões','Datas','Origem'],
 gemeos:['Sincronia','Sensores','Edifícios','Cenários','Ruas'],
 prototipos:['Peças','Moldes','Encaixes','Testes','Ensaios'],
 revisao:['Fontes','Notas','Cálculos','Referências','Comparações'],
 alertas:['Sensores','Extremos','Antecedência','Bairros','Picos'],
 ouvidoria:['Escuta','Encaminhamento','Prazos','Retornos','Resolução'],
 contexto:['Janelas','Segmentos','Retenção','Mensagens','Compressão'],
 despacho:['Tensão','Recarga','Baterias','Inversores','Consumo'],
 entrega:['Coleta','Etapas','Distribuição','Destinos','Confirmação'],
 avatares:['Corpos','Gestos','Olhares','Expressões','Movimento'],
 acessibilidade:['Contraste','Teclado','Voz','Legendas','Navegação']
}
const gains={
 discount:['Custo dos estudos',-.5],speed:['Velocidade de pesquisa',.5],
 throughput:['Processamento',.4],revenue:['Receita base',.5],
 efficiency:['Energia do modelo',-.6],cooling:['Água do modelo',-.6],approval:['Aprovação',1]
}
const tracks=[
 ['speed','revenue','discount','throughput'],
 ['discount','throughput','revenue','speed'],
 ['throughput','speed','discount','revenue'],
 ['cooling','efficiency','cooling','approval'],
 ['efficiency','revenue','cooling','efficiency']
]
export const core={id:'core',label:'Ipê'}
export function createNetwork(abilities){
 const points=[core],successors=new Map()
 for(const tool of abilities){
  const {id,parent,col}=tool
  const fork=successors.get(parent)||0
  successors.set(parent,fork+1)
  points.push({...tool,from:parent==='core'?parent:parent+'-'+(8+4*fork)})
  for(let i=0;i<20;i++){
   const track=Math.floor(i/4),step=i%4
   const stat=tracks[track][step],[effect,value]=gains[stat]
   const label=specialities[id][track]+' '+['I','II','III','IV'][step]
   const from=!i?id:id+'-'+(step?i:4)
   points.push({id:id+'-'+(i+1),from,tool:id,track,step,label,effect,stat,value,
    cost:col*col*(12+4*step+3*track),labs:col,level:col,servers:0})
  }
 }
 return points
}
export function modifiers(s,byId){
 const out={discount:0,speed:0,throughput:0,revenue:0,efficiency:0,cooling:0,approval:0}
 for(const id of s.upgrades||[]){
  const n=byId.get(id)
  if(n?.stat)out[n.stat]+=n.value
 }
 // Every optimization still saves resources on a large model, with
 // diminishing returns beyond 50% so consumption can never turn negative.
 for(const stat of ['efficiency','cooling','discount']){
  if(out[stat]<-50)out[stat]=-100+50*Math.exp((out[stat]+50)/50)
 }
 return out
}
export const owned=(s,n)=>n===core||(n.tool?s.upgrades:s.nodes).includes(n.id)
