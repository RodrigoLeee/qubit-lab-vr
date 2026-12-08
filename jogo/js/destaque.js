// Destaque dos objetos interativos, em todas as salas.
//
// Tudo o que tem a classe 'interagivel' acende quando o laser, o mouse ou a pinça da mão
// chega perto. Fica no <a-scene> (atributo destaque-interagivel).

(function () {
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
