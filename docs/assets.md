# Assets — Qubit Lab VR

Este documento conta como os assets do Qubit Lab VR foram pensados, feitos e levados ao jogo. Ele começa pelas diretrizes que valem para o projeto inteiro (quando um objeto deve ser um modelo 3D e quando deve ser gerado em código, como um modelo sai do Blender e chega ao headset, onde cada arquivo mora) e depois percorre o inventário completo, asset por asset, com a história de cada um: de onde veio a ideia, como foi modelado, que problemas apareceram e onde ele aparece no jogo. No fim estão os dados de referência: peso de cada arquivo, texturas, comandos para refazer cada asset e os sons, que têm o seu próprio documento em [`mapa_sonoro.md`](mapa_sonoro.md).

Por asset, este documento entende tudo o que dá corpo ao jogo e não é lógica: modelos 3D, texturas, céus e cenários, e sons. Alguns desses assets são arquivos feitos no Blender; outros são gerados pelo próprio código do jogo no momento em que ele abre. Os dois tipos aparecem no inventário, porque para quem joga não há diferença entre eles: tudo é parte do mundo.

## 1. Formas geométricas × assets

O jogo usa duas fontes de objetos 3D:

- **Formas geométricas:** primitivas do A-Frame e do three.js (esferas, cilindros, planos, linhas) criadas em código.
- **Assets:** modelos feitos no Blender e exportados para o jogo, além de texturas e sons.

A escolha entre uma e outra foi uma das primeiras decisões de arte do projeto, tomada em 23/11/2026, e continua guiando cada objeto novo. A pergunta central é: este objeto representa um dado ou uma coisa?

### Quando usar formas geométricas

- **O objeto representa um dado:** a esfera de Bloch, o vetor de estado, os arcos de θ e φ e as barras de probabilidade mudam com a matemática a cada quadro. Gerá-los em código mantém a representação fiel ao estado do qubit.
- **O objeto é abstrato por natureza:** conceitos quânticos não têm aparência real, e formas simples evitam sugerir uma literalidade que não existe (ver o eixo Risco da [ficha técnica](ficha_tecnica.md)).
- **A estética é neon e minimalista:** grades, bordas, anéis e linhas de luz são formas simples com material emissivo.
- **Desempenho:** primitivas são leves e não exigem download.

Um exemplo deixa a regra clara. O qubit no centro da sala Qubit é uma esfera transparente com uma seta, os arcos dos ângulos e um círculo no equador. Se ele fosse um modelo do Blender, cada mudança de estado exigiria animar o modelo à mão, e qualquer diferença entre a animação e a conta seria um erro de física apresentado como verdade. Feito em código, o qubit é desenhado a partir do próprio estado: a seta aponta para onde o vetor aponta, sempre.

### Quando usar assets

- **O objeto é físico e reconhecível:** a bancada do modo Circuit, as portas quânticas como peças encaixáveis, o pedestal ou elementos de cenário.
- **O objeto precisa ser manipulado com as mãos:** peças com forma, pegada e encaixe claros comunicam melhor a interação do que uma caixa genérica.
- **A forma é complexa demais para código:** modelos orgânicos, chanfros, detalhes e peças compostas.
- **Ambientação:** elementos que dão identidade a cada mapa sem carregar informação matemática.

A girafa de borracha é o exemplo oposto ao qubit. Ela não representa um número; ela representa uma partícula como algo que se pode pegar, girar e reconhecer de longe. Uma esfera genérica não faria ninguém sorrir nem seria lembrada depois da aula. Uma girafa amarela com manchas marrons faz as duas coisas, e para isso ela precisa de pescoço, orelhas, ossicones e olhos, uma forma orgânica que só faz sentido modelar no Blender.

### Regra de decisão

| Pergunta | Se sim |
|---|---|
| O objeto muda conforme a matemática do estado? | Forma geométrica em código |
| O objeto representa um conceito sem aparência real? | Forma geométrica em código |
| O usuário pega, encaixa ou reconhece o objeto pela forma? | Asset |
| A forma exige detalhe que o código não entrega bem? | Asset |
| É só cenário ou ambientação? | Asset, se o ganho visual compensar o peso |

Há casos em que as duas respostas valem, e eles mostram que a regra é um ponto de partida, não uma lei. A esfera de metal da medição é um objeto físico que se pega com a mão, o que pediria um asset; mas a seta dela trava em ↑ ou ↓ conforme o resultado sorteado, o que pede código. Como a seta é o que importa, a esfera inteira foi feita em código. A Terra vista pela janela da nave é cenário puro, o que pediria um asset; mas gerá-la por ruído em código dispensa baixar uma imagem de planeta, e o resultado é igualmente reconhecível.

## 2. Do Blender para o VR

1. **Escala:** modelar em metros (1 unidade do Blender = 1 m), com o jogador como referência de 1,6 m de altura dos olhos. Aplicar a escala antes de exportar (*Apply → All Transforms*).
2. **Origem:** posicionar a origem do objeto no ponto de apoio (por exemplo, a base do pedestal), para facilitar o posicionamento na cena.
3. **Exportação:** formato **glTF 2.0 binário (`.glb`)**, com a opção *+Y Up* (o Blender usa Z para cima; o A-Frame usa Y).
4. **Materiais:** usar *Principled BSDF*; cores emissivas no canal *Emission* para manter a estética neon.
5. **Desempenho no Meta Quest 3:**
   - poucos polígonos por modelo e poucas malhas separadas (cada malha é uma chamada de desenho);
   - texturas em potência de dois, até 2048 × 2048, preferindo 1024;
   - compressão Draco ou meshopt na exportação quando o modelo for grande.
