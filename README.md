# Hyperescala V4 • Vida no bairro

[Jogar no navegador](https://hyperescala-vale.workspace-de-3281.chatgpt.site/) · [Modo leve](https://hyperescala-vale.workspace-de-3281.chatgpt.site/?leve=1)

Construa data centers, cuide da rede de energia e negocie com os moradores do Vale do Ipê. O lucro cresce no horário de pico, mas o barulho afeta as famílias e muda os prazos de licenciamento.

## Executar localmente

Com Node.js 24 e npm, execute na raiz do projeto

```sh
npm ci
npm test
npm run build
```

Abra o arquivo gerado `Hyperescala-V4-Mobile.html` em um navegador com WebGL 2. O arquivo inclui o jogo e suas dependências. Para testar no celular, use o link acima. O site publicado é atualizado separadamente.

Entre em **Bairro** abaixo do relógio. O jogo pausa enquanto um painel estiver aberto. Feche pelo × ou com Esc para a simulação voltar a correr.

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

Use **Bairro → Isolamento** ou toque diretamente em uma térmica, torre de ar frio ou datacenter. O painel compara o ruído, a satisfação e o prazo estimado antes e depois da instalação. A barreira verde custa $70 por prédio e reduz em 78% a contribuição sonora daquela máquina. Demolir o prédio remove a barreira.

O ruído usa um índice de jogo de 0 a 100. O cálculo considera a distância de cada fonte até os nove endereços. Os servidores parados por protestos deixam de emitir ruído e o overclock aumenta a emissão. Acima ou igual a 30 pontos locais, as famílias que ainda moram ali relatam incômodo. A satisfação combina o ruído médio com os efeitos das negociações. O prazo de uma nova licença varia de 6 a 40 segundos de simulação. As análises em andamento se ajustam ao novo ritmo sem perder o progresso. As licenças são exclusivas para a expansão residencial. Os 35 lotes industriais originais continuam livres.

## Como aproveitar o pico

A partida começa às 14h. Toque em **Overclock** para ligar ou desligar o impulso manualmente, ou use a tecla **O**. Toque no **relógio** para comparar a receita e a energia, ver o bônus e agendar a ativação automática às 18h todos os dias. O horário é o da simulação. A pausa, os menus, a aba em segundo plano e as crises congelam o relógio. A velocidade 2× também se aplica ao calor e ao pico.

O primeiro pico chega após 20 segundos em velocidade normal. Ele se repete a cada dois minutos e dura 20 segundos, das 18h até as 22h. A tarifa sobe 50% para toda a computação. O bônus exibido ao final compara a receita do pico com a receita que os mesmos servidores ativos teriam sem os dois multiplicadores.

| Condição por datacenter ativo | Computação | Potência | Receita por segundo |
| --- | --- | --- | --- |
| Normal | 1 PF | 3 MW | $7,00 |
| Pico | 1 PF | 3 MW | $10,50 |
| Overclock | 1,6 PF | 6 MW | $11,20 |
| Pico e overclock | 1,6 PF | 6 MW | $16,80 |

O impulso vale para todos os servidores ativos. Dobra o consumo de água dos servidores já descontada a economia de refrigeração. A potência dos demais prédios não muda. Sem energia suficiente, o painel mostra o déficit e o impulso fica desligado. O agendamento faz uma tentativa às 18h. Se ela falhar, corrija a causa e ligue manualmente. Às 22h a potência volta ao normal.

Partindo de 0% de calor, o impulso dura 16 segundos sem refrigeração e 32 segundos com um prédio de ar frio para cada três datacenters ativos. A cobertura parcial dá benefício proporcional. A 100%, o sistema retorna à potência normal e bloqueia o impulso por 12 segundos. Desligue antes do limite para dissipar o calor sem travar o botão.

Para testar, construa mais um datacenter e um prédio de ar frio. Com as duas fontes de energia iniciais, há exatamente 14 MW para sustentar os dois servidores em overclock e a refrigeração. Toque no relógio e agende o impulso. Durante o pico, a renda chega a $33,60/s.

## Jogar

Abra Hyperescala-V4-Mobile.html em um navegador com WebGL 2. Fontes, código e Three.js estão incorporados. No iPhone, o visualizador de anexos pode bloquear JavaScript. Para testar em uma rede local, sirva somente a pasta que contém o HTML com um servidor HTTP de sua escolha e abra a página no Safari. A partida é temporária e reinicia ao recarregar.

- Escolha uma construção e toque em um terreno livre. Para remover, escolha Demolir e toque no prédio. A demolição é imediata, sem reembolso.
- Arraste para deslocar a câmera. Use a pinça, a roda do mouse ou os botões à direita para aproximar. O último botão centraliza o vale.
- Toque nos indicadores do topo para consultar as regras. PF significa petaflops. O valor de energia indica a sobra ou o déficit de potência em MW.
- Comece com mais um datacenter. Ao juntar $350 com dois datacenters, toque em Treinar IA para passar de Garagem para Startup.
- Toque na placa vermelha antes que a marcha chegue para negociar. Se um servidor parar, ele volta após dez segundos de simulação.
- Toque na era para ver os próximos treinos e a opção de ir a Marte. O menu inclui qualidade gráfica e reinício. A pausa congela o relógio, mas permite construir e inspecionar.
- Se gastar tudo e ficar sem geração de energia ou sem datacenters, pode ser necessário reiniciar pelo menu.

## Arquivos

| Arquivo | Conteúdo |
| --- | --- |
| src/game.js | Estado econômico, custos, crises, protestos e condições de vitória ou derrota |
| src/district.js e src/neighbors.js | Famílias, negociação, pressão, ruído, licenças e impacto |
| src/overclock.js | Relógio, alertas, comparação de receitas e botão de overclock |
| src/main.js | Ações, HUD e simulação |
| src/view.js | Câmera, seleção, renderização, qualidade e interação por toque |
| src/models.js | Geometria de construções, materiais e instâncias |
| src/valley.js | Vegetação, casas, detalhes de rua e transporte |
| src/terrain.js | Malha de terreno, margens, água, vegetação rasteira e grade |
| src/shapes.js | Curvas, tubulações, bordas arredondadas e sombras de contato |
| src/visibility.js | Descarte de instâncias estáticas fora da câmera |
| src/index.html e src/style.css | Interface responsiva |
| build.mjs | Geração do HTML autônomo e inclusão de licenças |
| test.mjs, peak.test.mjs, district.test.mjs e visual.test.mjs | Testes da simulação, dos limites de cada lote e da independência das animações |
| src/thumbs.json | Miniaturas renderizadas para o menu de construção |

## Decisões de balanceamento

As cinco construções têm os custos do documento. Foram preservados os requisitos dos treinos, os $30 da negociação, os $8.000 de Marte e as condições dos finais descritos. Os demais valores abaixo são provisórios, criados para testar esta versão.

O mapa tem 35 lotes industriais e nove lotes residenciais conversíveis. A partida começa com $650, um datacenter, uma térmica e uma instalação solar. Sem overclock e fora do pico, cada datacenter no terreno original entrega até 1 PF e $7 por segundo, consome 3 MW e reduz a água em até 0,048 ponto por segundo. A térmica fornece 9 MW e a solar, 5 MW. A refrigeração consome 2 MW e reduz o gasto de água de até três datacenters em 80%. A energia insuficiente reduz a produção proporcionalmente.

Cada térmica reduz a saúde do planeta em 0,055 ponto por segundo. Cada PF acrescenta 0,004 de poluição e 0,022 de revolta por segundo. Se o rio seca, a revolta cresce mais 0,12 ponto por segundo. Marketing desconta 0,15 ponto por segundo. A primeira marcha ocorre após 46 segundos e as seguintes dependem da revolta. Cada marcha leva 16 segundos. Abafar uma crise custa de $100 a $400 e aumenta a revolta em 4 pontos. Assumir aumenta a revolta em 18 pontos.

## Validação da V4

Os 26 testes automatizados passaram, incluindo a distância entre casas e trilhos, uma campanha até AGI com geração normal de caixa e testes isolados dos outros quatro finais. O teste interativo verificou construção, demolição, treinamento e decisão de crise em duas dimensões, além de arraste e pinça na janela menor. Nenhum erro de JavaScript ou do console foi registrado nesses fluxos.

| Janela Chromium | Qualidade | FPS aproximado | Desenhos por quadro | Triângulos |
| --- | --- | --- | --- | --- |
| 390 × 844 | Média | 0,81 | 137 | 145.376 |
| 1366 × 768 | Alta | 0,91 | 169 | 159.178 |

Dados de referência coletados antes dos últimos ajustes de texto e do painel de relatos, em uma amostra curta de dez chamadas de animação por janela com renderização por software em SwiftShader. A medição inclui a inicialização. Não houve teste em GPU física, Android ou iPhone. As metas de 30 e 60 FPS continuam em aberto.

## Escopo

A versão tem transições de luz à tarde e à noite, ventiladores acelerados e LEDs laranja durante o overclock, sombras, modelos procedurais, fumaça, tráfego e água animados. A degradação visual completa, novas animações de obra, otimização e validação em aparelhos físicos continuam pendentes. O trem é decorativo. A partida não tem salvamento persistente nem áudio.

## Abertura no celular
A prévia de um arquivo pode bloquear a execução de JavaScript. Abra o HTML completo em um navegador ou visualizador que execute JavaScript com WebGL 2. As seis miniaturas foram renderizadas a partir dos modelos do jogo e estão em src/thumbs.json. A abertura usa qualidade média em telas com lado menor abaixo de 760 pixels, inclusive em modo paisagem. O parâmetro ?leve=1 inicia na qualidade baixa, com antialiasing desligado. A opção Baixa do menu também reduz resolução e sombras em uma partida em andamento.
