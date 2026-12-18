# Mapa sonoro e inventário de assets sonoros — Qubit Lab VR

Este documento reúne tudo o que o Qubit Lab VR decidiu, desenhou e construiu sobre som. Ele nasceu como a atividade da aula 3 de Experiências Imersivas (*Som, presença e construção multissensorial*), que pede um mapa sonoro desenhado sobre a planta das salas da aula 2 e um inventário com uma linha por asset sonoro. Ao longo da sprint, o documento cresceu junto com o jogo: além do mapa e do inventário, ele conta por que o som importa numa experiência sobre física quântica, percorre a nave sala por sala do ponto de vista de quem escuta, explica como o som foi programado, registra os problemas que apareceram no caminho e mostra como cada conceito da aula chegou (ou ainda vai chegar) ao jogo.

A leitura pode seguir a ordem das seções, que vai do conceito à implementação, ou ir direto ao que interessa: o mapa está na seção 3, o inventário na seção 5 e o funcionamento no código na seção 7.

## 1. Por que o som importa nesta experiência

O Qubit Lab VR tenta ensinar computação quântica por imersão. Os conceitos que ele apresenta (superposição, medição, emaranhamento, o estado de um qubit) não têm aparência própria: ninguém nunca viu uma superposição. Por isso o jogo depende de metáforas visuais, como a girafa de borracha que está em três lugares ao mesmo tempo ou a esfera de metal com uma seta que trava para cima ou para baixo. A visão, porém, tem um limite claro dentro do headset: ela só alcança o que está na frente dos olhos, num campo de pouco mais de cem graus. Tudo o que acontece atrás ou ao lado de quem joga simplesmente não existe para a visão até que a cabeça se vire.

A audição não tem esse limite. Os ouvidos escutam em volta toda, o tempo todo, e o cérebro localiza uma fonte comparando o que chega a cada ouvido: a diferença de tempo, a diferença de volume e o jeito como a orelha filtra o som conforme a direção. É por isso que o som é, numa experiência imersiva, o canal que mais faz o corpo se mexer. Uma porta que abre à esquerda faz a cabeça virar para a esquerda antes que qualquer pensamento aconteça. No Qubit Lab VR esse reflexo é usado de propósito: o som chama o corpo para onde o conteúdo está.

Há um segundo motivo, mais ligado ao conteúdo. Muitas grandezas da física quântica são probabilidades e resultados discretos, e o som é muito bom em carregar esse tipo de informação. Dois tons tocando juntos, cada um com volume igual à sua probabilidade, fazem ouvir uma superposição como mistura; um tom agudo ou grave faz ouvir o resultado de uma medição antes de ler qualquer número. O som deixa de ser enfeite e passa a ser uma segunda representação do estado, ao lado da imagem.

Por último, o som organiza o espaço. A experiência é dividida em salas (a ponte da nave e uma sala para cada modo), e salas separadas tendem a parecer fases soltas de um jogo. Uma música própria para cada sala, que já começa quando a porta abre, e portas que deixam vazar o som do outro lado fazem a passagem entre as salas ser percebida como um caminho dentro de um mesmo lugar, a nave.

## 2. Os conceitos da aula que guiaram o desenho

A aula 3 apresentou um vocabulário para pensar o som, e cada termo virou uma pergunta feita a cada asset sonoro do jogo.

**Escuta causal.** A forma mais comum de ouvir é procurar a causa do som: o que, ou quem, está produzindo aquilo. A mesma onda sonora pode ser lida como causas diferentes conforme a cena; um zumbido grave numa ponte de nave é lido como máquinas funcionando, e é esse o papel do zumbido previsto para o menu. No jogo, a escuta causal é o que faz o laser curto da porta ser entendido como o mecanismo da porta abrindo, e não como um efeito solto.

**Escuta reduzida.** Na escuta reduzida o que importa são as qualidades do som em si (altura, volume, timbre, duração), sem pensar na causa. É a escuta que permite usar o som como dado: o tom agudo para ↑ e o grave para ↓ na medição, ou os dois tons do qubit com volumes iguais às probabilidades.

**Camadas.** Todo som do jogo pertence a uma de três camadas: voz (a narração), efeitos (porta, bipe, girafa, medição) e trilha (a música). Pensar em camadas ajuda a mixar, porque cada camada tem uma função e um volume, e uma pode abrir espaço para a outra, como a trilha que baixa quando a voz entra.

**Regimes.** Um som é diegético quando pertence ao mundo da cena (a porta que abre existe na nave), não diegético quando vem de fora dele (a trilha, a voz do narrador, o bipe de interface) e metadiegético quando é interno a quem vive a cena, como um pensamento ou uma tensão do corpo. No Qubit Lab VR o regime não é só uma classificação: ele decide o formato técnico do som, como explica a seção 6.

