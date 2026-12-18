# Vertical slice: interação, agência e affordances

Este documento faz as atividades da aula 4 de Experiências Imersivas (*Interação, agência e affordances no espaço tridimensional*) sobre o Qubit Lab VR. Ele escolhe a fatia do jogo que vai ao teste, nomeia o loop central, diz o que fica de fora e monta a tabela de pontos de interação. O que está aqui é o mapeamento do vertical slice, ou seja, como ele foi desenhado para atender o projeto e quais golfos ele promete fechar. O teste cruzado foi feito em quatro rodadas com outras equipes, e as recomendações delas estão na seção 7.

## 1. A fatia no jogo

A fatia é a quinta porta da ponte da nave, **5. Vertical Slice**, que leva a uma sala própria (o mapa `slice` em [`index.html`](../jogo/index.html)). A sala é um museu com três exposições, cada uma no seu lugar e com a sua cor:

- **Emaranhamento, à esquerda, em rosa:** duas girafas de borracha, A e B, flutuam ligadas por um feixe tracejado. Elas podem ser pegas, afastadas e giradas. Antes da medição, as duas giram juntas; depois de apertar **Medir**, cada uma aponta para um lado e passam a girar ao contrário uma da outra. Um painel ao lado traz o texto teórico do fenômeno, e o feixe mostra a distância entre as duas, com a meta de afastá-las 3 metros.
- **Qubit, à direita, em ciano:** a esfera de Bloch sobre um pilar, com a seta do estado. O jogador gira a seta, e um painel ao lado mostra a chance de medir 0 ou 1, o estado conhecido mais próximo e um desafio que pede para encontrar um estado (|0⟩, |1⟩, |+⟩, |−⟩, |+i⟩ ou |−i⟩).
- **Circuito, ao fundo, em amarelo:** um painel com três fios de qubit, cada um com a entrada |0⟩, cinco encaixes e um detector. Ao lado fica uma barra com as peças feitas no Blender (as portas H, X, Y, Z, S e T, a medição, o controle e o alvo da CNOT) e o cabo; quando o jogador chega perto da exposição, a barra passa a acompanhá-lo, sempre à direita e ao alcance da mão. O jogador puxa uma peça e solta no encaixe, e o cabo liga quaisquer dois pontos de quaisquer fios (peça, encaixe vazio, entrada ou detector); um Controle ligado a uma porta de outro fio vira a versão controlada dessa porta. O botão **Rodar** simula os três qubits: um fluxo de luz corre pelos fios, as peças piscam quando ele passa, um pulso cruza cada cabo e, no fim, cada detector mostra a chance de 0 e de 1 (ou o resultado sorteado, se o fio tiver a peça de medição). O botão **Limpar** esvazia o painel.

As três exposições são cópias das que já existem nas salas Quântico, Qubit e Circuit, com nomes e ações próprios. Mexer no museu não altera as salas originais. A fatia também traz duas camadas de interação que valem para o jogo todo: o **destaque ao apontar** ([`destaque.js`](../jogo/js/destaque.js)), que acende em ciano o que dá para pegar ou medir e dá um toque curto no controle, e a **pinça com as mãos** ([`maos.js`](../jogo/js/maos.js)), que permite pegar, medir, girar o qubit e apertar botões ao alcance sem controle e sem nenhum tipo de locomoção.

A fatia traz também a **entrada sem as mãos** do grupo, a mecânica da aula 6: mira com o olhar, carrega com a amplitude do aceno, dispara no aceno ([`olhar-aceno.js`](../jogo/js/olhar-aceno.js) e [`aceno.js`](../jogo/js/aceno.js)). O centro da vista mira o botão Rodar do circuito, o Rodar da bancada ou o Medir das girafas; o alvo acende e um anel com a dica "Acene com a cabeça" aparece no centro da vista. Um aceno (a cabeça desce pelo menos 10° e volta em até 0,7 s) confirma o alvo, e no Rodar a força do aceno define a velocidade do fluxo: um aceno de 15° dá o tempo normal, e acenos maiores fazem o fluxo correr mais rápido.

## 2. Conceitos da aula

### Affordance, affordance percebida e signifier

