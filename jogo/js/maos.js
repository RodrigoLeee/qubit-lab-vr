// Interação com as mãos (hand tracking do Quest), sem controle e sem teletransporte.
//
// Juntar o polegar e o indicador (pinça) perto de um objeto faz o mesmo que o gatilho:
// pega a girafa ou a esfera, mede a girafa da superposição, gira a seta do qubit e aperta
// botões ao alcance. Soltar a pinça solta o objeto. Chegar com a pinça perto de algo
// interativo já acende o destaque. As mãos não andam: o jogador se move só andando de verdade.

AFRAME.registerComponent('maos-quanticas', {
  schema: {
    alcance: { default: 0.07 },   // distância (m) da pinça até o objeto para tocar
    fechar: { default: 0.022 },   // polegar e indicador mais perto que isso: pinça
    abrir: { default: 0.04 }      // mais longe que isso: soltou
  },

  init: function () {
    this.maos = {};
    this.caixa = new THREE.Box3();
    this.pos = new THREE.Vector3();
    this.polegar = new THREE.Vector3();
    this.quat = new THREE.Quaternion();
  },

  // Uma entidade por mão: marca o ponto da pinça e serve de "cursor" para os itens.
  criarMao: function (lado) {
    const el = document.createElement('a-entity');
    el.dataset.mao = lado;
    const ponto = new THREE.Mesh(
      new THREE.SphereGeometry(0.008, 12, 8),
      new THREE.MeshBasicMaterial({ color: '#2EF2F2', transparent: true, opacity: 0.8, fog: false })
    );
    el.setObject3D('ponto', ponto);
    this.el.sceneEl.appendChild(el);
    return { el, ponto, pincando: false, segurando: null, perto: null };
  },

  tick: function () {
    const cena = this.el.sceneEl;
    const sessao = cena.xrSession;
    const frame = cena.frame;
    const ref = cena.renderer.xr.getReferenceSpace && cena.renderer.xr.getReferenceSpace();
    const vistas = new Set();
    if (sessao && frame && ref && frame.getJointPose) {
      for (const fonte of sessao.inputSources) {
        if (!fonte.hand) continue;
        const ponta = frame.getJointPose(fonte.hand.get('index-finger-tip'), ref);
        const dedao = frame.getJointPose(fonte.hand.get('thumb-tip'), ref);
        const pulso = frame.getJointPose(fonte.hand.get('wrist'), ref);
        if (!ponta || !dedao || !pulso) continue;
        const lado = fonte.handedness;
        vistas.add(lado);
        const mao = this.maos[lado] || (this.maos[lado] = this.criarMao(lado));
        this.atualizarMao(mao, ponta, dedao, pulso);
      }
    }
    // mão que sumiu (voltou ao controle ou saiu da vista): solta o que segurava
    Object.keys(this.maos).forEach((lado) => {
      if (vistas.has(lado)) return;
      const mao = this.maos[lado];
      mao.el.object3D.visible = false;
      this.soltar(mao);
      this.aproximar(mao, null);
    });
  },

  atualizarMao: function (mao, ponta, dedao, pulso) {
    const rig = this.el.object3D;
    const p = ponta.transform.position, d = dedao.transform.position, o = pulso.transform.orientation;
    // as poses vêm no espaço do jogador (#jogador); passa para o mundo
    this.pos.set(p.x, p.y, p.z);
    this.polegar.set(d.x, d.y, d.z);
    const distancia = this.pos.distanceTo(this.polegar);
    this.pos.lerp(this.polegar, 0.5);
    rig.localToWorld(this.pos);
    rig.getWorldQuaternion(this.quat);
    this.quat.multiply(new THREE.Quaternion(o.x, o.y, o.z, o.w));
    const obj = mao.el.object3D;
    obj.visible = true;
    obj.position.copy(this.pos);
    obj.quaternion.copy(this.quat);
    obj.updateMatrixWorld(true);

    if (!mao.pincando && distancia < this.data.fechar) {
      mao.pincando = true;
      this.pincar(mao);
    } else if (mao.pincando && distancia > this.data.abrir) {
      mao.pincando = false;
      this.soltar(mao);
    }
    if (!mao.segurando) this.aproximar(mao, this.maisPerto(this.pos));
    mao.ponto.material.color.set(mao.segurando ? '#ffd84a' : mao.perto ? '#ffffff' : '#2EF2F2');
  },

  // O objeto interativo (ou botão) mais perto da pinça, dentro do alcance.
  maisPerto: function (ponto) {
    let melhor = null, menor = this.data.alcance;
    this.el.sceneEl.querySelectorAll('.interagivel, .botao').forEach((el) => {
      if (!QL.visivel(el.object3D)) return;
      this.caixa.setFromObject(el.object3D);
      if (this.caixa.isEmpty()) return;
      const dist = this.caixa.distanceToPoint(ponto);
      if (dist < menor) { menor = dist; melhor = el; }
    });
    return melhor;
  },

  // Entrar e sair de perto vira mouseenter/mouseleave: acende o destaque e os botões.
  aproximar: function (mao, el) {
    if (mao.perto === el) return;
    if (mao.perto) mao.perto.emit('mouseleave', { cursorEl: mao.el });
    mao.perto = el;
    if (el) el.emit('mouseenter', { cursorEl: mao.el });
  },

  pincar: function (mao) {
    const el = mao.perto;
    if (!el) return;
    const detalhe = { cursorEl: mao.el };
    if (el.classList.contains('botao')) {
      el.emit('click', detalhe);
      return;
    }
    mao.segurando = el;
    // o qubit gira com 'mousedown'; itens pegáveis e a superposição respondem a 'agarrar'
    if (el.parentEl && el.parentEl.components && el.parentEl.components.qubit) el.emit('mousedown', detalhe);
    else el.emit('agarrar', { cursorEl: mao.el, soltar: 'triggerup' });
  },

  soltar: function (mao) {
    if (!mao.segurando) return;
    mao.segurando = null;
    mao.el.emit('triggerup', { cursorEl: mao.el });
  }
});
