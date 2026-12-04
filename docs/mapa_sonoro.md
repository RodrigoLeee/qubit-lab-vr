# Mapa sonoro e inventário de assets sonoros — Qubit Lab VR

Atividade da aula 3 de Experiências Imersivas (*Som, presença e construção multissensorial*): um mapa sonoro sobre a planta das salas da aula 2 e um inventário com uma linha por asset sonoro.

## 1. Mapa sonoro

![Mapa sonoro sobre a planta das salas](imagens/mapa-sonoro.png)

A planta é a da aula 2 ([`planta-salas.jpg`](imagens/planta-salas.jpg)), atualizada com o que mudou desde então: o menu virou a ponte de uma nave, e cada sala é alcançada por uma porta, incluindo a fase Assets, a galeria com todos os assets do jogo. Cada número no mapa é uma linha do inventário abaixo.

- **Fontes no espaço:** os círculos marcam onde o som nasce. As setas tracejadas mostram a direção de chegada até o jogador (o ponto de escuta).
- **Onde o corpo se vira:** no menu, ao ouvir uma porta abrir de lado (2) ou o som de uma sala vazar pelo vão (3); no Quântico, para onde a girafa aparece na medição (8) e para cada girafa emaranhada (11).
- **Na cabeça:** sons que não têm lugar no mundo (narração, trilha, retorno de interface, silêncio) tocam presos à cabeça, sem direção.
- **Portas que vazam som:** quando uma porta abre, o som da sala de destino passa pelo vão. A sala é ouvida antes de ser vista, e as salas separadas são percebidas como um único lugar.

## 2. Inventário de assets sonoros

Camada: voz (VO), efeito (FX) ou trilha. Regime: diegético (no mundo da cena), não diegético (fora dele) ou metadiegético (interno a quem joga). Formato: como o som chega ao corpo e onde toca. No jogo, um som posicional é calculado em tempo real pelo motor (Web Audio com HRTF) e chega binaural aos alto-falantes do Meta Quest 3 ou aos fones; um som estéreo fica preso à cabeça.

| # | Asset | Camada | Regime | Gatilho | Formato e dispositivo | Justificativa |
|---|-------|--------|--------|---------|-----------------------|---------------|
| 1 | Zumbido da nave | FX (sintetizado) | Diegético | Entrar no menu; toca em laço | Posicional no console da ponte; binaural no Quest | **Ambiental:** estabelece o lugar. Pela escuta causal, um zumbido grave é lido como uma sala de máquinas, e a ponte passa a ser uma nave em funcionamento. |
| 2 | Porta abrindo | FX (laser curto que some) | Diegético | Jogador a menos de 2 m de uma porta, ou clicar nela | Posicional na porta; binaural no Quest | **Narrativa:** anuncia a passagem. Vindo de um lado, faz o corpo se virar para a porta que abriu. |
| 3 | Sala de destino pelo vão | Trilha e FX da sala de destino | Diegético | Porta aberta; o volume cresce ao se aproximar | Posicional no vão da porta; binaural no Quest | **Narrativa:** a sala é ouvida antes de ser vista, como o trovão do exemplo da aula. Liga as salas em um único lugar. |
| 4 | Bipe de interface | FX (laser curto, variação mais aguda) | Não diegético | Clicar em qualquer botão | Estéreo, junto com a vibração do controle | **Ambiental:** confirma a ação sem tirar os olhos do conteúdo. |
| 5 | Narração dos fenômenos | VO (narrador, gerada no ElevenLabs) | Não diegético | Entrar no Quântico ou escolher um fenômeno na barra lateral | Estéreo, preso à cabeça | **Narrativa:** entrega a teoria sem exigir leitura. É o texto fixo do painel, uma voz de fora do mundo, como um guia. |
| 6 | Ambiente da sala com névoa | Trilha (drone grave) | Não diegético | Entrar no Quântico; toca em laço | Estéreo, preso à cabeça | **Ambiental:** cria mistério e foco. Baixa durante a narração para a voz ficar clara. |
| 7 | Girafa de borracha | FX (foley: apertar borracha) | Diegético | Pegar ou soltar uma girafa | Posicional na girafa; binaural no Quest | **Ambiental:** dá matéria ao objeto. O som confirma que a girafa é de borracha e torna o mundo plausível. |
| 8 | Colapso da superposição | FX (sintetizado, um estalo curto) | Diegético | Medir, ao apostar em uma girafa | Posicional onde a girafa aparece; binaural no Quest | **Narrativa:** o som nasce no lugar escolhido pela medição, e o corpo se vira para lá antes de ver. |
| 9 | Silêncio antes de medir | Silêncio | Não diegético | Pegar a esfera para medir: a trilha some por meio segundo | Corte da trilha | **Silêncio:** a pausa dá peso ao instante da medição, o momento em que o resultado deixa de ser só chance. |
| 10 | Resultado da medição | FX (sintetizado) | Diegético | A seta da esfera trava em ↑ ou ↓ | Posicional na esfera; binaural no Quest | **Narrativa:** escuta reduzida. ↑ é um tom agudo e ↓ um tom grave, e o resultado é ouvido antes de ser lido. |
| 11 | Tom das girafas emaranhadas | FX (sintetizado, contínuo) | Diegético | Girafas emaranhadas, uma em cada mão | Posicional em cada girafa; binaural no Quest | **Narrativa:** o mesmo tom vem das duas direções, mesmo com as girafas afastadas. Depois de medir, os tons ficam opostos, um agudo e um grave. |
| 12 | Pulsação ao afastar as girafas | FX (sintetizado) | Metadiegético | Girafas a mais de 3 m uma da outra | Estéreo, preso à cabeça | **Narrativa:** um som interno de tensão, como se fosse de quem joga, enquanto a ligação é esticada. |
| 13 | Voz do qubit | FX (sintetizado, contínuo) | Diegético | Sempre no mapa Qubit; muda ao girar a seta | Posicional no qubit; binaural no Quest | **Narrativa:** sonificação do estado. Um tom para \|0⟩ e outro para \|1⟩, com o volume de cada um igual à sua probabilidade: a superposição é ouvida como mistura. |
| 14 | Acerto do desafio | FX (sintetizado) | Não diegético | Encontrar o estado pedido | Estéreo, preso à cabeça | **Narrativa:** recompensa o acerto e fecha o desafio. |
| 15 | Trilha do jogo | Trilha (duas faixas em laço: *Signal* e *In Orbit*) | Não diegético | Primeiro clique ou entrar no VR; quando uma faixa termina, começa a outra | Estéreo, preso à cabeça; baixa durante a narração | **Ambiental:** dá unidade às salas, que passam a ser um só lugar com a mesma música, e cria o clima espacial da nave. Baixa quando o narrador fala para a voz ficar clara. |