6. **Uso no A-Frame:** declarar o arquivo em `<a-assets>` e aplicar com o componente `gltf-model`:

```html
<a-assets>
  <a-asset-item id="bancada" src="assets/models/bancada.glb"></a-asset-item>
</a-assets>

<a-entity gltf-model="#bancada" position="0 0 -2"></a-entity>
```

### Asset como código

No projeto, esse caminho é feito por scripts Python, sem passos manuais no Blender. Cada asset tem uma função num script que cria uma cena vazia, monta a forma peça por peça com medidas em metros, cria os materiais, assa as texturas, junta as peças em poucos nós, salva o `.blend` e exporta o `.glb` direto para a pasta do jogo.

```mermaid
flowchart LR
  S["Script Python<br/>assets-fonte/scripts"] --> B["Blender<br/>modela em metros"]
  B --> K["Bake no Cycles<br/>nós procedurais viram PNG"]
  K --> TX["assets-fonte/texturas"]
  B --> BL["assets-fonte/blender<br/>.blend editável"]
  B --> GLB["jogo/assets/models<br/>.glb com textura embutida"]
  GLB --> AS["a-asset-item<br/>em index.html"]
  AS --> USO["gltf-model, porta-mapa<br/>e vitrine no jogo"]
```

Essa escolha teve três consequências. A primeira é que refazer um asset é rodar o script de novo: mudar a altura de uma porta é trocar um número e rodar, e o resultado sai idêntico em tudo o que não mudou. A segunda é que o processo fica registrado no repositório, junto com o jogo, e qualquer pessoa pode ler como cada forma foi construída. A terceira é que o Blender pôde ser controlado pelo MCP for Blender, visto na aula 05: os scripts foram enviados para o Blender aberto, que montava cada modelo numa cena nova, e as capturas do resultado voltavam para conferência.

Os scripts também resolvem problemas que apareceram no começo. Quando vários modelos dividiam o mesmo arquivo do Blender, o exportador levava para o `.glb` objetos de outras cenas, e objetos antigos faziam os novos ganharem nomes como `folha.001`, que o jogo não reconhecia. Por isso cada script começa limpando o arquivo e exporta só a cena ativa.

### Texturas assadas

O Blender permite criar materiais procedurais, montados com nós de ruído, Voronoi, tijolos e rampas de cor, sem nenhuma imagem. O jogo não entende esses nós: um `.glb` só carrega imagens. A solução, também vista na aula 05, é o *bake*: o Cycles, o motor de renderização do Blender, calcula a cor de cada ponto da superfície e grava o resultado numa imagem PNG, que então é aplicada ao modelo como uma textura comum. O resultado tem a variedade de um material procedural e o custo de uma imagem de 1024 pixels.

## 3. Estrutura de pastas

```
assets-fonte/              arquivos de trabalho (não carregados pelo jogo)
  blender/                 .blend de cada modelo, incluindo as versões antigas
  scripts/                 scripts Python que geram modelos, texturas e o mapa sonoro
  texturas/                texturas assadas no Blender (.png)
jogo/
  assets/
    models/                .glb exportados do Blender, com as texturas embutidas
    audio/                 .mp3
    textures/              imagens que o jogo carrega soltas (o mapa dos continentes da Terra)
```

- **`assets-fonte/`** guarda os arquivos editáveis; **`jogo/assets/`** guarda apenas o que o jogo carrega. As texturas dos modelos vão dentro de cada `.glb`; a única imagem solta é o mapa dos continentes, que o código usa para pintar a Terra.
- **Nomes:** minúsculas, sem acentos, com hífen, descrevendo o objeto (`porta-hadamard.glb`, `bancada-circuit.glb`).
- **Licenças:** usar apenas assets próprios ou com licença que permita uso (por exemplo, CC0), registrando a origem de cada asset de terceiros.

A separação entre as duas pastas existe por causa da publicação. A pasta `jogo/` é publicada inteira no GitHub Pages a cada merge na `main`, e tudo o que está nela pode ser baixado pelo headset. Um `.blend` guarda dados que o jogo não usa, como cenas auxiliares e as texturas em tamanho original; se ele estivesse em `jogo/`, iria para a internet sem motivo. Em `assets-fonte/`, ele fica versionado no repositório, mas fora do que o Quest baixa.

## 4. Aplicação por modo

| Modo | Formas geométricas | Assets |
|---|---|---|
| Menu | Botões neon, Terra e estrelas | Ponte da nave e uma porta por modo |
| Qubit | Esfera de Bloch, vetor, ciclo trigonométrico, painel e pilar | Nenhum: tudo representa o estado do qubit |
| Quântico | Representações dos fenômenos e a esfera de metal da medição | Girafa de borracha |
| Circuit | Fluxo de luz que percorre o circuito, cabos entre os fios e resultados nos detectores | Painel, encaixes, portas quânticas, controle e alvo, entrada, detector e botão Rodar, todos de `circuit-pecas.glb` |

