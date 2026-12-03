// Itens que o jogador pega do chão (pelúcia e esfera-esponja do mapa Quântico).
//
// Controle: aponte o laser e segure o gatilho; o item vem para a mão e cai ao soltar.
// Computador: segure o botão do mouse sobre o item; ele fica na frente da câmera.

AFRAME.registerComponent('pegavel', {
  schema: { distancia: { default: 0.75 } },

  init: function () {
    this.cursor = null;
    this.queda = null;
    this.quat = new THREE.Quaternion();
    this.euler = new THREE.Euler();
    this.aoSoltar = () => this.soltar();
    this.el.addEventListener('mousedown', (e) => this.pegar(e.detail && e.detail.cursorEl));
    // Ao trocar de mapa, o item que estava na mão é solto.
    this.el.sceneEl.addEventListener('mapa-mudou', () => {
      if (this.cursor) this.soltar();
    });
  },

  pegar: function (cursor) {
    if (this.cursor || !cursor || !this.el.classList.contains('interagivel')) return;
    this.cursor = cursor;
    this.queda = null;
    const obj = this.el.object3D;
    if (cursor === this.el.sceneEl) {
      this.el.sceneEl.camera.el.object3D.attach(obj);
      obj.position.set(0, -0.3, -this.data.distancia);
    } else {
      cursor.object3D.attach(obj);
      obj.position.set(0, -0.06, -0.14);
    }
    cursor.addEventListener('mouseup', this.aoSoltar);
    QL.vibrar(cursor, 0.5, 40);
  },

  soltar: function () {
    const cursor = this.cursor;
    if (!cursor) return;
    cursor.removeEventListener('mouseup', this.aoSoltar);
    this.cursor = null;
    const obj = this.el.object3D;
    this.el.parentEl.object3D.attach(obj);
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
