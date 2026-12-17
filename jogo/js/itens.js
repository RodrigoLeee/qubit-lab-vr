// Itens que o jogador pega: a esfera-esponja do chão e as girafas do emaranhamento.
//
// Controle: aponte o laser e segure o gatilho ou o botão lateral (grip); o item vem para a mão.
// Girar o pulso gira o item.
// Computador: segure o botão do mouse sobre o item; ele fica na frente da câmera.
// Ao soltar, cai no chão (cair: true) ou fica flutuando onde está (cair: false).
// 'frente' é quanto o item fica à frente do controle: os grandes, como as girafas, vão mais longe
// para não cobrir a vista nem parecer colados à mão.

AFRAME.registerComponent('pegavel', {
  schema: { distancia: { default: 0.75 }, cair: { default: true }, frente: { default: 0.14 } },

  init: function () {
    this.cursor = null;
    this.queda = null;
    this.quat = new THREE.Quaternion();
    this.euler = new THREE.Euler();
    this.aoSoltar = () => this.soltar();
    this.eventoSoltar = 'mouseup';
    // gatilho (ou mouse) vira 'mousedown' pelo cursor; o botão lateral (grip) chega como 'agarrar'
    this.el.addEventListener('mousedown', (e) => this.pegar(e.detail && e.detail.cursorEl, 'mouseup'));
    this.el.addEventListener('agarrar', (e) => this.pegar(e.detail.cursorEl, e.detail.soltar));
    // Ao trocar de mapa, o item que estava na mão é solto.
    this.el.sceneEl.addEventListener('mapa-mudou', () => {
      if (this.cursor) this.soltar();
    });
  },

  pegar: function (cursor, eventoSoltar) {
    const ativo = this.el.classList.contains('interagivel') || !!this.el.querySelector('.interagivel');
    if (this.cursor || !cursor || !ativo) return;
    this.cursor = cursor;
    this.queda = null;
    const obj = this.el.object3D;
    if (cursor === this.el.sceneEl) {
      this.el.sceneEl.camera.el.object3D.attach(obj);
      obj.position.set(0, -0.3, -this.data.distancia);
    } else {
      cursor.object3D.attach(obj);
      // controle: o item fica um pouco à frente; mão: fica na pinça
      if (cursor.dataset && cursor.dataset.mao) obj.position.set(0, 0, 0);
      else obj.position.set(0, -0.06, -this.data.frente);
    }
    // o item na mão sai da mira do laser: senão o raio para nele, a poucos centímetros do
    // controle, e o laser some justo quando é preciso mirar onde soltar
    this.semMira = this.el.classList.contains('interagivel');
    if (this.semMira) this.el.classList.remove('interagivel');
    this.eventoSoltar = eventoSoltar || 'mouseup';
    cursor.addEventListener(this.eventoSoltar, this.aoSoltar);
    QL.vibrar(cursor, 0.5, 40);
    this.el.emit('item-pego', { cursorEl: cursor });
  },

  soltar: function () {
    const cursor = this.cursor;
    if (!cursor) return;
    cursor.removeEventListener(this.eventoSoltar, this.aoSoltar);
    this.cursor = null;
    const obj = this.el.object3D;
    this.el.parentEl.object3D.attach(obj);
    if (this.semMira) {
      // num mapa já escondido, a classe fica guardada para quando ele abrir de novo
      if (QL.visivel(obj)) this.el.classList.add('interagivel');
      else this.el.dataset.classeAtiva = 'interagivel';
      this.semMira = false;
    }
    this.el.emit('item-solto');
    if (!this.data.cair) return;
    // cai em pé, mantendo só o giro em volta do eixo vertical
    this.euler.setFromQuaternion(obj.quaternion, 'YXZ');
    this.quat.setFromEuler(new THREE.Euler(0, this.euler.y, 0));
    this.queda = { v: 0 };
  },

  tick: function (t, dt) {
    if (!this.queda) return;
    const s = Math.min(dt, 50) / 1000;
    const obj = this.el.object3D;
    this.queda.v += 9.8 * s;
    obj.position.y -= this.queda.v * s;
    obj.quaternion.slerp(this.quat, Math.min(1, s * 8));
    if (obj.position.y <= 0) {
      obj.position.y = 0;
      obj.quaternion.copy(this.quat);
      this.queda = null;
    }
  }
});

// No controle: o botão lateral (grip) agarra o que o laser estiver apontando e solta ao largar.
AFRAME.registerComponent('agarrar-grip', {
  init: function () {
    this.el.addEventListener('gripdown', () => {
      const raio = this.el.components.raycaster;
      const alvo = raio && raio.intersectedEls[0];
      if (alvo) alvo.emit('agarrar', { cursorEl: this.el, soltar: 'gripup' });
    });
  }
});
