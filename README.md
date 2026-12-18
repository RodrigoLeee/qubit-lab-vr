# Inteli - Instituto de Tecnologia e Liderança

<p align="center">
<a href="https://www.inteli.edu.br/"><b>Inteli - Instituto de Tecnologia e Liderança</b></a>
</p>

# Qubit Lab VR

## Integrante:
- Rodrigo Hu Tchie Lee

## Descrição

O **Qubit Lab VR** é uma experiência em **realidade virtual** para aprender computação quântica por imersão. Em vez de fórmulas e diagramas numa tela, o usuário entra em salas neon, vê os fenômenos quânticos acontecendo ao seu redor e interage com qubits usando os controles do Meta Quest 3, ou o mouse no navegador do computador.

O jogo começa numa nave espacial em forma de L. No corredor ficam as portas das três fases (Quântico, Qubit e Circuit); na dobra, uma janela de vidro do chão ao teto mostra a Terra; e a ala à direita leva a Assets e Vertical Slice. Cada porta abre quando o jogador chega perto e mostra pelo vão o mapa de destino:

| Porta | Sala | Objetivo | Status |
|---|---|---|---|
| 1 | **Quântico** | Superposição, medição e emaranhamento, um fenômeno por vez, com narração | Funcional |
| 2 | **Qubit** | Girar um qubit na esfera de Bloch e encontrar estados, com o ciclo trigonométrico no equador | Funcional |
| 3 | **Circuit** | Montar circuitos quânticos puxando portas (H, X, Y, Z, S, T, medição e CNOT) e cabos que ligam quaisquer fios, e rodar o circuito: um fluxo de luz percorre o caminho e cada detector mostra o resultado. O painel da esquerda mostra o código em Qiskit do circuito montado | Funcional |
| 4 | **Assets** | Galeria com todos os assets do jogo, cada um girando sobre um pedestal | Funcional |
| 5 | **Vertical Slice** | Museu com três exposições separadas: o emaranhamento das girafas, o qubit e o circuito | Funcional |

A ponte e cada sala têm a sua música em laço, e a da sala entra quando a porta abre. O narrador lê cada fenômeno do Quântico e os textos do Qubit e do Circuit, e as portas soam de onde estão.

**Por que VR?** Em 2D, faria mais sentido criar diagramas e simuladores voltados a cálculo. Aqui o objetivo é o **aprendizado imersivo**: estar "dentro" da escala atômica permite sentir os conceitos (estados, rotações, correlações) em vez de só calculá-los.

## Links

- [Documentação do projeto](docs/projeto.md)
- [Ficha técnica da experiência imersiva](docs/ficha_tecnica.md)
- [Registro diário (log)](docs/registro_log.md)
- [Plano de testes](docs/testes.md)
- [Assets: diretrizes, inventário e fotos](docs/assets.md)
- [Mapa sonoro e inventário de assets sonoros](docs/mapa_sonoro.md)
- [Interação: mirar e confirmar](docs/interacao.md)
- [Moodboard](docs/moodboard.md)
- [Mapa de interação](docs/mapa_interacao.md)
- [Vertical slice: interação, agência e affordances](docs/vertical_slice.md)
- Página de testes de interação: `jogo/testes.html`

## Estrutura de pastas

```
|--> docs
  | projeto.md
  | ficha_tecnica.md
  | registro_log.md
  | testes.md
  | assets.md
  | mapa_sonoro.md
  | interacao.md
  | moodboard.md
  | mapa_interacao.md
  |--> imagens
    |--> assets
|--> jogo
  | index.html
  | testes.html
  |--> js
  |--> assets
    |--> models
    |--> audio
|--> assets-fonte
  |--> blender
  |--> scripts
  |--> texturas
|--> 01-aframe-minimo
|--> 02-caddy-local
|--> 03-caddy-docker
|--> 04-aframe-caddy-docker
| LICENSE
| README.md
```