**Espacialidade e formatos.** A aula mostrou como os dois ouvidos localizam uma fonte e quais formatos de áudio existem: mono, estéreo, surround, binaural e o áudio baseado em objetos, em que cada som é uma fonte com posição no espaço e o motor calcula o que chega a cada ouvido. Um jogo em WebXR trabalha naturalmente com objetos: cada som pode ter uma posição, e o navegador do Meta Quest 3 aplica a função de transferência da cabeça (HRTF) para que o resultado nos ouvidos seja binaural.

**Silêncio.** O silêncio também é um asset. Tirar o som por um instante concentra a atenção e dá peso ao que vem depois, e por isso ele aparece no inventário como uma linha própria, antes da medição.

## 3. O mapa sonoro

![Mapa sonoro sobre a planta das salas](imagens/mapa-sonoro.png)

O mapa é desenhado sobre a planta das salas da aula 2 ([`planta-salas.jpg`](imagens/planta-salas.jpg)), atualizada com o que mudou desde então. O menu deixou de ser uma lista de botões e virou a ponte de uma nave espacial; cada sala é alcançada por uma porta na parede da ponte, e uma quarta porta leva à fase Assets, a galeria com todos os assets do jogo. O desenho mostra a ponte como era em 03/12/2026, uma sala quadrada; a nave atual, em L, está descrita na seção 4, e os sons são os mesmos. Cada número no mapa corresponde a uma linha do inventário da seção 5, e o desenho é gerado por um script ([`mapa_sonoro.py`](../assets-fonte/scripts/mapa_sonoro.py)), o que permite atualizá-lo sempre que a planta ou o inventário mudarem.

O mapa tem quatro tipos de marca:

- **Fontes no espaço:** os círculos marcam onde cada som nasce. Uma porta tem a sua fonte na própria porta; uma girafa, na própria girafa.
- **Direção de chegada:** as setas tracejadas ligam cada fonte ao jogador, o ponto de escuta, e mostram de que lado o som chega ao corpo.
- **Onde o corpo se vira:** no menu, ao ouvir uma porta abrir de lado (2) ou o som de uma sala vazar pelo vão (3); no Quântico, para onde a girafa aparece na medição (8) e para cada girafa emaranhada (11). São os momentos em que o som, e não a imagem, conduz o movimento.
- **Na cabeça:** os sons que não têm lugar no mundo (narração, trilha, retorno de interface, a pulsação metadiegética) aparecem listados dentro de cada sala como "na cabeça". Eles tocam presos à cabeça de quem joga, iguais nos dois ouvidos, sem direção: se o jogador girar, eles continuam no mesmo lugar em relação a ele.

A linha que liga as portas às salas também carrega som. Quando uma porta abre, o som da sala de destino passa pelo vão (3), e a sala é ouvida antes de ser vista. Esse vazamento é o que costura as salas numa nave só, do mesmo jeito que a imagem ao vivo do destino no vão costura o espaço visualmente.

## 4. Um percurso sonoro pela nave

Esta seção acompanha uma sessão de jogo do começo ao fim, do ponto de vista de quem escuta. Em cada momento, o texto diz o que já toca no jogo hoje e o que está desenhado no inventário para entrar depois.

### A chegada

O navegador não deixa uma página tocar som sozinha: é preciso um gesto de quem usa. Por isso a experiência começa em silêncio. No primeiro clique, tecla, toque na tela ou ao entrar no modo VR, o som é liberado. A ponte da nave, que é o menu, tem a sua própria faixa, *Cosmic Lounge Screen*: uma bossa nova calma de piano elétrico, marimba e sinos, no clima de tela inicial de console, criada a partir do teste cruzado (seção 7 do [`vertical_slice.md`](vertical_slice.md)). Cada sala principal tem a sua faixa, de um minuto, em laço: *Signal* no Quântico, *In Orbit* no Qubit e *Orbit Pattern* no Circuit. O Vertical Slice repete a faixa do Circuit. A música entra quando a porta da sala começa a abrir, antes de a pessoa passar por ela, então a sala de destino já se anuncia pelo som junto com a vista pelo vão. Se a pessoa se afasta e a porta fecha, a música da ponte volta; se ela chega perto de outra porta, a música dessa porta toma o lugar. Na volta de uma sala, toca de novo a música da ponte. A galeria de assets fica sem música. As trocas são em crossfade de pouco mais de um segundo. A trilha é não diegética e toca em estéreo, presa à cabeça. O papel dela é dar identidade a cada sala: cada modo tem o seu clima, e a música calma da ponte marca o ponto de partida. Na primeira versão a ponte ficava em silêncio, e no teste cruzado uma equipe sentiu falta de música ali: o silêncio quebrava a continuidade entre as salas.

### A ponte da nave

O jogador aparece na ponta de um corredor da nave, com uma janela de vidro do chão ao teto ao fundo, de onde se vê a Terra ao longe. A nave tem a forma de um L: no corredor ficam as portas das três fases e, depois da janela, uma ala à direita leva a Assets e Vertical Slice. No inventário, a ponte tem um zumbido grave (1), posicional, saindo da dobra do L, junto da janela. É um som de escuta causal: ninguém precisa ver motor nenhum para entender, pelo zumbido, que a nave está ligada. Esse som ainda não está no jogo.