A aula parte de uma porta real e de duas perguntas: como a pessoa sabe o que pode fazer, e como sabe o que fez. Para **Gibson**, affordance é uma relação entre o corpo e o ambiente, que existe sendo percebida ou não: um degrau da altura do joelho oferece subir para quem tem aquele corpo. **Norman** separa a affordance da **affordance percebida**, o que a pessoa vê que pode fazer, e do **signifier**, o sinal de onde e como agir. A consequência para o projeto é direta: quem desenha não desenha a affordance, desenha o sinal. No VR isso pesa mais, porque a maçaneta virtual não tem peso nem resistência; ela só comunica o que oferece pela forma, pela luz e pela resposta ao toque.

No Qubit Lab VR, os signifiers são a moldura neon dos botões, o brilho em ciano que aparece quando o laser passa sobre um objeto pegável, a placa com o nome em cima de cada porta e de cada exposição, e o próprio formato dos objetos: uma girafa de borracha pede para ser pega, uma seta pede para ser girada.

### Golfos de execução e de avaliação

O ciclo de ação de Norman tem seis passos em volta de uma meta: planejar, especificar e executar, de um lado; perceber, interpretar e comparar, do outro. Entre a pessoa e o mundo do jogo ficam dois golfos. O **golfo de execução** é a distância entre o que a pessoa quer fazer e o que ela consegue descobrir que dá para fazer; quem o fecha é o signifier. O **golfo de avaliação** é a distância entre o que aconteceu e o que a pessoa consegue perceber e entender que aconteceu; quem o fecha é o feedback. Um golfo aberto aparece no jogo como hesitação (execução) ou como a pergunta "funcionou?" (avaliação).

### Feedback em três eixos

O feedback varia em **canal** (visual, sonoro, háptico), em **tempo** (imediato, contínuo, atrasado) e em **regime** (diegético, quando pertence ao mundo do jogo, ou não diegético, quando é interface). A aula liga isso ao inventário sonoro da aula 3: cada gatilho do [mapa sonoro](mapa_sonoro.md) já era um feedback, com a ação que o dispara, a resposta do mundo e um golfo que fica fechado ou continua aberto.

### Agência corporificada e flow

A agência corporificada é o corpo reconhecido como causa do que acontece: agir e ver o mundo responder ao gesto. O sentido da interação nasce no uso, não numa explicação anterior a ele, e por isso o jogo tira as instruções dos textos e deixa o objeto se explicar pela forma e pela resposta. O **flow** de Csikszentmihalyi fica entre a ansiedade e o tédio e pede metas claras, feedback imediato e desafio na medida da habilidade. Sem feedback imediato, o jogador para de jogar, sai do flow e começa a pensar: um golfo de avaliação aberto quebra o ritmo.

### Que corpo

Todo projeto mede a partir de alguém, e um projeto sem corpo declarado projeta para o corpo de quem fez. Na locomoção, o enjoo nasce do olho contra o corpo: o olho vê o corpo andar enquanto o ouvido interno sente o corpo parado. O teleporte dá menos enjoo e menos continuidade; o movimento contínuo dá mais continuidade e mais enjoo. A acessibilidade pede lembrar dos corpos que o projeto esquece: quem joga sentado, quem tem uma mão só ou um controle só, quem não alcança o alto ou o chão, quem não ouve bem e quem não vê bem. A resposta comum é a **redundância**: feedback em mais de um canal atende vários desses corpos ao mesmo tempo.

### Fatia vertical e fatia horizontal

A **fatia horizontal** é o jogo de ponta a ponta, ainda em graybox. A **fatia vertical** é um trecho curto que atravessa todas as camadas na qualidade final. No curso, as camadas são quatro: visual, interação, som e espaço e percurso. A fatia escolhida deve ser o trecho com o loop central e com o maior risco de não funcionar, e é medida por seis critérios: duração de três a cinco minutos, loop central presente, camadas no nível final, golfos fechados, uma decisão de conforto explícita e jogável sem explicação por quem não fez o jogo.

## 3. Checagens da aula

### Que objeto do jogo parece disponível e não é?

Os painéis de texto e as placas. O painel do emaranhamento e o painel do qubit têm a mesma moldura neon e o mesmo fundo dos botões, então parecem clicáveis, mas não respondem ao laser. A placa "VERTICAL SLICE" no fundo do museu e os títulos das exposições têm o mesmo desenho. Dentro das exposições, o pilar e o disco do chão parecem fazer parte do objeto interativo e também não respondem. O destaque ao apontar ajuda a separar os dois casos, porque só o que é interativo acende, mas a moldura igual continua prometendo uma ação que não existe.

### Em que momento não dá para saber se a ação funcionou?