A tabela mostra como a regra da seção 1 se distribuiu pelas salas. O menu é o lugar com mais assets, porque é cenário: a ponte e as portas existem para dar lugar e identidade à experiência. O Qubit é o oposto, uma sala inteira de dados, sem nenhum modelo do Blender. O Quântico mistura os dois: a girafa é o objeto que se pega, e o que ela representa (posições, chances, correlações) é desenhado em código em volta dela.

## 5. Inventário de assets

Todos os assets podem ser vistos no próprio jogo, na fase **Assets** (quarta porta da ponte da nave): cada um gira sobre um pedestal com o nome e a origem.

![Fase Assets: os sete assets em pedestais, com o espaço e a Terra ao fundo](imagens/assets/galeria-assets.jpg)

### A fase Assets

A fase Assets nasceu de uma pergunta prática: como mostrar todos os assets do jogo para quem avalia o projeto, sem pedir que a pessoa jogue cada fase até achar cada objeto? A resposta foi uma sala a mais na nave, uma galeria, atrás da quarta porta da ponte. Ela mostra os assets dentro do próprio VR, com a luz do jogo e ao alcance do corpo, o que nenhuma captura de tela substitui.

A galeria é montada pelo componente `vitrine` ([`galeria.js`](../jogo/js/galeria.js)), um por asset:

- **Pedestal:** cilindro escuro de 0,9 m de altura, com dois anéis neon na cor do asset, como o pilar do qubit.
- **Placa:** nome e origem do asset (Blender ou código, com os triângulos), inclinada 30° na frente do pedestal para ser lida de cima.
- **Medida automática:** os modelos do Blender chegam em escalas diferentes (a nave em L tem 13 m de comprimento; a girafa cabe na mão). A vitrine mede a caixa do modelo e o escala para caber no pedestal, apoiado no topo e centrado.
- **Giro lento:** cada asset gira entre 10 e 20 graus por segundo, para ser visto de todos os lados sem andar em volta. Os maiores giram mais devagar.
- **Arco:** os sete pedestais ficam em arco na frente de quem entra, virados para o centro, com o espaço e a Terra ao fundo.

A medida automática merece uma explicação. Um modelo do Blender pode ter a origem no chão, no centro ou em qualquer canto. A vitrine espera o modelo carregar, percorre todas as malhas, calcula a caixa que envolve todas elas no espaço do próprio modelo e, a partir dela, a escala que faz a maior medida caber no tamanho pedido. Depois move o modelo para que o fundo da caixa encoste no topo do pedestal e o centro fique no eixo de giro. Assim, a ponte da nave, que tem 13 metros, e a girafa, que tem 45 centímetros, aparecem lado a lado em tamanhos comparáveis, cada uma girando em torno do próprio centro.

A esfera de esponja está na galeria como a **primeira versão da medição**. Ela foi substituída no jogo pela esfera de metal, mas continua na galeria porque mostra o caminho do projeto: a mesma ideia (uma esfera com um ponteiro, como o vetor de estado) feita primeiro como modelo e depois como código.

### Fotos de cada asset

Capturas feitas no próprio jogo, com o asset na fase Assets ou no lugar onde é usado.

| Girafa de borracha (Blender) | Esfera de esponja (Blender) | Esfera de metal (código) |
|---|---|---|
| ![Girafa de borracha](imagens/assets/girafa-borracha.jpg) | ![Esfera de esponja](imagens/assets/esfera-esponja.jpg) | ![Esfera de metal com seta neon](imagens/assets/esfera-metal.jpg) |

| Ponte da nave (Blender) | Porta da nave fechada (Blender) | Porta aberta, com o Quântico pelo vão |
|---|---|---|
| ![Ponte da nave com a Terra na janela](imagens/assets/ponte-nave.jpg) | ![Porta 1. Quântico fechada](imagens/assets/porta-nave.jpg) | ![Porta aberta mostrando o Quântico](imagens/assets/porta-nave-aberta.jpg) |

| Terra (código e Natural Earth) | Qubit, esfera de Bloch (código) |
|---|---|
| ![Terra com os continentes reais](imagens/assets/terra.jpg) | ![Qubit na esfera de Bloch](imagens/assets/qubit-bloch.jpg) |

### Cenários de cada sala (código)

| Quântico: névoa azul | Qubit: galáxia rosa | Circuit: nascer do sol |
|---|---|---|
| ![Névoa azul do Quântico](imagens/assets/nevoa-quantico.jpg) | ![Galáxia rosa do Qubit](imagens/assets/ceu-galaxia.jpg) | ![Nascer do sol do Circuit](imagens/assets/ceu-nascer-do-sol.jpg) |

### Peças do circuito (Blender)

![Sala Circuit com H, controle e alvo ligados por cabo, X, T e medição, depois do Rodar](imagens/assets/circuit-pecas.jpg)

### A história de cada asset

#### Girafa de borracha