Nas paredes estão as cinco portas, uma para cada sala, e uma porta fechada no lugar da próxima. No corredor, só uma porta abre de cada vez para quem anda pelo meio, então as músicas entram uma depois da outra. Quando o jogador chega a menos de 2 metros de uma porta, ou clica nela, a folha sobe para dentro da verga e o som da porta toca (2). Este som já está no jogo, e é o primeiro som posicional da experiência: ele sai da própria porta, na altura da folha, e chega aos ouvidos de acordo com a posição e o giro da cabeça. Se a porta está à esquerda, o som vem da esquerda; se o jogador gira a cabeça enquanto a porta abre, o som muda de lado junto. É um laser curto que some, escolhido porque soa como um mecanismo rápido e limpo, combinando com uma nave.

Pelo vão da porta aberta o jogador já vê a sala de destino, ao vivo. No inventário, o som dessa sala também passa pelo vão (3), crescendo à medida que o jogador se aproxima, para que a sala seja ouvida antes de ser vista, como o trovão que se ouve antes de ver a tempestade, exemplo usado na aula. Esse vazamento ainda não está no jogo.

Os botões da ponte, e de todas as salas, respondem ao clique com um bipe curto (4), que já está no jogo. Ele é não diegético e toca em estéreo, junto com uma vibração curta no controle que confirmou o clique. Som e vibração juntos dizem "sua ação foi recebida" sem que o jogador precise olhar para o botão. O bipe é uma variação mais aguda do mesmo laser da porta, o que mantém uma família sonora coerente: tudo o que é mecanismo da nave soa parecido.

### O Quântico

A porta 1 leva ao Quântico, uma sala tomada por uma névoa azul escura. A névoa esconde as paredes e deixa visível só um palco na frente do jogador, onde aparece um fenômeno por vez: superposição, medição ou emaranhamento. Uma barra à direita, que acompanha o jogador, permite escolher o fenômeno.

Ao entrar na sala, o narrador lê o texto do fenômeno que está em foco (5); ao escolher outro fenômeno na barra, ele lê o texto do novo. A narração já está no jogo. Ela é não diegética: é uma voz de fora do mundo, como um guia que explica a teoria enquanto o jogador olha e mexe nos objetos. Enquanto o narrador fala, a trilha baixa de volume, sem parar, e volta quando a fala termina. Essa técnica, o *ducking*, deixa a voz clara sem cortar a música, e evita que o jogador sinta um "buraco" quando a voz acaba. Se o jogador sai do Quântico no meio de uma fala, o narrador se cala, porque a fala explica algo que não está mais à frente dele.

Os textos narrados são os mesmos textos fixos do painel ao lado de cada fenômeno. Cada um tem de 30 a 50 palavras, explica a teoria e não dá instruções; a instrução fica a cargo do próprio objeto, que se explica pela forma e pela resposta ao toque. São estes:

> **Superposição.** Na física quântica, uma partícula pode estar em várias situações ao mesmo tempo, como a girafa que está nos três lugares de uma vez. Isso é a superposição. Só quando alguém mede é que ela "escolhe" um lugar, e cada lugar tem uma chance diferente de ser o escolhido.

> **Medição.** Medir um sistema quântico muda o sistema. Antes da medição, o resultado não está decidido: existem só chances, como 70% de dar para cima e 30% de dar para baixo. Ao medir, sai um único resultado, e ele fica fixo. Uma medição sozinha é sorte; repetindo muitas vezes, aparecem as chances.

> **Emaranhamento.** Duas partículas emaranhadas funcionam como um time: o que acontece com uma está ligado à outra, mesmo muito longe. Ao medir as duas, os resultados combinam sempre, como as girafas que apontam para lados opostos. Mas cada resultado é sorte, então não dá para usar isso para mandar mensagens.

A sala Circuit segue a mesma regra: ao entrar, o narrador lê o texto do painel à esquerda do montador, com a mesma voz e o mesmo *ducking*, e se cala se o jogador sai no meio da fala. Essa narração veio do teste cruzado, em que uma equipe notou que o Circuit não tinha voz, ao contrário do Quântico. O texto tem 54 palavras; na gravação, os números foram escritos por extenso para a voz lê-los direito:

> **Circuito quântico.** Um circuito quântico é uma receita para qubits. Cada fio é um qubit que começa em 0, e cada porta muda o estado dele: a X troca 0 por 1, e a H cria uma superposição. Ligada por cabo, a porta Controle decide se o Alvo muda. No fim, a medição mostra o resultado.

O Qubit completa o conjunto: ao entrar na sala, o narrador lê o painel à esquerda da esfera, de 56 palavras, do mesmo jeito:

> **O qubit.** Um bit comum vale 0 ou 1. Um qubit pode ser uma mistura dos dois, e a seta na esfera mostra qual é essa mistura. No polo de cima, ele é 0; no de baixo, é 1. No equador, a chance é igual para os dois. Quanto mais perto de um polo, maior a chance dele.