Dentre os arquivos e pastas presentes na raiz do projeto, definem-se:

- **README.md:** arquivo que serve como guia e explicação geral sobre o projeto (o mesmo que você está lendo agora).
- **docs:** todos os documentos do projeto (documentação, ficha técnica e registro diário). A pasta `imagens` guarda as capturas de cada versão.
- **jogo:** código-fonte da experiência em A-Frame (`index.html` monta a cena; `js/` tem os componentes de cada sala, das portas, da galeria e do som; `assets/` tem os modelos `.glb` e os sons `.mp3` que o jogo carrega).
- **assets-fonte:** arquivos de trabalho que o jogo não carrega: os `.blend` de cada modelo, incluindo as versões antigas da porta, os scripts Python que geram modelos, texturas e o mapa sonoro, e as texturas assadas.
- **01 a 04:** exemplos do template de origem, do A-Frame mínimo até o A-Frame servido pelo Caddy em Docker com HTTPS.

## Jogar

O jogo é publicado no GitHub Pages a cada merge na `main`:

**https://rodrigoleee.github.io/qubit-lab-vr/**

No Meta Quest 3, abra o endereço no navegador, toque em **VR** e use os controles: aponte o laser e aperte o gatilho, e ande com o analógico. No computador, use o mouse e as teclas WASD. Para sair, use o botão **SAIR DO VR** no chão de cada sala.

## Dispositivo testado

| Dispositivo | Navegador | Interação | Acesso |
|---|---|---|---|
| Meta Quest 3 | Navegador do Meta Quest | Controles (laser + gatilho; analógico para andar) | GitHub Pages, com HTTPS |
| Computador (Windows) | Chrome | Mouse e teclado (WASD) | Servidor local e GitHub Pages |

## Prova de conceito

A prova de conceito, entregue em 27/11/2026, verifica se a **experiência em WebXR roda direto no navegador do Meta Quest 3**, sem instalar nada, e qual entrada funciona melhor para mirar e confirmar.

