# Hyperescala V4 • O modelo Ipê

[Jogar no navegador](https://hyperescala-vale.workspace-de-3281.chatgpt.site/) · [Modo leve](https://hyperescala-vale.workspace-de-3281.chatgpt.site/?leve=1)

Construa datacenters e laboratórios, escolha os atributos do modelo Ipê e decida como dividir energia entre o vale e as baterias. A população reage ao barulho, às cobranças e ao consumo de água e eletricidade.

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

| Construções permitidas | 1 · Garagem | 2 · Startup | 3 · Big Tech | 4 · Império | 5 · Quase AGI |
| --- | --- | --- | --- | --- | --- |
| Datacenter | 2 | 4 | 6 | 9 | 14 |
| Laboratório | 1 | 2 | 3 | 4 | 5 |
| Térmica | 2 | 3 | 4 | 6 | 8 |
| Ar frio | 1 | 2 | 3 | 4 | 6 |
| Solar | — | 4 | 7 | 10 | 14 |
| Bateria | — | 1 | 2 | 4 | 6 |
| Barreira | — | 2 | 3 | 4 | 5 |
| Marketing e guarita, cada tipo | — | — | 1 | 2 | 3 |

Chegar à AGI encerra a partida. O nível de cada prédio é independente do nível do vale.

## Primeiro estudo

1. Construa um **Laboratório** por $180 e mais um **Datacenter** por $100. Toque em **Modelo de IA** no rodapé e escolha **Estudar por $120**.
2. Aguarde 12 segundos de simulação com energia suficiente. Cada laboratório exigido pelo estudo consome 2 MW e 0,008 ponto de água por segundo durante o processamento em condições normais. A falta de energia desacelera o estudo. Sem servidores ativos ou sem laboratórios qualificados, ele pausa e mantém o progresso.
3. Quando o botão ficar lilás, abra **Modelo de IA** e escolha um ponto disponível. Compare os efeitos e confirme a adição. Cada estudo libera uma escolha permanente. Os ramos de Voz, Imagem e Lógica têm 15 atributos ao todo. Verde indica um recurso ativo, lilás indica uma opção disponível e cinza indica que falta o atributo anterior. Os ramos partem do centro em várias direções. Toque em **Ipê** no centro da teia para consultar o conjunto.
4. No mesmo painel, com um atributo, dois datacenters e $350, avance para Startup. As cinco transições pedem um, dois, três, quatro e cinco atributos, respectivamente, além dos datacenters e do investimento da era. Você pode continuar pesquisando antes de ir para AGI.

| Estudo | Laboratórios qualificados | Nível mínimo de cada um |
| --- | --- | --- |
| 1º | 1 | 1 |
| 2º | 2 | 1 |
| 3º ao 5º | 2 | 2 |
| 6º e 7º | 3 | 2 |
| 8º ao 15º | 3 | 3 |

Cada novo estudo custa $90 a mais e leva mais 3 segundos que o anterior. Os atributos somam percentuais à receita e alteram a aprovação, a demanda elétrica e a retirada de água. O modelo começa com mensalidade de $20. Reajustes e cobranças em créditos já estão refletidos no percentual de receita de cada ponto.

## Melhorias e baterias

Toque em um prédio e escolha **Mover** para arrastá-lo ou tocar no destino. As setas no rodapé giram o prédio em passos de 90°. Confirme ou cancele. A mudança é gratuita e mantém o nível, o isolamento e os prazos de manutenção. O bônus de fibra depende do terreno.

Escolha **Melhorar** para comparar a aparência e os atributos atuais com os do próximo nível. O botão verde informa o preço e confirma a compra. Melhorar para o nível 2 custa 80% do valor de construção. Passar para o nível 3 custa 160%. A demolição remove as melhorias daquele lote.

| Construção | Nível 1 | Nível 2 | Nível 3 |
| --- | --- | --- | --- |
| Datacenter | 1 PF, 3 MW | 1,5 PF, 4 MW | 2 PF, 5 MW |
| Térmica | 9 MW, −3 de aprovação | 13 MW, −5 | 17 MW, −7 |
| Solar | 5 MW, +4 de aprovação | 8 MW, +6 | 11 MW, +8 |
| Ar frio | 3 servidores, 2 MW | 5 servidores, 3 MW | 7 servidores, 4 MW |
| Marketing | −0,15 revolta/s | −0,20/s e 10% de desconto | −0,25/s e 20% de desconto |
| Bateria | 120 MJ, 6 MW | 200 MJ, 9 MW | 280 MJ, 12 MW |
| Laboratório | Estudos de nível 1 | Estudos até o nível 2 | Todos os estudos |

A térmica custa $80 e está disponível desde o início. A solar custa $220, gera menos energia e melhora a aprovação sem a poluição da térmica. Os painéis solares e as baterias ficam disponíveis no nível 2.

Construa uma bateria por $150 e toque em **Energia** no topo. O controle define quanto da geração vai para as baterias, respeitando a capacidade e a potência máxima. Cada MW reservado por um segundo acrescenta 1 MJ. Confira a prévia e toque em **Aplicar distribuição**.

- **Pico e OC** guarda energia fora do pico e cobre déficits das 18h às 22h ou ao usar overclock. Começa com 30% para a reserva.
- **Usar agora** suspende a carga e cobre déficits em qualquer horário.
- **Guardar** prioriza a fração escolhida até a reserva encher, inclusive no pico. As máquinas podem perder rendimento.

Quando a reserva acaba, o overclock desliga se a geração for insuficiente. A barra amarela sob Energia mostra a carga total. Demolir baterias elimina qualquer carga acima da nova capacidade.

## Celular, clima e opinião pública

O celular no canto superior esquerdo abre **O Correio do Ipê**. Cada dia completo dura quatro minutos a 1×. A edição muda à meia-noite e traz nove posts sobre clima e previsão, manifestações, guardas, energia, água, ciência, campanhas, vizinhança e contratos. As matérias mudam conforme a situação do vale. O ponto laranja sinaliza uma edição nova. O risco acompanha a revolta, a proximidade da próxima marcha e os protestos em curso. A tendência acompanha a variação da revolta.

O clima segue um ciclo de oito dias. Ondas de calor aceleram o aquecimento em 50% e aumentam o consumo de água em 35%. A seca aumenta o consumo em 20% e retira mais 0,09 ponto do rio por segundo. A chuva devolve 0,18 ponto por segundo. Toque em **Rio** para ver o saldo.

**Marketing** fica no celular, no indicador Revolta e no próprio escritório. Para lançar uma campanha, construa pelo menos um escritório. O melhor escritório define o desconto no lançamento. A empresa absorve o custo inicial, a receita cedida e a demanda adicional. A barra verde sob Revolta acompanha o tempo restante.

| Campanha | Custo inicial | Duração | Aprovação | Receita |
| --- | --- | --- | --- | --- |
| Redefinir limites | $55 | 18 s | +8 | −10% |
| Dobro de tokens | $100 | 30 s | +15 | −20% |
| Ferramentas grátis | $85 | 25 s | +12 | −25% e suspensão da receita por créditos |
| Primeiro uso | $45 | 20 s | +6 | −8% |

A cota representativa de cada conta é de 1.200 tokens por dia. Ela se renova à meia-noite. Esgotá-la reduz a aprovação em 5 pontos. Redefinir limites zera o contador. Dobro de tokens dobra a cota e o ritmo de uso durante a oferta. A promoção de primeiro uso representa o custo médio das sessões gratuitas. Uma campanha por vez pode ficar ativa.

A aprovação combina a resposta aos atributos, as fontes de energia, as barreiras em dia, a campanha em curso, a revolta e a cota. Os atributos e as ofertas também afetam a satisfação no bairro. A pressão das manifestações cresce conforme a eletricidade usada, a carga das baterias e o consumo de água. Toque em **Revolta** para consultar a contribuição desses gastos.

## Barreiras acústicas e guaritas

A **barreira acústica** é opcional, custa $130 e reduz o ruído das máquinas dentro do raio indicado no mapa. Se houver sobreposição, cada máquina usa a maior redução disponível. A aprovação de cada barreira ativa se soma à das demais.

| Nível da barreira | Raio | Redução | Aprovação | Manutenção |
| --- | --- | --- | --- | --- |
| 1 | 2 lotes | 40% | +3 | $35 |
| 2 | 3 lotes | 55% | +4 | $45 |
| 3 | 4 lotes | 70% | +5 | $55 |

Após três minutos de simulação, a barreira perde os dois benefícios até ser reparada. Toque na construção e em **Reparar** ou entre em **Bairro → Isolamento**. Cada reparo restaura os efeitos por mais três minutos.

A **guarita** custa $320 e já traz um guarda. Melhorar a guarita acrescenta um guarda por nível, até três. Para ir além, construa outra guarita. As equipes atendem primeiro a marcha mais antiga. O painel **Revolta** mostra os guardas e o tempo até cada chegada ou dispersão.

- Abaixo de 20% de revolta, um guarda dispersa uma marcha pequena em três segundos. Entre 20% e menos de 40%, são necessários dois.
- Com 40% ou mais na saída, a marcha é grande. Cada guarda acrescenta quatro segundos ao trajeto normal de 16 segundos, até seis guardas por marcha. Essa regra de atraso também vale quando falta gente para dispersar uma marcha pequena.
- A faixa vermelha permite negociar por $30. Se uma marcha alcançar o servidor, ele para por dez segundos. Os guardas ficam livres ao fim da ocorrência.

## Contratos de computação

Na versão local, toque em **Contratos** e escolha uma proposta. A receita normal continua e o bônus entra no caixa assim que você atinge a meta. Você pode aceitar um contrato por vez e repetir qualquer proposta depois da entrega ou do vencimento.

| Proposta na era Garagem | Trabalho | Prazo | Média necessária | Bônus | Caução |
| --- | --- | --- | --- | --- | --- |
| Arquivo municipal | 20 PF·s | 25 s | 0,8 PF | $30 | Sem custo |
| Previsão de cheias | 27 PF·s | 18 s | 1,5 PF | $75 | $25 |

Cada segundo de simulação a 1 PF entrega 1 PF·s. O datacenter inicial sozinho conclui o **Arquivo municipal** em 20 segundos. Para **Previsão de cheias**, construa um segundo datacenter ou ligue o overclock com os servidores frios assim que aceitar. A caução sai do caixa no aceite e volta com o bônus se você entregar até o último instante do prazo. Se o prazo vencer, você perde a caução.

O botão mostra o progresso e o tempo restante. A cor laranja indica que o ritmo atual é insuficiente. Toque novamente para ver a média necessária ou, depois do encerramento, o último resultado. Protestos e falta de energia reduzem a produção. O pico de preço e a fibra aumentam apenas a receita.

As metas, os bônus e as cauções das novas propostas acompanham o número de datacenters exigido para entrar na era atual, com mínimo de um. Os prazos são fixos. Avançar de era preserva os termos do contrato em andamento.

## Negociar uma casa

1. Entre em **Bairro → Casas** ou toque em uma das cinco casas da Rua do Ipê ao norte e quatro da Rua da Estação a leste. As demais casas são cenário.
2. Leia o relato da família, ajuste sua proposta e decida se vai pagar $80 de apoio à mudança. Cada família tem um preço mínimo. Se a proposta for recusada, ela informa quanto pede. A recusa não custa dinheiro.
3. O botão de pressão abre uma confirmação. Na ficção do jogo a empresa inventa que o bairro vai ser abandonado. A ação custa $25 e reduz o preço mínimo em $70. A satisfação perde 5 pontos e a revolta sobe 6 mesmo se você desistir da compra. Cada casa só pode sofrer essa ação uma vez.
4. Uma venda aceita substitui a casa por um lote em análise. A licença é solicitada automaticamente. Feche o painel e acompanhe o prazo no botão Bairro.
5. Depois da aprovação, o terreno ganha um sinal de mais verde. Toque no terreno ou reabra a ficha da família para construir um datacenter por $100. A conexão de fibra local concede 25% a mais de receita por servidor nesse lote, inclusive no pico e durante o overclock. Ainda é preciso gerar energia e lidar com o consumo de água. Demolir o datacenter preserva a licença e o terreno.
6. Consulte **Bairro → Impacto**. A aba registra as famílias realocadas, os efeitos das ofertas e as queixas de quem ficou. O histórico vale para a partida atual.

| Resultado | Condição após o aceite | Satisfação | Revolta |
| --- | --- | --- | --- |
| Mudança amparada | Apoio pago ou oferta pelo menos $80 acima da referência | +2 | 0 |
| Mudança sem apoio | Sem apoio e valor entre $20 abaixo e menos de $80 acima da referência | −2 | +3 |
| Deslocamento forçado | Sem apoio e oferta mais de $20 abaixo da referência | −4 | +10 |

Os efeitos da pressão se somam a esses valores. Cada família tem três histórias possíveis. A mudança pode alterar o acesso à escola, à saúde, ao trabalho e à rede de apoio. Os moradores, os preços e as regras de licenciamento são fictícios.

## Ruído e isolamento

Use **Bairro → Isolamento** ou toque em uma térmica, torre de ar frio ou datacenter e escolha **Melhorar → Isolamento acústico**. No nível máximo, use **Detalhes**. O painel compara o ruído, a satisfação e o prazo estimado antes e depois da instalação. O isolador individual custa $70 por prédio e reduz em 78% a contribuição sonora daquela máquina. Ele permanece até a demolição e funciona junto com as barreiras de área.

O ruído usa um índice de jogo de 0 a 100. O cálculo considera a distância de cada fonte até os nove endereços. Os servidores parados por protestos deixam de emitir ruído e o overclock aumenta a emissão. Acima ou igual a 30 pontos locais, as famílias que ainda moram ali relatam incômodo. A satisfação combina o ruído médio com os efeitos das negociações. O prazo de uma nova licença varia de 6 a 40 segundos de simulação. As análises em andamento se ajustam ao novo ritmo sem perder o progresso. As licenças são exclusivas para a expansão residencial. Os 35 lotes industriais originais continuam livres.

## Como aproveitar o pico

A partida começa às 14h. Toque em **Overclock** para ligar ou desligar o impulso manualmente, ou use a tecla **O**. Toque no **relógio** para comparar a receita e a energia, ver o bônus e agendar a ativação automática às 18h todos os dias. O horário é o da simulação. A pausa, os menus, a aba em segundo plano e as crises congelam o relógio. A velocidade 2× também se aplica ao calor e ao pico.

O primeiro pico chega após 40 segundos em velocidade normal. Ele se repete a cada quatro minutos e dura 40 segundos, das 18h até as 22h. A tarifa sobe 50% para toda a computação. O bônus exibido ao final compara a receita do pico com a receita que os mesmos servidores ativos teriam sem os dois multiplicadores.

| Condição por datacenter ativo | Computação | Potência | Receita por segundo |
| --- | --- | --- | --- |
| Normal | 1 PF | 3 MW | $7,00 |
| Pico | 1 PF | 3 MW | $10,50 |
| Overclock | 1,6 PF | 6 MW | $11,20 |
| Pico e overclock | 1,6 PF | 6 MW | $16,80 |

O impulso vale para todos os servidores ativos. Dobra o consumo de água dos servidores já descontada a economia de refrigeração. A potência dos demais prédios não muda. Sem energia suficiente, o painel mostra o déficit e o impulso fica desligado. O agendamento faz uma tentativa às 18h. Se ela falhar, corrija a causa e ligue manualmente. Às 22h a potência volta ao normal.

Em tempo normal, partindo de 0% de calor, o impulso dura 16 segundos sem refrigeração e 32 segundos com um prédio de ar frio para cada três datacenters ativos. A cobertura parcial dá benefício proporcional. A 100%, o sistema retorna à potência normal e bloqueia o impulso por 12 segundos. Desligue antes do limite para dissipar o calor sem travar o botão.

Para testar, construa mais um datacenter, outra térmica e um prédio de ar frio. As duas térmicas fornecem 18 MW. Os servidores em overclock e a refrigeração usam 14 MW. Toque no relógio e agende o impulso. Durante o pico, a renda chega a $33,60/s.

## Jogar

Abra Hyperescala-V4-Mobile.html em um navegador com WebGL 2. Fontes, código e Three.js estão incorporados. No iPhone, o visualizador de anexos pode bloquear JavaScript. Para testar em uma rede local, sirva somente a pasta que contém o HTML com um servidor HTTP de sua escolha e abra a página no Safari. A partida é temporária e reinicia ao recarregar.

- Escolha uma construção e toque em um terreno livre. Para remover, toque no prédio, escolha **Mover → Demolir** e confirme. A demolição não dá reembolso.
- Arraste para deslocar a câmera. Use a pinça, a roda do mouse ou os botões à direita para aproximar. O último botão centraliza o vale.
- Toque nos indicadores do topo para consultar as regras. PF significa petaflops. O valor de energia indica a sobra ou o déficit de potência em MW.
- Construa um laboratório e mais um datacenter. Conclua o primeiro estudo, escolha um atributo e junte $350 para passar de Garagem para Startup.
- Toque na placa vermelha antes que a marcha chegue para negociar. Se um servidor parar, ele volta após dez segundos de simulação.
- Toque na era para ver os requisitos das próximas eras e a opção de ir a Marte. O menu inclui qualidade gráfica e reinício. A pausa congela o relógio, mas permite construir e inspecionar.
- Se gastar tudo e ficar sem geração de energia ou sem datacenters, pode ser necessário reiniciar pelo menu.

## Arquivos

| Arquivo | Conteúdo |
| --- | --- |
| src/game.js | Estado econômico, custos, crises, protestos e condições de vitória ou derrota |
| src/district.js e src/neighbors.js | Famílias, negociação, pressão, ruído, licenças e impacto |
| src/overclock.js | Relógio, alertas, comparação de receitas e botão de overclock |
| src/contracts.js | Painel de propostas, ritmo de entrega e resultado dos contratos |
| src/systems.js | Clima, atributos, requisitos de pesquisa, campanhas e risco de protesto |
| src/network.js | Teia neural, pesquisa e avanço de era |
| src/construction.js | Loja horizontal, seleção, movimento, rotação e demolição |
| src/operations.js | Prédios, rede elétrica, marketing e jornal do celular |
| src/main.js | Ações, HUD e simulação |
| src/view.js | Câmera, seleção, renderização, qualidade e interação por toque |
| src/models.js | Geometria de construções, materiais e instâncias |
| src/valley.js | Vegetação, casas, detalhes de rua e transporte |
| src/terrain.js | Malha de terreno, margens, água, vegetação rasteira e grade |
| src/shapes.js | Curvas, tubulações, bordas arredondadas e sombras de contato |
| src/visibility.js | Descarte de instâncias estáticas fora da câmera |
| src/index.html, src/style.css, src/controls.css e src/expansion.css | Interface responsiva |
| build.mjs | Geração do HTML autônomo e inclusão de licenças |
| test.mjs, peak.test.mjs, district.test.mjs, contract.test.mjs, systems.test.mjs, construction.test.mjs e visual.test.mjs | Testes da simulação, dos limites de cada lote e da independência das animações |
| src/thumbs.json | Miniaturas renderizadas para o menu de construção |

## Decisões de balanceamento

A simulação mantém os $30 da negociação, os $8.000 de Marte e os cinco finais. Valores e prazos das novas mecânicas são provisórios.

O mapa tem 35 lotes industriais e nove lotes residenciais conversíveis. A partida começa com $650, um datacenter e uma térmica. No nível 1, com tempo normal, sem atributos, campanhas, overclock ou tarifa de pico, cada datacenter no terreno original entrega até 1 PF e $7 por segundo, consome 3 MW e reduz a água em até 0,048 ponto por segundo. A térmica fornece 9 MW e a solar, 5 MW. A refrigeração consome 2 MW e reduz o gasto de água de até três datacenters em 80%. A energia insuficiente reduz a produção proporcionalmente.

Uma térmica de nível 1 reduz a saúde do planeta em 0,055 ponto por segundo. A poluição aumenta proporcionalmente à potência da térmica e cada PF acrescenta 0,004 ponto por segundo. Um rio seco acrescenta 0,12 ponto de revolta por segundo enquanto não houver reposição líquida. A primeira marcha ocorre após 46 segundos e as seguintes dependem da revolta e do uso de recursos. Sem intervenção, cada marcha leva 16 segundos. Abafar uma crise custa de $100 a $400 e aumenta a revolta em 4 pontos. Assumir aumenta a revolta em 18 pontos.

## Validação da V4

Os 56 testes automatizados cobrem a economia, as construções, os contratos, o bairro, o clima, as campanhas, os 15 atributos e uma partida completa até AGI sem dinheiro extra. No Chrome, foram verificados os painéis e a barra de construções em telas de 320 a 1366 pixels de largura. O teste com toque simulado incluiu os nove prédios, distribuição da carga, estudo, escolha de atributo, mudança de era, marketing e a edição do segundo dia.

| Janela Chromium | Qualidade | FPS aproximado | Desenhos por quadro | Triângulos |
| --- | --- | --- | --- | --- |
| 390 × 844 | Média | 0,81 | 137 | 145.376 |
| 1366 × 768 | Alta | 0,91 | 169 | 159.178 |

Dados de referência coletados antes dos últimos ajustes de texto e do painel de relatos, em uma amostra curta de dez chamadas de animação por janela com renderização por software em SwiftShader. A medição inclui a inicialização. Não houve teste em GPU física, Android ou iPhone. As metas de 30 e 60 FPS continuam em aberto.

## Escopo

A versão tem transições de luz à tarde e à noite, ventiladores acelerados e LEDs laranja durante o overclock, sombras, modelos procedurais, fumaça, tráfego e água animados. A degradação visual completa, novas animações de obra, otimização e validação em aparelhos físicos continuam pendentes. O trem é decorativo. A partida não tem salvamento persistente nem áudio.

## Abertura no celular
A prévia de um arquivo pode bloquear a execução de JavaScript. Abra o HTML completo em um navegador ou visualizador que execute JavaScript com WebGL 2. As miniaturas foram renderizadas a partir dos modelos do jogo e estão em src/thumbs.json. A abertura usa qualidade média em telas com lado menor abaixo de 760 pixels, inclusive em modo paisagem. O parâmetro ?leve=1 inicia na qualidade baixa, com antialiasing desligado. A opção Baixa do menu também reduz resolução e sombras em uma partida em andamento.