Escrever o texto uma vez e usá-lo no painel e na voz tem uma vantagem prática: quem lê e quem escuta recebem exatamente o mesmo conteúdo, e sempre que o texto muda a fala é gerada de novo a partir dele.

O inventário prevê para o Quântico um ambiente próprio de drone grave (6), que dá mistério à névoa. Os outros sons da sala acompanham os jogos de cada fenômeno e ainda não estão no jogo. A girafa de borracha faz o som de borracha apertada quando é pega ou solta (7), um foley que confirma o material e torna o objeto plausível. Na superposição, quando o jogador aposta e a girafa aparece em um dos três lugares, um estalo curto nasce exatamente ali (8), e o corpo se vira para o lugar escolhido pela medição antes de ver a girafa. Na medição, pegar a esfera de metal corta a trilha por meio segundo (9): é o silêncio antes do resultado, que dá peso ao instante em que a chance vira um fato. Em seguida, a seta trava em ↑ ou ↓ e a esfera toca um tom agudo ou grave (10), e o resultado é ouvido antes de ser lido. No emaranhamento, cada girafa emite o mesmo tom contínuo (11), que vem das duas direções mesmo quando as girafas estão afastadas, uma em cada mão; depois de medir, os tons ficam opostos, um agudo e um grave, como os resultados. Se o jogador afasta as girafas mais de 3 metros, uma pulsação interna começa a tocar (12). É o único som metadiegético do inventário: ele não vem do mundo nem de um narrador, ele representa a tensão de quem está esticando a ligação entre as duas.

### O Qubit

A porta 2 leva ao Qubit, uma sala com uma galáxia rosa ao fundo e um qubit no centro, na esfera de Bloch, sobre um pilar. No Qubit toca a faixa *In Orbit*, e o inventário prevê a voz do qubit (13): dois tons contínuos saindo do próprio qubit, um para |0⟩ e outro para |1⟩, cada um com volume igual à probabilidade de medir aquele valor. Com a seta no polo de cima, ouve-se só o tom de |0⟩; no equador, os dois tons igualmente; girando a seta, a mistura muda junto. É a sonificação do estado, e é a aplicação mais direta da escuta reduzida no projeto. Quando o jogador encontra o estado pedido pelo desafio, um som de acerto (14), não diegético, fecha a tarefa. Os dois sons ainda não estão no jogo.

### A fase Assets

A porta 4 leva à galeria com todos os assets do jogo, cada um girando sobre um pedestal. A galeria não tem som próprio no inventário: ela também não tem música, porque é um espaço de observação, e os assets que ela mostra têm o seu som no lugar onde são usados.

### O Circuit

A porta 3 leva ao Circuit, o modo de montar circuitos quânticos, que está em desenvolvimento. Nela toca a faixa *Orbit Pattern*, que se repete no Vertical Slice, o museu onde o circuito é uma das exposições. Os efeitos do Circuit, como o fluxo do botão Rodar, ainda não têm som.

## 5. Inventário de assets sonoros

Camada: voz (VO), efeito (FX) ou trilha. Regime: diegético (no mundo da cena), não diegético (fora dele) ou metadiegético (interno a quem joga). Formato: como o som chega ao corpo e onde toca. No jogo, um som posicional é calculado em tempo real pelo motor (Web Audio com HRTF) e chega binaural aos alto-falantes do Meta Quest 3 ou aos fones; um som estéreo fica preso à cabeça.

