// Vertical slice: o qubit e a medição juntos, num só lugar.
//
// O jogador gira a seta do qubit (como no mapa Qubit) e mede. Medir faz o estado
// colapsar: a seta pula para |0⟩ ou |1⟩, com chance cos²(θ/2) de dar 0. Medir vinte
// cópias preparadas igual mostra as chances aparecendo no histograma, sem mexer no qubit.
// O desafio pede para preparar o qubit de modo que as cópias deem uma chance pedida.

(function () {
  const CIANO = '#2EF2F2';
  const MAGENTA = '#ff2bd6';
  const OURO = '#ffd84a';
  const METAS = [25, 50, 75, 90];
  const COPIAS = 20;

  AFRAME.registerComponent('medir-qubit', {
    schema: { qubit: { type: 'selector' }, painel: { type: 'selector' }, prefixo: { default: 'vs-' } },

    init: function () {
      const { rotulo, ouvirAcoes } = QL.fenomenos;
      this.contagem = [0, 0];
      this.colapso = null;
      this.meta = METAS[Math.floor(Math.random() * METAS.length)];
      this.cumpridas = 0;

      // histograma à direita do qubit
      const barra = (cor, x, texto) => {
        const b = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 1, 0.18),
          new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 0.6 })
        );
        b.position.set(x, 0.9, 0);
        b.scale.y = 0.001;
        this.el.object3D.add(b);
        const r = rotulo(texto, cor, 0.14);
        r.position.set(x, 0.8, 0.12);
        this.el.object3D.add(r);
        const n = rotulo('0', cor, 0.12);
        this.el.object3D.add(n);
        return { b, n, cor };
      };
      this.barras = [barra(CIANO, 1.05, '0'), barra(MAGENTA, 1.35, '1')];

      this.resultado = rotulo('', '#E6FBFF', 0.2);
      this.resultado.position.set(0, 2.25, 0);
      this.el.object3D.add(this.resultado);
      this.desafio = rotulo('', '#E6FBFF', 0.17);
      this.desafio.position.set(1.2, 2.05, 0);
      this.el.object3D.add(this.desafio);

      ouvirAcoes(this, this.data.prefixo, { medir: this.medir, copias: this.medirCopias, zerar: this.zerar });
      this.escrever('Gire a seta e meça');
      this.atualizar();
      this.mostrarTexto();
    },

    mostrarTexto: function () {
      const el = this.data.painel;
      if (!el) return;
      const titulo = 'Qubit e medição';
      const texto = [
        'A seta do qubit guarda as chances: perto de |0⟩, quase sempre dá 0; no equador, metade e metade. Medir escolhe um só resultado e o qubit colapsa nele, por isso a seta pula para um dos polos.',
        'Para ver as chances é preciso medir muitas cópias preparadas do mesmo jeito. Gire a seta até as vinte cópias darem a porcentagem pedida no desafio.'
      ];
      const painel = el.components['painel-texto'];
      if (painel) painel.mostrar(true, titulo, texto);
      else el.textoPendente = [titulo, texto];
    },

    chanceZero: function () {
      return Math.cos(this.data.qubit.components.qubit.theta / 2) ** 2;
    },

    // Uma medição de verdade: o resultado sai e o estado colapsa nele.
    medir: function () {
      const q = this.data.qubit.components.qubit;
      if (!q || this.colapso) return;
      const zero = Math.random() < this.chanceZero();
      this.contagem[zero ? 0 : 1] += 1;
      this.colapso = { de: q.theta, para: zero ? 0 : Math.PI, t: 0 };
      this.escrever(`Mediu ${zero ? '|0⟩' : '|1⟩'} · colapsou`, zero ? CIANO : MAGENTA);
      this.atualizar();
    },

    // Vinte cópias preparadas no mesmo estado: cada uma dá um resultado, o qubit não muda.
    medirCopias: function () {
      if (this.colapso) return;
      const p = this.chanceZero();
      this.contagem = [0, 0];
      for (let i = 0; i < COPIAS; i++) this.contagem[Math.random() < p ? 0 : 1] += 1;
      const obtido = Math.round((this.contagem[0] / COPIAS) * 100);
      if (Math.abs(obtido - this.meta) <= 10) {
        this.cumpridas += 1;
        this.escrever(`${obtido}% de 0 · meta cumprida!`, OURO);
        const outras = METAS.filter((m) => m !== this.meta);
        this.meta = outras[Math.floor(Math.random() * outras.length)];
      } else {
        this.escrever(`${obtido}% de 0 em ${COPIAS} cópias`, '#E6FBFF');
      }
      this.atualizar();
    },

    zerar: function () {
      this.contagem = [0, 0];
      this.escrever('Gire a seta e meça');
      this.atualizar();
    },

    escrever: function (texto, cor) {
      this.resultado.userData.escrever(texto, cor || '#E6FBFF');
    },

    atualizar: function () {
      const total = this.contagem[0] + this.contagem[1];
      const maior = Math.max(this.contagem[0], this.contagem[1], 1);
      this.barras.forEach(({ b, n, cor }, i) => {
        const v = this.contagem[i];
        b.scale.y = Math.max(0.001, (v / maior) * 0.8);
        b.position.y = 0.9 + b.scale.y / 2;
        n.position.set(b.position.x, 0.98 + b.scale.y, 0);
        n.userData.escrever(total ? `${Math.round((v / total) * 100)}%` : '0', cor);
      });
      this.desafio.userData.escrever(
        `Meta: ${this.meta}% de 0 · ${this.cumpridas} feitas`,
        this.cumpridas ? OURO : '#E6FBFF'
      );
    },

    // Animação do colapso: a seta vai até o polo do resultado.
    tick: function (t, dt) {
      if (!this.colapso) return;
      const q = this.data.qubit.components.qubit;
      const c = this.colapso;
      c.t = Math.min(1, c.t + Math.min(dt, 50) / 450);
      const s = c.t * c.t * (3 - 2 * c.t);
      q.theta = c.de + (c.para - c.de) * s;
      q.atualizar();
      if (c.t >= 1) this.colapso = null;
    }
  });

  // ---------- Destaque ao apontar ----------
  // Tudo o que tem a classe 'interagivel' acende quando o laser (ou o mouse) passa por cima,
  // e o controle dá um toque curto: assim o jogador sabe que pode pegar ou medir aquilo.
  // Vale para as girafas da superposição e do emaranhamento, a esfera da medição e o qubit.
  AFRAME.registerComponent('destaque-interagivel', {
    schema: { cor: { default: '#7ff6ff' }, intensidade: { default: 0.9 } },

    init: function () {
      this.ativos = new Map(); // entidade → quantas fontes apontam
      this.cor = new THREE.Color(this.data.cor);
      this.el.addEventListener('mouseenter', (e) => this.mudar(e, 1));
      this.el.addEventListener('mouseleave', (e) => this.mudar(e, -1));
      this.el.addEventListener('mapa-mudou', () => {
        this.ativos.forEach((n, el) => this.acender(el, false));
        this.ativos.clear();
      });
    },

    // A malha do .glb fica numa entidade filha; o destaque vale para o item inteiro.
    alvo: function (el) {
      if (!el || !el.classList || !el.classList.contains('interagivel')) return null;
      if (el.parentEl && el.parentEl.components && el.parentEl.components.qubit) return null; // o qubit tem destaque próprio
      const pai = el.parentEl;
      return pai && pai.classList.contains('interagivel') ? pai : el;
    },

    mudar: function (e, delta) {
      const el = this.alvo(e.target);
      if (!el) return;
      const n = Math.max(0, (this.ativos.get(el) || 0) + delta);
      const antes = this.ativos.get(el) || 0;
      if (n) this.ativos.set(el, n); else this.ativos.delete(el);
      if (!antes && n) {
        this.acender(el, true);
        QL.vibrar(e.detail && e.detail.cursorEl, 0.15, 25);
      } else if (antes && !n) {
        this.acender(el, false);
      }
    },

    acender: function (el, ligado) {
      el.object3D.traverse((o) => {
        if (!o.isMesh) return;
        const lista = Array.isArray(o.material) ? o.material : [o.material];
        lista.forEach((m, i) => {
          if (!m || !m.emissive) return;
          // materiais do .glb são compartilhados entre cópias: cada item ganha os seus
          if (!m.userData.doItem) {
            m = m.clone();
            m.userData.doItem = true;
            if (Array.isArray(o.material)) o.material[i] = m; else o.material = m;
          }
          if (ligado) {
            if (!m.userData.emissivoOriginal) {
              m.userData.emissivoOriginal = { cor: m.emissive.clone(), intensidade: m.emissiveIntensity };
            }
            m.emissive.copy(this.cor);
            m.emissiveIntensity = Math.max(this.data.intensidade, m.userData.emissivoOriginal.intensidade);
          } else if (m.userData.emissivoOriginal) {
            m.emissive.copy(m.userData.emissivoOriginal.cor);
            m.emissiveIntensity = m.userData.emissivoOriginal.intensidade;
            delete m.userData.emissivoOriginal;
          }
        });
      });
    }
  });
})();
