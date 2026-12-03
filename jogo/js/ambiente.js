// Componentes do ambiente: céu, plataforma neon e movimentação do jogador.

// ---------- Utilitários compartilhados ----------
window.QL = window.QL || {};

// Distingue "clique" de mouse de um arraste para olhar em volta.
QL.mouse = { down: null, moveu: false };
window.addEventListener('mousedown', (e) => {
  QL.mouse.down = { x: e.clientX, y: e.clientY };
  QL.mouse.moveu = false;
});
window.addEventListener('mousemove', (e) => {
  const d = QL.mouse.down;
  if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) QL.mouse.moveu = true;
});
QL.cliqueValido = function (e, sceneEl) {
  const cursor = e.detail && e.detail.cursorEl;
  return !(cursor === sceneEl && QL.mouse.moveu);
};

// Um objeto só está "no jogo" se ele e todos os pais estiverem visíveis.
QL.visivel = function (obj) {
  while (obj) {
    if (!obj.visible) return false;
    obj = obj.parent;
  }
  return true;
};

// Vibração curta no controle que confirmou a ação (retorno tátil).
QL.vibrar = function (cursorEl, intensidade, duracao) {
  const tc = cursorEl && cursorEl.components && cursorEl.components['tracked-controls'];
  const gamepad = tc && tc.controller && tc.controller.gamepad;
  const motor = gamepad && gamepad.hapticActuators && gamepad.hapticActuators[0];
  if (motor && motor.pulse) motor.pulse(intensidade || 0.4, duracao || 50);
};

// Indica se quem apontou foi uma mão (rastreamento de mãos do Quest, sem controle).
// A movimentação é só pelos controles: com as mãos o jogador não anda.
QL.ehMao = function (cursorEl) {
  const tc = cursorEl && cursorEl.components && cursorEl.components['tracked-controls'];
  const fonte = tc && tc.controller;
  return !!(fonte && fonte.hand);
};

// Leva o jogador até um ponto do chão.
QL.irPara = function (destino) {
  const rig = document.querySelector('#jogador');
  if (rig) rig.components['mover-jogador'].irPara(destino);
};

// ---------- Céu ----------

// Estrelas espalhadas no hemisfério de cima.
AFRAME.registerComponent('estrelas', {
  schema: { quantidade: { default: 800 }, raio: { default: 90 } },
  init: function () {
    const { quantidade, raio } = this.data;
    const posicoes = new Float32Array(quantidade * 3);
    for (let i = 0; i < quantidade; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 0.95);
      posicoes[i * 3] = raio * Math.sin(phi) * Math.cos(theta);
      posicoes[i * 3 + 1] = raio * Math.cos(phi);
      posicoes[i * 3 + 2] = raio * Math.sin(phi) * Math.sin(theta);
    }
    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
    const material = new THREE.PointsMaterial({ color: '#ffffff', size: 0.4, sizeAttenuation: true, fog: false });
    this.el.setObject3D('mesh', new THREE.Points(geometria, material));
  }
});