A girafa é o asset mais importante do Quântico e o mais detalhado do jogo, com 4.148 triângulos. Ela foi modelada em 30/11/2026 e ganhou o papel principal na reformulação do UX, quando os fenômenos quânticos deixaram de ser estações com botões e viraram pequenos jogos. A ideia era trocar a partícula abstrata por um objeto que qualquer pessoa reconhecesse e tivesse vontade de pegar. Um brinquedo de borracha tem as duas qualidades: é familiar, é simpático e deixa claro, pela própria forma, que pode ser apertado e girado.

No jogo, a girafa aparece em dois fenômenos. Na superposição, a mesma girafa está em três lugares ao mesmo tempo, translúcida e brilhante como um fantasma, e o jogador aposta em qual lugar ela vai aparecer quando for medida; cada lugar tem uma chance diferente. No emaranhamento, são duas girafas: girar uma faz a outra girar igual, mesmo com cada uma puxada para longe numa mão, e depois da medição elas passam a girar em sentidos contrários.

A modelagem foi feita inteiramente com formas simples combinadas: elipsoides para o corpo e a cabeça, troncos de cone para as pernas, o pescoço e a cauda, pequenas esferas para os olhos, as narinas e as pontas dos ossicones. O corpo fica deitado ao longo do eixo da frente, as quatro pernas terminam em cascos marrons, e o pescoço sai inclinado para a frente, como nas girafas de brinquedo. As manchas são discos achatados distribuídos sobre o corpo; cada um é colocado num ponto da superfície do elipsoide e girado para a normal daquele ponto, de modo que encosta na pele em vez de atravessá-la. No pescoço, as manchas alternam os lados e diminuem em direção à cabeça. Os olhos são pretos e brilhantes, cada um com um pequeno ponto branco emissivo de reflexo, o detalhe que mais dá vida ao rosto.

A girafa não usa textura. As cores vêm de cinco materiais simples: amarelo, marrom e creme, todos com pouca rugosidade para parecer borracha lisa, o preto dos olhos e o branco do reflexo. Por isso o arquivo dela é o mais leve entre os modelos, apesar de ter mais triângulos que todos os outros juntos. A girafa tem 0,45 m de comprimento e a origem na base, para apoiar no chão; quando o jogador a pega, o jogo compensa e gira o modelo pelo centro, para que ela não pareça presa pelos pés.

#### Esfera de esponja

A esfera de esponja foi o primeiro objeto feito para a medição, em 30/11/2026, junto com a girafa. A ideia original era um objeto que o jogador pegasse do chão e que mostrasse o vetor de estado de forma física: uma esfera de 24 centímetros de diâmetro com um ponteiro saindo do centro, inclinado como a seta na esfera de Bloch. A haste do ponteiro é ciano e a ponta é um cone magenta, as duas cores neon do jogo, com emissão para brilhar.

A superfície da esfera foi o maior desafio. Uma esponja tem poros de tamanhos variados e uma forma levemente irregular, e as duas coisas precisavam aparecer. A forma veio de uma icosfera, uma esfera feita de triângulos quase iguais, deformada por um ruído pequeno, de 8 milímetros, que tira a perfeição da bola sem deixá-la amassada. Os poros vieram de uma textura procedural com Voronoi e ruído, assada em uma imagem de 1024 pixels. Na primeira tentativa, os poros eram pequenos demais e a esfera parecia uma pedra; só depois de aumentados ela passou a ser lida como esponja. A textura é aplicada com uma projeção esférica, que evita uma costura visível.

Na reformulação do Quântico, a medição virou o jogo de descobrir a chance secreta de uma esfera: o jogador pega a esfera, a seta trava em ↑ ou ↓, e repetindo muitas vezes ele descobre a proporção. A seta precisava se mover e travar conforme o resultado, o que levou a esfera para o código, como esfera de metal. A esfera de esponja ficou como registro, na galeria, identificada como a primeira versão da medição.

#### Esfera de metal

A esfera de metal substituiu a esponja na medição e é feita inteiramente em código, a partir de formas do three.js. Ela tem três partes: uma esfera metálica polida, um anel fino no equador, um pouco mais escuro, que deixa ver a esfera girar, e uma seta neon ciano saindo do polo de cima. A seta representa o spin: ao pegar a esfera, ela trava para cima ou para baixo, e ao soltar a esfera volta ao suporte, preparada de novo no mesmo estado.

Metal é um material difícil em tempo real. Um metal polido quase não tem cor própria; ele mostra o que está à sua volta, e sem nada para refletir ele aparece preto. A solução foi criar um ambiente de reflexo em código: uma imagem pequena, desenhada num canvas, com um gradiente do branco ao azul escuro, quatro retângulos claros como luzes de teto e uma faixa ciano, convertida pelo three.js em um mapa de reflexos. A esfera reflete esse ambiente inventado, e o resultado parece metal sob luzes de estúdio, sem baixar nenhuma imagem.

#### Ponte da nave

A ponte da nave é o cenário do menu desde a reformulação do UX, quando o menu deixou de ser uma lista de botões e virou um lugar. Ela foi desenhada com a estética de uma nave real: casco cinza, costelas estruturais entre as portas e painéis de luz branca no teto entre as costelas.

Desde 16/12/2026 a nave tem a forma de um L, com 4 metros de largura:

- **Corredor das fases:** 11 metros, com as portas do Quântico, do Qubit e do Circuit, na ordem do aprendizado. O jogador começa numa ponta, e a janela fica ao fundo. As portas ficam alternadas nas duas paredes, com 2,3 metros entre uma e outra, para que só uma abra de cada vez quando se anda pelo meio.
- **Dobra do L:** 4 por 4 metros, com duas paredes de vidro do chão ao teto, na frente e na esquerda. Pela janela se vê a Terra, e é ela que dá escala ao lugar: o jogador está no espaço, olhando para casa. A dobra não tem painéis de luz no teto, para a vista se destacar.
- **Ala da direita:** 7 metros, com as portas de Assets e Vertical Slice, que não fazem parte da sequência das fases. No fim dela há uma porta fechada com a placa "Em breve", o lugar da próxima sala.

As paredes, o teto e o piso usam a textura `casco-paineis.png`, criada para a nave. Ela imita as chapas de um casco: um padrão de tijolos grandes forma os painéis, um segundo padrão de tijolos menores forma as subdivisões, e um ruído leve dá o desgaste. Tudo foi assado com o Cycles numa imagem de 1024 pixels. O modelo inteiro tem só 1.056 triângulos, porque uma sala é feita de superfícies grandes e planas; o detalhe está na textura e na luz, não na geometria.

A primeira versão da ponte, de 01/12/2026, era uma sala de 10 por 10 metros, com uma janela retangular, um console embaixo dela e portas neon, no estilo das primeiras salas do jogo. No mesmo dia, as portas foram refeitas em cinza, com as mesmas chapas do casco, para que a ponte inteira tivesse a aparência de uma nave real. O neon ficou reservado aos botões e às placas, os elementos que o jogador precisa encontrar.

#### Porta da nave

A porta é o asset que mais mudou ao longo do projeto, e o único com animação feita no Blender. No jogo, há seis portas iguais na nave: uma para cada sala, com o nome dela acima do vão, e uma fechada, no lugar da próxima.

##### Versões da porta

A porta passou por três versões até a que está no jogo. Os `.blend` das versões antigas ficam em [`assets-fonte/blender`](../assets-fonte/blender) como registro.

| Versão | Data | Arquivo | Como era | Situação |
|---|---|---|---|---|
| Porta de sala | 30/11/2026 | `porta-sala.blend`, gerado por [`porta-sala.py`](../assets-fonte/blender/porta-sala.py) | Moldura fixa e folha com cinco faixas de luz, que sobe e some dentro da verga; quatro *actions* (fechado, abrindo, aberto, fechando), de 1 s cada | Primeiro teste do movimento; não foi exportada para o jogo |
| Porta neon | 01/12/2026 | `porta-neon.blend`, gerado por [`modelos.py`](../assets-fonte/scripts/modelos.py) | Portal facetado com cantos cortados em 45°, chapas de metal e filetes neon (`metal-painel.png`); mesmo movimento, já com as *actions* Abrir e Fechar | Usada na primeira versão da ponte da nave; trocada pela porta cinza, que combina com o casco |
| Porta da nave | 03/12/2026 | `porta-nave.blend`, gerado por [`nave_menu.py`](../assets-fonte/scripts/nave_menu.py) | Porta retangular cinza com as chapas do casco (`casco-paineis.png`), no estilo da ponte | Em uso no jogo |

A porta de sala foi um estudo de movimento. A pergunta era como uma porta de nave deveria abrir: girando, como uma porta de casa, deslizando para o lado ou sumindo para cima. A resposta foi a folha subir e desaparecer dentro da verga, um movimento que não exige espaço livre na frente nem dos lados da porta e que lembra as portas de ficção científica. A porta de sala tinha quatro *actions* separadas, incluindo os estados parados, para testar a sequência completa na linha do tempo do Blender.

A porta neon levou esse movimento para o estilo visual das primeiras salas do jogo: facetada, com cantos cortados em 45°, batentes inclinados, uma coroa trapezoidal para a placa com o nome e filetes de luz. As quatro *actions* viraram duas, Abrir e Fechar, porque os estados parados são só o começo e o fim de cada uma.

A porta da nave é a versão atual. Quando a ponte ganhou o casco cinza, a porta neon passou a destoar, e foi redesenhada como uma porta retangular simples, com vão de 1,3 por 2,2 metros, batentes e verga com as mesmas chapas do casco e uma folha com frisos. Com 246 triângulos, é o modelo mais simples do jogo.

##### Animação da porta

A animação da porta tem duas partes:

1. **No Blender:** o modelo é dividido em três partes com nome, que viram nós do `.glb`:
   - **`moldura`:** batentes e verga, fixa;
   - **`folha`:** a parte que se move, com o pivô no topo do vão;
   - **`campo`:** o plano atrás da folha, onde aparece o mapa de destino.

   A folha tem duas *actions* com quadros-chave, **Abrir** e **Fechar**: a escala vertical vai de 1 a 0 (e volta) em 20 quadros a 30 fps. Como o pivô está no topo, a folha sobe e some dentro da verga, como uma porta de nave. As *actions* são exportadas no `.glb` pelo script [`nave_menu.py`](../assets-fonte/scripts/nave_menu.py).
