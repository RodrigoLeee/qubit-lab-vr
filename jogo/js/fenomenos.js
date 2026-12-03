// Fenômenos quânticos: elementos compartilhados pelo modo Quântico e pela página de testes.
//   - rótulos em canvas e painel de texto com quebra de linha;
//   - elétron com nuvem, núcleo e seta de spin;
//   - estações de superposição, medição e emaranhamento.
// As ações chegam pelos botões neon (evento 'botao-acao'), com um prefixo por estação.

(function () {
  const FONTE = '"Segoe UI", "Cambria Math", "Segoe UI Symbol", sans-serif';
  const CIANO = '#2EF2F2';
  const MAGENTA = '#FF6BF2';

  // ---------- Rótulo em canvas ----------
  function rotulo(texto, cor, altura) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const textura = new THREE.CanvasTexture(canvas);
    textura.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura, transparent: true, depthWrite: false, fog: false }));
    sprite.scale.set(altura * 4, altura, 1);
    sprite.userData.escrever = (t, c) => {
      ctx.clearRect(0, 0, 512, 128);
      let tamanho = 64;
      ctx.font = `bold ${tamanho}px ${FONTE}`;
      while (ctx.measureText(t).width > 490 && tamanho > 16) {
        tamanho -= 4;
        ctx.font = `bold ${tamanho}px ${FONTE}`;
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = c;
      ctx.shadowBlur = 14;
      ctx.fillStyle = c;
      ctx.fillText(t, 256, 64);
      textura.needsUpdate = true;
    };
    sprite.userData.escrever(texto, cor);
    return sprite;
  }

  // ---------- Elétron: nuvem, núcleo, seta de spin e nome ----------
  function criarEletron(pai, x, nome) {
    const grupo = new THREE.Group();
    grupo.position.set(x, 0, 0);

    const nuvem = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 32, 24),
      new THREE.MeshStandardMaterial({ color: CIANO, emissive: '#0A8FA8', emissiveIntensity: 0.6, transparent: true, opacity: 0.25, depthWrite: false })
    );
    const nucleo = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 16, 12),
      new THREE.MeshStandardMaterial({ color: '#E6FBFF', emissive: CIANO, emissiveIntensity: 1 })
    );
    const matSeta = new THREE.MeshStandardMaterial({ color: MAGENTA, emissive: MAGENTA, emissiveIntensity: 0.9 });
    const seta = new THREE.Group();
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 10), matSeta);
    const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.08, 14), matSeta);
    ponta.position.y = 0.22;
    seta.add(haste, ponta);

    const texto = rotulo(nome, '#E6FBFF', 0.09);
    texto.position.y = 0.42;

    grupo.add(nuvem, nucleo, seta, texto);
    pai.add(grupo);

    const e = { grupo, seta, matSeta, nuvem, texto, nome };
    e.fixar = (cima, legenda) => {
      e.seta.rotation.set(0, 0, cima ? 0 : Math.PI);
      const cor = cima ? CIANO : MAGENTA;
      e.matSeta.color.set(cor);
      e.matSeta.emissive.set(cor);
      e.texto.userData.escrever(legenda || `${nome}: ${cima ? '↑' : '↓'}`, cor);
    };
    e.soltar = () => {
      e.matSeta.color.set(MAGENTA);
      e.matSeta.emissive.set(MAGENTA);
      e.texto.userData.escrever(nome, '#E6FBFF');
    };
    return e;
  }

  // ---------- Painel de texto com quebra de linha ----------
  AFRAME.registerComponent('painel-texto', {
    schema: { largura: { default: 1.6 }, altura: { default: 1.1 } },
    init: function () {
      this.canvas = document.createElement('canvas');
      this.canvas.width = 1024;
      this.canvas.height = Math.round(1024 * this.data.altura / this.data.largura);
      this.ctx = this.canvas.getContext('2d');
      this.textura = new THREE.CanvasTexture(this.canvas);
      this.textura.colorSpace = THREE.SRGBColorSpace;
      this.el.setObject3D('mesh', new THREE.Mesh(
        new THREE.PlaneGeometry(this.data.largura, this.data.altura),
        new THREE.MeshBasicMaterial({ map: this.textura, transparent: true, fog: false, side: THREE.DoubleSide })
      ));
      this.el.object3D.visible = false;
      // texto enviado antes deste painel existir (o fenômeno pode iniciar primeiro)
      if (this.el.textoPendente) this.mostrar(true, ...this.el.textoPendente);
    },
    escrever: function (titulo, paragrafos) {
      const { ctx, canvas } = this;
      const W = canvas.width, H = canvas.height, m = 56;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(3, 10, 30, 0.9)';
      ctx.strokeStyle = CIANO;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(6, 6, W - 12, H - 12, 28);
      ctx.fill();
      ctx.stroke();

      ctx.textBaseline = 'top';
      ctx.fillStyle = CIANO;
      ctx.font = `bold 46px ${FONTE}`;
      ctx.fillText(titulo, m, m);

      ctx.fillStyle = '#E6FBFF';
      ctx.font = `32px ${FONTE}`;
      let y = m + 80;
      paragrafos.forEach((p) => {
        let linha = '';
        p.split(' ').forEach((palavra) => {
          const teste = linha ? `${linha} ${palavra}` : palavra;
          if (ctx.measureText(teste).width > W - 2 * m) {
            ctx.fillText(linha, m, y);
            y += 44;
            linha = palavra;
          } else {
            linha = teste;
          }
        });
        if (linha) { ctx.fillText(linha, m, y); y += 44; }
        y += 18;
      });
      this.textura.needsUpdate = true;
    },
    mostrar: function (visivel, titulo, paragrafos) {
      this.el.object3D.visible = visivel;
      if (visivel) this.escrever(titulo, paragrafos);
    }
  });

  // Liga as ações dos botões neon (com prefixo) a uma estação.
  function ouvirAcoes(componente, prefixo, mapa) {
    componente.el.sceneEl.addEventListener('botao-acao', (e) => {
      const acao = e.detail.acao;
      if (!acao.startsWith(prefixo)) return;
      const f = mapa[acao.slice(prefixo.length)];
      if (f) f.call(componente);
    });
  }

  // ---------- Estação: emaranhamento ----------
  const TEXTOS_EMARANHAMENTO = {
    antes: {
      titulo: 'Dois elétrons emaranhados',
      corpo: [
        'O spin de cada elétron ainda não está definido: ao medir, ele pode dar ↑ ou ↓, cada um com 50% de chance.',
        'Mas os dois estão emaranhados: o par está no estado (|↑↓⟩ − |↓↑⟩)/√2. Por isso, ao medir os dois, os resultados sempre saem opostos.',
        'Aperte "Medir" para ver o que acontece.'
      ]
    },
    depois: (a, b) => ({
      titulo: `Medição: A = ${a} · B = ${b}`,
      corpo: [
        `O elétron A foi medido e deu ${a}. O elétron B, mesmo longe, dá ${b}: os resultados são correlacionados.`,
        'Cada resultado, sozinho, é aleatório. Por isso o emaranhamento não permite enviar mensagens mais rápido que a luz.',
        'O feixe entre os elétrons é só uma representação da correlação: nada viaja de um para o outro.'
      ]
    })
  };

  AFRAME.registerComponent('demo-emaranhamento', {
    schema: { painel: { type: 'selector' }, distancia: { default: 1.8 }, prefixo: { default: '' } },

    init: function () {
      const d = this.data.distancia / 2;
      this.eletrons = [criarEletron(this.el.object3D, -d, 'Elétron A'), criarEletron(this.el.object3D, d, 'Elétron B')];

      this.feixe = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-d, 0, 0), new THREE.Vector3(d, 0, 0)]),
        new THREE.LineDashedMaterial({ color: MAGENTA, dashSize: 0.06, gapSize: 0.04, transparent: true, opacity: 0.8, fog: false })
      );
      this.feixe.computeLineDistances();
      this.el.object3D.add(this.feixe);

      this.medido = null;
      this.painelAberto = false;
      ouvirAcoes(this, this.data.prefixo, { explicar: this.alternarPainel, medir: this.medir, reiniciar: this.reiniciar });
    },

    medir: function () {
      const aCima = Math.random() < 0.5;
      this.medido = { a: aCima ? '↑' : '↓', b: aCima ? '↓' : '↑' };
      this.eletrons[0].fixar(aCima, `Elétron A: ${this.medido.a}`);
      this.eletrons[1].fixar(!aCima, `Elétron B: ${this.medido.b}`);
      this.atualizarPainel();
    },

    reiniciar: function () {
      this.medido = null;
      this.eletrons.forEach((e) => e.soltar());
      this.atualizarPainel();
    },

    alternarPainel: function () {
      this.painelAberto = !this.painelAberto;
      this.atualizarPainel();
    },

    atualizarPainel: function () {
      const painel = this.data.painel && this.data.painel.components['painel-texto'];
      if (!painel) return;
      const t = this.medido ? TEXTOS_EMARANHAMENTO.depois(this.medido.a, this.medido.b) : TEXTOS_EMARANHAMENTO.antes;
      painel.mostrar(this.painelAberto, t.titulo, t.corpo);
    },

    tick: function (tempo) {
      const t = tempo / 1000;
      // Antes da medição: spins indefinidos, girando sempre em sentidos opostos.
      if (!this.medido) {
        const [A, B] = this.eletrons;
        A.seta.rotation.set(0, 0, t * 1.6);
        B.seta.rotation.set(0, 0, t * 1.6 + Math.PI);
      }
      this.feixe.material.opacity = this.medido ? 0.15 : 0.5 + 0.3 * Math.sin(t * 2);
      this.eletrons.forEach((e) => { e.nuvem.material.opacity = this.medido ? 0.12 : 0.25; });
    }
  });

  // ---------- Emaranhamento com duas girafas ----------
  // Gira uma girafa e a outra gira igual. Cada uma pode ser puxada para longe com uma mão:
  // a correlação continua, a qualquer distância. Medir quebra o emaranhamento.
  const TEXTO_EMARANHAMENTO = [
    'Dois sistemas quânticos estão emaranhados quando não dá para descrever um sem o outro: o estado é do par, não de cada parte. Medir uma parte define, na hora, o resultado da outra.',
    'As duas girafas formam esse par. Segure uma com o controle (gatilho ou botão lateral) e gire: a outra gira do mesmo jeito. Leve uma para longe: a correlação continua, a qualquer distância.',
    'Ao medir, cada cabeça aponta para cima ou para baixo, ao acaso, mas sempre opostas. Depois da medição o emaranhamento se desfaz: girar uma não mexe mais na outra. Nada viaja entre elas, por isso não dá para mandar mensagens assim.'
  ];

  AFRAME.registerComponent('girafas-emaranhadas', {
    schema: {
      painel: { type: 'selector' }, prefixo: { default: 'ema-' },
      modelo: { default: '#modelo-girafa' }, distancia: { default: 1.1 }, altura: { default: 1.5 },
      escala: { default: 1.6 }
    },

    init: function () {
      const d = this.data.distancia / 2;
      this.inicio = [new THREE.Vector3(-d, this.data.altura, 0), new THREE.Vector3(d, this.data.altura, 0)];
      this.girafas = this.inicio.map((pos, i) => {
        const el = document.createElement('a-entity');
        el.classList.add('interagivel');
        el.setAttribute('pegavel', 'cair: false; distancia: 0.9');
        el.object3D.position.copy(pos);
        el.object3D.scale.setScalar(this.data.escala);
        const modelo = document.createElement('a-entity');
        modelo.classList.add('interagivel'); // o raycaster testa a malha desta entidade
        modelo.setAttribute('gltf-model', this.data.modelo);
        modelo.setAttribute('position', '0 -0.26 0'); // pivô no meio da girafa
        el.appendChild(modelo);
        this.el.appendChild(el);
        const nome = rotulo(i ? 'Girafa B' : 'Girafa A', '#E6FBFF', 0.07);
        nome.position.set(0, 0.36, 0);
        el.object3D.add(nome);
        return el;
      });

      this.feixe = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
        new THREE.LineDashedMaterial({ color: MAGENTA, dashSize: 0.06, gapSize: 0.04, transparent: true, opacity: 0.8, fog: false })
      );
      this.el.object3D.add(this.feixe);
      this.legenda = rotulo('', '#E6FBFF', 0.08);
      this.el.object3D.add(this.legenda);
      this.distanciaEscrita = -1;

      this.q = [new THREE.Quaternion(), new THREE.Quaternion()];
      this.qAntes = [new THREE.Quaternion(), new THREE.Quaternion()];
      this.qPai = new THREE.Quaternion();
      this.giro = new THREE.Quaternion();
      this.p = [new THREE.Vector3(), new THREE.Vector3()];

      this.medido = null;
      ouvirAcoes(this, this.data.prefixo, { medir: this.medir, reiniciar: this.reiniciar });
      this.atualizarPainel();
    },

    // Coloca a girafa com a orientação 'q' no mundo, qualquer que seja o pai (mão, câmera ou palco).
    orientar: function (el, q) {
      const obj = el.object3D;
      obj.parent.getWorldQuaternion(this.qPai);
      obj.quaternion.copy(this.qPai.invert().multiply(q));
    },

    medir: function () {
      if (this.medido) return;
      const aCima = Math.random() < 0.5;
      this.medido = { a: aCima ? '↑' : '↓', b: aCima ? '↓' : '↑' };
      const de = (cima) => new THREE.Quaternion().setFromEuler(new THREE.Euler(cima ? 0 : Math.PI, 0, 0));
      this.orientar(this.girafas[0], de(aCima));
      this.orientar(this.girafas[1], de(!aCima));
      this.atualizarPainel();
    },

    reiniciar: function () {
      this.medido = null;
      this.girafas.forEach((el, i) => {
        const peg = el.components.pegavel;
        if (peg && peg.cursor) peg.soltar();
        el.object3D.position.copy(this.inicio[i]);
        el.object3D.quaternion.identity();
      });
      this.atualizarPainel();
    },

    atualizarPainel: function () {
      const estado = this.medido
        ? `Agora: medidas. A ${this.medido.a} · B ${this.medido.b}. Use "Reiniciar" para emaranhar de novo.`
        : 'Agora: emaranhadas. Gire uma e veja a outra.';
      mostrarPainel(this.data.painel, 'Emaranhamento', TEXTO_EMARANHAMENTO.concat([estado]));
    },

    tick: function (tempo, dt) {
      if (!QL.visivel(this.el.object3D)) return;
      const [A, B] = this.girafas;
      A.object3D.getWorldQuaternion(this.q[0]);
      B.object3D.getWorldQuaternion(this.q[1]);

      if (!this.medido) {
        const segura = this.girafas.map((el) => !!(el.components.pegavel && el.components.pegavel.cursor));
        if (!segura[0] && !segura[1]) {
          // ninguém segurando: as duas giram juntas, devagar
          this.giro.setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.4 * Math.min(dt, 50) / 1000);
          this.q[0].premultiply(this.giro);
          this.orientar(A, this.q[0]);
          this.orientar(B, this.q[0]);
        } else {
          // quem girou mais neste quadro manda na outra
          const mexeu = this.q.map((q, i) => (segura[i] ? q.angleTo(this.qAntes[i]) : -1));
          const fonte = mexeu[0] >= mexeu[1] ? 0 : 1;
          this.orientar(this.girafas[1 - fonte], this.q[fonte]);
          this.q[1 - fonte].copy(this.q[fonte]);
        }
      }
      this.qAntes[0].copy(this.q[0]);
      this.qAntes[1].copy(this.q[1]);

      // feixe e distância entre as duas, no espaço do palco
      this.p.forEach((v, i) => this.el.object3D.worldToLocal(this.girafas[i].object3D.getWorldPosition(v)));
      const posicoes = this.feixe.geometry.attributes.position;
      posicoes.setXYZ(0, this.p[0].x, this.p[0].y, this.p[0].z);
      posicoes.setXYZ(1, this.p[1].x, this.p[1].y, this.p[1].z);
      posicoes.needsUpdate = true;
      this.feixe.computeLineDistances();
      this.feixe.material.opacity = this.medido ? 0.12 : 0.5 + 0.3 * Math.sin(tempo / 500);
      this.legenda.position.copy(this.p[0]).lerp(this.p[1], 0.5).add(new THREE.Vector3(0, 0.12, 0));
      const dist = Math.round(this.p[0].distanceTo(this.p[1]) * 10) / 10;
      const chave = dist + (this.medido ? 'm' : 'e');
      if (chave !== this.distanciaEscrita) {
        this.distanciaEscrita = chave;
        const txt = `${dist.toFixed(1).replace('.', ',')} m · ${this.medido ? 'medidas' : 'emaranhadas'}`;
        this.legenda.userData.escrever(txt, this.medido ? '#8fa3b8' : MAGENTA);
      }
    }
  });

  // Painel de texto sempre visível ao lado do fenômeno.
  function mostrarPainel(painelEl, titulo, paragrafos) {
    if (!painelEl) return;
    const painel = painelEl.components['painel-texto'];
    if (painel) painel.mostrar(true, titulo, paragrafos);
    else painelEl.textoPendente = [titulo, paragrafos];
  }

  const pct = (p) => `${Math.round(p * 100)}%`;

  // Troca os materiais de um modelo por uma versão translúcida e brilhante ("fantasma").
  function fantasma(objeto, cor) {
    const materiais = [];
    objeto.traverse((o) => {
      if (!o.isMesh) return;
      o.material = new THREE.MeshStandardMaterial({
        color: cor, emissive: cor, emissiveIntensity: 0.55, transparent: true, opacity: 0.4,
        depthWrite: false, roughness: 0.4
      });
      materiais.push(o.material);
    });
    return materiais;
  }

  // Liga ou desliga o clique num item feito com criarModelo. A classe vai no embrulho (que
  // recebe os eventos) e na entidade do modelo: o raycaster do A-Frame só testa os objetos
  // da própria entidade (object3DMap), e a malha do .glb está na entidade filha.
  function clicavel(item, ativo) {
    [item.el, item.modelo].forEach((e) => e.classList.toggle('interagivel', ativo));
  }

  // Entidade com um modelo .glb e o pivô no meio (o modelo tem a origem na base).
  function criarModelo(pai, modelo, alturaPivo, escala) {
    const el = document.createElement('a-entity');
    el.object3D.scale.setScalar(escala);
    const m = document.createElement('a-entity');
    m.setAttribute('gltf-model', modelo);
    m.setAttribute('position', `0 ${-alturaPivo} 0`);
    el.appendChild(m);
    pai.appendChild(el);
    return { el, modelo: m };
  }

  // ---------- Superposição: a mesma girafa em várias posições ----------
  const TEXTO_SUPERPOSICAO = [
    'Na física quântica, antes de ser medida, uma partícula (um átomo, um elétron) não tem posição definida. Ela está numa superposição: uma combinação de todas as posições possíveis, cada uma com uma amplitude.',
    'As girafas transparentes são uma só girafa nessa superposição. O brilho de cada uma mostra a chance de encontrá-la ali: o quadrado da amplitude (regra de Born).',
    'Medir faz a superposição colapsar: a girafa aparece inteira em um único lugar, escolhido ao acaso segundo essas chances. Aponte para uma girafa transparente e aperte o gatilho para medir.'
  ];

  AFRAME.registerComponent('superposicao-girafa', {
    schema: {
      painel: { type: 'selector' }, prefixo: { default: 'sup-' },
      modelo: { default: '#modelo-girafa' }, escala: { default: 1.3 }
    },

    init: function () {
      this.posicoes = [
        { x: -0.8, y: 1.25, p: 0.5 },
        { x: 0, y: 1.55, p: 0.3 },
        { x: 0.8, y: 1.25, p: 0.2 }
      ];
      this.fantasmas = this.posicoes.map((pos, i) => {
        const f = criarModelo(this.el, this.data.modelo, 0.26, this.data.escala);
        f.el.object3D.position.set(pos.x, pos.y, 0);
        clicavel(f, true);
        f.materiais = [];
        f.modelo.addEventListener('model-loaded', () => {
          f.materiais = fantasma(f.modelo.getObject3D('mesh'), '#7fe9ff');
        });
        const medir = () => this.medir();
        f.el.addEventListener('mousedown', medir);
        f.el.addEventListener('agarrar', medir);
        const chance = rotulo(pct(pos.p), CIANO, 0.07);
        chance.position.set(0, 0.36, 0);
        f.el.object3D.add(chance);
        return f;
      });

      // a girafa "de verdade", que aparece depois da medição e pode ser pega
      this.real = criarModelo(this.el, this.data.modelo, 0.26, this.data.escala);
      this.real.el.setAttribute('pegavel', 'cair: false; distancia: 0.9');
      this.real.el.object3D.visible = false;

      this.resultado = null;
      this.contagem = [0, 0, 0];
      ouvirAcoes(this, this.data.prefixo, { preparar: this.preparar });
      this.atualizarPainel();
    },

    medir: function () {
      if (this.resultado !== null || !this.fantasmas[0].modelo.classList.contains('interagivel')) return;
      let r = Math.random(), i = 0;
      while (i < this.posicoes.length - 1 && r > this.posicoes[i].p) { r -= this.posicoes[i].p; i++; }
      this.resultado = i;
      this.contagem[i] += 1;
      this.fantasmas.forEach((f) => {
        f.el.object3D.visible = false;
        clicavel(f, false);
      });
      const pos = this.posicoes[i];
      this.real.el.object3D.position.set(pos.x, pos.y, 0);
      this.real.el.object3D.quaternion.identity();
      this.real.el.object3D.visible = true;
      clicavel(this.real, true);
      this.atualizarPainel();
    },

    preparar: function () {
      const peg = this.real.el.components.pegavel;
      if (peg && peg.cursor) peg.soltar();
      this.resultado = null;
      this.real.el.object3D.visible = false;
      clicavel(this.real, false);
      this.fantasmas.forEach((f) => {
        f.el.object3D.visible = true;
        clicavel(f, true);
      });
      this.atualizarPainel();
    },

    atualizarPainel: function () {
      const total = this.contagem.reduce((a, b) => a + b, 0);
      const lugares = ['à esquerda', 'no meio', 'à direita'];
      const estado = this.resultado === null
        ? 'Agora: em superposição nas três posições.'
        : `Medida: a girafa apareceu ${lugares[this.resultado]}. Pegue-a, ou use "Preparar" para voltar à superposição.`;
      const contas = total
        ? `Medições: esquerda ${this.contagem[0]} · meio ${this.contagem[1]} · direita ${this.contagem[2]} (de ${total}).`
        : '';
      mostrarPainel(this.data.painel, 'Superposição', TEXTO_SUPERPOSICAO.concat([estado, contas].filter(Boolean)));
    },

    tick: function (tempo) {
      if (this.resultado !== null || !QL.visivel(this.el.object3D)) return;
      const t = tempo / 1000;
      this.fantasmas.forEach((f, i) => {
        const p = this.posicoes[i].p;
        const o = 0.12 + 0.6 * p * (0.75 + 0.25 * Math.sin(t * 2.2 + i * 2.1));
        f.materiais.forEach((m) => { m.opacity = o; });
        f.el.object3D.rotation.y = 0.4 * Math.sin(t * 0.7 + i);
      });
    }
  });

  // ---------- Medição: esfera com ponteiro (spin) ----------
  // Pegar a esfera é medir: o ponteiro trava em ↑ ou ↓. Ao soltar, ela volta ao suporte e é
  // preparada de novo no mesmo estado, e o histograma mostra as medições acumuladas.
  const TEXTO_MEDICAO = [
    'Medir um sistema quântico obriga o resultado a ser um dos valores possíveis. O ponteiro da esfera representa o spin: antes de medir, ele não aponta para lugar nenhum definido, está em superposição de ↑ e ↓.',
    'A regra de Born dá a chance de cada resultado. Neste estado, P(↑) = 70% e P(↓) = 30%. Cada medição isolada é imprevisível; só a repetição revela as probabilidades.',
    'Depois de medido, o estado colapsa: medir de novo dá o mesmo resultado, até o sistema ser preparado outra vez. Pegue a esfera para medir; ao soltar, ela volta e é preparada de novo.'
  ];
  // direção do ponteiro no modelo esfera-esponja.glb (inclinado 35° e girado 30° no Blender)
  const PONTEIRO = new THREE.Vector3(0.287, 0.819, 0.497).normalize();

  AFRAME.registerComponent('medicao-esfera', {
    schema: {
      painel: { type: 'selector' }, prefixo: { default: 'med-' }, pCima: { default: 0.7 },
      modelo: { default: '#modelo-esfera-esponja' }, escala: { default: 2.0 }
    },

    init: function () {
      this.base = new THREE.Vector3(-0.35, 1.45, 0);
      this.esfera = criarModelo(this.el, this.data.modelo, 0.12, this.data.escala);
      this.esfera.el.object3D.position.copy(this.base);
      this.esfera.el.setAttribute('pegavel', 'cair: false; distancia: 0.8');
      clicavel(this.esfera, true);
      this.esfera.el.addEventListener('item-pego', () => this.medir());
      this.esfera.el.addEventListener('item-solto', () => { this.volta = { t: 0, de: null }; });

      this.resultado = null;
      this.contagem = { cima: 0, baixo: 0 };
      this.volta = null;
      this.giro = new THREE.Euler();
      this.qPai = new THREE.Quaternion();

      this.letreiro = rotulo('', '#E6FBFF', 0.1);
      this.letreiro.position.set(-0.35, 2.05, 0);
      this.el.object3D.add(this.letreiro);

      // histograma: duas barras à direita da esfera
      const barra = (cor, x, texto) => {
        const b = new THREE.Mesh(
          new THREE.BoxGeometry(0.2, 1, 0.2),
          new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 0.6 })
        );
        b.position.set(x, 1.2, 0);
        b.scale.y = 0.001;
        this.el.object3D.add(b);
        const r = rotulo(texto, cor, 0.12);
        r.position.set(x, 1.08, 0.12);
        this.el.object3D.add(r);
        const n = rotulo('0', cor, 0.08);
        this.el.object3D.add(n);
        return { b, n };
      };
      this.barraCima = barra(CIANO, 0.65, '↑');
      this.barraBaixo = barra(MAGENTA, 1.0, '↓');

      ouvirAcoes(this, this.data.prefixo, { repetir: this.repetir, zerar: this.zerar });
      this.atualizar();
    },

    // Orienta a esfera para o ponteiro apontar para cima ou para baixo no mundo.
    travar: function (cima) {
      const obj = this.esfera.el.object3D;
      const alvo = new THREE.Quaternion().setFromUnitVectors(PONTEIRO, new THREE.Vector3(0, cima ? 1 : -1, 0));
      obj.parent.getWorldQuaternion(this.qPai);
      obj.quaternion.copy(this.qPai.invert().multiply(alvo));
    },

    medir: function () {
      if (this.resultado !== null) return;
      this.resultado = Math.random() < this.data.pCima;
      if (this.resultado) this.contagem.cima += 1; else this.contagem.baixo += 1;
      this.travar(this.resultado);
      this.atualizar();
    },

    repetir: function () {
      for (let i = 0; i < 20; i++) {
        if (Math.random() < this.data.pCima) this.contagem.cima += 1; else this.contagem.baixo += 1;
      }
      this.atualizar();
    },

    zerar: function () {
      this.contagem = { cima: 0, baixo: 0 };
      this.atualizar();
    },

    atualizar: function () {
      const { cima, baixo } = this.contagem;
      const total = cima + baixo;
      const maior = Math.max(cima, baixo, 1);
      [[this.barraCima, cima], [this.barraBaixo, baixo]].forEach(([{ b, n }, valor]) => {
        b.scale.y = Math.max(0.001, (valor / maior) * 0.8);
        b.position.y = 1.2 + b.scale.y / 2;
        n.position.set(b.position.x, 1.28 + b.scale.y, 0);
        n.userData.escrever(total ? `${valor} (${pct(valor / total)})` : '0', b.material.color.getStyle());
      });
      this.letreiro.userData.escrever(
        this.resultado === null ? 'Spin: indefinido' : `Medido: ${this.resultado ? '↑' : '↓'}`,
        this.resultado === null ? '#E6FBFF' : (this.resultado ? CIANO : MAGENTA)
      );
      const estado = total
        ? `Medições: ↑ ${cima} (${pct(cima / total)}) · ↓ ${baixo} (${pct(baixo / total)}), de ${total}. Esperado: ↑ 70% · ↓ 30%.`
        : 'Nenhuma medição ainda.';
      mostrarPainel(this.data.painel, 'Medição', TEXTO_MEDICAO.concat([estado]));
    },

    tick: function (tempo, dt) {
      if (!QL.visivel(this.el.object3D)) return;
      const obj = this.esfera.el.object3D;
      const peg = this.esfera.el.components.pegavel;
      if (this.volta) {
        // volta ao suporte e é preparada de novo
        this.volta.t = Math.min(1, this.volta.t + Math.min(dt, 50) / 500);
        obj.position.lerp(this.base, this.volta.t);
        if (this.volta.t >= 1) {
          this.volta = null;
          this.resultado = null;
          this.atualizar();
        }
        return;
      }
      if (this.resultado === null && !(peg && peg.cursor)) {
        // spin indefinido: o ponteiro gira sem parar em direções diferentes
        const t = tempo / 1000;
        this.giro.set(t * 1.3, t * 0.9, t * 0.5);
        obj.quaternion.setFromEuler(this.giro);
      }
    }
  });

  QL.fenomenos = { rotulo, criarEletron, ouvirAcoes, CIANO, MAGENTA };
})();
