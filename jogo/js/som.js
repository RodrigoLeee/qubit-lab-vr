// Som do jogo: trilha em laço, alternando entre as duas faixas, e narração de cada
// fenômeno do Quântico (textos fixos gravados no ElevenLabs).
//
// O navegador só toca áudio depois de um gesto da pessoa (clique, tecla ou entrar no VR),
// então a trilha começa no primeiro gesto. Durante a narração a trilha baixa (ducking).
(function () {
  // Mesma versão do script (?v=commit, posta na publicação) para o navegador não usar áudio antigo.
  const versao = document.currentScript ? new URL(document.currentScript.src).search : '';
  const arquivo = (nome) => `assets/audio/${nome}.mp3${versao}`;

  const FAIXAS = ['trilha-signal', 'trilha-orbit'];
  const VOLUME_TRILHA = 0.35;
  const VOLUME_TRILHA_NARRACAO = 0.1;
  const NARRACOES = ['superposicao', 'medicao', 'emaranhamento'];

  AFRAME.registerComponent('som', {
    init: function () {
      this.faixas = FAIXAS.map((nome) => {
        const a = new Audio(arquivo(nome));
        a.preload = 'auto';
        a.volume = VOLUME_TRILHA;
        return a;
      });
      this.faixaAtual = 0;
      // Ao terminar uma faixa, começa a outra.
      this.faixas.forEach((a, i) => a.addEventListener('ended', () => {
        this.faixaAtual = (i + 1) % this.faixas.length;
        this.tocarTrilha();
      }));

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
        if (this.faixas.some((a) => !a.paused)) return;
        this.tocarTrilha();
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
      this.el.addEventListener('porta-abrindo', (e) => this.tocarPorta(e.target));

      // Escolher um fenômeno na barra do Quântico: narra o texto dele.
      this.el.addEventListener('botao-acao', (e) => {
        this.tocarBipe();
        const acao = e.detail.acao;
        if (acao.startsWith('foco:')) this.narrar(acao.slice(5));
      });

      // Entrar no Quântico narra o fenômeno em foco; sair dele cala o narrador.
      this.el.addEventListener('mapa-mudou', (e) => {
        if (e.detail.nome === 'quantico') {
          const foco = document.querySelector('[foco-fenomenos]');
          const atual = foco && foco.components['foco-fenomenos'] && foco.components['foco-fenomenos'].atual;
          if (atual) this.narrar(atual);
        } else {
          this.calar();
        }
      });
    },

    tocarTrilha: function () {
      const a = this.faixas[this.faixaAtual];
      a.currentTime = 0;
      a.play().catch(() => {});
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
      this.faixas.forEach((a) => { a.volume = v; });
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