Ao apertar **Medir** no emaranhamento quando as girafas já estão medidas. O botão dá o bipe, mas nada muda no mundo, porque a medição só acontece uma vez até **Reiniciar**; o jogador ouve a confirmação e não vê resultado. O mesmo vale para **Reiniciar** com as girafas já na posição inicial e sem medição. No qubit, o golfo aparece quando a seta chega perto de um estado sem chegar à tolerância de 8 graus: o painel mostra "entre estados" e o jogador não sabe se falta pouco ou muito. Esses são os golfos de avaliação abertos da fatia.

### Um gatilho e o golfo que ele fecha

O gatilho é **pegar uma girafa**. A ação que o dispara é apontar o laser para a girafa e segurar o gatilho ou o botão lateral do controle (no PC, segurar o botão do mouse sobre ela; com as mãos, fazer a pinça perto dela). Antes da ação, o destaque fecha o golfo de execução: a girafa acende em ciano e o controle dá um toque curto, dizendo que aquilo pode ser pego. Depois da ação, a resposta fecha o golfo de avaliação: a girafa vem para a mão, o controle vibra mais forte e, se as girafas ainda não foram medidas, a outra girafa gira junto com o pulso do jogador, o que mostra ao mesmo tempo que a ação funcionou e o que é o emaranhamento.

### Que trecho cumpre os seis critérios?

O museu, do momento em que o jogador entra pela porta 5 até voltar ao menu. É o único trecho que junta, em três a cinco minutos, as duas ideias centrais do jogo (um qubit e dois qubits ligados), com as quatro camadas presentes e com o loop central completo. A seção 5 aplica a régua critério por critério.

## 4. Atividade da equipe: escolha da fatia

### O trecho

O trecho dura de três a cinco minutos e segue este percurso:

| Etapa | Onde | O que o jogador faz | Tempo estimado |
|---|---|---|---|
| 1 | Ponte da nave | Atravessa o corredor até a janela, vira à direita, encontra a porta 5 e chega perto e a porta abre mostrando o museu pelo vão | 20 a 30 s |
| 2 | Entrada do museu | Olha em volta e vê as três exposições, cada uma no seu lugar | 10 a 20 s |
| 3 | Exposição do emaranhamento | Pega as girafas, gira uma e vê a outra girar junto, mede, gira de novo e vê a outra girar ao contrário, tenta afastá-las 3 metros | 1 min a 1 min 30 s |
| 4 | Exposição do qubit | Gira a seta, acompanha as chances no painel e procura o estado pedido no desafio | 45 s a 1 min |
| 5 | Exposição do circuito | Puxa portas da bancada, encaixa nos fios e liga o controle ao alvo com o cabo | 1 min a 1 min 30 s |
| 6 | Saída | Aperta MENU no chão e volta à ponte | 10 s |

### O loop central

**Apontar, agir sobre um objeto quântico e ver o estado responder.** Nas três exposições o jogador repete o mesmo ciclo: um objeto acende quando é apontado, o gesto o move ou gira, e o estado responde na hora, seja a outra girafa girando, o painel mudando as chances ou a peça encaixando no fio. Medir fecha o ciclo e muda as regras do que vem depois: as girafas medidas passam a girar ao contrário, e o desafio do qubit sorteia um novo estado quando o atual é encontrado.

### O que fica de fora

- **A sala Quântico completa:** a superposição e a medição com a esfera de metal ficam fora; o emaranhamento entra como representante dos fenômenos.
- **A sala Qubit original:** a fatia usa uma cópia do qubit, sem a barra lateral que acompanha o jogador.
- **O som do circuito:** o fluxo do Rodar ainda não tem som próprio, só o bipe de interface.
- **A sala Assets:** a galeria é vitrine, sem o loop central.
- **A narração:** o narrador só fala nas salas Quântico, Qubit e Circuit; no museu, o texto do emaranhamento é lido no painel.
- **A trilha específica do museu e os sons dos objetos:** os 11 sons desenhados no inventário e não implementados continuam fora.

### A tabela de pontos de interação

Uma linha por ponto de interação. As colunas de signifier e feedback descrevem o que o jogo faz hoje e qual golfo cada uma deve fechar. As cinco colunas do teste servem de roteiro para o teste cruzado, em que a equipe convidada joga sem explicação e pensando em voz alta, enquanto os autores só observam e anotam. Hesitação é golfo de execução; dúvida sobre o resultado é golfo de avaliação. O que as equipes apontaram está registrado por teste na seção 7.