### Já no jogo

| # | Asset | Arquivos |
|---|---|---|
| 2 | Porta abrindo | `jogo/assets/audio/porta.mp3`, tocado como som posicional na porta que abre |
| 4 | Bipe de interface | `jogo/assets/audio/bipe.mp3` |
| 5 | Narração dos fenômenos | `jogo/assets/audio/superposicao.mp3`, `medicao.mp3`, `emaranhamento.mp3` |
| 15 | Trilha do jogo | `jogo/assets/audio/trilha-signal.mp3`, `trilha-orbit.mp3` |

Os outros sons do inventário são os próximos a entrar.

## 3. Formato de áudio

| Formato | Onde entra no projeto |
|---|---|
| Posicional (objetos) | Fontes do mundo: a posição de cada som é um dado, e o motor recalcula a cada quadro quando a cabeça gira (linhas 1, 2, 3, 7, 8, 10, 11 e 13). |
| Estéreo | Narração, trilha, retorno de interface e o som metadiegético, que não pertencem a um lugar (linhas 4, 5, 6, 12, 14 e 15). |
| Binaural | Resultado no ouvido: o Quest aplica a função de transferência da cabeça (HRTF) às fontes posicionais, pelos alto-falantes do headset ou por fones. |

O ponto de escuta não é fixado antes, como na mixagem de um filme: ele é calculado pelo motor e escolhido pelo corpo de quem anda pela nave e pelas salas.

## 4. Origem dos sons

- **Efeitos e trilhas:** apenas sons com licença que permita o uso, de preferência CC0, com a origem registrada.
  - [Pixabay](https://pixabay.com/sound-effects/): efeitos e músicas livres de royalties, sem exigência de crédito.
  - [Freesound](https://freesound.org/): grande acervo de efeitos; filtrar pela licença *Creative Commons 0*.
  - [Kenney](https://kenney.nl/assets/category:Audio): pacotes de sons de interface e jogo em CC0.
  - [Incompetech](https://incompetech.com/music/): trilhas de Kevin MacLeod, em CC BY (exige crédito).
- **Narração:** gerada no [ElevenLabs](https://elevenlabs.io/) a partir dos textos fixos do Quântico.
- **Sons sintetizados:** tons do qubit, das girafas e da medição podem ser gerados no próprio jogo pela Web Audio, sem arquivo.
