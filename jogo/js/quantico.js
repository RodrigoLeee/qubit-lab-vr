// Mapa Quântico: um fenômeno por vez, em foco no meio da névoa.
//
// A névoa densa esconde a sala; o fenômeno escolhido na barra da direita sai da névoa até
// o palco, na frente do jogador, e o anterior volta para dentro dela.

// Barra que acompanha o jogador (posição da câmera), sempre à direita, sem girar com a cabeça.
// Com 'raio', só acompanha enquanto o jogador está a menos de 'raio' metros do centro do pai
// (uma exposição do museu); longe dele, desliza de volta para o lugar onde foi posta.
AFRAME.registerComponent('seguir-camera', {
  schema: { x: { default: 0.85 }, y: { default: 1.25 }, z: { default: -0.6 }, raio: { default: 0 } },
  init: function () {
    this.pos = new THREE.Vector3();
    this.alvo = new THREE.Vector3();
    this.casa = this.el.object3D.position.clone();
  },
  tick: function (t, dt) {
    const camera = this.el.sceneEl.camera;
    if (!camera || !QL.visivel(this.el.object3D)) return;
    camera.getWorldPosition(this.pos);
    this.el.object3D.parent.worldToLocal(this.pos);
    const obj = this.el.object3D;
    if (!this.data.raio) {
      obj.position.set(this.pos.x + this.data.x, this.data.y, this.pos.z + this.data.z);
      return;
    }
    if (Math.hypot(this.pos.x, this.pos.z) < this.data.raio) {
      this.alvo.set(this.pos.x + this.data.x, this.data.y, this.pos.z + this.data.z);
    } else {
      this.alvo.copy(this.casa);
    }
    obj.position.lerp(this.alvo, Math.min(1, (Math.min(dt, 50) / 1000) * 6));
  }
});

// Fica no mapa. Os fenômenos são filhos com o atributo data-fenomeno="nome";
// os botões da barra têm data-foco="nome" e a ação "foco:nome".
AFRAME.registerComponent('foco-fenomenos', {
  schema: {
    inicial: { default: 'superposicao' },
    longe: { default: 12 }, // quanto o fenômeno recua para dentro da névoa
    duracao: { default: 900 },
    corBotao: { default: '#00ffff' },
    corEscolhido: { default: '#ff2bd6' }
  },

  init: function () {
    this.fenomenos = {};
    this.atual = null;
    this.el.querySelectorAll('[data-fenomeno]').forEach((el) => {
      this.fenomenos[el.dataset.fenomeno] = {
        el, palco: el.object3D.position.clone(), t: 0, alvo: 0
      };
      el.object3D.visible = false;
    });
    this.el.sceneEl.addEventListener('botao-acao', (e) => {
      const acao = e.detail.acao;
      if (acao.startsWith('foco:')) this.escolher(acao.slice(5));
    });
    // Ao entrar no mapa, o gerenciador religa tudo; aqui só o fenômeno em foco fica clicável.
    this.el.sceneEl.addEventListener('mapa-mudou', (e) => {
      if (e.detail.nome !== this.el.getAttribute('mapa').nome) return;
      Object.entries(this.fenomenos).forEach(([nome, f]) => {
        if (nome !== this.atual) this.mapas().desativarClicaveis(f.el);
      });
    });
    this.escolher(this.data.inicial, true);
  },

  mapas: function () {
    return this.el.sceneEl.components.mapas;
  },

  escolher: function (nome, imediato) {
    if (!this.fenomenos[nome] || nome === this.atual) return;
    const anterior = this.fenomenos[this.atual];
    if (anterior) {
      anterior.alvo = 0;
      if (this.mapas()) this.mapas().desativarClicaveis(anterior.el);
    }
    const f = this.fenomenos[nome];
    f.alvo = 1;
    f.el.object3D.visible = true;
    if (this.mapas() && this.el.object3D.visible) this.mapas().ativarClicaveis(f.el);
    if (imediato) f.t = 1;
    this.atual = nome;
    this.el.querySelectorAll('[data-foco]').forEach((b) => {
      b.setAttribute('botao-neon', 'cor', b.dataset.foco === nome ? this.data.corEscolhido : this.data.corBotao);
    });
  },

  tick: function (tempo, dt) {
    const passo = Math.min(dt, 50) / this.data.duracao;
    Object.values(this.fenomenos).forEach((f) => {
      if (f.t === f.alvo) return;
      f.t = f.alvo > f.t ? Math.min(f.alvo, f.t + passo) : Math.max(f.alvo, f.t - passo);
      const s = f.t * f.t * (3 - 2 * f.t);
      f.el.object3D.position.set(f.palco.x, f.palco.y, f.palco.z - (1 - s) * this.data.longe);
      if (f.t === 0) f.el.object3D.visible = false;
    });
  }
});