2. **No jogo:** o componente `porta-mapa` ([`nave.js`](../jogo/js/nave.js)) faz o mesmo movimento por código, a cada quadro, em vez de tocar a *action* pronta. Assim a abertura depende do corpo de quem joga:
   - a porta abre quando o jogador chega a menos de 2 m, ou quando clica nela, em 0,65 s, com uma curva suave (*smoothstep*) no começo e no fim;
   - se o jogador se afasta no meio do caminho, ela volta a fechar do ponto em que estava;
   - enquanto abre, o vão mostra ao vivo o mapa de destino, e o som da porta sai da própria porta;
   - com a porta toda aberta e o jogador a menos de 0,6 m, ele passa para o mapa de destino.

A razão de refazer a animação em código é que uma *action* pronta tem começo, meio e fim fixos. Ela serve para uma porta que abre sempre inteira, mas não para uma porta que responde à distância do jogador, para no meio e volta. Fazendo o movimento por código, a folha acompanha o corpo: chegar perto abre, recuar fecha, hesitar deixa a porta entreaberta. A *action* do Blender continua no arquivo como a referência do movimento, com a mesma escala, o mesmo pivô e a mesma direção.

##### A vista do destino pelo vão

O detalhe mais elaborado da porta não é um asset, mas depende dele. Todas as salas do jogo existem ao mesmo tempo na mesma cena, e só uma fica visível. Para mostrar a sala de destino no vão de uma porta, o jogo desenha a cena uma segunda vez numa textura, com o céu, a névoa e a luz da sala de destino, a partir de uma câmera colocada "do outro lado" da porta. A projeção dessa câmera passa exatamente pelo retângulo do vão, então a imagem muda conforme a posição do jogador, como uma janela de verdade, e não como uma foto colada na parede. O nó `campo` do modelo é o plano onde essa imagem aparece. Quando a porta abre, o jogador já vê, e com o som da porta já ouve, para onde vai.

#### Terra

A Terra aparece em dois lugares: ao longe, pela janela da ponte da nave, e de perto, num pedestal da galeria. Desde 17/12/2026 os continentes são os reais. O contorno das terras vem do Natural Earth, um conjunto de mapas de domínio público usado em atlas e bibliotecas de geografia, no arquivo `ne_50m_land.geojson`. O script [`terra_continentes.py`](../assets-fonte/scripts/terra_continentes.py) desenha esse contorno numa imagem de 1024 por 512 pixels, no formato que envolve uma esfera, com dois canais:

- **Vermelho:** quanto de cada pixel é terra, com a costa suavizada.
- **Verde:** a proximidade da costa no mar, para o mar raso em volta dos continentes.

O resultado, `terra-continentes.png`, tem 139 KB. O arquivo do Natural Earth não vai para o jogo nem para o repositório, só a imagem gerada.

As cores continuam sendo pintadas em código, no momento em que o jogo abre, no mesmo estilo da Terra anterior:

- **Terra firme:** deserto nas faixas entre 15° e 35° de latitude, onde ficam o Saara, a Arábia e o interior da Austrália; verde nos trópicos; e tons mais frios acima de 52°.
- **Gelo:** na Antártida, na Groenlândia e no mar do Ártico, com a borda irregular dada por um ruído.
- **Nuvens:** continuam sendo um ruído tridimensional, numa segunda esfera um pouco maior, que gira mais rápido que o planeta.

A Terra da janela e a da galeria usam a mesma textura, pintada uma vez só.

A primeira versão, de 02/12/2026, tinha continentes inventados por ruído. A ideia era que a Terra fosse reconhecida como "um planeta azul com continentes e nuvens", sem baixar uma imagem grande de satélite. Na prática, os continentes inventados faziam o planeta parecer outro, e não a Terra vista da nave. Com o contorno do Natural Earth e as cores pintadas em código, a Terra fica reconhecível e o jogo baixa 139 KB, contra vários megabytes de uma foto de satélite.

#### Qubit

O qubit é o centro da sala Qubit e o único asset que é, ao mesmo tempo, cenário e instrumento. Ele é a esfera de Bloch: uma esfera transparente, com uma seta que representa o estado e os arcos dos ângulos θ e φ. No equador fica o ciclo trigonométrico, que liga o ângulo φ ao seno e ao cosseno que o jogador conhece da escola. A esfera tem diâmetro de 3/5 da altura do jogador, 0,96 m, e fica sobre um pilar, na altura do olhar; essa escala foi decidida em 17/11/2026, depois que uma versão com 1/3 da altura ficou baixa e pequena demais.

Na galeria, um qubit menor fica sobre um pedestal, com a seta inclinada em θ = 60° e φ = 30°, para que a seta, os arcos e o ciclo apareçam juntos. Como todo o qubit é desenhado a partir do estado, essa versão de vitrine é o mesmo componente da sala Qubit com outros números.

#### Céus e cenários

Cada sala tem um céu próprio, e nenhum deles usa imagem: todos são pintados em código, em canvas ou com partículas, quando o jogo abre.

