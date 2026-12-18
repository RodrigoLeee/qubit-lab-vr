// Som do jogo: uma música em laço para cada sala principal, narração de cada
// fenômeno do Quântico e das salas Qubit e Circuit (textos fixos gravados no ElevenLabs).
//
// A ponte (menu) tem a sua própria música. Ao chegar perto de uma porta, quando a folha
// começa a abrir, a música da sala de destino entra no lugar dela; se a pessoa se afasta
// e a porta fecha, a da ponte volta. As trocas são em crossfade.
//
// O navegador só toca áudio depois de um gesto da pessoa (clique, tecla ou entrar no VR),
// então a música começa no primeiro gesto. Durante a narração ela baixa (ducking).
(function () {
  // Mesma versão do script (?v=commit, posta na publicação) para o navegador não usar áudio antigo.
  const versao = document.currentScript ? new URL(document.currentScript.src).search : '';
  const arquivo = (nome) => `assets/audio/${nome}.mp3${versao}`;

  // Sala -> faixa. O Vertical Slice repete a do Circuit.
  const MUSICAS = {
    menu: 'trilha-menu',
    quantico: 'trilha-signal',
    qubit: 'trilha-orbit',
    circuit: 'trilha-orbit-pattern',
    slice: 'trilha-orbit-pattern'
  };
  const FADE = 1.2; // segundos do crossfade
  const VOLUME_TRILHA = 0.35;
  const VOLUME_TRILHA_NARRACAO = 0.1;
  const NARRACOES = ['superposicao', 'medicao', 'emaranhamento', 'qubit', 'circuito'];
  // Salas com um texto só: a narração toca ao entrar.
  const NARRACAO_DA_SALA = { qubit: 'qubit', circuit: 'circuito' };

  AFRAME.registerComponent('som', {
    init: function () {
      this.faixas = {};
      new Set(Object.values(MUSICAS)).forEach((nome) => {
        const a = new Audio(arquivo(nome));
        a.preload = 'auto';
        a.loop = true;
        a.volume = 0;
        this.faixas[nome] = a;
      });
      this.faixaAtual = null;   // nome da faixa que deve estar tocando (null = silêncio)
      this.volumeAlvo = VOLUME_TRILHA;

      this.narracoes = {};
      NARRACOES.forEach((nome) => {
        const a = new Audio(arquivo(nome));
        a.preload = 'auto';
        a.addEventListener('ended', () => { if (this.narrando === a) this.calar(); });
        this.narracoes[nome] = a;
      });
      this.narrando = null;

      // Um gesto libera o áudio e começa a trilha; se o navegador recusar, tenta no próximo.
      const liberar = () => {
        const ctx = THREE.AudioContext.getContext();
        if (ctx.state === 'suspended') ctx.resume();
        const a = this.faixaAtual && this.faixas[this.faixaAtual];
        if (a && a.paused) a.play().catch(() => {});
      };
      ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => window.addEventListener(ev, liberar));
      this.el.addEventListener('enter-vr', liberar);

      // Bipe de interface (não diegético, estéreo): confirma o clique em qualquer botão.
      this.bipe = new Audio(arquivo('bipe'));
      this.bipe.preload = 'auto';
      this.bipe.volume = 0.5;

      // Porta abrindo (diegético, posicional): o som sai da própria porta, e o motor
      // calcula de que lado ele chega a cada giro da cabeça (HRTF no Quest).
      this.portas = new Map();
      this.el.addEventListener('porta-abrindo', (e) => {
        this.tocarPorta(e.target);
      });

      // Escolher um fenômeno na barra do Quântico: narra o texto dele.
      this.el.addEventListener('botao-acao', (e) => {
        this.tocarBipe();
        const acao = e.detail.acao;
        if (acao.startsWith('foco:')) this.narrar(acao.slice(5));
      });

      // Entrar no Quântico narra o fenômeno em foco e entrar no Qubit ou no Circuit
      // narra o texto do painel; sair da sala cala o narrador.
      this.el.addEventListener('mapa-mudou', (e) => {
        if (NARRACAO_DA_SALA[e.detail.nome]) {
          this.narrar(NARRACAO_DA_SALA[e.detail.nome]);
        } else if (e.detail.nome === 'quantico') {
          const foco = document.querySelector('[foco-fenomenos]');
          const atual = foco && foco.components['foco-fenomenos'] && foco.components['foco-fenomenos'].atual;
          if (atual) this.narrar(atual);
        } else {
          this.calar();
        }
      });
    },

    // A música que deve tocar agora (null = silêncio). Numa sala, a dela; na ponte, a da
    // porta aberta mais próxima, ou a da própria ponte se nenhuma estiver aberta. É decidida a cada quadro pelo estado atual, e não por
    // avisos de abrir e fechar, para nenhuma música ficar presa depois que a pessoa sai.
    musicaDaVez: function () {
      const mapas = this.el.components.mapas;
      const sala = mapas && mapas.atual;
      if (sala !== 'menu') return MUSICAS[sala] || null;
      if (!this.portasMapa) this.portasMapa = Array.from(this.el.querySelectorAll('[porta-mapa]'));
      let melhor = null, menor = Infinity;
      this.portasMapa.forEach((el) => {
        const porta = el.components['porta-mapa'];
        if (!porta || !porta.abrindo) return;
        // folga de 25 cm para a porta atual: no meio de duas, a música não fica alternando
        const d = porta.distancia - (porta === this.portaDaVez ? 0.25 : 0);
        if (d < menor) { menor = d; melhor = porta; }
      });
      this.portaDaVez = melhor;
      return melhor ? MUSICAS[melhor.data.destino] || MUSICAS.menu : MUSICAS.menu;
    },

    // Troca a música (null = silêncio). A nova começa do início; o volume vai no tick.
    tocarTrilha: function (nome) {
      if (nome === this.faixaAtual) return;
      this.faixaAtual = nome;
      const a = nome && this.faixas[nome];
      if (!a) return;
      if (a.paused) a.currentTime = 0;
      a.play().catch(() => {});
    },

    // Crossfade: a faixa atual sobe até o volume alvo, as outras descem e param.
    tick: function (t, dt) {
      this.tocarTrilha(this.musicaDaVez());
      const passo = Math.min(dt || 16, 100) / 1000 * VOLUME_TRILHA / FADE;
      for (const nome in this.faixas) {
        const a = this.faixas[nome];
        if (a.paused) continue;
        const alvo = nome === this.faixaAtual ? this.volumeAlvo : 0;
        const v = a.volume < alvo ? Math.min(alvo, a.volume + passo) : Math.max(alvo, a.volume - passo);
        a.volume = v;
        if (v === 0 && alvo === 0) a.pause();
      }
    },

    tocarBipe: function () {
      this.bipe.currentTime = 0;
      this.bipe.play().catch(() => {});
    },

    tocarPorta: function (portaEl) {
      if (!this.ouvinte) {
        // o ouvinte fica na câmera: é a cabeça de quem joga
        this.ouvinte = new THREE.AudioListener();
        this.el.camera.add(this.ouvinte);
        this.bufferPorta = null;
        new THREE.AudioLoader().load(arquivo('porta'), (b) => {
          this.bufferPorta = b;
          if (this.pendente) this.tocarPorta(this.pendente);
          this.pendente = null;
        });
      }
      if (!this.bufferPorta) { this.pendente = portaEl; return; }
      let som = this.portas.get(portaEl);
      if (!som) {
        som = new THREE.PositionalAudio(this.ouvinte);
        som.setBuffer(this.bufferPorta);
        som.setRefDistance(1.5);
        som.setVolume(1.2);
        som.position.set(0, 1.4, 0); // na altura da folha da porta
        portaEl.object3D.add(som);
        this.portas.set(portaEl, som);
      }
      if (som.isPlaying) som.stop();
      som.play();
    },

    volumeTrilha: function (v) {
      this.volumeAlvo = v;
    },

    narrar: function (nome) {
      const a = this.narracoes[nome];
      if (!a) return;
      if (this.narrando === a && !a.paused) return; // já está falando este
      this.calar();
      this.narrando = a;
      a.currentTime = 0;
      this.volumeTrilha(VOLUME_TRILHA_NARRACAO);
      // Se a fala for interrompida por outra, a trilha continua baixa para a nova fala.
      a.play().catch(() => { if (this.narrando === a) this.calar(); });
    },

    calar: function () {
      if (this.narrando) this.narrando.pause();
      this.narrando = null;
      this.volumeTrilha(VOLUME_TRILHA);
    }
  });
})();