// Galáxia espiral atrás do mapa Qubit: céu de nebulosa roxa e rosa, espiral de partículas
// brilhantes e um núcleo branco. Tudo gerado aqui (canvas e pontos), sem imagens externas.
AFRAME.registerComponent('galaxia', {
  schema: { particulas: { default: 26000 }, raio: { default: 70 } },

  init: function () {
    const grupo = new THREE.Group();
    const ceu = new THREE.Mesh(
      new THREE.SphereGeometry(420, 48, 24),
      new THREE.MeshBasicMaterial({ map: this.texturaNebulosa(), side: THREE.BackSide, fog: false, depthWrite: false })
    );
    grupo.add(ceu);

    this.espiral = new THREE.Group();
    // fora do centro: no alto, à esquerda de quem olha para o qubit
    this.espiral.position.set(-85, 55, -160);
    this.espiral.rotation.set(1.0, -0.35, 0.6);
    const brilho = this.texturaBrilho();
    this.espiral.add(this.criarEspiral(brilho));
    const nucleo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: brilho, color: '#ffe6f8', blending: THREE.AdditiveBlending, transparent: true,
      depthWrite: false, fog: false
    }));
    nucleo.scale.set(55, 55, 1);
    this.espiral.add(nucleo);
    const halo = nucleo.clone();
    halo.material = nucleo.material.clone();
    halo.material.color.set('#ff4fd0');
    halo.material.opacity = 0.55;
    halo.scale.set(150, 150, 1);
    this.espiral.add(halo);
    grupo.add(this.espiral);
    this.el.setObject3D('mesh', grupo);
  },

  tick: function (t, dt) {
    if (QL.visivel(this.el.object3D)) this.espiral.rotateZ(-0.012 * dt / 1000);
  },

  texturaBrilho: function () {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.6)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  },

  criarEspiral: function (brilho) {
    const { particulas: N, raio: R } = this.data;
    const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
    const posicoes = new Float32Array(N * 3);
    const cores = new Float32Array(N * 3);
    const branco = new THREE.Color('#fff4fc');
    const rosa = new THREE.Color('#ff4fd0');
    const roxo = new THREE.Color('#7b3cff');
    const cor = new THREE.Color();
    const bracos = 3;
    for (let i = 0; i < N; i++) {
      const r = Math.pow(Math.random(), 1.5) * R;
      const f = r / R;
      const ang = (i % bracos) * (Math.PI * 2 / bracos) + r * 0.085 + gauss() * (0.5 - f * 0.3);
      const espalha = 1 + r * 0.08;
      posicoes[i * 3] = Math.cos(ang) * r + gauss() * espalha;
      posicoes[i * 3 + 1] = Math.sin(ang) * r + gauss() * espalha;
      posicoes[i * 3 + 2] = gauss() * (4 * (1 - f) + 0.8);
      if (f < 0.35) cor.copy(branco).lerp(rosa, f / 0.35);
      else cor.copy(rosa).lerp(roxo, (f - 0.35) / 0.65);
      if (Math.random() < 0.06) cor.copy(branco);
      cores[i * 3] = cor.r;
      cores[i * 3 + 1] = cor.g;
      cores[i * 3 + 2] = cor.b;
    }
    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
    geometria.setAttribute('color', new THREE.BufferAttribute(cores, 3));
    return new THREE.Points(geometria, new THREE.PointsMaterial({
      size: 1.6, map: brilho, vertexColors: true, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, fog: false, sizeAttenuation: true
    }));
  },

  // Céu equirretangular: fundo roxo, faixa de nebulosa rosa e roxa, e estrelas.
  texturaNebulosa: function () {
    const W = 2048, H = 1024;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    const fundo = ctx.createLinearGradient(0, 0, 0, H);
    fundo.addColorStop(0, '#07010f');
    fundo.addColorStop(0.42, '#25063f');
    fundo.addColorStop(0.55, '#2e0a4a');
    fundo.addColorStop(1, '#07010f');
    ctx.fillStyle = fundo;
    ctx.fillRect(0, 0, W, H);

    const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
    const tons = [[255, 70, 200], [160, 70, 255], [255, 160, 235], [110, 40, 210], [255, 255, 255]];
    ctx.globalCompositeOperation = 'lighter';
    const mancha = (x, y, r, rgb, a) => {
      for (const dx of [-W, 0, W]) {
        const g = ctx.createRadialGradient(x + dx, y, 0, x + dx, y, r);
        g.addColorStop(0, `rgba(${rgb},${a})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x + dx - r, y - r, r * 2, r * 2);
      }
    };
    for (let i = 0; i < 240; i++) {
      const x = Math.random() * W;
      const y = H * 0.5 + Math.sin((x / W) * Math.PI * 2) * H * 0.08 + gauss() * H * 0.1;
      const tom = tons[Math.floor(Math.random() * (i % 9 === 0 ? 5 : 4))];
      mancha(x, y, 20 + Math.random() * 150, tom.join(','), 0.02 + Math.random() * 0.05);
    }
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 5000; i++) {
      ctx.fillStyle = `rgba(255,${220 + Math.random() * 35 | 0},255,${0.3 + Math.random() * 0.7})`;
      ctx.fillRect(Math.random() * W, Math.random() * H, Math.random() < 0.9 ? 1 : 2, 1);
    }
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 140; i++) {
      mancha(Math.random() * W, H * 0.5 + gauss() * H * 0.35, 1.5 + Math.random() * 2.5, '255,230,250', 0.9);
    }
    const textura = new THREE.CanvasTexture(c);
    textura.colorSpace = THREE.SRGBColorSpace;
    return textura;
  }
});

// Nascer do sol atrás do mapa Circuit: céu laranja e amarelo com um sol listrado no horizonte.
AFRAME.registerComponent('nascer-do-sol', {
  init: function () {
    const W = 2048, H = 1024;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    const ceu = ctx.createLinearGradient(0, 0, 0, H);
    ceu.addColorStop(0, '#3a0d2e');
    ceu.addColorStop(0.2, '#a3221f');
    ceu.addColorStop(0.36, '#ff5a1f');
    ceu.addColorStop(0.45, '#ff9b2f');
    ceu.addColorStop(0.5, '#ffe45c');
    ceu.addColorStop(0.53, '#ff8a2a');
    ceu.addColorStop(1, '#2a0a12');
    ctx.fillStyle = ceu;
    ctx.fillRect(0, 0, W, H);

    // brilho do sol (direção −z fica em u = 0,75 na esfera)
    const sx = W * 0.75, sy = H * 0.465, r = 95;
    const brilho = ctx.createRadialGradient(sx, sy, r * 0.5, sx, sy, r * 4.5);
    brilho.addColorStop(0, 'rgba(255, 236, 120, 0.85)');
    brilho.addColorStop(1, 'rgba(255, 140, 40, 0)');
    ctx.fillStyle = brilho;
    ctx.fillRect(0, 0, W, H);

    // nuvens finas e compridas
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 60; i++) {
      const y = H * (0.28 + Math.random() * 0.17);
      const x = Math.random() * W, l = 120 + Math.random() * 380, a = 1.5 + Math.random() * 5;
      ctx.fillStyle = `rgba(255, ${150 + Math.random() * 80 | 0}, 80, ${0.05 + Math.random() * 0.1})`;
      for (const dx of [-W, 0, W]) {
        ctx.beginPath();
        ctx.ellipse(x + dx, y, l, a, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalCompositeOperation = 'source-over';

    // sol com faixas horizontais na metade de baixo
    const sol = ctx.createLinearGradient(0, sy - r, 0, sy + r);
    sol.addColorStop(0, '#fff6a8');
    sol.addColorStop(0.5, '#ffd23a');
    sol.addColorStop(1, '#ff7a1a');
    ctx.save();
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = sol;
    ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
    ctx.globalCompositeOperation = 'destination-out';
    for (let k = 0; k < 6; k++) {
      const y = sy + r * (0.1 + k * 0.16);
      ctx.fillRect(sx - r, y, r * 2, 3 + k * 2.2);
    }
    ctx.restore();

    const textura = new THREE.CanvasTexture(c);
    textura.colorSpace = THREE.SRGBColorSpace;
    this.el.setObject3D('mesh', new THREE.Mesh(
      new THREE.SphereGeometry(420, 48, 24),
      new THREE.MeshBasicMaterial({ map: textura, side: THREE.BackSide, fog: false, depthWrite: false })
    ));
  }
});

// ---------- Plataforma ----------

// Chão quadriculado neon.
AFRAME.registerComponent('grade-neon', {
  schema: { tamanho: { default: 10 }, divisoes: { default: 10 }, cor: { default: '#00ffff' }, opacidade: { default: 0.9 } },
  init: function () {
    const { tamanho, divisoes, cor, opacidade } = this.data;
    const grade = new THREE.GridHelper(tamanho, divisoes, cor, cor);
    grade.material.transparent = true;
    grade.material.opacity = opacidade;
    this.el.setObject3D('mesh', grade);
  }
});

// Plataforma completa: bloco escuro, grade de 1 m, borda neon e chão clicável.
AFRAME.registerComponent('plataforma-neon', {
  schema: {
    tamanho: { default: 10 },
    cor: { default: '#00ffff' },
    paredes: { default: false }, // sala fechada: quatro paredes e teto
    altura: { default: 7 }
  },
  init: function () {
    const { tamanho: t, cor, paredes, altura } = this.data;
    const criar = (tag, attrs) => {
      const el = document.createElement(tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      this.el.appendChild(el);
      return el;
    };

    criar('a-box', {
      position: '0 -0.25 0', width: t, height: 0.5, depth: t,
      material: 'color: #030712; roughness: 0.9'
    });
    criar('a-entity', { 'grade-neon': `tamanho: ${t}; divisoes: ${t}; cor: ${cor}`, position: '0 0.005 0' });

    const borda = `color: ${cor}; emissive: ${cor}; emissiveIntensity: 1`;
    const m = t / 2;
    criar('a-box', { position: `0 0.01 ${m}`, width: t + 0.05, height: 0.04, depth: 0.05, material: borda });
    criar('a-box', { position: `0 0.01 ${-m}`, width: t + 0.05, height: 0.04, depth: 0.05, material: borda });
    criar('a-box', { position: `${m} 0.01 0`, width: 0.05, height: 0.04, depth: t + 0.05, material: borda });
    criar('a-box', { position: `${-m} 0.01 0`, width: 0.05, height: 0.04, depth: t + 0.05, material: borda });

    // Área clicável (invisível) para andar apontando.
    criar('a-plane', {
      class: 'chao', rotation: '-90 0 0', position: '0 0.01 0', width: t - 0.6, height: t - 0.6,
      material: 'transparent: true; opacity: 0; depthWrite: false',
      'andar-clicando': 'marcador: #marcador-destino'
    });

    if (paredes) this.criarSala(criar, t, altura, borda);
  },

  // Paredes escuras com filetes neon (horizontais e a cada 5 m) e teto com grade.
  criarSala: function (criar, t, h, borda) {
    const m = t / 2;
    const lados = [[0, -m, 0], [0, m, 180], [-m, 0, 90], [m, 0, -90]];
    lados.forEach(([x, z, giro]) => {
      const parede = criar('a-entity', { position: `${x} 0 ${z}`, rotation: `0 ${giro} 0` });
      const filho = (attrs) => {
        const el = document.createElement('a-box');
        Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
        parede.appendChild(el);
      };
      filho({ position: `0 ${h / 2} -0.1`, width: t, height: h, depth: 0.2,
              material: 'color: #040a1c; roughness: 0.85; metalness: 0.2' });
      [2.6, h - 0.06].forEach((y) =>
        filho({ position: `0 ${y} 0.02`, width: t, height: 0.04, depth: 0.04, material: borda }));
      for (let px = -m + 5; px < m; px += 5) {
        filho({ position: `${px} ${h / 2} 0.02`, width: 0.05, height: h, depth: 0.04, material: borda });
      }
    });
    criar('a-box', { position: `0 ${h + 0.1} 0`, width: t, height: 0.2, depth: t,
                     material: 'color: #030816; roughness: 0.9' });
    criar('a-entity', { 'grade-neon': `tamanho: ${t}; divisoes: ${t / 8}; cor: ${borda.match(/color: ([^;]+)/)[1]}; opacidade: 0.35`,
                        position: `0 ${h - 0.01} 0` });
  }
});

// Névoa rasteira: camadas de fumaça translúcida que deslizam devagar perto do chão.
AFRAME.registerComponent('nevoa-baixa', {
  schema: { tamanho: { default: 38 }, cor: { default: '#5a8cff' }, camadas: { default: 4 } },
  init: function () {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d');
    // manchas suaves repetidas nas bordas para a textura emendar sem costura
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * 512, y = Math.random() * 512, r = 40 + Math.random() * 110;
      for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) {
        const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        g.addColorStop(0, 'rgba(255,255,255,0.16)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      }
    }
    this.camadas = [];
    const grupo = new THREE.Group();
    const { tamanho, cor, camadas } = this.data;
    for (let i = 0; i < camadas; i++) {
      const textura = new THREE.CanvasTexture(canvas);
      textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
      textura.repeat.set(3, 3);
      const material = new THREE.MeshBasicMaterial({
        map: textura, color: cor, transparent: true, opacity: 0.4 - i * 0.07,
        depthWrite: false, fog: false, side: THREE.DoubleSide
      });
      const malha = new THREE.Mesh(new THREE.PlaneGeometry(tamanho, tamanho), material);
      malha.rotation.x = -Math.PI / 2;
      malha.position.y = 0.35 + i * 0.3;
      malha.renderOrder = 2;
      grupo.add(malha);
      this.camadas.push({ textura, vx: (i % 2 ? -1 : 1) * (0.004 + i * 0.002), vy: 0.003 - i * 0.001 });
    }
    this.el.setObject3D('mesh', grupo);
  },
  tick: function (t, dt) {
    if (!this.el.object3D.visible || !QL.visivel(this.el.object3D)) return;
    const s = dt / 1000;
    this.camadas.forEach((c) => {
      c.textura.offset.x += c.vx * s;
      c.textura.offset.y += c.vy * s;
    });
  }
});

// ---------- Jogador ----------

// Move o rig do jogador: deslize suave no computador, teleporte instantâneo no VR.
AFRAME.registerComponent('mover-jogador', {
  schema: { duracao: { default: 400 } },
  init: function () {
    this.anim = null;
    this.posCamera = new THREE.Vector3();
  },

  irPara: function (destino) {
    const rig = this.el.object3D;
    this.el.sceneEl.camera.getWorldPosition(this.posCamera);
    const dx = destino.x - this.posCamera.x;
    const dz = destino.z - this.posCamera.z;
    if (this.el.sceneEl.is('vr-mode')) {
      rig.position.x += dx;
      rig.position.z += dz;
      return;
    }
    this.anim = {
      inicio: performance.now(),
      de: rig.position.clone(),
      para: new THREE.Vector3(rig.position.x + dx, rig.position.y, rig.position.z + dz)
    };
  },

  // Coloca o jogador no ponto inicial de um mapa, olhando para frente (−z).
  teleportarPara: function (x, z) {
    this.anim = null;
    this.el.object3D.position.set(x, 0, z);
    const camEl = this.el.querySelector('[camera]');
    if (camEl && !this.el.sceneEl.is('vr-mode')) {
      camEl.object3D.position.x = 0;
      camEl.object3D.position.z = 0;
      const look = camEl.components['look-controls'];
      if (look && look.yawObject) {
        look.yawObject.rotation.y = 0;
        look.pitchObject.rotation.x = 0;
      }
    }
  },

  tick: function () {
    if (!this.anim) return;
    const t = Math.min((performance.now() - this.anim.inicio) / this.data.duracao, 1);
    const suave = t * t * (3 - 2 * t);
    this.el.object3D.position.lerpVectors(this.anim.de, this.anim.para, suave);
    if (t >= 1) this.anim = null;
  }
});

// Mantém o jogador em cima da plataforma e fora do obstáculo central (pilar do qubit).
// Os valores são trocados pelo gerenciador de mapas.
AFRAME.registerComponent('limites-plataforma', {
  schema: {
    meiaLargura: { default: 4.6 },
    raioObstaculo: { default: 0 }
  },
  init: function () {
    this.posCamera = new THREE.Vector3();
  },
  tick: function () {
    const camera = this.el.sceneEl.camera;
    if (!camera) return;
    camera.getWorldPosition(this.posCamera);
    const { meiaLargura, raioObstaculo } = this.data;
    const p = this.posCamera;
    let dx = 0, dz = 0;

    if (p.x > meiaLargura) dx = meiaLargura - p.x;
    if (p.x < -meiaLargura) dx = -meiaLargura - p.x;
    if (p.z > meiaLargura) dz = meiaLargura - p.z;
    if (p.z < -meiaLargura) dz = -meiaLargura - p.z;

    const dist = Math.hypot(p.x, p.z);
    if (dist < raioObstaculo && dist > 0.0001) {
      const empurrar = raioObstaculo - dist;
      dx += (p.x / dist) * empurrar;
      dz += (p.z / dist) * empurrar;
    }

    if (dx !== 0 || dz !== 0) {
      this.el.object3D.position.x += dx;
      this.el.object3D.position.z += dz;
    }
  }
});

// ---------- Andar apontando ----------

// Clique no chão (mouse ou laser do controle) para andar até lá. Mãos sem controle não andam.
// Só age se este chão estiver ativo (com a classe 'chao').
AFRAME.registerComponent('andar-clicando', {
  schema: { marcador: { type: 'selector' } },

  init: function () {
    this.raios = new Set();
    this.el.addEventListener('raycaster-intersected', (e) => this.raios.add(e.detail.el));
    this.el.addEventListener('raycaster-intersected-cleared', (e) => this.raios.delete(e.detail.el));
    this.el.addEventListener('click', (e) => {
      if (!this.ativo()) return;
      const intersecao = e.detail && e.detail.intersection;
      if (!intersecao || !QL.cliqueValido(e, this.el.sceneEl)) return;
      if (QL.ehMao(e.detail.cursorEl)) return;
      QL.vibrar(e.detail.cursorEl);
      QL.irPara(intersecao.point);
    });
  },

  ativo: function () {
    return this.el.classList.contains('chao');
  },

  tick: function () {
    const marcador = this.data.marcador;
    if (!marcador || !this.ativo()) return;
    let ponto = null;
    for (const raio of this.raios) {
      if (QL.ehMao(raio)) continue;
      const comp = raio.components.raycaster;
      const intersecao = comp && comp.getIntersection(this.el);
      // Só mostra se o chão for o primeiro objeto na mira (não um botão ou o qubit).
      if (intersecao && comp.intersections[0] === intersecao) { ponto = intersecao.point; break; }
    }
    marcador.object3D.visible = !!ponto;
    if (ponto) marcador.object3D.position.set(ponto.x, 0.02, ponto.z);
  }
});

// Andar no headset com o analógico do controle esquerdo.
AFRAME.registerComponent('andar-vr', {
  schema: { rig: { type: 'selector' }, velocidade: { default: 1.6 } },
  init: function () {
    this.eixo = { x: 0, y: 0 };
    this.frente = new THREE.Vector3();
    this.direita = new THREE.Vector3();
    this.el.addEventListener('thumbstickmoved', (e) => {
      this.eixo.x = e.detail.x;
      this.eixo.y = e.detail.y;
    });
  },
  tick: function (t, dt) {
    const { x, y } = this.eixo;
    if (Math.hypot(x, y) < 0.15 || !this.data.rig) return;
    const camera = this.el.sceneEl.camera;
    camera.getWorldDirection(this.frente);
    this.frente.y = 0;
    this.frente.normalize();
    this.direita.crossVectors(this.frente, camera.up).normalize();
    const passo = this.data.velocidade * (dt / 1000);
    const pos = this.data.rig.object3D.position;
    pos.addScaledVector(this.frente, -y * passo);
    pos.addScaledVector(this.direita, x * passo);
  }
});
