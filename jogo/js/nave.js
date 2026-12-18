// Menu na ponte da nave: a Terra vista de longe pela janela e as portas neon que levam
// a cada modo de jogo.

(function () {
  // ---------- Ruído 3D simples (para os continentes e as nuvens) ----------
  function criarRuido(semente) {
    const p = new Uint8Array(512);
    let s = semente;
    const aleatorio = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const base = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(aleatorio() * (i + 1));
      [base[i], base[j]] = [base[j], base[i]];
    }
    for (let i = 0; i < 512; i++) p[i] = base[i & 255];
    const valor = new Float32Array(256).map(() => aleatorio());
    const suave = (t) => t * t * (3 - 2 * t);
    const v = (x, y, z) => valor[p[p[p[x & 255] + (y & 255)] + (z & 255)]];
    const ruido = (x, y, z) => {
      const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
      const xf = suave(x - xi), yf = suave(y - yi), zf = suave(z - zi);
      const l = (a, b, t) => a + (b - a) * t;
      return l(
        l(l(v(xi, yi, zi), v(xi + 1, yi, zi), xf), l(v(xi, yi + 1, zi), v(xi + 1, yi + 1, zi), xf), yf),
        l(l(v(xi, yi, zi + 1), v(xi + 1, yi, zi + 1), xf), l(v(xi, yi + 1, zi + 1), v(xi + 1, yi + 1, zi + 1), xf), yf),
        zf);
    };
    return (x, y, z, oitavas) => {
      let soma = 0, amp = 0.5, freq = 1;
      for (let o = 0; o < oitavas; o++) {
        soma += amp * ruido(x * freq, y * freq, z * freq);
        amp *= 0.5;
        freq *= 2;
      }
      return soma;
    };
  }

  // Pinta uma textura equirretangular a partir de uma função do ponto na esfera.
  function pintar(largura, altura, cor) {
    const c = document.createElement('canvas');
    c.width = largura;
    c.height = altura;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(largura, altura);
    for (let j = 0; j < altura; j++) {
      const lat = Math.PI * (0.5 - j / altura);
      for (let i = 0; i < largura; i++) {
        const lon = 2 * Math.PI * (i / largura);
        const x = Math.cos(lat) * Math.cos(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.sin(lon);
        const [r, g, b, a] = cor(x, y, z, lat, i, j);
        const k = (j * largura + i) * 4;
        img.data[k] = r;
        img.data[k + 1] = g;
        img.data[k + 2] = b;
        img.data[k + 3] = a;
      }
    }
    ctx.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  // ---------- Terra ----------
  // Os continentes são os reais: vêm de terra-continentes.png, gerado a partir do contorno
  // do Natural Earth por assets-fonte/scripts/terra_continentes.py (vermelho = terra,
  // verde = mar perto da costa). As cores são pintadas aqui: deserto nas faixas de latitude
  // dos desertos, verde nos trópicos, tons frios perto dos polos, gelo na Antártida, na
  // Groenlândia e no Ártico, e mar raso em volta das costas. O ruído só varia os tons.
  const versao = document.currentScript ? new URL(document.currentScript.src).search : '';
  const OCEANO = [10, 50, 130];
  const RASO = [40, 120, 190];
  const GELO = [235, 242, 250];
  let texturaTerra = null; // promessa: a Terra da janela e a da galeria usam a mesma textura

  function carregarTexturaTerra() {
    if (texturaTerra) return texturaTerra;
    texturaTerra = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const W = img.width, H = img.height;
        const c = document.createElement('canvas');
        c.width = W;
        c.height = H;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        const mapa = ctx.getImageData(0, 0, W, H).data;
        const ruido = criarRuido(7);
        const mistura = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        resolve(pintar(W, H, (x, y, z, lat, i, j) => {
          const k = (j * W + i) * 4;
          const terra = mapa[k] / 255, perto = mapa[k + 1] / 255;
          const latG = lat * 180 / Math.PI, lon = -180 + 360 * (i + 0.5) / W;
          const n = ruido(x * 6 + 3, y * 6, z * 6, 3);
          let mar = mistura(OCEANO, RASO, perto * perto);
          if (Math.abs(latG) > 76 + 6 * n) mar = GELO; // gelo do mar no Ártico e em volta da Antártida
          if (terra <= 0) return [...mar, 255];
          const a = Math.abs(latG);
          let chao;
          const groenlandia = latG > 59 && lon > -75 && lon < -10;
          if (latG < -60 || groenlandia || a > 72 + 6 * n) chao = GELO;
          else {
            const t = n; // 0..1, só para variar o tom
            const verde = [58 - 10 * t, 112 - 25 * t, 52];
            const seco = [150 - 30 * t, 128 - 20 * t, 78];
            const frio = [78 - 10 * t, 96 - 15 * t, 66];
            // desertos entre 15° e 35° de latitude, mais fortes no meio da faixa
            const deserto = Math.max(0, 1 - Math.abs(a - 25) / 11) * 1.4 + (n - 0.5) * 0.8;
            chao = a > 52 ? mistura(verde, frio, Math.min(1, (a - 52) / 12)) : mistura(verde, seco, Math.max(0, Math.min(1, deserto)));
          }
          return [...mistura(mar, chao, terra), 255];
        }));
      };
      img.onerror = () => resolve(null);
      img.src = `assets/textures/terra-continentes.png${versao}`;
    });
    return texturaTerra;
  }

  AFRAME.registerComponent('terra', {
    schema: { raio: { default: 35 } },

    init: function () {
      const R = this.data.raio;
      const nuvens = criarRuido(31);
      const mapaNuvens = pintar(512, 256, (x, y, z) => {
        const n = nuvens(x * 3 + 2, y * 3, z * 3, 5);
        const a = Math.max(0, Math.min(1, (n - 0.5) * 4));
        return [255, 255, 255, a * 230];
      });

      const grupo = new THREE.Group();
      this.planeta = new THREE.Mesh(
        new THREE.SphereGeometry(R, 64, 32),
        new THREE.MeshLambertMaterial({ color: new THREE.Color().setRGB(...OCEANO.map((v) => v / 255), THREE.SRGBColorSpace), fog: false })
      );
      // até a textura chegar, o planeta é só oceano
      carregarTexturaTerra().then((mapa) => {
        if (!mapa) return;
        this.planeta.material.map = mapa;
        this.planeta.material.color.set('#ffffff');
        this.planeta.material.needsUpdate = true;
      });
      this.nuvens = new THREE.Mesh(
        new THREE.SphereGeometry(R * 1.015, 64, 32),
        new THREE.MeshLambertMaterial({ map: mapaNuvens, transparent: true, depthWrite: false, fog: false })
      );
      grupo.add(this.planeta, this.nuvens);

      // atmosfera: brilho azul em volta (o planeta esconde a parte da frente)
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(128, 128, 60, 128, 128, 128);
      g.addColorStop(0, 'rgba(120, 190, 255, 0.9)');
      g.addColorStop(0.35, 'rgba(80, 150, 255, 0.35)');
      g.addColorStop(1, 'rgba(40, 90, 255, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, transparent: true,
        depthWrite: false, fog: false
      }));
      halo.scale.set(R * 2.75, R * 2.75, 1);
      grupo.add(halo);

      grupo.rotation.z = 0.41; // inclinação do eixo
      this.el.setObject3D('mesh', grupo);
    },

    tick: function (t, dt) {
      if (!QL.visivel(this.el.object3D)) return;
      const s = Math.min(dt, 50) / 1000;
      this.planeta.rotation.y += 0.01 * s;
      this.nuvens.rotation.y += 0.014 * s;
    }
  });

  // ---------- Vista do mapa de destino pelo vão da porta ----------
  // Os mapas ficam todos na mesma cena (só um visível). Para mostrar o destino no vão,
  // a cena é desenhada numa textura com o mapa de destino, o céu, a névoa e a luz dele,
  // a partir de uma câmera que fica "do outro lado" da porta. A projeção passa exatamente
  // pelo retângulo do vão, então a imagem muda com a posição do jogador, como uma janela.
  const vista = {
    camera: new THREE.PerspectiveCamera(),
    nevoas: {},
    mapaPorNome: function (nome) {
      return Array.from(document.querySelectorAll('[mapa]')).find((m) => m.getAttribute('mapa').nome === nome);
    },
    nevoa: function (cfg) {
      const chave = cfg.nome;
      if (!this.nevoas[chave]) {
        this.nevoas[chave] = cfg.nevoaLonge > 0
          ? new THREE.Fog(cfg.corNevoa, cfg.nevoaPerto, cfg.nevoaLonge)
          : new THREE.FogExp2(cfg.corNevoa, cfg.nevoa);
      }
      return this.nevoas[chave];
    },
    // Desenha o mapa 'nome' em 'alvo'. 'olho' é a posição do jogador no espaço da porta;
    // 'vao' é o retângulo do vão (x0, x1, y0, y1) nesse mesmo espaço, no plano z = 0.
    desenhar: function (sceneEl, nome, alvo, olho, vao) {
      const destino = this.mapaPorNome(nome);
      const renderer = sceneEl.renderer;
      if (!destino || !renderer) return;
      const cfg = destino.getAttribute('mapa');
      const cena = sceneEl.object3D;

      // guarda o estado atual e monta o do destino
      const mapas = Array.from(document.querySelectorAll('[mapa]'));
      const visiveis = mapas.map((m) => m.object3D.visible);
      const ceus = { espaco: '#ceu-espaco', galaxia: '#ceu-galaxia', sol: '#ceu-sol' };
      const ceuEls = Object.entries(ceus).map(([k, sel]) => [k, document.querySelector(sel)]).filter(([, el]) => el);
      const ceuVis = ceuEls.map(([, el]) => el.object3D.visible);
      // o jogador e o que segue a câmera dele (barra do Quântico) não aparecem na vista
      const ocultos = [document.querySelector('#jogador')]
        .concat(Array.from(document.querySelectorAll('[seguir-camera]'))).filter(Boolean);
      const ocultosVis = ocultos.map((el) => el.object3D.visible);
      const luzEl = document.querySelector('#luz-centro');
      const luz = luzEl && luzEl.getObject3D('light');
      const corLuz = luz && luz.color.clone();
      const nevoaAntes = cena.fog;

      mapas.forEach((m) => { m.object3D.visible = m === destino; });
      ceuEls.forEach(([k, el]) => { el.object3D.visible = cfg.ceu === k; });
      ocultos.forEach((el) => { el.object3D.visible = false; });
      if (luz) luz.color.set(cfg.cor);
      cena.fog = this.nevoa(cfg);

      // câmera do outro lado: o vão fica em z = inicioZ - 0,6 no destino, olhando para -z
      const d = Math.max(0.05, olho.z);
      const plano = cfg.inicioZ - 0.6;
      const cam = this.camera;
      cam.position.set(olho.x, olho.y, plano + d);
      cam.quaternion.identity();
      cam.updateMatrixWorld(true);
      const perto = 0.05, longe = 600, k = perto / d;
      cam.projectionMatrix.makePerspective(
        (vao.x0 - olho.x) * k, (vao.x1 - olho.x) * k,
        (vao.y1 - olho.y) * k, (vao.y0 - olho.y) * k, perto, longe);
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();

      const xr = renderer.xr.enabled;
      const alvoAntes = renderer.getRenderTarget();
      renderer.xr.enabled = false;
      renderer.setRenderTarget(alvo);
      renderer.clear();
      renderer.render(cena, cam);
      renderer.setRenderTarget(alvoAntes);
      renderer.xr.enabled = xr;

      // devolve o estado
      mapas.forEach((m, i) => { m.object3D.visible = visiveis[i]; });
      ceuEls.forEach(([, el], i) => { el.object3D.visible = ceuVis[i]; });
      ocultos.forEach((el, i) => { el.object3D.visible = ocultosVis[i]; });
      if (luz) luz.color.copy(corLuz);
      cena.fog = nevoaAntes;
    }
  };

  // ---------- Porta que leva a um modo de jogo ----------
  // Usa porta-nave.glb (Blender): nós 'moldura', 'folha' e 'campo'. Quando o jogador chega
  // perto, a folha sobe para dentro da verga (como a action 'Abrir'); ao se afastar, fecha.
  // No lugar da luz do corredor ('campo'), o vão mostra o mapa de destino.
  // Entrando na porta aberta (ou clicando nela), o jogador vai para o mapa de destino.
  AFRAME.registerComponent('porta-mapa', {
    schema: {
      destino: { type: 'string' },
      duracao: { default: 650 },
      abrir: { default: 2.0 }, // distância (m) em que a porta abre
      entrar: { default: 0.6 } // distância (m) em que o jogador passa pela porta
    },

    init: function () {
      this.folha = null;
      this.campo = null;
      this.abertura = 0; // 0 fechada, 1 aberta
      this.indo = false; // clicou: abre e entra
      this.mira = 0;
      this.posPorta = new THREE.Vector3();
      this.posCamera = new THREE.Vector3();
      this.olho = new THREE.Vector3();
      this.alvo = new THREE.WebGLRenderTarget(384, 640);
      this.el.addEventListener('model-loaded', () => {
        const modelo = this.el.getObject3D('mesh');
        this.folha = modelo.getObjectByName('folha');
        const campo = modelo.getObjectByName('campo');
        if (campo) this.criarVista(modelo, campo);
      });
      this.el.addEventListener('mouseenter', () => { this.mira += 1; });
      this.el.addEventListener('mouseleave', () => { this.mira = Math.max(0, this.mira - 1); });
      this.el.addEventListener('click', (e) => {
        if (!this.el.classList.contains('botao') || !QL.cliqueValido(e, this.el.sceneEl)) return;
        QL.vibrar(e.detail && e.detail.cursorEl);
        this.indo = true;
      });
    },

    // Troca a luz do corredor por um plano com a vista do mapa de destino, do tamanho do vão.
    criarVista: function (modelo, campo) {
      modelo.updateMatrixWorld(true);
      const caixa = new THREE.Box3();
      const inversa = new THREE.Matrix4().copy(this.el.object3D.matrixWorld).invert();
      campo.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry.computeBoundingBox();
        caixa.union(o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inversa, o.matrixWorld)));
      });
      campo.visible = false;
      this.vao = { x0: caixa.min.x, x1: caixa.max.x, y0: caixa.min.y, y1: caixa.max.y, z: caixa.max.z };
      this.matVista = new THREE.MeshBasicMaterial({ map: this.alvo.texture, fog: false });
      const plano = new THREE.Mesh(new THREE.PlaneGeometry(caixa.max.x - caixa.min.x, caixa.max.y - caixa.min.y), this.matVista);
      plano.position.set((caixa.min.x + caixa.max.x) / 2, (caixa.min.y + caixa.max.y) / 2, caixa.max.z);
      this.el.object3D.add(plano);
      this.planoVista = plano;
    },

    tick: function (t, dt) {
      if (this.matVista) {
        const alvo = this.mira > 0 ? 1 : 0.88;
        const c = this.matVista.color;
        c.setScalar(c.r + (alvo - c.r) * 0.2);
      }
      if (!this.folha || !QL.visivel(this.el.object3D)) return;

      const camera = this.el.sceneEl.camera;
      camera.getWorldPosition(this.posCamera);
      this.el.object3D.getWorldPosition(this.posPorta);
      const d = Math.hypot(this.posCamera.x - this.posPorta.x, this.posCamera.z - this.posPorta.z);

      const abrir = this.indo || d < this.data.abrir;
      // avisa quando a porta começa a abrir (o som da porta sai dela, em js/som.js)
      if (abrir && !this.abrindo) this.el.emit('porta-abrindo');
      this.abrindo = abrir;
      this.distancia = this.indo ? 0 : d; // js/som.js toca a música da porta aberta mais próxima
      const passo = Math.min(dt, 50) / this.data.duracao;
      this.abertura = Math.max(0, Math.min(1, this.abertura + (abrir ? passo : -passo)));
      const s = this.abertura * this.abertura * (3 - 2 * this.abertura);
      this.folha.scale.y = Math.max(0.001, 1 - s);

      // vista do destino: só enquanto a porta está abrindo (a folha esconde o resto do tempo)
      if (this.planoVista) {
        this.planoVista.visible = this.abertura > 0;
        if (this.abertura > 0) {
          this.olho.copy(this.posCamera);
          this.el.object3D.worldToLocal(this.olho);
          this.olho.z -= this.vao.z;
          vista.desenhar(this.el.sceneEl, this.data.destino, this.alvo, this.olho, this.vao);
        }
      }

      if (this.abertura >= 1 && (this.indo || d < this.data.entrar)) {
        this.indo = false;
        this.abrindo = false; // na volta à ponte, a porta começa fechada
        this.mira = 0;
        this.abertura = 0;
        this.folha.scale.y = 1;
        this.el.sceneEl.components.mapas.ir(this.data.destino);
      }
    }
  });
})();
