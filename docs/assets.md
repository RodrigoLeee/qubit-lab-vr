# Assets — Qubit Lab VR

Diretrizes para criar, organizar e usar assets (modelos 3D, texturas e sons) no jogo, e critérios para decidir entre formas geométricas e assets.

## 1. Formas geométricas × assets

O jogo usa duas fontes de objetos 3D:

- **Formas geométricas:** primitivas do A-Frame e do three.js (esferas, cilindros, planos, linhas) criadas em código.
- **Assets:** modelos feitos no Blender e exportados para o jogo, além de texturas e sons.

### Quando usar formas geométricas

- **O objeto representa um dado:** a esfera de Bloch, o vetor de estado, os arcos de θ e φ e as barras de probabilidade mudam com a matemática a cada quadro. Gerá-los em código mantém a representação fiel ao estado do qubit.
- **O objeto é abstrato por natureza:** conceitos quânticos não têm aparência real, e formas simples evitam sugerir uma literalidade que não existe (ver o eixo Risco da [ficha técnica](ficha_tecnica.md)).
- **A estética é neon e minimalista:** grades, bordas, anéis e linhas de luz são formas simples com material emissivo.
- **Desempenho:** primitivas são leves e não exigem download.

### Quando usar assets

- **O objeto é físico e reconhecível:** a bancada do modo Circuit, as portas quânticas como peças encaixáveis, o pedestal ou elementos de cenário.
- **O objeto precisa ser manipulado com as mãos:** peças com forma, pegada e encaixe claros comunicam melhor a interação do que uma caixa genérica.
- **A forma é complexa demais para código:** modelos orgânicos, chanfros, detalhes e peças compostas.
- **Ambientação:** elementos que dão identidade a cada mapa sem carregar informação matemática.

### Regra de decisão

| Pergunta | Se sim |
|---|---|
| O objeto muda conforme a matemática do estado? | Forma geométrica em código |
| O objeto representa um conceito sem aparência real? | Forma geométrica em código |
| O usuário pega, encaixa ou reconhece o objeto pela forma? | Asset |
| A forma exige detalhe que o código não entrega bem? | Asset |
| É só cenário ou ambientação? | Asset, se o ganho visual compensar o peso |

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