| Ponto de interação | Signifier (golfo de execução) | Feedback (golfo de avaliação): canal, tempo, regime | O que tentou | Onde hesitou | Onde perguntou o que aconteceu | Onde o ritmo quebrou | Onde houve desconforto |
|---|---|---|---|---|---|---|---|
| Porta 5 na ponte | Placa "5. Vertical Slice" sobre a porta; porta igual às outras quatro | Visual contínuo e diegético: a folha sobe ao chegar a 2 m e o vão mostra o museu. Sonoro imediato e diegético: o som da porta sai dela, posicional | | | | | |
| Passar pela porta | Vão aberto com a vista do museu | Visual imediato: corte para o museu ao chegar a 0,6 m do vão; não diegético | | | | | |
| Andar pelo museu (controle) | Chão em grade neon e discos com anel colorido marcando cada exposição | Visual contínuo: o mundo se move com o analógico a 1,6 m/s; limite invisível na borda da plataforma | | | | | |
| Apontar uma girafa | Laser ciano do controle; a girafa acende em ciano ao ser apontada | Visual imediato e diegético: brilho na girafa. Háptico imediato: toque curto de 25 ms | | | | | |
| Pegar uma girafa | O brilho e o tamanho de mão da girafa | Visual imediato: a girafa vem para a mão. Háptico imediato: vibração de 40 ms. Visual contínuo: a outra girafa gira junto | | | | | |
| Afastar as girafas | Feixe tracejado entre elas com a distância escrita | Visual contínuo: a distância muda no feixe. Visual atrasado: ao passar de 3 m, a legenda fica dourada e, na primeira vez, saem faíscas douradas | | | | | |
| Botão Medir | Moldura rosa do botão, que acende ao ser apontada | Sonoro imediato e não diegético: bipe. Visual imediato e diegético: faíscas magenta nas duas girafas, que passam a apontar para lados opostos; o feixe fica ciano e a legenda diz "ligação invertida" | | | | | |
| Girar uma girafa medida | A legenda "ligação invertida" | Visual contínuo e diegético: a outra girafa gira ao contrário | | | | | |
| Botão Reiniciar | Moldura rosa do botão | Sonoro imediato: bipe. Visual imediato: as girafas voltam ao lugar e à orientação inicial | | | | | |
| Painel do emaranhamento | Moldura neon e texto | Nenhum: é leitura, sem resposta | | | | | |
| Apontar o qubit | A esfera translúcida com a seta rosa | Visual imediato: a esfera fica mais opaca e brilhante | | | | | |
| Girar a seta do qubit | A seta e o ciclo trigonométrico no equador | Visual contínuo e diegético: a seta gira com o pulso, e os arcos de θ e φ acompanham. Visual contínuo e não diegético: o painel muda as chances de 0 e 1 e o estado mais próximo. Háptico imediato ao começar | | | | | |
| Desafio do qubit | Caixa "Desafio: encontre…" no painel | Visual imediato: a caixa fica dourada com "Encontrou"; dois segundos depois, um novo estado é sorteado | | | | | |
| Puxar uma peça da bancada | Miniaturas das peças com o nome embaixo, sob a placa "PEÇAS: puxe para o painel"; a peça acende ao ser apontada | Visual imediato: uma cópia da peça vem para a mão ou para a ponta do laser | | | | | |
| Encaixar a peça no fio | Encaixes hexagonais vazios em cada fio; o encaixe de destino cresce enquanto a peça está na mão | Visual imediato e diegético: a peça prende no encaixe. Sonoro imediato e não diegético: bipe. Háptico imediato: vibração de 60 ms. Soltar longe do painel descarta a peça | | | | | |
| Ligar dois pontos com o cabo | Ícone do cabo com duas pontas rosa; depois da primeira ponta, a outra fica pendurada ao lado do ponto | Visual imediato: a barra do cabo liga os dois pontos, de qualquer fio, e acompanha quando uma peça muda de lugar. Sonoro: bipe. Háptico: vibração de 60 ms | | | | | |
| Botão Rodar | Botão verde com o símbolo de play no canto do painel e botão Rodar na bancada | Visual contínuo e diegético: o fluxo de luz corre pelos fios em cerca de 3 s, as peças piscam e um pulso cruza cada cabo. Visual atrasado: a chance de 0 e de 1 aparece sobre cada detector. Sonoro: bipe ao apertar e ao mostrar o resultado | | | | | |
| Botão Limpar | Moldura amarela sob a bancada | Sonoro imediato: bipe. Visual imediato: o painel fica vazio | | | | | |
| Pinça com as mãos | Bolinha ciano na pinça, que fica branca perto de algo interativo e dourada ao segurar | Visual imediato: o objeto acende ao chegar perto e responde à pinça como ao gatilho. Sem háptico | | | | | |
| Olhar e acenar (sem as mãos) | Anel ciano e a dica "Acene com a cabeça" no centro da vista quando o olhar está num alvo; o alvo acende como se o laser apontasse | Visual imediato: a ação do alvo acontece (o fluxo corre ou as girafas são medidas). Sonoro: bipe. Visual contínuo: no Rodar, o fluxo corre mais rápido com acenos mais fortes | | | | | |
| Botão MENU no chão | Moldura verde no chão, perto da entrada | Sonoro imediato: bipe. Visual imediato: corte para a ponte da nave | | | | | |