| # | Asset | Camada | Regime | Gatilho | Formato e dispositivo | Justificativa |
|---|-------|--------|--------|---------|-----------------------|---------------|
| 1 | Zumbido da nave | FX (sintetizado) | Diegético | Entrar no menu; toca em laço | Posicional na janela da ponte; binaural no Quest | **Ambiental:** estabelece o lugar. Pela escuta causal, um zumbido grave é lido como uma sala de máquinas, e a ponte passa a ser uma nave em funcionamento. |
| 2 | Porta abrindo | FX (laser curto que some) | Diegético | Jogador a menos de 2 m de uma porta, ou clicar nela | Posicional na porta; binaural no Quest | **Narrativa:** anuncia a passagem. Vindo de um lado, faz o corpo se virar para a porta que abriu. |
| 3 | Sala de destino pelo vão | Trilha e FX da sala de destino | Diegético | Porta aberta; o volume cresce ao se aproximar | Posicional no vão da porta; binaural no Quest | **Narrativa:** a sala é ouvida antes de ser vista, como o trovão do exemplo da aula. Liga as salas em um único lugar. |
| 4 | Bipe de interface | FX (laser curto, variação mais aguda) | Não diegético | Clicar em qualquer botão | Estéreo, junto com a vibração do controle | **Ambiental:** confirma a ação sem tirar os olhos do conteúdo. |
| 5 | Narração dos fenômenos, do Qubit e do Circuit | VO (narrador, gerada no ElevenLabs) | Não diegético | Entrar no Quântico, no Qubit ou no Circuit, ou escolher um fenômeno na barra lateral | Estéreo, preso à cabeça | **Narrativa:** entrega a teoria sem exigir leitura. É o texto fixo do painel, uma voz de fora do mundo, como um guia. |
| 6 | Ambiente da sala com névoa | Trilha (drone grave) | Não diegético | Entrar no Quântico; toca em laço | Estéreo, preso à cabeça | **Ambiental:** cria mistério e foco. Baixa durante a narração para a voz ficar clara. |
| 7 | Girafa de borracha | FX (foley: apertar borracha) | Diegético | Pegar ou soltar uma girafa | Posicional na girafa; binaural no Quest | **Ambiental:** dá matéria ao objeto. O som confirma que a girafa é de borracha e torna o mundo plausível. |
| 8 | Colapso da superposição | FX (sintetizado, um estalo curto) | Diegético | Medir, ao apostar em uma girafa | Posicional onde a girafa aparece; binaural no Quest | **Narrativa:** o som nasce no lugar escolhido pela medição, e o corpo se vira para lá antes de ver. |
| 9 | Silêncio antes de medir | Silêncio | Não diegético | Pegar a esfera para medir: a trilha some por meio segundo | Corte da trilha | **Silêncio:** a pausa dá peso ao instante da medição, o momento em que o resultado deixa de ser só chance. |
| 10 | Resultado da medição | FX (sintetizado) | Diegético | A seta da esfera trava em ↑ ou ↓ | Posicional na esfera; binaural no Quest | **Narrativa:** escuta reduzida. ↑ é um tom agudo e ↓ um tom grave, e o resultado é ouvido antes de ser lido. |
| 11 | Tom das girafas emaranhadas | FX (sintetizado, contínuo) | Diegético | Girafas emaranhadas, uma em cada mão | Posicional em cada girafa; binaural no Quest | **Narrativa:** o mesmo tom vem das duas direções, mesmo com as girafas afastadas. Depois de medir, os tons ficam opostos, um agudo e um grave. |
| 12 | Pulsação ao afastar as girafas | FX (sintetizado) | Metadiegético | Girafas a mais de 3 m uma da outra | Estéreo, preso à cabeça | **Narrativa:** um som interno de tensão, como se fosse de quem joga, enquanto a ligação é esticada. |
| 13 | Voz do qubit | FX (sintetizado, contínuo) | Diegético | Sempre no mapa Qubit; muda ao girar a seta | Posicional no qubit; binaural no Quest | **Narrativa:** sonificação do estado. Um tom para \|0⟩ e outro para \|1⟩, com o volume de cada um igual à sua probabilidade: a superposição é ouvida como mistura. |
| 14 | Acerto do desafio | FX (sintetizado) | Não diegético | Encontrar o estado pedido | Estéreo, preso à cabeça | **Narrativa:** recompensa o acerto e fecha o desafio. |
| 15 | Trilha do jogo | Trilha (uma faixa em laço por sala: *Cosmic Lounge Screen* na ponte, *Signal* no Quântico, *In Orbit* no Qubit, *Orbit Pattern* no Circuit e no Vertical Slice) | Não diegético | Na ponte, a faixa dela; a da sala entra quando a porta começa a abrir e sai se a porta fecha sem a pessoa entrar | Estéreo, preso à cabeça; crossfade entre faixas; baixa durante a narração | **Ambiental:** dá a cada sala o seu clima e anuncia o destino quando a porta abre. A música calma da ponte marca o ponto de partida. Baixa quando o narrador fala para a voz ficar clara. |

A justificativa de cada linha segue uma das funções do som vistas na aula. As linhas marcadas como **ambientais** estabelecem o lugar e a matéria das coisas: o zumbido diz que a nave funciona, o foley da girafa diz que ela é de borracha, a trilha diz que tudo é a mesma nave. As marcadas como **narrativas** conduzem a pessoa pela experiência e carregam conteúdo: a porta anuncia a passagem, a narração entrega a teoria, os tons da medição e do qubit são o próprio estado quântico em forma de som. A linha do **silêncio** é a única cuja função é a ausência.

### Já no jogo

Quatro das quinze linhas já tocam no jogo publicado, e elas cobrem as três camadas (voz, efeito e trilha), os dois regimes mais usados (diegético e não diegético) e os dois formatos (posicional e estéreo).

| # | Asset | Arquivos |
|---|---|---|
| 2 | Porta abrindo | `jogo/assets/audio/porta.mp3`, tocado como som posicional na porta que abre |
| 4 | Bipe de interface | `jogo/assets/audio/bipe.mp3` |
| 5 | Narração dos fenômenos, do Qubit e do Circuit | `jogo/assets/audio/superposicao.mp3`, `medicao.mp3`, `emaranhamento.mp3`, `qubit.mp3`, `circuito.mp3` |
| 15 | Trilha do jogo | `jogo/assets/audio/trilha-menu.mp3`, `trilha-signal.mp3`, `trilha-orbit.mp3`, `trilha-orbit-pattern.mp3` |

