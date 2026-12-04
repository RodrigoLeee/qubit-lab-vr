// Mapa Assets: galeria com todos os assets do jogo, cada um girando devagar sobre um pedestal.
//
// Os modelos do Blender chegam em tamanhos diferentes; a vitrine mede cada um e o ajusta
// para caber no pedestal ('tamanho' = maior medida, em metros).
AFRAME.registerComponent('vitrine', {
  schema: {
    modelo: { default: '' },            // id de um <a-asset-item> (#modelo-...) ou 'metal'
    tamanho: { default: 0.6 },
    titulo: { default: '' },
    detalhe: { default: '' },
    cor: { default: '#00ffff' },
    velocidade: { default: 20 }         // graus por segundo
  },

  init: function () {
    const d = this.data;
    const ALTURA = 0.9;

    // Pedestal escuro com anéis neon, como o pilar do qubit
    const pedestal = document.createElement('a-cylinder');
    pedestal.setAttribute('radius', 0.26);
    pedestal.setAttribute('height', ALTURA);
    pedestal.setAttribute('position', `0 ${ALTURA / 2} 0`);
    pedestal.setAttribute('material', 'color: #050b1c; roughness: 0.6');
    this.el.appendChild(pedestal);
    [ALTURA, 0.02].forEach((y, i) => {
      const anel = document.createElement('a-torus');
      anel.setAttribute('position', `0 ${y} 0`);
      anel.setAttribute('rotation', '90 0 0');
      anel.setAttribute('radius', i === 0 ? 0.26 : 0.32);
      anel.setAttribute('radius-tubular', 0.008);
      anel.setAttribute('material', `color: ${d.cor}; emissive: ${d.cor}; emissiveIntensity: 1`);
      this.el.appendChild(anel);
    });

    // Placa com o nome, inclinada na frente do pedestal
    const placa = document.createElement('a-entity');
    placa.setAttribute('botao-neon', {
      texto: d.titulo, subtexto: d.detalhe, largura: 0.9, altura: 0.3, tamanhoTexto: 0.36, cor: d.cor
    });
    placa.setAttribute('position', `0 0.62 0.3`);
    placa.setAttribute('rotation', '-30 0 0');
    this.el.appendChild(placa);

    // O asset, apoiado no topo do pedestal
    this.giro = document.createElement('a-entity');
    this.giro.setAttribute('position', `0 ${ALTURA + 0.02} 0`);
    this.el.appendChild(this.giro);

    if (d.modelo === 'metal') {
      const raio = d.tamanho / 4.6; // a seta sai acima da esfera
      this.metal = QL.fenomenos.criarEsferaMetal(this.giro, raio);
      this.metal.el.object3D.position.y = raio;
    } else if (d.modelo) {
      const m = document.createElement('a-entity');
      m.setAttribute('gltf-model', d.modelo);
      m.addEventListener('model-loaded', () => this.ajustar(m));
      this.giro.appendChild(m);
    }
  },

  // Escala o modelo para 'tamanho' e o apoia no pedestal, centrado.
  ajustar: function (m) {
    // mede a caixa no espaço do próprio modelo (sem a escala, posição e giro da vitrine)
    const obj = m.getObject3D('mesh');
    obj.updateMatrixWorld(true);
    const inversa = new THREE.Matrix4().copy(obj.matrixWorld).invert();
    const caixa = new THREE.Box3();
    obj.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.computeBoundingBox();
      const m4 = new THREE.Matrix4().multiplyMatrices(inversa, o.matrixWorld);
      caixa.union(o.geometry.boundingBox.clone().applyMatrix4(m4));
    });
    const medida = caixa.getSize(new THREE.Vector3());
    const s = this.data.tamanho / Math.max(medida.x, medida.y, medida.z);
    const centro = caixa.getCenter(new THREE.Vector3());
    m.object3D.scale.setScalar(s);
    m.object3D.position.set(-centro.x * s, -caixa.min.y * s, -centro.z * s);
  },

  tick: function (tempo, dt) {
    if (!QL.visivel(this.el.object3D)) return;
    this.giro.object3D.rotation.y += (this.data.velocidade * Math.PI / 180) * Math.min(dt, 50) / 1000;
    if (this.metal && !this.metal.metal.userData.pronto) {
      const amb = QL.fenomenos.ambienteMetal(this.el.sceneEl.renderer);
      if (amb) {
        this.metal.metal.envMap = amb;
        this.metal.metal.userData.pronto = true;
        this.metal.metal.needsUpdate = true;
      }
    }
  }
});

// Gira devagar um elemento feito em código (Terra, qubit).
AFRAME.registerComponent('girar-lento', {
  schema: { velocidade: { default: 12 } },
  tick: function (tempo, dt) {
    if (!QL.visivel(this.el.object3D)) return;
    this.el.object3D.rotation.y += (this.data.velocidade * Math.PI / 180) * Math.min(dt, 50) / 1000;
  }
});