## 5. A régua dos seis critérios aplicada à fatia

| Critério | Como a fatia atende | O que ainda falta medir |
|---|---|---|
| **Duração** | O percurso da seção 4 soma de três a cinco minutos | O tempo real de quem joga pela primeira vez |
| **Loop central** | Apontar, agir sobre o objeto quântico e ver o estado responder, nas três exposições | Se o jogador repete o loop por vontade própria, sem ser mandado |
| **Camadas** | Visual: neon, galáxia, girafas e qubit na versão final. Interação: laser, gatilho, pinça e destaque. Som: trilha, bipe e porta posicional. Espaço e percurso: porta, museu com três exposições e retorno ao menu | O som é a camada mais fraca: não há som próprio dos objetos nem narração no museu |
| **Golfos fechados** | Cada ponto da tabela tem signifier e feedback, quase todos em dois canais | Os golfos abertos da seção 3 (Medir repetido, "entre estados") e os que o teste revelar |
| **Conforto** | Decisão explícita, descrita abaixo | Se alguém sente enjoo com o analógico contínuo |
| **Sem explicação** | Os textos são só teoria; o objeto se explica pela forma, pelo brilho e pela resposta | O teste cruzado é exatamente esta verificação |

### A decisão de conforto

A fatia não tem teletransporte de apontar e clicar. Com o controle, o jogador anda pelo analógico esquerdo em movimento contínuo e devagar (1,6 m/s) e gira o corpo de verdade para olhar em volta, sem giro pelo analógico, o que reduz a diferença entre o que o olho vê e o que o corpo sente. Com as mãos, sem controle, não há locomoção nenhuma: a pinça só pega, mede, gira e aperta. A troca de sala pela porta é um corte, sem movimento de câmera. As exposições foram montadas para serem usadas de pé e paradas, sem precisar andar no meio da interação: os botões ficam na altura da cintura e os objetos na altura do peito.

### O corpo declarado

A fatia mede a partir de um jogador de pé, com cerca de 1,60 m de altura de olhos, com dois controles ou duas mãos livres e numa área de pelo menos 2 × 2 m. O qubit fica com o centro a 1,49 m e as girafas a 1,5 m, na altura do olhar desse corpo. Os botões ficam a 0,75 m, perto da cintura.

### Acessibilidade e redundância

| Corpo | Como a fatia responde | Limite atual |
|---|---|---|
| Sentado | Os objetos ficam a menos de 1,6 m de altura e o laser alcança de longe | Os botões e o feixe foram pensados para quem está de pé |
| Uma mão ou um controle | Qualquer um dos dois controles aponta, pega e mede; a pinça funciona com uma mão só | Andar depende do analógico esquerdo |
| Pouco alcance | O laser alcança os objetos de longe, sem precisar esticar o braço; o botão MENU no chão também é clicável de longe | A pinça só alcança o que estiver a poucos centímetros da mão |
| Não ouve bem | Todo feedback sonoro tem um par visual: o bipe vem junto com o botão acendendo e o mundo mudando | O som da porta não tem equivalente visual além da própria porta abrindo |
| Não vê bem | O apontar tem resposta háptica (toque curto) e pegar tem vibração mais forte | Os resultados (distância, chances, estado) são só visuais |

## 6. Riscos e golfos ainda abertos