As outras onze linhas estão desenhadas com camada, regime, gatilho e formato. Todas elas entram pelo mesmo componente de som descrito na seção 7, ouvindo eventos que os objetos do jogo já emitem ou passarão a emitir; os tons do qubit, das girafas e da medição podem ser sintetizados no próprio navegador, sem arquivo de áudio.

## 6. Formato de áudio

| Formato | Onde entra no projeto |
|---|---|
| Posicional (objetos) | Fontes do mundo: a posição de cada som é um dado, e o motor recalcula a cada quadro quando a cabeça gira (linhas 1, 2, 3, 7, 8, 10, 11 e 13). |
| Estéreo | Narração, trilha, retorno de interface e o som metadiegético, que não pertencem a um lugar (linhas 4, 5, 6, 12, 14 e 15). |
| Binaural | Resultado no ouvido: o Quest aplica a função de transferência da cabeça (HRTF) às fontes posicionais, pelos alto-falantes do headset ou por fones. |

A regra que decide o formato é simples e vem direto do regime. Tudo o que é diegético, ou seja, existe dentro da nave, tem uma posição e soa a partir dela. Tudo o que é não diegético ou metadiegético, ou seja, não tem um lugar no mundo, toca preso à cabeça. Seguir essa regra evita um erro comum em VR: uma narração que "sai" de um ponto da sala, como se houvesse um alto-falante escondido ali, ou um som de objeto que acompanha a cabeça e por isso parece não pertencer ao objeto.

Há uma diferença importante entre o som de um filme e o som de uma experiência imersiva. No cinema, a mixagem decide de antemão de onde cada som vem, porque o ponto de escuta é fixo: é o da câmera, e todos na sala ouvem igual. Em VR o ponto de escuta não é fixado antes. Ele é calculado pelo motor a cada quadro e é escolhido pelo corpo de quem anda pela nave e pelas salas. Duas pessoas jogando ouvem a mesma porta de jeitos diferentes, porque estão em lugares diferentes. Desenhar o som do jogo é desenhar as fontes e as regras, não o resultado final.

## 7. Como o som funciona no jogo

Todo o som do jogo sai de um único componente, `som`, preso à cena ([`som.js`](../jogo/js/som.js)). Ele não conhece as salas nem os botões: escuta os eventos que eles emitem e decide o que tocar. A exceção é a trilha, decidida a cada quadro pelo estado do jogo: numa sala, toca a música dela; na ponte, a da porta aberta mais próxima, ou a da própria ponte. Essa separação foi uma escolha de arquitetura. Os botões avisam que foram clicados, as portas avisam que começaram a abrir, o gerenciador de mapas avisa que a sala mudou, e nenhum deles precisa saber que existe som. Para acrescentar um som novo, basta o objeto emitir um evento e o componente de som escutá-lo.

```mermaid
flowchart LR
  G["Primeiro gesto<br/>clique, tecla, toque ou entrar no VR"] --> T["Trilha da sala<br/>em laço, crossfade"]
  B["botao-acao<br/>qualquer botão"] --> BI["Bipe"]
  B -- "foco:fenômeno" --> N["Narração do fenômeno"]
  M["mapa-mudou"] -- "entrou no Quântico" --> N
  M -- "entrou no Qubit ou no Circuit" --> N
  M -- "saiu da sala" --> C["Cala o narrador"]
  P["porta-abrindo<br/>porta a menos de 2 m ou clicada"] --> PO["Som da porta<br/>posicional, na própria porta"]
  A["Porta aberta<br/>mais próxima"] -- "música da sala de destino" --> T
  F["Nenhuma porta aberta<br/>na ponte"] -- "música da ponte" --> T
  M -- "sala com música" --> T
  N -. "trilha baixa para 0,1" .-> T
  C -. "trilha volta para 0,35" .-> T
```

### Dois caminhos de áudio

O jogo usa dois caminhos diferentes para tocar som, um para cada formato.

| Caminho | Sons | Como toca | Por quê |
|---|---|---|---|
| Elemento `<audio>` do navegador | Trilha, narração e bipe | Estéreo, igual nos dois ouvidos, sem posição | Não diegéticos: não pertencem a um lugar da cena, então ficam presos à cabeça |
| Web Audio do three.js (`PositionalAudio`) | Porta abrindo | O ouvinte (`AudioListener`) fica na câmera, ou seja, na cabeça de quem joga; cada porta ganha a sua fonte, a 1,4 m do chão, na altura da folha | Diegético: o motor recalcula a cada quadro de que lado o som chega, e no Quest o resultado sai binaural (HRTF) |

O primeiro caminho é o mais simples possível: o mesmo elemento de áudio que qualquer página da web usa para tocar uma música. Ele não sabe nada sobre o espaço 3D, e é exatamente isso que se quer para a trilha, a voz e o bipe.