| Pergunta | Como foi demonstrado | Resultado |
|---|---|---|
| O A-Frame com WebXR roda no Quest pelo navegador? | Jogo publicado no GitHub Pages, com HTTPS, aberto no navegador do Quest e jogado em VR | Funciona: menu, salas Quântico e Qubit, teleporte, vibração do controle e botão SAIR DO VR |
| Qual entrada usar para mirar e confirmar? | [Página de testes](https://rodrigoleee.github.io/qubit-lab-vr/testes.html) com olhar com tempo, aceno de cabeça, controle e PC, no desafio de lançar a bolinha pela mesma função `lancar()` | Controle como interação principal; pinça com as mãos removida ([`testes.md`](docs/testes.md)) |
| Dá para lançar sem usar as mãos? | Olhar com tempo e aceno de cabeça na página de testes | Funciona, mas o olhar com tempo é lento; as duas entradas seguem como alternativa sem mãos ([`interacao.md`](docs/interacao.md)) |

## Decisões do projeto

| Data | Decisão | Motivo |
|---|---|---|
| 17/11/2026 | Qubit com diâmetro de 3/5 da altura do jogador, sobre um pilar de 3/5 da altura | Com 1/3 da altura o qubit ficava baixo e pequeno; nessa escala ele fica na altura do olhar |
| 23/11/2026 | Formas geométricas para conceitos e dados; modelos 3D só para objetos físicos e manipuláveis | A geometria em código segue fiel à matemática do estado; modelos entram onde a forma precisa ser reconhecida ou pega ([`assets.md`](docs/assets.md)) |
| 25/11/2026 | Espaço organizado em salas (Menu, Quântico, Qubit e Circuito) | A ordem do percurso passa a ser a ordem do aprendizado ([`mapa_interacao.md`](docs/mapa_interacao.md)) |
| 26/11/2026 | Controle como interação principal; pinça com as mãos removida | Nos testes, a pinça misturava clicar e teleportar e o olhar com tempo era lento ([`testes.md`](docs/testes.md)) |
| 26/11/2026 | Olhar com tempo e aceno de cabeça mantidos na página de testes | Alternativa sem mãos, como pede o desafio de interação da disciplina ([`interacao.md`](docs/interacao.md)) |
| 26/11/2026 | Publicação no GitHub Pages a cada merge na `main` | HTTPS válido e acesso pelo Quest em qualquer rede, sem configurar servidor ou certificado |
| 30/11/2026 | Cada asset 3D gerado por um script Python no Blender | Refazer ou ajustar um modelo é rodar o script de novo, e o processo fica registrado no repositório ([`assets.md`](docs/assets.md)) |
| 02/12/2026 | Menu como ponte de nave, com uma porta por sala | O menu passa a ser um lugar; a porta aberta mostra a sala de destino antes de entrar |
| 03/12/2026 | Som posicional para o que está no mundo, estéreo para guia e interface | O regime do som decide o formato: a porta soa de onde está; narração, trilha e bipe ficam presos à cabeça ([`mapa_sonoro.md`](docs/mapa_sonoro.md)) |
| 04/12/2026 | Fase Assets com todos os assets do jogo | Os assets podem ser vistos e avaliados dentro do próprio VR, na escala em que aparecem |
| 16/12/2026 | Nave em L: corredor com as três fases, janela do chão ao teto na dobra e ala para Assets e Vertical Slice | O corredor mostra a ordem do aprendizado; o que não é fase fica em outro lugar, com espaço para crescer |

## Configuração para desenvolvimento

Instale o git e clone este repositório:

```bash
git clone https://github.com/RodrigoLeee/qubit-lab-vr.git
```

**No computador** (visualização com mouse e teclado), sirva a pasta `jogo` com qualquer servidor estático, por exemplo:

```bash
python -m http.server 8001 --directory jogo
```

Acesse http://localhost:8001.

**Com HTTPS local** (Caddy em Docker, no padrão do exemplo [`04-aframe-caddy-docker`](04-aframe-caddy-docker)), na raiz do projeto:

```bash
docker compose up --build
```

Acesse https://localhost:8443. Para abrir no headset pela rede local, siga a seção "Acessando de outro dispositivo (headset)" do README do exemplo 04.

### Tecnologias

- [A-Frame 1.8](https://aframe.io) (WebXR sobre three.js)
- JavaScript, organizado em componentes A-Frame
- Web Audio (three.js `PositionalAudio`) para o som posicional
- [Blender](https://www.blender.org), controlado por scripts Python e pelo MCP for Blender, para os modelos 3D
- [ElevenLabs](https://elevenlabs.io) para a narração
- [Caddy](https://caddyserver.com) e Docker para servir com HTTPS

## Histórico de lançamentos

* 0.8.0 - 18/12/2026
    * Sala Circuit gera o código em Qiskit do circuito montado, atualizado a cada peça, no painel da esquerda

* 0.7.5 - 18/12/2026
    * Porta reservada "Em breve" retirada do fim da ala da nave

* 0.7.4 - 18/12/2026
    * Painel de texto e narração na sala Qubit, como no Quântico e no Circuit

* 0.7.3 - 18/12/2026
    * Narração na sala Circuit, com a mesma voz do Quântico, como pediu o teste cruzado
    * Música própria na ponte da nave, que dá lugar à música da sala quando uma porta abre

* 0.7.2 - 17/12/2026
    * Terra com os continentes reais, a partir do contorno do Natural Earth, na janela da nave e na galeria

* 0.7.1 - 17/12/2026
    * Girafa segurada pelo controle mais à frente da mão, como pediu o teste cruzado
    * Barra de peças do museu acompanha o jogador perto da exposição do circuito
    * Painel de texto na sala Circuit, à esquerda do montador, como os do Quântico

* 0.7.0 - 16/12/2026
    * Nave do menu em L: corredor das fases, janela de vidro do chão ao teto na dobra e ala com Assets, Vertical Slice e uma porta reservada
    * Música da porta para quando o jogador se afasta ou volta à ponte e troca na porta mais próxima
    * Barra de peças do circuito acima dos botões Rodar e Limpar, com nomes maiores

* 0.6.0 - 11/12/2026
    * Quinta porta com o vertical slice: um museu com as exposições do emaranhamento, do qubit e do circuito
    * Destaque ao apontar o que dá para pegar ou medir, com toque no controle
    * Pinça com as mãos para pegar, medir, girar o qubit e apertar botões, sem locomoção
    * Peças da sala Circuit geradas por script no Blender e montador de circuitos com portas e cabos
    * Cabos entre quaisquer fios e botão Rodar, com simulação de três qubits e fluxo de luz pelo circuito
    * Entrada sem as mãos no museu: mirar com o olhar e confirmar com um aceno de cabeça, com a força do aceno na velocidade do fluxo
    * Documentação do vertical slice com as atividades da aula 4
    * Uma música por sala, que entra quando a porta abre; a ponte fica em silêncio

* 0.5.0 - 04/12/2026
    * UX refeito: o menu virou a ponte de uma nave, com uma porta por sala que abre ao chegar perto e mostra o destino pelo vão
    * Quântico com um fenômeno por vez, em jogos com a girafa de borracha e a esfera de metal
    * Assets 3D gerados por script no Blender: ponte e porta da nave, girafa de borracha e esfera de esponja
    * Fase Assets, com todos os assets do jogo em pedestais
    * Som: trilha em duas faixas, narração dos fenômenos, porta posicional e bipe de interface
    * Mapa sonoro e inventário de assets sonoros

* 0.4.0 - 26/11/2026
    * Modo Quântico com as estações de superposição, medição e emaranhamento
    * Página de testes de interação e testes no Meta Quest 3
    * Controle como interação principal, a partir dos testes; interação por pinça removida
    * Vibração ao confirmar e botão SAIR DO VR em cada sala
    * Publicação no GitHub Pages

* 0.3.0 - 18/11/2026
    * Menu neon com os modos Quântico, Qubit e Circuit
    * Plataformas grandes para os modos Quântico e Circuit (em desenvolvimento)
    * Botão **MENU** no chão de cada mapa
    * Clique em botões com mouse, controle ou apontando e pinçando com a mão
* 0.2.0 - 17/11/2026
    * Ambiente noturno com plataforma neon
    * Qubit interativo na esfera de Bloch, com ciclo trigonométrico, painel de estado e desafio
    * Interação e movimentação com mouse, controles e mãos (hand tracking do Meta Quest 3)
    * Documentação: ficha técnica e projeto
* 0.1.0 - 16/11/2026
    * Criação do repositório a partir do template Caddy + A-Frame
    * Definição da ideia e do contexto com a disciplina de computação quântica

## Licença/License

O código-fonte e os exemplos herdados do template [Repositorio-Template-Caddy-AFrame](https://github.com/Murilo-ZC/Repositorio-Template-Caddy-AFrame), de Murilo Zanini de Carvalho, seguem a licença MIT (ver [LICENSE](LICENSE)).

<p xmlns:cc="http://creativecommons.org/ns#" xmlns:dct="http://purl.org/dc/terms/"><a property="dct:title" rel="cc:attributionURL" href="https://github.com/RodrigoLeee/qubit-lab-vr">Qubit Lab VR</a> by <span property="cc:attributionName">Inteli, Rodrigo Hu Tchie Lee</span> is licensed under <a href="https://creativecommons.org/licenses/by/4.0/?ref=chooser-v1" target="_blank" rel="license noopener noreferrer" style="display:inline-block;">Attribution 4.0 International</a>.</p>
