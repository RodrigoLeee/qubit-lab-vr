// Ideia sem mãos do grupo: aceno de cabeça.
// Usado na página de testes (lançar a bolinha) e no jogo (olhar-aceno.js).
// Mirar: o olhar (cabeça). Confirmar: um aceno rápido (baixar e voltar a cabeça).
// A amplitude do aceno vira força no lançamento da bolinha.
AFRAME.registerComponent('aceno-cabeca', {
  schema: {
    limiar: { default: 10 },   // graus mínimos de descida
    janela: { default: 700 },  // ms para descer e voltar
    espera: { default: 900 }   // ms entre dois acenos
  },
  init: function () {
    this.historico = [];
    this.liberadoEm = 0;
    this.quat = new THREE.Quaternion();
    this.euler = new THREE.Euler();
  },
  tick: function (t) {
    this.el.object3D.getWorldQuaternion(this.quat);
    this.euler.setFromQuaternion(this.quat, 'YXZ');
    const pitch = THREE.MathUtils.radToDeg(this.euler.x); // positivo = olhando para cima

    const h = this.historico;
    h.push({ t, p: pitch });
    while (h.length && t - h[0].t > this.data.janela) h.shift();
    if (t < this.liberadoEm || h.length < 5) return;

    const inicio = h[0].p;
    let min = Infinity, iMin = 0;
    h.forEach((s, i) => { if (s.p < min) { min = s.p; iMin = i; } });
    const amplitude = inicio - min;
    const voltou = Math.abs(pitch - inicio) < amplitude * 0.35;
    if (amplitude >= this.data.limiar && iMin > 0 && iMin < h.length - 1 && voltou) {
      this.historico = [];
      this.liberadoEm = t + this.data.espera;
      this.el.sceneEl.emit('aceno', { amplitude });
    }
  }
});