O segundo caminho é o áudio posicional do three.js, o motor gráfico por baixo do A-Frame. Nele há um ouvinte, preso à câmera, e fontes, presas aos objetos. A cada quadro o motor compara a posição e a orientação do ouvinte com a posição de cada fonte e calcula o que deve chegar a cada ouvido. A primeira vez que uma porta abre, o componente cria o ouvinte, carrega o arquivo da porta e cria uma fonte para aquela porta, que fica guardada e é reaproveitada nas aberturas seguintes. Cada porta tem a sua fonte, então duas portas abrindo ao mesmo tempo soam de dois lugares diferentes.

### Mixagem

| Som | Volume | Regra |
|---|---|---|
| Trilha | 0,35 | Uma faixa por sala, em laço; na troca, uma sobe e a outra desce em pouco mais de um segundo |
| Trilha durante a narração | 0,1 | *Ducking*: a música baixa e não para, e só volta quando a fala atual termina |
| Narração | 1,0 | Uma fala por vez; escolher outro fenômeno interrompe a fala anterior e começa a nova |
| Bipe | 0,5 | Volta ao início a cada clique, então cliques rápidos não se acumulam |
| Porta | 1,2, com distância de referência de 1,5 m | Abaixo de 1,5 m o som está no volume cheio; mais longe, cai com a distância |

A trilha fica bem abaixo do volume máximo porque ela acompanha a experiência inteira e não pode cansar. A narração fica no volume cheio porque carrega o conteúdo. O bipe fica no meio: precisa ser percebido, mas é só uma confirmação. A porta tem volume um pouco acima de 1 para compensar a queda com a distância, já que o jogador normalmente está a mais de 1,5 m dela quando ela começa a abrir.

### Decisões e problemas no caminho

A implementação do som passou por alguns problemas, e cada um deixou uma regra no código.

**O navegador só toca som depois de um gesto.** Os navegadores bloqueiam páginas que tentam tocar som sem que a pessoa tenha interagido, para evitar sites barulhentos. Na primeira versão, o jogo tentava começar a trilha no primeiro gesto e, se o navegador recusasse por qualquer motivo, desistia: a trilha nunca mais tocava naquela sessão. A versão atual tenta de novo a cada clique, tecla, toque ou entrada no VR, até a trilha estar tocando. O mesmo gesto também acorda o contexto de áudio do three.js, que o navegador cria suspenso.

**A fala interrompida não pode devolver o volume da trilha.** Quando o jogador troca de fenômeno no meio de uma fala, a fala antiga é interrompida e a nova começa. A fala interrompida avisava que tinha parado, e esse aviso fazia a trilha voltar ao volume cheio enquanto a nova fala já tocava por cima. A correção foi fazer cada fala, ao parar, conferir se ela ainda é a fala atual; só a fala atual pode devolver o volume da trilha.

**Arquivos leves para o Quest.** As duas faixas da trilha chegaram em WAV, com 11,5 MB cada. O Quest carrega o jogo pela rede, e mais de 20 MB só de música atrasariam a entrada. Convertidas para MP3 de 128 kb/s, as faixas ficaram com menos de 1 MB cada. O mesmo foi feito com os sons da porta e do bipe.

**O áudio usa a versão da publicação.** O navegador guarda arquivos em cache e pode continuar usando uma versão antiga depois de uma publicação; isso já aconteceu com um script do jogo durante a sprint. Cada arquivo de áudio é pedido com a mesma versão do script, que muda a cada publicação, para que um som atualizado chegue de fato ao headset.

**A narração foi achada na gravação pelo próprio som.** Para montar a apresentação da sprint, a sessão de teste no Quest foi gravada em vídeo, e era preciso achar os trechos em que o narrador fala. Em vez de assistir ao vídeo inteiro, o áudio da gravação foi comparado com os arquivos de narração por correlação, o que encontrou o segundo exato em que cada fala começa.

### Arquivos de áudio

| Arquivo | Linha | Duração | Tamanho | Canais | Origem |
|---|---|---|---|---|---|
| `trilha-signal.mp3` | 15 | 60 s | 938 KB | Estéreo, 48 kHz | Faixa *Signal*, convertida de WAV |
| `trilha-orbit.mp3` | 15 | 60 s | 938 KB | Estéreo, 48 kHz | Faixa *In Orbit*, convertida de WAV |
| `trilha-orbit-pattern.mp3` | 15 | 60 s | 938 KB | Estéreo, 48 kHz | Faixa *Orbit Pattern*, convertida de WAV |
| `trilha-menu.mp3` | 15 | 60 s | 937 KB | Estéreo, 44,1 kHz | Faixa *Cosmic Lounge Screen*, convertida de WAV |
| `superposicao.mp3` | 5 | 18 s | 298 KB | Mono, 44,1 kHz | Narração gerada no ElevenLabs |
| `medicao.mp3` | 5 | 25 s | 407 KB | Mono, 44,1 kHz | Narração gerada no ElevenLabs |
| `emaranhamento.mp3` | 5 | 15 s | 255 KB | Mono, 44,1 kHz | Narração gerada no ElevenLabs |
| `qubit.mp3` | 5 | 22 s | 353 KB | Mono, 44,1 kHz | Narração gerada no ElevenLabs |
| `circuito.mp3` | 5 | 24 s | 389 KB | Mono, 44,1 kHz | Narração gerada no ElevenLabs |
| `porta.mp3` | 2 | 0,7 s | 12 KB | Estéreo, 48 kHz | Laser curto, convertido de WAV |
| `bipe.mp3` | 4 | 0,7 s | 12 KB | Estéreo, 48 kHz | Laser curto, variação mais aguda, convertido de WAV |

