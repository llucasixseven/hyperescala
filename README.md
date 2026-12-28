# Hyperescala V4 • O modelo Ipê

[Jogar no navegador](https://hyperescala-vale.workspace-de-3281.chatgpt.site/) · [Modo leve](https://hyperescala-vale.workspace-de-3281.chatgpt.site/?leve=1)

Construa datacenters e laboratórios, escolha os atributos do modelo Ipê e decida como dividir energia entre o vale e as baterias. A população reage ao barulho, às cobranças e ao consumo de água e eletricidade.

## Tela inicial e modo de testes

Escolha **Nova partida** para começar a campanha. **Continuar** retoma a partida em memória ou, ao reabrir o jogo, o último salvamento do navegador. Volte à tela inicial em **Esc → Tela inicial** ou **Celular → Ajustes → Tela inicial**. Salve antes de fechar a aba.

O **Modo de testes** começa no nível 15 com $1 bilhão e um edifício de cada tipo. O botão **Testes** ao lado do celular permite trocar o clima e a hora, acelerar o tempo, visitar os interiores, alterar o nível do rio e simular manifestações, crises e brechas no gradil. Com **Acesso livre**, construa sem limite de quantidade, compre lotes distantes e ative ramos da rede de uma vez. Toque novamente para testar as regras normais. A simulação de testes é temporária e mantém a campanha separada.

Para rever a animação do jornal, abra **Testes → Jornal · edição extra**, escolha a manchete e toque em **Entregar jornal**. A edição de demonstração pode ser repetida e guardada com **Ler mais tarde**. Ela não altera os índices da partida. Em **Testes → Câmera**, há atalhos para os portões e os pontos de interesse da cidade.

## Pipê e o tutorial

Pipê é o mascote do modelo de IA. Na primeira campanha, ele voa até cada controle com o balão de fala. Os fragmentos de luz se esticam durante o percurso pelas nove etapas. O relógio fica parado durante o tutorial. Avance com **Próximo**, tocando no destaque ou com a seta direita. **Pular tutorial** e **Esc** encerram a apresentação.

Em **Celular → Ajustes**, escolha Fluxo, Brasa, Aurora ou Pólen. A aparência inicial é Fluxo. Abra **Ver tutorial** e arraste a luz com o dedo ou o mouse. As peças seguem o núcleo com atrasos diferentes, formam uma cauda nas curvas e voltam a se reunir quando você solta. A opção de movimento reduzido do sistema mantém a luz estática. Toque em **Ver robôs** para usar Broto, Florada, Gota ou Órbita. A escolha vale para o tutorial, os avisos e o símbolo do modelo. É possível desligar a voz e as dicas separadamente.

O áudio começa com a primeira interação. A trilha instrumental **Tarde no Vale** dura dois minutos e se repete. Em **Ajustes → Som**, regule música, ambiente e interface separadamente ou deixe o volume em zero para silenciar cada canal. O navegador guarda os volumes e a aparência escolhida, mesmo em uma nova partida.

Aproxime a câmera do rio, da cachoeira, das calçadas, dos carros ou de uma marcha para ouvir o local. Cada veículo, pedestre e vaca tem uma posição sonora própria. As conversas usam sílabas eletrônicas agudas, com pausas e vozes diferentes. Nas marchas, mais vozes se juntam. Quem anda só pode assobiar ou usar fones, que deixam escapar um pouco da trilha abafada. O motor muda quando o carro para. A praia e o cais ficam mais silenciosos quando os visitantes vão embora. O jogo prioriza as 24 fontes locais mais audíveis. Abrir um painel reduz a música e silencia o ambiente. Trocar de aba suspende o áudio.

## Modelo de IA

Arraste a rede para girar e use a roda do mouse ou dois dedos para aproximar. Selecione um ponto para ver os efeitos e toque nos requisitos em vermelho para resolver o que falta. A teia abre perto do núcleo. Afaste a câmera para ver a esfera completa, com 12 ramos, 60 ferramentas e 1.200 ajustes. Selecione um ponto para aproximá-lo e gire a rede mantendo a seleção em foco. Cada estudo libera uma ferramenta. Os ajustes menores usam o caixa e exigem laboratórios, preservando o estudo disponível.

Os ícones ficam dentro de esferas translúcidas. Quando duas esferas se alinham, o toque seleciona a mais próxima. A ficha abre à esquerda. No canto superior direito, cada cor mostra os pontos ativos e o total da área, incluindo ferramentas e aperfeiçoamentos. Cada conexão começa cinza. Quando o pulso chega ao neurônio, os filamentos brotam de volta pelo ramo e continuam ondulando. A opção de reduzir movimento do sistema torna a ativação imediata. Resumo aumenta a cota diária em 300 tokens, Previsão mostra o clima de depois de amanhã no celular e Simulação acrescenta 10% à velocidade dos estudos.

Toque no Pipê no centro da rede para avançar de nível. Um toque no fundo fecha a ficha e outro volta ao vale. Use **Voltar** no canto superior esquerdo ou **Esc** para voltar ao vale.

## Terrenos

Abra **Terrenos** para ver a cidade de cima. Arraste a planta, use a roda ou faça uma pinça para mudar a escala. Toque em um lote para centralizá-lo e em **Consultar terreno** para abrir a ficha. As gotas indicam fontes de água. Toque em uma delas para ver o caminho desde a área liberada. Afaste a câmera para recuperar a visão geral. Selecione o campus para reparar ou reforçar o gradil automático.

## Executar localmente

Com Node.js 24 e npm, execute na raiz do projeto

```sh
npm ci
npm test
npm run build
```

Abra o arquivo gerado `Hyperescala-V4-Mobile.html` em um navegador com WebGL 2. O arquivo inclui o jogo e suas dependências. Para testar no celular, use o link acima. O site publicado é atualizado separadamente.

As novidades estão no HTML local. Os painéis, a loja e o modo de mover pausam a simulação. O jogo funciona em modo paisagem no celular e no computador.

## Loja e níveis do vale

Toque no ícone verde no canto inferior esquerdo. A vitrine fica em uma única linha. Deslize para os lados ou use as setas para percorrê-la. O contador em cada item mostra a quantidade construída e o limite atual, incluindo os prédios iniciais e os datacenters em terrenos residenciais. O cadeado indica o nível necessário.

| Construções permitidas | 1 · Garagem | 2 · Startup | 3 · Big Tech | 4 · Império | 5 · Polo digital |
| --- | --- | --- | --- | --- | --- |
| Datacenter | 2 | 4 | 6 | 9 | 14 |
| Laboratório | 1 | 2 | 3 | 4 | 5 |
| Térmica | 2 | 3 | 4 | 6 | 8 |
| Ar frio | 1 | 2 | 3 | 4 | 6 |
| Solar | — | 4 | 7 | 10 | 14 |
| Bateria | — | 1 | 2 | 4 | 6 |
| Marketing e guarita, cada tipo | — | — | 1 | 2 | 3 |

A tabela mostra os cinco primeiros níveis. Os limites continuam aumentando até a AGI, que encerra a partida. O nível de cada prédio é independente do nível do vale.

## Primeiro estudo

1. Construa um **Laboratório** por $180 mil e mais um **Datacenter** por $100 mil. Toque em **Modelo de IA** no rodapé e selecione uma das doze esferas ligadas ao centro. Toque em **Estudo** e confirme o investimento de $120 mil.
2. Aguarde 12 segundos de simulação com energia suficiente. Cada laboratório exigido pelo estudo consome 2 MW e 0,0008 ponto de água por segundo durante o processamento em condições normais. A falta de energia desacelera o estudo. Sem servidores ativos ou sem laboratórios qualificados, ele pausa e mantém o progresso.
3. Quando a barra dentro do botão verde encher, abra **Modelo de IA** e escolha um ponto disponível. Compare os efeitos e toque em **Melhorar**. Cada estudo libera uma escolha permanente. Os ramos iniciais são Voz, Dados, Imagem, Escrita, Lógica, Visão, Privacidade, Projetos, Ciência, Atendimento, Operações e Design.
4. Toque no Pipê no centro. Com uma ferramenta, dois datacenters e $350 mil, avance para Startup. A campanha tem 15 avanços até AGI. O núcleo mostra quantas ferramentas, datacenters e recursos financeiros o próximo avanço exige. Os três últimos avanços exigem 20, 23 e 27 datacenters. Para chegar à AGI, reúna 36 das 60 ferramentas e $120 mi.

| Estudo | Laboratórios qualificados | Nível mínimo de cada um |
| --- | --- | --- |
| 1º | 1 | 1 |
| 2º | 2 | 1 |
| 3º ao 7º | 2 | 2 |
| 8º ao 11º | 3 | 2 |
| 12º ao 19º | 3 | 3 |
| 20º ao 60º | 4 | 3 |

Os três primeiros estudos funcionam com qualquer datacenter ativo. O quarto exige três servidores ativos de nível 2. A partir do 14º, esses servidores precisam ser de nível 3. Do 33º ao 60º estudo a exigência permanece em 14 datacenters de nível 3. Se faltarem servidores ou laboratórios qualificados durante a pesquisa, o progresso fica guardado até a equipe recuperar a capacidade. A duração sobe de 12 s a 370 s com a rede em plena carga. Os atributos somam percentuais à receita e alteram a aprovação, a demanda elétrica e a retirada de água. O modelo começa com mensalidade de $20. Reajustes e cobranças em créditos já estão refletidos no percentual de receita de cada ponto.

## Melhorias e baterias

Segure um prédio e arraste-o, ou toque uma vez e escolha **Mover**. Com a ferramenta ativa, use **R**, o botão direito do mouse ou as setas do rodapé para girar em passos de 90°. Confirme ou cancele. A mudança é gratuita e mantém o nível, o isolamento e os prazos de manutenção. O bônus de fibra depende do terreno.

Abra **Melhorar** ou **Detalhes** para observar o trabalho dentro do edifício. A câmera percorre o ambiente em perspectiva e a cena continua animada com a partida pausada. Na guarita, os monitores mostram o campus no instante da visita. Em telas estreitas na vertical, a cena aparece acima da ficha.

Escolha **Melhorar** para comparar a aparência e os atributos atuais com os do próximo nível. O botão verde informa o preço e confirma a compra. O painel permanece aberto com o saldo atualizado e os novos atributos. É possível fazer outra melhoria na mesma janela. No nível máximo, use o × para sair. Melhorar para o nível 2 custa 80% do valor de construção. Passar para o nível 3 custa 160%. A demolição remove as melhorias daquele lote.

| Construção | Nível 1 | Nível 2 | Nível 3 |
| --- | --- | --- | --- |
| Datacenter | 1 PF, 3 MW | 1,5 PF, 4 MW | 2 PF, 5 MW |
| Térmica | 9 MW, −3 de aprovação | 13 MW, −5 | 17 MW, −7 |
| Solar | 5 MW, +4 de aprovação | 8 MW, +6 | 11 MW, +8 |
| Ar frio | 3 servidores, 2 MW | 5 servidores, 3 MW | 7 servidores, 4 MW |
| Marketing | −0,15 revolta/s | −0,20/s e 10% de desconto | −0,25/s e 20% de desconto |
| Bateria | 120 MJ, 6 MW | 200 MJ, 9 MW | 280 MJ, 12 MW |
| Laboratório | Estudos de nível 1 | Estudos até o nível 2 | Todos os estudos |

A térmica custa $80 mil e está disponível desde o início. A solar custa $220 mil, gera menos energia e melhora a aprovação sem a poluição da térmica. Os painéis solares e as baterias ficam disponíveis no nível 2.

Construa uma bateria por $150 mil e abra **Celular → Índices → Energia**. O controle define quanto da geração vai para as baterias, respeitando a capacidade e a potência máxima. Cada MW reservado por um segundo acrescenta 1 MJ. Confira a prévia e toque em **Aplicar distribuição**.

- **Pico e OC** guarda energia fora do pico e cobre déficits das 18h às 22h ou ao usar overclock. Começa com 30% para a reserva.
- **Usar agora** suspende a carga e cobre déficits em qualquer horário.
- **Guardar** prioriza a fração escolhida até a reserva encher, inclusive no pico. As máquinas podem perder rendimento.

Quando a reserva acaba, o overclock desliga se a geração for insuficiente. A barra amarela sob Energia mostra a carga total. Demolir baterias elimina qualquer carga acima da nova capacidade.

## Celular, clima e opinião pública

O smartphone no canto superior direito vibra na tela e mostra **!** quando chega uma notícia do clima ou uma marcha. A barra inferior do aparelho reúne **Notícias**, **Índices**, **Ajustes** e **Sair**. Os índices de energia, cálculo, planeta, rio e revolta aparecem em uma coluna. O caixa fica sempre visível no mapa. A aba **Notícias** abre **O Correio do Ipê**. Cada dia completo dura quatro minutos. A edição muda à meia-noite e traz fotos do vale, previsão, manifestações, energia, pesca, feira, lavoura, ciência e outros assuntos locais. Acordos com a prefeitura e a demolição do museu também viram notícia. As matérias mudam conforme a situação do vale. O risco acompanha a revolta, a proximidade da próxima marcha e os protestos em curso. A tendência acompanha a variação da revolta.

Depois da previsão, o feed mostra primeiro os acontecimentos mais recentes. Quando a situação muda, a nova matéria substitui a anterior. As notícias comuns saem em até um dia de jogo. Marchas em curso continuam em destaque. A recuperação da pesca, do cais e da lavoura também rende notícia.

Uma **edição extra** pausa o jogo quando a saúde do planeta cai para 75%, 50%, 25% ou 10%, quando a aprovação atinge 40%, 25% ou 10%, ou quando o calor supera o recorde de 42 °C da década. Cada marco aparece uma vez por partida. **Ler mais tarde** guarda a foto e a edição no topo do feed por até três dias de jogo. As edições lidas aparecem no fim do feed até completar um dia da publicação.

O clima segue um ciclo de oito dias. Ondas de calor aceleram o aquecimento em 50% e aumentam o consumo de água em 35%. A seca aumenta o consumo em 20% e retira mais 0,009 ponto do rio por segundo. A chuva devolve 0,018 ponto por segundo. Toque em **Rio** para ver o saldo, a temperatura da água e a presença de banhistas. Use **Ver o poço do campus** para ir à margem.

Há três pontos de banho. Os moradores do píer saem quando o nível chega a 68% ou a água atinge 27,5 °C. Perto da fazenda, os limites são 56% e 29 °C. O poço do campus esvazia por último, a 45% ou 30 °C. A temperatura simulada aumenta com o calor, o overclock e a queda do nível. Os moradores voltam quando o rio se recupera.

Em **Celular → Índices → Rio**, use **Ver ponte e mercado** para acompanhar o tráfego na ponte suspensa e a feira junto ao campus. Os barcos de passeio, a feira e as canoas saem nessa ordem, à medida que os pontos de banho fecham.

**Clube de pesca** mostra como está o píer. O primeiro alerta acontece com 65% de água ou 28 °C e custa 3 pontos de aprovação e 0,012 ponto de revolta por segundo. A pesca para com 40% de água ou 30 °C, dobrando os dois efeitos até a recuperação do rio.

**Marketing** fica no celular, no indicador Revolta e no próprio escritório. Para lançar uma campanha, construa pelo menos um escritório. O melhor escritório define o desconto no lançamento. A empresa absorve o custo inicial, a receita cedida e a demanda adicional. A barra verde sob Revolta acompanha o tempo restante.

| Campanha | Custo inicial | Duração | Aprovação | Receita |
| --- | --- | --- | --- | --- |
| Redefinir limites | $55 mil | 18 s | +8 | −10% |
| Dobro de tokens | $100 mil | 30 s | +15 | −20% |
| Ferramentas grátis | $85 mil | 25 s | +12 | −25% e suspensão da receita por créditos |
| Primeiro uso | $45 mil | 20 s | +6 | −8% |

A cota representativa de cada conta é de 1.200 tokens por dia. Ela se renova à meia-noite. Esgotá-la reduz a aprovação em 5 pontos. Redefinir limites zera o contador. Dobro de tokens dobra a cota e o ritmo de uso durante a oferta. A promoção de primeiro uso representa o custo médio das sessões gratuitas. Uma campanha por vez pode ficar ativa.

A aprovação combina a resposta aos atributos, as fontes de energia, a campanha em curso, a revolta e a cota. Os atributos e as ofertas também afetam a satisfação no bairro. A pressão das manifestações cresce conforme a eletricidade usada, a carga das baterias e o consumo de água. Toque em **Revolta** para consultar a contribuição desses gastos.

## Cidade, água e gradil

O datacenter e a térmica começam em um campus rural de 16 × 10 espaços. Dos 160 espaços, dois têm edifícios e três formam o caminho inicial. Restam 155 espaços livres para construir. Uma faixa de mata separa o campus dos bairros. A prefeitura fica no centro urbano, mais de 40 espaços a leste do datacenter. Cada lote residencial ou comercial tem de 16 a 42 espaços.

Do outro lado da estrada fica a Fazenda Boa Vista. A propriedade de 21 × 14 espaços reúne casa, celeiro, silos, seis talhões e pasto. Os campos secam em ritmos diferentes com o calor e a redução da vazão. Cada vaca escolhe onde pastar e desvia dos obstáculos. Ao entardecer o fazendeiro chama as cinco vacas para as baias do estábulo. De manhã ele volta para soltá-las. Em **Testes**, use **Recolher vacas** e **Soltar vacas** para acompanhar esses momentos. Toque na propriedade para ver os seis campos e o preço do terreno. Para retornar à área inicial, toque em **Terrenos → Campus → Ver no vale**.

O mapa tem 4.663 espaços em 137 propriedades. A fazenda e os espaços comunitários podem ser comprados. A prefeitura permanece como sede dos acordos municipais. O campus já vem cercado por 52 trechos de gradil.

Os carros saem das garagens, usam vagas reservadas nos comércios e voltam para casa. Os cruzamentos têm fases para cada sentido de trânsito e para a travessia de pedestres. Há moradores que vão à pista de skate, descansam nos bancos, fazem piqueniques ou alimentam os passarinhos. Os turistas deixam o carro no hotel ou no camping e seguem por caminhos separados até a porta. Na volta, cada um retorna à sua vaga. Na saída sul, os carros sobem a serra pelas curvas da estrada.

As duas correntezas seguem as curvas dos rios. No alto da serra, a água corre mais depressa e acelera perto da queda. Os lagos menores têm margens próprias. Procure as garças, a barragem de pedra e o mirante de madeira junto ao museu.

Passe o mouse sobre uma propriedade negociável ou espaço público, como as pistas de skate, para ver o contorno branco do lote. Toque em uma casa, comércio ou área de mata para abrir a proposta com uma imagem do terreno. Uma compra libera toda a propriedade após a obra e a licença. Cada nova compra precisa ter um vizinho já liberado. A rede pode atravessar ruas e o passeio arborizado. A planta e a vista 3/4 mostram um aviso vermelho se faltar acesso. Nesse caso o botão de compra aparece em cinza com o preço. Os nove imóveis com histórias de família mantêm a negociação e as regras de licenciamento do bairro.

A barra de obra fica presa ao lote. De perto, ela mostra a etapa e o tempo restante. Conforme a câmera se afasta, o indicador passa a mostrar apenas os segundos, depois uma barra pequena e some na vista geral. Toque na barra ou no terreno para ver o percentual, o tempo restante e a etapa atual. O relógio pausa enquanto o painel está aberto. Nas casas de família, o tempo estimado depende da satisfação no bairro.

- Uma área de mata leva quatro segundos para limpar. As máquinas florestais derrubam as árvores em sequência, deixando tocos e marcas no solo.
- As escavadeiras trabalham nas casas, o rompedor hidráulico nos comércios e o guindaste no museu. Tratores limpam os campos e os espaços públicos. A obra usa a vegetação, os edifícios e os objetos da própria propriedade.
- A desocupação leva oito segundos nas casas e catorze nos comércios. As pessoas saem pela porta e os carros liberam as vagas. Se a saída estiver congestionada, o prazo aguarda o último veículo. Depois entram as máquinas.
- Uma casa comum leva seis segundos para demolir. A compra inclui a mudança e acrescenta dois pontos de revolta. Demolir um comércio acrescenta cinco. A licença leva mais quatro segundos em lotes comuns, dez nas margens e vinte no museu.
- Abra **Terrenos** e selecione a Lagoa Azul, o Lago das Garças ou a Represa do Cedro. O mapa destaca um caminho curto e o botão **Próximo lote** abre a compra ou negociação. Você também pode abrir um caminho próprio.
- Compare os dois caminhos até a Lagoa Azul no início da partida. A rota direta atravessa o Museu da Lagoa e custa $13,131 mi em quatro lotes. A perda do acervo local acrescenta 22 pontos de revolta. O desvio preserva o museu e custa $6,695 mi por cinco lotes.
- Toque na prefeitura ou abra **Terrenos → Prefeitura**. Um suborno de $250 mil aumenta a revolta em seis pontos. Por 180 segundos, as compras diretas custam 25% a menos, as multas caem 60% e o tempo de licença dessas compras é zerado. As famílias ainda negociam o valor e a prefeitura libera as licenças residenciais em seis segundos.
- Nesses três lagos a rede se conecta assim que a obra na margem termina. Cada um contém 100 pontos de reserva. Quando o rio chega a 50%, a rede usa as reservas conectadas em sequência até o fim. A chuva repõe o rio.
- Em **Terrenos → Lago da Serra → Ver cachoeira**, conheça o parque ao norte. Acima da queda, o rio segue até uma nascente entre as pedras. A trilha parte do portal do lago, acompanha a margem e sobe pelas curvas do vale até o mirante. No início da partida o caminho sugerido exige a compra e a limpeza de sete lotes. Ao liberar a entrada, escolha **Avaliar captação** para decidir se quer instalar a bomba de $1,8 mi. É possível preservar o lago e voltar a decidir mais tarde.
- A instalação é permanente e oferece 500 pontos de reserva. Ela acrescenta 25 pontos de revolta, desconta 12 pontos de aprovação além do efeito da revolta e antecipa o próximo protesto. Durante a retirada de água do parque, a revolta ganha mais 0,04 ponto por segundo.
- A compra de cada lote estende o gradil sem custo e remove as divisórias internas. As brechas existentes nas bordas que permanecem continuam abertas. Use **Terrenos → Campus** para reparar os danos ou reforçar o perímetro. Após a limpeza, o lote recebe o gramado do campus. A grade de construção só aparece ao construir ou mover um prédio.
- Cada marcha danifica o trecho que atingiu. Marchas pequenas causam um ou dois pontos de dano por segundo e grandes causam seis. O grupo segue em frente se o trecho ceder. Os níveis 1, 3, 6, 10 e 13 do vale liberam gradis com resistência de 22, 48, 84, 135 e 200 pontos por trecho.

## Acessos do campus

Toque no gramado livre do campus ou abra **Terrenos → Campus → Caminhos e gradil**.

- **Editar caminhos** permite colocar ou apagar trechos com um toque. Confirme no símbolo de verificação. O caminho se conecta a prédios encostados. Para construir ou mover outro prédio sobre o traçado, remova o trecho antes. É possível jogar sem caminhos.
- **Mover entrada** reposiciona o acesso principal, sua guarita e o trecho inicial de até três espaços. As extensões desenhadas à mão ficam no lugar.
- Um caminho que encosta no gradil cria um portão automático. Toque no portão e escolha **Adicionar guarita** ou use **Loja → Guarita** e toque em um ponto livre da borda para criar outro acesso já equipado. A cabine fica junto à passagem. Os funcionários entram e saem em turnos, sem ocupar a passagem entre as trocas. Cada portão recebe uma única guarita.

## Manifestações e guaritas

Ao carregar um salvamento com barreiras manuais, o jogo devolve o valor desses trechos e de suas melhorias. O isolamento acústico individual continua disponível.

Grupos de 3 a 6 pessoas se reúnem diante de um portão. Grupos de 8 a 14 pessoas se estendem para as laterais. Cada portão recebe um grupo de cada vez. Uma nova marcha busca outra entrada livre e, se todas estiverem ocupadas, tenta de novo após cinco segundos. Se todos os acessos forem removidos, as marchas podem vir de qualquer lado do perímetro. A faixa **Desvio** identifica um grupo a caminho de uma brecha. Quando o portão cede, a fila do centro passa primeiro e quem está nas laterais se aproxima pela calçada. A marcha procura passagens livres, recalcula a rota se uma brecha abrir ou fechar e só força um trecho se precisar romper uma cerca para chegar ao servidor. A faixa **Retida** mostra o tempo estimado até o rompimento. Se outro grupo pressionar o mesmo trecho, a resistência cai mais rápido.

A **guarita** custa $320 mil e já traz um guarda. Melhorar a guarita acrescenta um guarda por nível, até três. Para ir além, construa outra guarita. As equipes atendem primeiro a marcha mais antiga. O painel **Revolta** mostra os guardas e o tempo até cada chegada ou dispersão.

- A contagem para a próxima marcha só corre com pelo menos 20% de revolta. De 20% até menos de 30%, um guarda dispersa a marcha em três segundos. De 30% até menos de 40%, são necessários dois.
- Com 40% ou mais na saída, a marcha é grande. Cada guarda acrescenta quatro segundos ao trajeto normal de 16 segundos, até seis guardas por marcha. Essa regra de atraso também vale quando falta gente para dispersar uma marcha pequena.
- A faixa vermelha permite negociar por $30 mil. Se uma marcha alcançar o servidor, ele para por dez segundos. Os guardas ficam livres ao fim da ocorrência.

## Contratos de computação

Na versão local, toque em **Contratos** e escolha uma proposta. A receita normal continua e o bônus entra no caixa assim que você atinge a meta. Você pode aceitar um contrato por vez e repetir qualquer proposta depois da entrega ou do vencimento.

| Proposta na era Garagem | Trabalho | Prazo | Média necessária | Bônus | Caução |
| --- | --- | --- | --- | --- | --- |
| Arquivo municipal | 20 PF·s | 25 s | 0,8 PF | $30 mil | Sem custo |
| Previsão de cheias | 27 PF·s | 18 s | 1,5 PF | $75 mil | $25 mil |

Cada segundo de simulação a 1 PF entrega 1 PF·s. O datacenter inicial sozinho conclui o **Arquivo municipal** em 20 segundos. Para **Previsão de cheias**, construa um segundo datacenter ou ligue o overclock com os servidores frios assim que aceitar. A caução sai do caixa no aceite e volta com o bônus se você entregar até o último instante do prazo. Se o prazo vencer, você perde a caução.

O botão mostra o progresso e o tempo restante. A cor laranja indica que o ritmo atual é insuficiente. Toque novamente para ver a média necessária ou, depois do encerramento, o último resultado. Protestos e falta de energia reduzem a produção. O pico de preço e a fibra aumentam apenas a receita.

As metas, os bônus e as cauções das novas propostas acompanham o número de datacenters exigido para entrar na era atual, com mínimo de um. Os prazos são fixos. Avançar de era preserva os termos do contrato em andamento.

## Negociar uma casa

1. Entre em **Bairro → Casas** ou toque em uma das cinco casas da Rua do Ipê ao norte e quatro da Rua da Estação a leste. As outras casas têm compra direta.
2. Leia o relato da família, ajuste sua proposta e decida se vai pagar $80 mil de apoio à mudança. Cada família tem um preço mínimo. Se a proposta for recusada, ela informa quanto pede. A recusa não custa dinheiro.
3. O botão de pressão abre uma confirmação. Na ficção do jogo a empresa inventa que o bairro vai ser abandonado. A ação custa $25 mil e reduz o preço mínimo em $70 mil. A satisfação perde 5 pontos e a revolta sobe 6 mesmo se você desistir da compra. Cada casa só pode sofrer essa ação uma vez.
4. Uma venda aceita inicia a desocupação da casa. A licença é solicitada automaticamente. Feche o painel e acompanhe o prazo no botão Bairro.
5. Depois da aprovação, o terreno ganha um sinal de mais verde. Toque no terreno ou reabra a ficha da família para construir um datacenter por $100 mil. A conexão de fibra local concede 25% a mais de receita por servidor nesse lote, inclusive no pico e durante o overclock. Ainda é preciso gerar energia e lidar com o consumo de água. Demolir o datacenter preserva a licença e o terreno.
6. Consulte **Bairro → Impacto**. A aba registra as famílias realocadas, os efeitos das ofertas e as queixas de quem ficou. O histórico vale para a partida atual.

| Resultado | Condição após o aceite | Satisfação | Revolta |
| --- | --- | --- | --- |
| Mudança amparada | Apoio pago ou oferta pelo menos $80 mil acima da referência | +2 | 0 |
| Mudança sem apoio | Sem apoio e valor entre $20 mil abaixo e menos de $80 mil acima da referência | −2 | +3 |
| Deslocamento forçado | Sem apoio e oferta mais de $20 mil abaixo da referência | −4 | +10 |

Os efeitos da pressão se somam a esses valores. Cada família tem três histórias possíveis. A mudança pode alterar o acesso à escola, à saúde, ao trabalho e à rede de apoio. Os moradores, os preços e as regras de licenciamento são fictícios.

## Ruído e isolamento

Use **Bairro → Isolamento** ou toque em uma térmica, torre de ar frio ou datacenter e escolha **Melhorar → Isolamento acústico**. No nível máximo, use **Detalhes**. O painel compara o ruído, a satisfação e o prazo estimado antes e depois da instalação. O isolador individual custa $70 mil por prédio e reduz em 78% a contribuição sonora daquela máquina. Ele permanece até a demolição.

O ruído usa um índice de jogo de 0 a 100. O cálculo considera a distância de cada fonte até os nove endereços. Os servidores parados por protestos deixam de emitir ruído e o overclock aumenta a emissão. Acima ou igual a 30 pontos locais, as famílias que ainda moram ali relatam incômodo. A satisfação combina o ruído médio com os efeitos das negociações. Uma nova licença leva de 6 a 40 segundos de simulação, além dos oito segundos de desocupação. As análises em andamento se ajustam ao novo ritmo sem perder o progresso. Esses prazos valem para as casas das nove famílias. Os 160 espaços do campus inicial dispensam licença.

## Como aproveitar o pico

A partida começa às 14h. Toque no **termômetro** abaixo do relógio para ligar ou desligar o overclock, ou use a tecla **O**. A coluna ao lado do termômetro indica o calor. Logo abaixo ficam os ícones de Bairro e Contratos. Toque no **relógio** para comparar a receita e a energia, ver o bônus e agendar a ativação automática às 18h todos os dias. O horário é o da simulação. Menus abertos, a aba em segundo plano e as crises congelam o relógio.

O primeiro pico chega após 40 segundos em velocidade normal. Ele se repete a cada quatro minutos e dura 40 segundos, das 18h até as 22h. A tarifa sobe 50% para toda a computação. O bônus exibido ao final compara a receita do pico com a receita que os mesmos servidores ativos teriam sem os dois multiplicadores.

| Condição por datacenter ativo | Computação | Potência | Receita por segundo |
| --- | --- | --- | --- |
| Normal | 1 PF | 3 MW | $7,00 mil |
| Pico | 1 PF | 3 MW | $10,50 mil |
| Overclock | 1,6 PF | 6 MW | $11,20 mil |
| Pico e overclock | 1,6 PF | 6 MW | $16,80 mil |

O impulso vale para todos os servidores ativos. Dobra o consumo de água dos servidores já descontada a economia de refrigeração. A potência dos demais prédios não muda. Sem energia suficiente, o painel mostra o déficit e o impulso fica desligado. O agendamento faz uma tentativa às 18h. Se ela falhar, corrija a causa e ligue manualmente. Às 22h a potência volta ao normal.

Em tempo normal, partindo de 0% de calor, o impulso dura 16 segundos sem refrigeração e 32 segundos com um prédio de ar frio para cada três datacenters ativos. A cobertura parcial dá benefício proporcional. A 100%, o sistema retorna à potência normal e bloqueia o impulso por 12 segundos. Desligue antes do limite para dissipar o calor sem travar o botão.

Para testar, construa mais um datacenter, outra térmica e um prédio de ar frio. As duas térmicas fornecem 18 MW. Os servidores em overclock e a refrigeração usam 14 MW. Toque no relógio e agende o impulso. Durante o pico, a renda chega a $33,60 mil/s.

## Jogar

Abra Hyperescala-V4-Mobile.html em um navegador com WebGL 2. Fontes, código e Three.js estão incorporados. No iPhone, o visualizador de anexos pode bloquear JavaScript. Para testar em uma rede local, sirva somente a pasta que contém o HTML com um servidor HTTP de sua escolha e abra a página no Safari. Abra as configurações com **Esc** no mapa ou pela engrenagem **Ajustes** no celular. Use **Salvar partida** antes de fechar e **Retomar partida** para voltar. Ao retomar um jogo do mapa anterior, as compras são agrupadas por propriedade e os endereços que conflitam com o novo traçado são realocados. O salvamento é manual, com uma vaga local por navegador e origem. Se o navegador bloquear armazenamento em arquivos locais, o jogo avisa.

- Escolha uma construção e toque em um terreno livre. Para remover, toque no prédio, escolha **Mover → Demolir** e confirme. A demolição não dá reembolso.
- Arraste para deslocar a câmera. Aproxime e afaste com a pinça ou a roda do mouse. Abra **Terrenos** para localizar o vale.
- Use a aba Índices no celular para consultar as regras. PF significa petaflops. O valor de energia indica a sobra ou o déficit de potência em MW.
- Construa um laboratório e mais um datacenter. Conclua o primeiro estudo, escolha um atributo e junte $350 mil para passar de Garagem para Startup.
- Toque na placa vermelha antes que a marcha chegue para negociar. Se um servidor parar, ele volta após dez segundos de simulação.
- Abra **Ajustes** para ver as etapas, viajar a Marte, salvar a partida, ajustar a qualidade ou silenciar a voz de Pipê.
- Se gastar tudo e ficar sem geração de energia ou sem datacenters, pode ser necessário reiniciar em **Ajustes**.

## Arquivos

| Arquivo | Conteúdo |
| --- | --- |
| src/welcome.css e src/sandbox.js | Tela inicial e ferramentas do modo de testes |
| src/interiors.js, src/halls.js e src/crew.js | Ambientes em perspectiva, equipamentos e equipes animadas |
| src/guide-flight.js | Deslocamento do Pipê e posicionamento do balão |
| src/outskirts.js | Arredores do vale, estradas e vegetação distante |
| src/game.js | Estado econômico, custos, crises, protestos e condições de vitória ou derrota |
| src/district.js e src/neighbors.js | Famílias, negociação, pressão, ruído, licenças e impacto |
| src/overclock.js | Relógio, alertas, comparação de receitas e botão de overclock |
| src/contracts.js | Painel de propostas, ritmo de entrega e resultado dos contratos |
| src/systems.js | Clima, atributos, requisitos de pesquisa, campanhas e risco de protesto |
| src/network.js, src/brain.js e src/neural-scene.js | Teia neural em 3D, pesquisa e avanço de era |
| src/pasture.js e src/stable.js | Pastoreio, estábulo e rotina do fazendeiro |
| src/construction.js | Loja horizontal, seleção, movimento, rotação e demolição |
| src/operations.js | Prédios, rede elétrica, marketing e jornal do celular |
| src/land.js e src/expansion.js | Lotes, captação, gradil e mapa de expansão |
| src/townscape.js e src/traffic.js | Cidade, máquinas, veículos e sinais de trânsito |
| src/park.js | Lago, cachoeira e estação de captação do Parque da Serra |
| src/river.js e src/bathers.js | Traçado do rio, margens e animação dos banhistas |
| src/uplands.js | Rio acima da cachoeira, encosta e distribuição de árvores na serra |
| src/crowd.js e src/navigation.js | Pessoas, formações e rotas das manifestações |
| src/bridge.js, src/waterfront.js e src/residents.js | Ponte, feira, navegação, pesca e pedestres |
| src/ponds.js | Margens e recuo da água nos três lagos menores |
| src/assistant.js, src/assistant.css e src/portraits.js | Pipê, tutorial e aparências |
| src/lumen.js e src/light-guide.js | Partículas, fragmentos, luz e movimento por inércia |
| src/sound.js, src/acoustics.js e src/audio | Efeitos, som espacial e trilha incorporada ao HTML |
| src/gait.js | Passadas de pedestres e manifestantes |
| src/clearance.js e src/work-status.js | Máquinas, etapas de demolição e progresso das obras |
| src/press.js, src/photos.js e src/press.css | Edições extras e fotos do noticiário |
| src/motion.js e src/office.js | Animações dos painéis e gabinete do prefeito |
| src/money.js | Apresentação do caixa e das mensalidades |
| src/main.js | Ações, HUD e simulação |
| src/view.js | Câmera, seleção, renderização, qualidade e interação por toque |
| src/models.js | Geometria de construções, materiais e instâncias |
| src/valley.js | Vegetação, casas, detalhes de rua e transporte |
| src/architecture.js | Casas, comércio, patrimônio, áreas de lazer, vegetação e fazenda |
| src/terrain.js | Malha de terreno, margens, água, vegetação rasteira e grade |
| src/shapes.js | Curvas, tubulações, bordas arredondadas e sombras de contato |
| src/visibility.js | Descarte de instâncias estáticas fora da câmera |
| src/index.html, src/style.css, src/controls.css, src/expansion.css e src/city.css | Interface responsiva |
| build.mjs | Geração do HTML autônomo e inclusão de licenças |
| test.mjs, peak.test.mjs, district.test.mjs, contract.test.mjs, systems.test.mjs, construction.test.mjs, city.test.mjs, valley.test.mjs, sandbox.test.mjs e visual.test.mjs | Testes da simulação, dos limites de cada lote e da independência das animações |
| src/thumbs.json | Miniaturas renderizadas para o menu de construção |

## Decisões de balanceamento

O caixa interno é contabilizado em milhares de dólares. As mensalidades individuais são exibidas em dólares. A negociação custa $30 mil e a viagem a Marte custa $8 mi. Há cinco finais.

A partida começa com $650 mil, um datacenter e uma térmica. No nível 1, com tempo normal, sem atributos, campanhas, overclock ou tarifa de pico, cada datacenter no terreno original entrega até 1 PF e $7 mil por segundo, consome 3 MW e reduz a água em até 0,0048 ponto por segundo. A térmica fornece 9 MW e a solar, 5 MW. A refrigeração consome 2 MW e reduz o gasto de água de até três datacenters em 80%. A energia insuficiente reduz a produção proporcionalmente.

Uma térmica de nível 1 reduz a saúde do planeta em 0,00275 ponto por segundo. A poluição aumenta proporcionalmente à potência da térmica e cada PF acrescenta 0,0002 ponto por segundo. Um rio seco acrescenta 0,12 ponto de revolta por segundo enquanto não houver reposição líquida. O prazo inicial para a primeira marcha é de 46 segundos acima do limite de revolta. A captação no parque pode reduzir esse prazo. As marchas levam 16 segundos em linha reta. Desvios e confrontos prolongam o trajeto. Abafar uma crise custa de $100 mil a $1,4 mi e aumenta a revolta em 4 pontos. Assumir aumenta a revolta em 18 pontos.

## Validação da V4

Os testes automatizados cobrem a economia, as construções, o clima, o trânsito, o modo de testes, o gradil automático, o acesso aos quatro lagos, a cachoeira, a pesquisa e uma partida completa até a AGI sem injeção de dinheiro. A tabela abaixo registra medições de uma versão anterior.

| Janela Chromium | Qualidade | FPS aproximado | Desenhos por quadro | Triângulos |
| --- | --- | --- | --- | --- |
| 390 × 844 | Média | 0,81 | 137 | 145.376 |
| 1366 × 768 | Alta | 0,91 | 169 | 159.178 |

Dados de referência coletados antes dos últimos ajustes de texto e do painel de relatos, em uma amostra curta de dez chamadas de animação por janela com renderização por software em SwiftShader. A medição inclui a inicialização. Não houve teste em GPU física, Android ou iPhone. As metas de 30 e 60 FPS continuam em aberto.

## Escopo

Os carros respeitam os semáforos e mantêm distância dos veículos à frente. O passeio arborizado liga os quarteirões ao sul do campus. A validação em aparelhos físicos continua pendente.

## Abertura no celular
A prévia de um arquivo pode bloquear a execução de JavaScript. Abra o HTML completo em um navegador ou visualizador que execute JavaScript com WebGL 2. As miniaturas foram renderizadas a partir dos modelos do jogo e estão em src/thumbs.json. A abertura usa qualidade média em telas com lado menor abaixo de 760 pixels, inclusive em modo paisagem. O parâmetro ?leve=1 inicia na qualidade baixa, com antialiasing desligado. A opção Baixa do menu também reduz resolução e sombras em uma partida em andamento.
