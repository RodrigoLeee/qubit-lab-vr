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

## 5. Como o som funciona no jogo

Todo o som do jogo sai de um único componente, `som`, preso à cena ([`som.js`](../jogo/js/som.js)). Ele não conhece as salas nem os botões: só escuta os eventos que eles emitem e decide o que tocar.

```mermaid
flowchart LR
  G["Primeiro gesto<br/>clique, tecla, toque ou entrar no VR"] --> T["Trilha<br/>Signal e In Orbit em laço"]
  B["botao-acao<br/>qualquer botão"] --> BI["Bipe"]
  B -- "foco:fenômeno" --> N["Narração do fenômeno"]
  M["mapa-mudou"] -- "entrou no Quântico" --> N
  M -- "saiu do Quântico" --> C["Cala o narrador"]
  P["porta-abrindo<br/>porta a menos de 2 m ou clicada"] --> PO["Som da porta<br/>posicional, na própria porta"]
  N -. "trilha baixa para 0,1" .-> T
  C -. "trilha volta para 0,35" .-> T
```

### Dois caminhos de áudio

| Caminho | Sons | Como toca | Por quê |
|---|---|---|---|
| Elemento `<audio>` do navegador | Trilha, narração e bipe | Estéreo, igual nos dois ouvidos, sem posição | Não diegéticos: não pertencem a um lugar da cena, então ficam presos à cabeça |
| Web Audio do three.js (`PositionalAudio`) | Porta abrindo | O ouvinte (`AudioListener`) fica na câmera, ou seja, na cabeça de quem joga; cada porta ganha a sua fonte, a 1,4 m do chão, na altura da folha | Diegético: o motor recalcula a cada quadro de que lado o som chega, e no Quest o resultado sai binaural (HRTF) |

### Mixagem

| Som | Volume | Regra |
|---|---|---|
| Trilha | 0,35 | Uma faixa por vez; quando uma termina, a outra começa do início |
| Trilha durante a narração | 0,1 | *Ducking*: a música baixa e não para, e só volta quando a fala atual termina |
| Narração | 1,0 | Uma fala por vez; escolher outro fenômeno interrompe a fala anterior e começa a nova |
| Bipe | 0,5 | Volta ao início a cada clique, então cliques rápidos não se acumulam |
| Porta | 1,2, com distância de referência de 1,5 m | Abaixo de 1,5 m o som está no volume cheio; mais longe, cai com a distância |

### Regras que vieram de problemas reais

- **O navegador só toca som depois de um gesto.** A trilha tenta começar a cada clique, tecla, toque ou entrada no VR, até o navegador aceitar. Na primeira versão a trilha desistia depois da primeira recusa e nunca mais tocava.
- **A fala interrompida não devolve o volume da trilha.** Ao trocar de fenômeno no meio de uma fala, a fala antiga avisa que parou; o jogo só restaura a trilha se quem parou for a fala atual.
- **Sair do Quântico cala o narrador**, porque a narração explica o fenômeno que está à frente de quem joga, e fora da sala ela perde o sentido.
- **O áudio usa a versão da publicação.** Cada arquivo é pedido com a mesma versão do script (`?v=` do commit), para o navegador do Quest não tocar um som antigo guardado em cache.

### Arquivos de áudio

| Arquivo | Linha | Duração | Tamanho | Canais | Origem |
|---|---|---|---|---|---|
| `trilha-signal.mp3` | 15 | 60 s | 938 KB | Estéreo, 48 kHz | Faixa *Signal*, convertida de WAV |
| `trilha-orbit.mp3` | 15 | 60 s | 938 KB | Estéreo, 48 kHz | Faixa *In Orbit*, convertida de WAV |
| `superposicao.mp3` | 5 | 18 s | 298 KB | Mono, 44,1 kHz | Narração gerada no ElevenLabs |
| `medicao.mp3` | 5 | 25 s | 407 KB | Mono, 44,1 kHz | Narração gerada no ElevenLabs |
| `emaranhamento.mp3` | 5 | 15 s | 255 KB | Mono, 44,1 kHz | Narração gerada no ElevenLabs |
| `porta.mp3` | 2 | 0,7 s | 12 KB | Estéreo, 48 kHz | Laser curto, convertido de WAV |
| `bipe.mp3` | 4 | 0,7 s | 12 KB | Estéreo, 48 kHz | Laser curto, variação mais aguda, convertido de WAV |

Todos estão em `jogo/assets/audio/`, em MP3 de 128 kb/s, e somam cerca de 2,9 MB. Cada faixa da trilha tinha 11,5 MB em WAV; em MP3 ficou com menos de 1 MB, o que pesa no carregamento pelo Quest.

## 6. Como testar os sons

| # | Ação | Resultado esperado | PC (Chrome) | Quest 3 |
|---|---|---|---|---|
| 15 | Abrir o jogo e clicar em qualquer lugar | A trilha começa; ao fim de uma faixa, começa a outra | Verificado | Verificado na gravação de 04/12 |
| 5 | Entrar no Quântico pela porta 1 | O narrador lê o fenômeno em foco e a trilha baixa | Verificado | Verificado na gravação de 04/12 |
| 5 | Escolher outro fenômeno na barra lateral no meio de uma fala | A fala antiga para, a nova começa e a trilha continua baixa | Verificado | Pendente |
| 5 | Voltar ao menu durante uma fala | O narrador para e a trilha volta ao volume normal | Verificado | Pendente |
| 4 | Clicar em qualquer botão | Bipe curto a cada clique | Verificado | Pendente |
| 2 | Andar até uma porta, de lado | O som da porta vem do lado em que ela está | Verificado | Pendente |

Os sons da porta e do bipe entraram depois da gravação no Quest. No computador, o som da porta já muda de lado ao girar a câmera, e o teste no headset confirma o efeito binaural.

## 7. Conceitos da aula 3 no jogo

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