Todos estão em `jogo/assets/audio/`, em MP3 de 128 kb/s, e somam cerca de 5,3 MB. As cinco narrações somam cerca de um minuto e quarenta e cinco segundos de voz, o que combina com a ideia de textos curtos: o narrador apresenta o fenômeno e sai de cena, deixando o jogador com o objeto.

## 8. Como testar os sons

| # | Ação | Resultado esperado | PC (Chrome) | Quest 3 |
|---|---|---|---|---|
| 15 | Chegar perto de uma porta na ponte | A porta abre e a música da sala de destino entra; ao se afastar, a porta fecha e a música da ponte volta | Verificado | Não testado |
| 15 | Entrar em cada sala | Quântico: *Signal*; Qubit: *In Orbit*; Circuit e Vertical Slice: *Orbit Pattern*; ponte: *Cosmic Lounge Screen*; galeria sem música | Verificado | Não testado |
| 5 | Entrar no Quântico pela porta 1 | O narrador lê o fenômeno em foco e a trilha baixa | Verificado | Verificado |
| 5 | Escolher outro fenômeno na barra lateral no meio de uma fala | A fala antiga para, a nova começa e a trilha continua baixa | Verificado | Verificado |
| 5 | Entrar no Qubit pela porta 2 | O narrador lê o texto do painel e a trilha baixa | Verificado | Não testado |
| 5 | Entrar no Circuit pela porta 3 | O narrador lê o texto do painel e a trilha baixa | Verificado | Não testado |
| 5 | Voltar ao menu durante uma fala | O narrador para e a trilha volta ao volume normal | Verificado | Verificado |
| 4 | Clicar em qualquer botão | Bipe curto a cada clique | Verificado | Verificado |
| 2 | Andar até uma porta, de lado | O som da porta vem do lado em que ela está | Verificado | Verificado |

Todos os testes foram feitos no computador e no Meta Quest 3. No headset, o som da porta muda de lado ao girar a cabeça, o que confirma o efeito binaural das fontes posicionais. O teste da porta deve ser feito de lado, e não de frente, porque é de lado que a diferença entre os ouvidos fica evidente.

## 9. Conceitos da aula 3 no jogo

| Conceito da aula | Onde aparece | No jogo |
|---|---|---|
| Escuta causal | O laser curto da porta é lido como um mecanismo da nave abrindo; o zumbido (1) fará o mesmo com a sala de máquinas | Porta: sim. Zumbido: não |
| Escuta reduzida | A altura do tom carrega o resultado da medição (10) e o volume de dois tons carrega as probabilidades do qubit (13) | Não |
| Camadas: voz, efeito e trilha | Narração (5), porta e bipe (2 e 4), trilha (15) | Sim, as três camadas |
| Diegético | Porta abrindo (2), no mundo e com posição | Sim |
| Não diegético | Narração (5), bipe (4) e trilha (15), presos à cabeça | Sim |
| Metadiegético | Pulsação interna ao afastar as girafas (12) | Não |
| Espacialidade | A porta soa de onde está, e o corpo se vira para ela | Sim |
| Formatos: posicional, estéreo e binaural | Porta posicional, que sai binaural no Quest; narração, bipe e trilha em estéreo | Sim |
| Silêncio | A trilha some por meio segundo antes de medir (9) | Não |
| Ducking | A trilha baixa durante a narração e volta depois | Sim |

## 10. Origem dos sons

- **Efeitos e trilhas:** apenas sons com licença que permita o uso, de preferência CC0, com a origem registrada.
  - [Pixabay](https://pixabay.com/sound-effects/): efeitos e músicas livres de royalties, sem exigência de crédito.
  - [Freesound](https://freesound.org/): grande acervo de efeitos; filtrar pela licença *Creative Commons 0*.
  - [Kenney](https://kenney.nl/assets/category:Audio): pacotes de sons de interface e jogo em CC0.
  - [Incompetech](https://incompetech.com/music/): trilhas de Kevin MacLeod, em CC BY (exige crédito).
- **Narração:** gerada no [ElevenLabs](https://elevenlabs.io/) a partir dos textos fixos do Quântico, do Qubit e do Circuit. Gerar a voz a partir do texto permite regravar uma fala em minutos quando o texto muda, o que seria caro com uma gravação de estúdio.
- **Sons sintetizados:** os tons do qubit, das girafas e da medição podem ser gerados no próprio jogo pela Web Audio, sem arquivo. Um tom sintetizado pode mudar de altura e volume a cada quadro, acompanhando o estado, o que um arquivo gravado não faz.