- **Espaço (menu e galeria):** um céu preto com 1.500 estrelas espalhadas em volta toda, como no espaço, onde não há chão nem horizonte.
- **Névoa azul (Quântico):** a sala não tem céu, e sim uma névoa azul escura. A névoa é linear: ela é transparente até 3 metros do jogador e total a partir de 6 metros. O efeito é um círculo de visão em volta de quem joga, que esconde as paredes da sala e deixa só o fenômeno em foco. A névoa é o que permite trocar de fenômeno: o anterior volta para dentro dela e o novo sai dela até o palco.
- **Galáxia rosa (Qubit):** uma nebulosa roxa e rosa ao fundo, uma espiral de partículas brilhantes e um núcleo branco. A galáxia combina com a cor rosa da sala e coloca o qubit, a menor unidade de informação quântica, diante da maior escala do universo.
- **Nascer do sol (Circuit):** um céu laranja e amarelo com um sol listrado no horizonte, que lembra as paisagens neon dos anos 1980 e dá ao Circuit, a sala da construção, a luz mais quente da experiência.

#### Peças do circuito

As peças da sala Circuit foram modeladas em 09/12/2026, todas num único script, [`circuit.py`](../assets-fonte/scripts/circuit.py), rodado pelo MCP for Blender com o Blender aberto. O script não começa do zero: ele carrega as funções e os materiais de [`modelos.py`](../assets-fonte/scripts/modelos.py), os mesmos da bancada de experimentos e do pedestal do qubit. Assim, as peças nascem no mesmo estilo dos assets anteriores, low-poly e facetado, com hexágonos, filetes neon nas arestas e a textura `metal-painel`.

O circuito foi pensado como um painel vertical de frente para o jogador, como um diagrama de circuito no quadro: os fios dos qubits correm na horizontal e as portas encaixam neles com o símbolo virado para a frente. Cada peça é um nó com nome próprio dentro de um único arquivo, `circuit-pecas.glb`, com pivô no centro e mapa UV. O jogo carrega o arquivo uma vez e clona cada peça pelo nome quando precisa dela ([`circuito.js`](../jogo/js/circuito.js)).

| Grupo | Peças | No jogo |
|---|---|---|
| Portas | `porta-h` (ciano), `porta-x` (vermelha), `porta-y` (verde), `porta-z` (azul), `porta-s` (amarela), `porta-t` (laranja), `porta-medicao` (mostrador com ponteiro): blocos de 16 cm, do tamanho da mão | Na barra de peças à direita, de onde são puxadas para o painel |
| Porta controlada | `cnot-controle` (ponto), `cnot-alvo` (⊕), `cnot-ligacao` (barra de 1 m) | Controle e alvo na barra; a barra de ligação é esticada pelo jogo e vira o cabo entre dois pontos |
| Pontos do circuito | `encaixe` (hexágono onde a porta é colocada), `entrada-qubit` (emissor do \|0⟩), `detector-saida` (tela com barras de 0 e 1) | Cinco encaixes por fio, com a entrada no começo e o detector no fim, que mostra o resultado depois do Rodar |
| Acessórios | `painel-circuito` (2,6 × 1,2 m), `botao-executar` (hexágono com o símbolo de play) | O painel é esticado na altura para ir de 30 cm do chão a 1,9 m; o botão fica na faixa de baixo, abaixo dos detectores |
| Reserva | `porta-vazia`, `fio-curva`, `cabo-energia`, `bandeja-portas` | Modeladas para portas futuras e para a ambientação; ainda não usadas |

Duas decisões vieram dos testes no Quest. A primeira foi o painel: na versão inicial ele ia de 0,7 m a 1,9 m, e o botão Rodar ficava em cima do resultado do terceiro fio; o painel desceu até perto do chão e o botão foi para a faixa livre de baixo. A segunda foi a profundidade do cabo: a ponta ficava 13 cm à frente do encaixe e, vista de lado, parecia cair fora do hexágono; ela passou a ficar rente ao encaixe, com um anel rosa em volta de cada encaixe ligado.

### Modelos 3D (Blender)

Todos gerados por script Python no Blender, o que permite refazer e ajustar cada um.

| Asset | Arquivo no jogo | Triângulos | Onde aparece | Script de origem |
|---|---|---|---|---|
| Girafa de borracha | `assets/models/pelucia-girafa.glb` | 4.148 | Quântico: superposição e emaranhamento | [`itens_quantico.py`](../assets-fonte/scripts/itens_quantico.py) |
| Ponte da nave | `assets/models/nave-menu.glb` | 1.056 | Menu | [`nave_menu.py`](../assets-fonte/scripts/nave_menu.py) |
| Porta da nave (moldura, folha e campo) | `assets/models/porta-nave.glb` | 246 | Menu: uma porta por modo | [`nave_menu.py`](../assets-fonte/scripts/nave_menu.py) |
| Esfera de esponja com ponteiro | `assets/models/esfera-esponja.glb` | 1.506 | Fase Assets, como primeira versão da medição (no jogo, foi substituída pela esfera de metal) | [`itens_quantico.py`](../assets-fonte/scripts/itens_quantico.py) |
| Peças do circuito (20 peças) | `assets/models/circuit-pecas.glb` | 2.842 | Circuit e a exposição do circuito no Vertical Slice | [`circuit.py`](../assets-fonte/scripts/circuit.py) |