- **Sem narração no museu:** quem não lê o painel não recebe a teoria do emaranhamento; a narração do Quântico poderia tocar ao chegar perto da exposição.
- **O bipe é igual para tudo:** todos os botões dão o mesmo bipe, mesmo quando a ação não muda nada, como Medir em girafas já medidas.
- **Objetos sem som:** girafas, feixe e qubit não soam, então pegar, medir e girar dependem só do visual e do háptico; com as mãos, só do visual.
- **Painéis que parecem botões:** a mesma moldura neon em placas e botões é um signifier falso.
- **"Entre estados" no qubit:** o painel não diz se o jogador está perto ou longe do estado pedido.
- **A pinça com as mãos ainda não foi testada no Quest:** ela funciona em simulação no PC, mas a leitura real dos dedos só acontece no headset.
- **Meta de 3 m no emaranhamento:** pede que o jogador ande segurando uma girafa ou estique os dois braços, o que pode ser difícil sentado ou com pouco espaço.

O teste cruzado confirmou o risco da falta de narração, apontada também na sala Circuit, e trouxe outros que a equipe não tinha previsto, como a vertigem nos céus de universo e a girafa grudada no controle (seção 7).

## 7. Teste cruzado

O teste cruzado foi feito em quatro rodadas. Em cada uma, uma equipe convidada jogou a fatia no Meta Quest 3 sem explicação, enquanto a equipe do Qubit Lab VR observava. As recomendações abaixo são as que as equipes deram ao fim de cada rodada.

| Teste | Recomendação | O que foi observado | Golfo ou critério | Encaminhamento |
|---|---|---|---|---|
| 1 | Distância entre a mão e a girafa | No emaranhamento, a girafa segurada fica grudada no controle, colada à mão | Feedback e conforto: o objeto na mão cobre a vista e não parece estar sendo segurado | Afastar a girafa do controle enquanto ela é segurada |
| 1 | Menu do circuito longe no vertical slice | No museu, a bancada de peças da exposição do circuito fica longe de quem está diante do painel | Golfo de execução: as peças estão disponíveis, mas fora de alcance | Trazer a bancada para perto do jogador, como a barra que acompanha o jogador na sala Circuit |
| 2 | Tirar o número da porta Assets | A porta da galeria aparece numerada como as salas do jogo | Signifier: o número sugere que a galeria é uma fase do percurso, e ela é só uma vitrine | Tirar a numeração apenas da porta Assets |
| 2 | Vertigem nos universos | Os céus de universo, com galáxia e espaço, causaram vertigem | Conforto: falta uma referência estável no horizonte, e a galáxia gira ao fundo | Parar o giro da galáxia e dar ao céu uma referência fixa |
| 3 | Narração no Circuit | A sala Circuit não tem voz, ao contrário do Quântico | Golfo de avaliação e redundância: quem não lê o painel não sabe o que montar nem o que o resultado quer dizer | Gravar uma narração para o Circuit com a mesma voz do Quântico, que toque ao entrar na sala |
| 4 | Música como a do menu do Wii | A ponte da nave ficou em silêncio, e a equipe sentiu falta de uma música calma de menu | Som e presença: o silêncio na ponte quebra a continuidade entre as salas | Criar uma faixa original inspirada na música do menu do Wii para tocar na ponte |

As duas recomendações do teste 1 entraram no jogo em 17/12/2026:

- **Girafa longe da mão:** segurada pelo controle, a girafa fica 45 cm à frente dele, e não mais 14 cm. Ela continua seguindo o giro do pulso, mas deixa de cobrir a vista. A superposição, no Quântico, usa a mesma girafa e ganhou a mesma distância. Na pinça das mãos, a girafa continua presa entre os dedos.
- **Peças ao alcance no museu:** a barra de peças da exposição do circuito acompanha o jogador enquanto ele está a menos de 2 metros do centro da exposição, como na sala Circuit. Quando ele se afasta para outra exposição, a barra desliza de volta para o lado do painel, para não seguir o jogador pelo museu inteiro.

Na mesma versão, a sala Circuit ganhou um painel de texto à esquerda do montador, como os painéis do Quântico, com a mesma moldura e um texto do mesmo tamanho (54 palavras): o que é um circuito quântico, o que fazem as portas X e H, o Controle ligado por cabo e a medição. Em 18/12/2026 entraram as recomendações dos testes 3 e 4:

- **Narração no Circuit:** ao entrar na sala, o narrador lê o texto do painel, com a mesma voz do Quântico, e a música baixa durante a fala.
- **Música na ponte:** a nave ganhou a faixa *Cosmic Lounge Screen*, uma bossa nova calma de piano elétrico, marimba e sinos, original e no clima das telas de menu de console. Ela toca na ponte e dá lugar à música da sala quando uma porta abre.

As recomendações 3 (sem número na porta Assets) e 4 (vertigem nos céus de universo) ainda não entraram no jogo.
