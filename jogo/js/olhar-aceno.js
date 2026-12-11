// Entrada sem mãos no jogo: mira com o olhar e confirma com um aceno de cabeça.
//
// O centro da vista mira os objetos marcados com o atributo aceno-alvo (o botão Rodar do
// circuito e o Medir das girafas no museu). Enquanto um deles está na mira, ele acende como
// se o laser apontasse, e um anel com a dica "Acene com a cabeça" aparece no centro da vista.
// O aceno (aceno-cabeca, em aceno.js) confirma o alvo; como a cabeça desce durante o aceno,
// vale o último alvo mirado no último 1,2 s. A amplitude do aceno vai junto como força.

AFRAME.registerComponent('olhar-aceno', {
  schema: {
    memoria: { default: 1200 }   // ms em que o último alvo mirado ainda vale para o aceno
  },

  init: function () {
    this.rc = new THREE.Raycaster();
    this.rc.far = 8;
    this.centro = new THREE.Vector2(0, 0);
    this.alvo = null;
    this.ultimo = null;
    this.ultimoEm = -Infinity;
    this.passo = 0;

    const anel = new THREE.Mesh(new THREE.RingGeometry(0.012, 0.018, 32),
      new THREE.MeshBasicMaterial({ color: 0x2ef2f2, transparent: true, opacity: 0.95, depthTest: false, fog: false }));
    anel.position.set(0, 0, -0.8);
    anel.renderOrder = 999;
    anel.visible = false;
    this.el.object3D.add(anel);
    this.anel = anel;

    const dica = QL.fenomenos.rotulo('Acene com a cabeça', '#E6FBFF', 0.03);
    dica.position.set(0, -0.05, -0.8);
    dica.material.depthTest = false;
    dica.renderOrder = 999;
    dica.visible = false;
    this.el.object3D.add(dica);
    this.dica = dica;

    this.el.sceneEl.addEventListener('aceno', (e) => this.confirmar(e.detail.amplitude));
  },

  tick: function (t) {
    if (t - this.passo < 80) return;
    this.passo = t;
    const camera = this.el.getObject3D('camera');
    if (!camera) return;

    const alvos = Array.from(document.querySelectorAll('[aceno-alvo]'))
      .filter((el) => (el.classList.contains('botao') || el.classList.contains('interagivel')) && QL.visivel(el.object3D));
    this.rc.setFromCamera(this.centro, camera);
    const hits = this.rc.intersectObjects(alvos.map((el) => el.object3D), true);
    let novo = null;
    if (hits.length) {
      let o = hits[0].object;
      while (o && !(o.el && o.el.hasAttribute('aceno-alvo'))) o = o.parent;
      novo = o ? o.el : null;
    }

    if (novo !== this.alvo) {
      if (this.alvo) this.alvo.emit('mouseleave', { cursorEl: this.el });
      if (novo) novo.emit('mouseenter', { cursorEl: this.el });
      this.alvo = novo;
    }
    if (novo) { this.ultimo = novo; this.ultimoEm = t; }
    this.anel.visible = this.dica.visible = !!novo;
  },

  confirmar: function (amplitude) {
    const agora = this.el.sceneEl.time;
    const alvo = this.alvo || (agora - this.ultimoEm < this.data.memoria ? this.ultimo : null);
    if (!alvo || !QL.visivel(alvo.object3D)) return;
    this.ultimo = null;
    alvo.emit('click', { cursorEl: this.el, viaAceno: true, forca: amplitude });
  }
});