O script [`modelos.py`](../assets-fonte/scripts/modelos.py) também modela o pedestal do qubit e a bancada de experimentos do Circuit, que ainda não estão no jogo.

### Gerados em código

Pelo critério da seção 1, ficam em código os objetos que representam dados ou que se beneficiam de variação procedural: a Terra (cores e nuvens em código, sobre o contorno real dos continentes), a galáxia em espiral, o céu de nascer do sol, as estrelas, a névoa do Quântico, a esfera de metal com a seta neon, a esfera de Bloch e as plataformas neon.

### Peso no jogo

| Arquivo | Tamanho | Triângulos | O que pesa |
|---|---|---|---|
| `esfera-esponja.glb` | 989 KB | 1.506 | Textura de 1024 px dos poros, embutida |
| `circuit-pecas.glb` | 744 KB | 2.842 | Textura `metal-painel` e a emissão dela, embutidas; 14 materiais |
| `nave-menu.glb` | 661 KB | 1.056 | Textura das chapas do casco |
| `porta-nave.glb` | 606 KB | 246 | Mesma textura do casco, embutida de novo |
| `pelucia-girafa.glb` | 130 KB | 4.148 | Geometria; cores sem textura |

Os modelos somam 3,1 MB e o áudio 5,3 MB; o jogo inteiro, com código, tem 8,7 MB. No Quest, o que custa é o número de malhas e o tamanho das texturas, não os triângulos: o modelo com mais triângulos, a girafa, é o mais leve, e a porta é uma malha pequena com uma textura grande.

A tabela também mostra onde está a próxima economia possível. A ponte e a porta carregam a mesma textura de casco, cada uma com a sua cópia. Se as duas compartilhassem um único arquivo de textura, o jogo baixaria cerca de 600 KB a menos. Como o total já é pequeno para o Quest, a duplicação ficou registrada aqui em vez de complicar a exportação.

### Texturas assadas

| Textura | Uso |
|---|---|
| `casco-paineis.png` | Chapas do casco da nave e das portas |
| `esponja.png` | Superfície da esfera de esponja |
| `campo-porta.png` | Campo de energia no vão da porta neon |
| `metal-painel.png`, `metal-painel-emissao.png` | Porta neon, pedestal do qubit e peças do circuito |
| `circuito.png`, `circuito-emissao.png` | Bancada de experimentos do Circuit |

Todas ficam em [`assets-fonte/texturas`](../assets-fonte/texturas) e entram no jogo embutidas nos `.glb`. As texturas com `-emissao` no nome são mapas de brilho: o que é claro nelas acende no modelo, e é assim que os filetes de luz da porta neon e as trilhas do circuito brilham sem precisar de luzes na cena.

### Como refazer cada asset

Na raiz do repositório, com o Blender no PATH:

| Asset | Comando | Gera |
|---|---|---|
| Texturas | `blender -b -P assets-fonte/scripts/texturas_blender.py` | `assets-fonte/texturas/*.png` |
| Girafa e esfera de esponja | `blender -b -P assets-fonte/scripts/itens_quantico.py` | `.blend` e `.glb` dos dois itens, com a textura da esponja |
| Ponte e porta da nave | `blender -b -P assets-fonte/scripts/nave_menu.py` | `nave-menu` e `porta-nave`, `.blend` e `.glb` |
| Porta neon, pedestal e bancada | `blender -b -P assets-fonte/scripts/modelos.py` | `.blend` e `.glb` de cada um; os `.glb` não são carregados pelo jogo |
| Peças do circuito | `blender -b -P assets-fonte/scripts/circuit.py` | `circuit-pecas.blend` e `circuit-pecas.glb` |
| Porta de sala | `blender -b -P assets-fonte/blender/porta-sala.py` | `porta-sala.blend` |
| Continentes da Terra | `python assets-fonte/scripts/terra_continentes.py ne_50m_land.geojson` | `jogo/assets/textures/terra-continentes.png`, a partir do contorno do [Natural Earth](https://www.naturalearthdata.com) |
| Mapa sonoro | `python assets-fonte/scripts/mapa_sonoro.py` | `docs/imagens/mapa-sonoro.png` |

Os scripts também rodam no Blender aberto, enviados pelo MCP for Blender, e montam cada modelo numa cena nova, sem mexer no que estiver aberto.

### Sons

| Arquivo | Uso |
|---|---|
| `assets/audio/trilha-menu.mp3`, `assets/audio/trilha-signal.mp3`, `assets/audio/trilha-orbit.mp3`, `assets/audio/trilha-orbit-pattern.mp3` | Trilha: uma faixa em laço para a ponte e uma por sala (Quântico, Qubit, Circuit e Vertical Slice) |
| `assets/audio/superposicao.mp3`, `medicao.mp3`, `emaranhamento.mp3`, `qubit.mp3`, `circuito.mp3` | Narração dos textos fixos do Quântico, do Qubit e do Circuit (ElevenLabs) |
| `assets/audio/porta.mp3` | Porta da nave abrindo, posicional (sai da própria porta) |
| `assets/audio/bipe.mp3` | Bipe de interface ao clicar em um botão |

O inventário completo de assets sonoros, o percurso sonoro pela nave e o funcionamento do som no código estão em [`mapa_sonoro.md`](mapa_sonoro.md).