No projeto, esse caminho é feito por scripts Python, sem passos manuais no Blender:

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
```

- **`assets-fonte/`** guarda os arquivos editáveis; **`jogo/assets/`** guarda apenas o que o jogo carrega. As texturas vão dentro de cada `.glb`, então o jogo não carrega imagens soltas.
- **Nomes:** minúsculas, sem acentos, com hífen, descrevendo o objeto (`porta-hadamard.glb`, `bancada-circuit.glb`).
- **Licenças:** usar apenas assets próprios ou com licença que permita uso (por exemplo, CC0), registrando a origem de cada asset de terceiros.

## 4. Aplicação por modo

| Modo | Formas geométricas | Assets |
|---|---|---|
| Menu | Botões neon, Terra e estrelas | Ponte da nave e uma porta por modo |
| Qubit | Esfera de Bloch, vetor, ciclo trigonométrico, painel e pilar | Nenhum: tudo representa o estado do qubit |
| Quântico | Representações dos fenômenos e a esfera de metal da medição | Girafa de borracha |
| Circuit (em desenvolvimento) | Fios de luz e estado atravessando o circuito | Bancada e portas quânticas como peças encaixáveis |

## 5. Inventário de assets

Todos os assets podem ser vistos no próprio jogo, na fase **Assets** (quarta porta da ponte da nave): cada um gira sobre um pedestal com o nome e a origem.

![Fase Assets: os sete assets em pedestais, com o espaço e a Terra ao fundo](imagens/assets/galeria-assets.jpg)

A galeria é montada pelo componente `vitrine` ([`galeria.js`](../jogo/js/galeria.js)), um por asset:

- **Pedestal:** cilindro escuro de 0,9 m de altura, com dois anéis neon na cor do asset, como o pilar do qubit.
- **Placa:** nome e origem do asset (Blender ou código, com os triângulos), inclinada 30° na frente do pedestal para ser lida de cima.
- **Medida automática:** os modelos do Blender chegam em escalas diferentes (a ponte da nave tem 10 m de lado; a girafa cabe na mão). A vitrine mede a caixa do modelo e o escala para caber no pedestal, apoiado no topo e centrado.
- **Giro lento:** cada asset gira entre 10 e 20 graus por segundo, para ser visto de todos os lados sem andar em volta. Os maiores giram mais devagar.
- **Arco:** os sete pedestais ficam em arco na frente de quem entra, virados para o centro, com o espaço e a Terra ao fundo.

### Fotos de cada asset

Capturas feitas no próprio jogo, com o asset na fase Assets ou no lugar onde é usado.

| Girafa de borracha (Blender) | Esfera de esponja (Blender) | Esfera de metal (código) |
|---|---|---|
| ![Girafa de borracha](imagens/assets/girafa-borracha.jpg) | ![Esfera de esponja](imagens/assets/esfera-esponja.jpg) | ![Esfera de metal com seta neon](imagens/assets/esfera-metal.jpg) |

| Ponte da nave (Blender) | Porta da nave fechada (Blender) | Porta aberta, com o Quântico pelo vão |
|---|---|---|
| ![Ponte da nave com a Terra na janela](imagens/assets/ponte-nave.jpg) | ![Porta 1. Quântico fechada](imagens/assets/porta-nave.jpg) | ![Porta aberta mostrando o Quântico](imagens/assets/porta-nave-aberta.jpg) |

| Terra (código) | Qubit, esfera de Bloch (código) |
|---|---|
| ![Terra procedural](imagens/assets/terra.jpg) | ![Qubit na esfera de Bloch](imagens/assets/qubit-bloch.jpg) |

### Cenários de cada sala (código)

| Quântico: névoa azul | Qubit: galáxia rosa | Circuit: nascer do sol |
|---|---|---|
| ![Névoa azul do Quântico](imagens/assets/nevoa-quantico.jpg) | ![Galáxia rosa do Qubit](imagens/assets/ceu-galaxia.jpg) | ![Nascer do sol do Circuit](imagens/assets/ceu-nascer-do-sol.jpg) |

### Modelos 3D (Blender)

Todos gerados por script Python no Blender, o que permite refazer e ajustar cada um.

| Asset | Arquivo no jogo | Triângulos | Onde aparece | Script de origem |
|---|---|---|---|---|
| Girafa de borracha | `assets/models/pelucia-girafa.glb` | 4.148 | Quântico: superposição e emaranhamento | [`itens_quantico.py`](../assets-fonte/scripts/itens_quantico.py) |
| Ponte da nave | `assets/models/nave-menu.glb` | 580 | Menu | [`nave_menu.py`](../assets-fonte/scripts/nave_menu.py) |
| Porta da nave (moldura, folha e campo) | `assets/models/porta-nave.glb` | 246 | Menu: uma porta por modo | [`nave_menu.py`](../assets-fonte/scripts/nave_menu.py) |
| Esfera de esponja com ponteiro | `assets/models/esfera-esponja.glb` | 1.506 | Fase Assets, como primeira versão da medição (no jogo, foi substituída pela esfera de metal) | [`itens_quantico.py`](../assets-fonte/scripts/itens_quantico.py) |

O script [`modelos.py`](../assets-fonte/scripts/modelos.py) também modela o pedestal do qubit e a bancada de experimentos do Circuit, que ainda não estão no jogo.

### Peso no jogo

| Arquivo | Tamanho | Triângulos | O que pesa |
|---|---|---|---|
| `esfera-esponja.glb` | 989 KB | 1.506 | Textura de 1024 px dos poros, embutida |
| `nave-menu.glb` | 638 KB | 580 | Textura das chapas do casco |
| `porta-nave.glb` | 606 KB | 246 | Mesma textura do casco, embutida de novo |
| `pelucia-girafa.glb` | 130 KB | 4.148 | Geometria; cores sem textura |

Os modelos somam 2,4 MB e o áudio 2,9 MB; o jogo inteiro, com código, tem 5,4 MB. No Quest, o que custa é o número de malhas e o tamanho das texturas, não os triângulos: o modelo com mais triângulos, a girafa, é o mais leve, e a porta é uma malha pequena com uma textura grande.

### Como refazer cada asset

Na raiz do repositório, com o Blender no PATH:

| Asset | Comando | Gera |
|---|---|---|
| Texturas | `blender -b -P assets-fonte/scripts/texturas_blender.py` | `assets-fonte/texturas/*.png` |
| Girafa e esfera de esponja | `blender -b -P assets-fonte/scripts/itens_quantico.py` | `.blend` e `.glb` dos dois itens, com a textura da esponja |
| Ponte e porta da nave | `blender -b -P assets-fonte/scripts/nave_menu.py` | `nave-menu` e `porta-nave`, `.blend` e `.glb` |
| Porta neon, pedestal e bancada | `blender -b -P assets-fonte/scripts/modelos.py` | `.blend` e `.glb` de cada um; os `.glb` não são carregados pelo jogo |
| Porta de sala | `blender -b -P assets-fonte/blender/porta-sala.py` | `porta-sala.blend` |
| Mapa sonoro | `python assets-fonte/scripts/mapa_sonoro.py` | `docs/imagens/mapa-sonoro.png` |

Os scripts também rodam no Blender aberto, enviados pelo MCP for Blender, e montam cada modelo numa cena nova, sem mexer no que estiver aberto.

### Versões da porta

A porta passou por três versões até a que está no jogo. Os `.blend` das versões antigas ficam em [`assets-fonte/blender`](../assets-fonte/blender) como registro.

| Versão | Data | Arquivo | Como era | Situação |
|---|---|---|---|---|
| Porta de sala | 30/11/2026 | `porta-sala.blend`, gerado por [`porta-sala.py`](../assets-fonte/blender/porta-sala.py) | Moldura fixa e folha com cinco faixas de luz, que sobe e some dentro da verga; quatro *actions* (fechado, abrindo, aberto, fechando), de 1 s cada | Primeiro teste do movimento; não foi exportada para o jogo |
| Porta neon | 01/12/2026 | `porta-neon.blend`, gerado por [`modelos.py`](../assets-fonte/scripts/modelos.py) | Portal facetado com cantos cortados em 45°, chapas de metal e filetes neon (`metal-painel.png`); mesmo movimento, já com as *actions* Abrir e Fechar | Usada na primeira versão da ponte da nave; trocada pela porta cinza, que combina com o casco |
| Porta da nave | 03/12/2026 | `porta-nave.blend`, gerado por [`nave_menu.py`](../assets-fonte/scripts/nave_menu.py) | Porta retangular cinza com as chapas do casco (`casco-paineis.png`), no estilo da ponte | Em uso no jogo |

### Animação da porta

A porta da nave é o único asset com animação feita no Blender. A animação tem duas partes:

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

### Texturas assadas

| Textura | Uso |
|---|---|
| `casco-paineis.png` | Chapas do casco da nave e das portas |
| `esponja.png` | Superfície da esfera de esponja |
| `campo-porta.png` | Campo de energia no vão da porta neon |
| `metal-painel.png`, `metal-painel-emissao.png` | Porta neon e pedestal do qubit |
| `circuito.png`, `circuito-emissao.png` | Bancada de experimentos do Circuit |

Todas ficam em [`assets-fonte/texturas`](../assets-fonte/texturas) e entram no jogo embutidas nos `.glb`.

### Gerados em código

Pelo critério da seção 1, ficam em código os objetos que representam dados ou que se beneficiam de variação procedural: a Terra (continentes e nuvens por ruído), a galáxia em espiral, o céu de nascer do sol, as estrelas, a esfera de metal com a seta neon, a esfera de Bloch e as plataformas neon.

### Sons

| Arquivo | Uso |
|---|---|
| `assets/audio/trilha-signal.mp3`, `assets/audio/trilha-orbit.mp3` | Trilha: as duas faixas tocam em laço, alternando |
| `assets/audio/superposicao.mp3`, `medicao.mp3`, `emaranhamento.mp3` | Narração dos textos fixos do Quântico (ElevenLabs) |
| `assets/audio/porta.mp3` | Porta da nave abrindo, posicional (sai da própria porta) |
| `assets/audio/bipe.mp3` | Bipe de interface ao clicar em um botão |

O inventário completo de assets sonoros, com os que ainda serão feitos, está em [`mapa_sonoro.md`](mapa_sonoro.md).
