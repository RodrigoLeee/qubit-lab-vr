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
  // a correlação continua, a qualquer distância. Depois de medir, os resultados são opostos
  // e as girafas passam a girar em sentidos contrários.
  const META_EMA = 3;
  const TEXTO_EMARANHAMENTO = [
    'Dois sistemas quânticos estão emaranhados quando não dá para descrever um sem o outro: o estado é do par, não de cada parte. Medir uma parte define, na hora, o resultado da outra.',
    'As duas girafas formam esse par. Segure uma com o controle (gatilho ou botão lateral) e gire: a outra gira do mesmo jeito. Leve uma para longe: a correlação continua, a qualquer distância.',
    'Ao medir, cada cabeça aponta para cima ou para baixo, ao acaso, mas sempre opostas. A partir daí a ligação fica invertida: gire uma e a outra gira ao contrário. Nada viaja entre elas, por isso não dá para mandar mensagens assim.',
    `Desafio: separe as girafas ${META_EMA} m ou mais, uma em cada mão, sem soltar a ligação.`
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

      this.dq = new THREE.Quaternion();
      this.recorde = 0;
      this.desafio = false;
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
      this.girafas[0].object3D.getWorldQuaternion(this.qAntes[0]);
      this.girafas[1].object3D.getWorldQuaternion(this.qAntes[1]);
      this.p.forEach((v) => festa(this.el.object3D, v.clone(), MAGENTA));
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
        ? `Agora: medidas. A ${this.medido.a} · B ${this.medido.b}. Gire uma: a outra gira ao contrário. Use "Reiniciar" para emaranhar de novo.`
        : 'Agora: emaranhadas. Gire uma e veja a outra.';
      const recorde = this.recorde
        ? `Maior distância: ${this.recorde.toFixed(1).replace('.', ',')} m${this.desafio ? ' · desafio cumprido!' : ''}.`
        : '';
      mostrarPainel(this.data.painel, 'Emaranhamento', TEXTO_EMARANHAMENTO.concat([estado, recorde].filter(Boolean)));
    },

    tick: function (tempo, dt) {
      if (!QL.visivel(this.el.object3D)) return;
      const [A, B] = this.girafas;
      A.object3D.getWorldQuaternion(this.q[0]);
      B.object3D.getWorldQuaternion(this.q[1]);

      animarFestas(dt);
      if (this.medido) {
        // ligação invertida: o que uma gira, a outra gira ao contrário
        const segura = this.girafas.map((el) => !!(el.components.pegavel && el.components.pegavel.cursor));
        let fonte = -1;
        if (!segura[0] && !segura[1]) {
          this.giro.setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.4 * Math.min(dt, 50) / 1000);
          this.q[0].premultiply(this.giro);
          this.orientar(A, this.q[0]);
          this.dq.copy(this.giro);
          fonte = 0;
        } else {
          const mexeu = this.q.map((q, i) => (segura[i] ? q.angleTo(this.qAntes[i]) : -1));
          fonte = mexeu[0] >= mexeu[1] ? 0 : 1;
          this.dq.copy(this.q[fonte]).multiply(this.qAntes[fonte].clone().invert());
        }
        const outra = 1 - fonte;
        this.q[outra].copy(this.qAntes[outra]).premultiply(this.dq.invert()).normalize();
        this.orientar(this.girafas[outra], this.q[outra]);
      } else {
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
      this.feixe.material.opacity = 0.5 + 0.3 * Math.sin(tempo / (this.medido ? 250 : 500));
      this.feixe.material.color.set(this.medido ? CIANO : MAGENTA);
      this.legenda.position.copy(this.p[0]).lerp(this.p[1], 0.5).add(new THREE.Vector3(0, 0.12, 0));
      const dist = Math.round(this.p[0].distanceTo(this.p[1]) * 10) / 10;
      if (dist > this.recorde + 0.05) {
        this.recorde = dist;
        if (!this.desafio && dist >= META_EMA) {
          this.desafio = true;
          this.girafas.forEach((el) => festa(this.el.object3D, this.p[this.girafas.indexOf(el)].clone(), '#ffd84a'));
        }
        this.atualizarPainel();
      }
      const chave = dist + (this.medido ? 'm' : 'e');
      if (chave !== this.distanciaEscrita) {
        this.distanciaEscrita = chave;
        const txt = `${dist.toFixed(1).replace('.', ',')} m · ${this.medido ? 'ligação invertida' : 'emaranhadas'}`;
        this.legenda.userData.escrever(txt, dist >= META_EMA ? '#ffd84a' : MAGENTA);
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

  // ---------- Festa: faíscas que saem de um ponto quando o jogador acerta ----------
  const festas = [];
  let texturaFaisca = null;
  function festa(pai, pos, cor) {
    if (!texturaFaisca) {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.3, 'rgba(255,255,255,0.8)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
      texturaFaisca = new THREE.CanvasTexture(c);
    }
    for (let i = 0; i < 28; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({
        map: texturaFaisca, color: i % 3 ? cor : '#ffffff', transparent: true,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      }));
      s.scale.setScalar(0.07);
      s.position.copy(pos);
      const v = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.9 + 0.2, Math.random() - 0.5)
        .normalize().multiplyScalar(0.8 + Math.random() * 0.9);
      pai.add(s);
      festas.push({ s, v, vida: 0 });
    }
  }
  function animarFestas(dt) {
    const s = Math.min(dt, 50) / 1000;
    for (let i = festas.length - 1; i >= 0; i--) {
      const f = festas[i];
      f.vida += s;
      f.v.y -= 1.6 * s;
      f.s.position.addScaledVector(f.v, s);
      f.s.material.opacity = Math.max(0, 1 - f.vida / 1.1);
      if (f.vida > 1.1) {
        f.s.parent.remove(f.s);
        f.s.material.dispose();
        festas.splice(i, 1);
      }
    }
  }

  // ---------- Superposição: adivinhe onde a girafa vai aparecer ----------
  const TEXTO_SUPERPOSICAO = [
    'Na física quântica, antes de ser medida, uma partícula (um átomo, um elétron) não tem posição definida. Ela está numa superposição: uma combinação de todas as posições possíveis, cada uma com uma amplitude.',
    'As girafas transparentes são uma só girafa nessa superposição. A porcentagem de cada uma é a chance de encontrá-la ali: o quadrado da amplitude (regra de Born).',
    'Medir faz a superposição colapsar: a girafa aparece inteira em um único lugar, escolhido ao acaso segundo essas chances.',
    'Jogo: aponte para a girafa onde você acha que ela vai aparecer e aperte o gatilho. Isso é a sua aposta e a medição. Acerte 5 vezes. "Embaralhar" cria uma nova superposição.'
  ];
  const CHANCES = [[0.6, 0.3, 0.1], [0.5, 0.3, 0.2], [0.7, 0.2, 0.1], [0.45, 0.45, 0.1], [0.4, 0.35, 0.25]];
  const META_SUP = 5;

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
        const medir = (e) => this.medir(i, e.detail && e.detail.cursorEl);
        f.el.addEventListener('mousedown', medir);
        f.el.addEventListener('agarrar', medir);
        f.chance = rotulo(pct(pos.p), CIANO, 0.07);
        f.chance.position.set(0, 0.36, 0);
        f.el.object3D.add(f.chance);
        return f;
      });

      // a girafa "de verdade", que aparece depois da medição e pode ser pega
      this.real = criarModelo(this.el, this.data.modelo, 0.26, this.data.escala);
      this.real.el.setAttribute('pegavel', 'cair: false; distancia: 0.9');
      this.real.el.object3D.visible = false;
      this.real.el.addEventListener('item-solto', () => { this.espera = Math.max(this.espera, 0.8); });

      this.placar = rotulo('', '#E6FBFF', 0.22);
      this.placar.position.set(0, 1.0, 0.35);
      this.el.object3D.add(this.placar);
      this.aviso = rotulo('', '#E6FBFF', 0.17);
      this.el.object3D.add(this.aviso);
      this.aviso.visible = false;

      this.resultado = null;
      this.aposta = null;
      this.espera = 0;
      this.acertos = 0;
      this.rodadas = 0;
      this.contagem = [0, 0, 0];
      ouvirAcoes(this, this.data.prefixo, { preparar: this.embaralhar, embaralhar: this.embaralhar });
      this.atualizarPainel();
    },

    medir: function (aposta, cursorEl) {
      if (this.resultado !== null || !this.fantasmas[0].modelo.classList.contains('interagivel')) return;
      let r = Math.random(), i = 0;
      while (i < this.posicoes.length - 1 && r > this.posicoes[i].p) { r -= this.posicoes[i].p; i++; }
      this.resultado = i;
      this.aposta = aposta;
      this.contagem[i] += 1;
      this.rodadas += 1;
      const acertou = aposta === i;
      if (acertou) this.acertos += 1;
      this.fantasmas.forEach((f) => {
        f.el.object3D.visible = false;
        clicavel(f, false);
      });
      const pos = this.posicoes[i];
      this.real.el.object3D.position.set(pos.x, pos.y, 0);
      this.real.el.object3D.quaternion.identity();
      this.real.el.object3D.visible = true;
      clicavel(this.real, true);

      this.aviso.position.set(pos.x, pos.y + 0.55, 0.05);
      this.aviso.visible = true;
      if (acertou) {
        const meta = this.acertos === META_SUP;
        this.aviso.userData.escrever(meta ? 'Meta cumprida!' : 'Acertou! +1', CIANO);
        festa(this.el.object3D, new THREE.Vector3(pos.x, pos.y, 0), meta ? '#ffd84a' : CIANO);
        QL.vibrar(cursorEl, 0.6, 120);
      } else {
        this.aviso.userData.escrever('Não foi dessa vez', MAGENTA);
      }
      this.espera = 2.6; // segundos até voltar sozinha à superposição
      this.atualizarPainel();
    },

    // Volta à superposição (com as mesmas chances).
    preparar: function () {
      const peg = this.real.el.components.pegavel;
      if (peg && peg.cursor) peg.soltar();
      this.resultado = null;
      this.aposta = null;
      this.aviso.visible = false;
      this.real.el.object3D.visible = false;
      clicavel(this.real, false);
      this.fantasmas.forEach((f) => {
        f.el.object3D.visible = true;
        clicavel(f, true);
      });
      this.atualizarPainel();
    },

    // Nova superposição: outras chances, em outra ordem.
    embaralhar: function () {
      let ps = CHANCES[Math.floor(Math.random() * CHANCES.length)].slice();
      for (let i = ps.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ps[i], ps[j]] = [ps[j], ps[i]];
      }
      if (ps.every((p, i) => p === this.posicoes[i].p)) ps = ps.reverse();
      ps.forEach((p, i) => {
        this.posicoes[i].p = p;
        this.fantasmas[i].chance.userData.escrever(pct(p), CIANO);
      });
      this.contagem = [0, 0, 0];
      this.preparar();
      festa(this.el.object3D, new THREE.Vector3(0, 1.5, 0), '#7fe9ff');
    },

    atualizarPainel: function () {
      const meta = this.acertos >= META_SUP ? ' · meta cumprida' : ` · meta ${META_SUP}`;
      this.placar.userData.escrever(`Acertos ${this.acertos} de ${this.rodadas}${meta}`,
        this.acertos >= META_SUP ? '#ffd84a' : '#E6FBFF');
      const lugares = ['à esquerda', 'no meio', 'à direita'];
      const estado = this.resultado === null
        ? 'Agora: em superposição nas três posições. Faça a sua aposta.'
        : `Medida: a girafa apareceu ${lugares[this.resultado]}. ${this.aposta === this.resultado ? 'Você acertou!' : 'Você apostou em outro lugar.'}`;
      const total = this.contagem.reduce((a, b) => a + b, 0);
      const contas = total
        ? `Nesta superposição: esquerda ${this.contagem[0]} · meio ${this.contagem[1]} · direita ${this.contagem[2]} (de ${total}). Dica: apostar na maior chance acerta mais vezes, mas nunca sempre.`
        : '';
      mostrarPainel(this.data.painel, 'Superposição', TEXTO_SUPERPOSICAO.concat([estado, contas].filter(Boolean)));
    },

    tick: function (tempo, dt) {
      if (!QL.visivel(this.el.object3D)) return;
      animarFestas(dt);
      if (this.resultado !== null) {
        const peg = this.real.el.components.pegavel;
        if (!(peg && peg.cursor)) {
          this.espera -= Math.min(dt, 50) / 1000;
          if (this.espera <= 0) this.preparar();
        }
        return;
      }
      const t = tempo / 1000;
      this.fantasmas.forEach((f, i) => {
        const p = this.posicoes[i].p;
        const o = 0.12 + 0.6 * p * (0.75 + 0.25 * Math.sin(t * 2.2 + i * 2.1));
        f.materiais.forEach((m) => { m.opacity = o; });
        f.el.object3D.rotation.y = 0.4 * Math.sin(t * 0.7 + i);
      });
    }
  });

  // ---------- Medição: esfera de metal com uma seta neon (spin) ----------
  // Pegar a esfera é medir: a seta trava em ↑ ou ↓. Ao soltar, ela volta ao suporte e é
  // preparada de novo no mesmo estado. A chance de ↑ é secreta: o jogo é descobri-la.
  const TEXTO_MEDICAO = [
    'Medir um sistema quântico obriga o resultado a ser um dos valores possíveis. A seta da esfera representa o spin: antes de medir, ela não aponta para lugar nenhum definido, está em superposição de ↑ e ↓.',
    'A regra de Born dá a chance de cada resultado. Cada medição isolada é imprevisível; só a repetição revela as probabilidades.',
    'Depois de medido, o estado colapsa: o resultado fica fixo até o sistema ser preparado outra vez.',
    'Jogo: esta esfera tem uma chance secreta de dar ↑. Pegue a esfera para medir; ao soltar, ela volta e é preparada de novo. Depois de 10 medições, o segredo é revelado: o seu histograma chegou perto?'
  ];
  const SEGREDOS = [0.2, 0.3, 0.5, 0.7, 0.8, 0.9];
  const META_MED = 10;

  // Reflexos para o metal: um ambiente simples com faixas de luz (sem ele, metal fica preto).
  let ambienteMetal = null;
  function obterAmbienteMetal(renderer) {
    if (ambienteMetal || !renderer) return ambienteMetal;
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#f2f6fa');
    g.addColorStop(0.42, '#8a96a3');
    g.addColorStop(0.55, '#2b3440');
    g.addColorStop(1, '#0c1118');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    [40, 170, 300, 430].forEach((x) => ctx.fillRect(x, 30, 44, 60));
    ctx.fillStyle = 'rgba(46,242,242,0.35)';
    ctx.fillRect(0, 150, 512, 6);
    const t = new THREE.CanvasTexture(c);
    t.mapping = THREE.EquirectangularReflectionMapping;
    t.colorSpace = THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(renderer);
    ambienteMetal = pmrem.fromEquirectangular(t).texture;
    pmrem.dispose();
    t.dispose();
    return ambienteMetal;
  }

  function criarEsferaMetal(pai, raio) {
    const el = document.createElement('a-entity');
    const modelo = document.createElement('a-entity');
    const grupo = new THREE.Group();
    const metal = new THREE.MeshStandardMaterial({ color: '#b8c0c8', metalness: 1, roughness: 0.22 });
    grupo.add(new THREE.Mesh(new THREE.SphereGeometry(raio, 48, 32), metal));
    // anel fino no equador, para ver a esfera girar
    const anel = new THREE.Mesh(new THREE.TorusGeometry(raio * 1.002, raio * 0.025, 8, 64),
      new THREE.MeshStandardMaterial({ color: '#5d6873', metalness: 1, roughness: 0.4 }));
    anel.rotation.x = Math.PI / 2;
    grupo.add(anel);
    // seta neon saindo do polo de cima
    const neon = new THREE.MeshBasicMaterial({ color: CIANO, fog: false, toneMapped: false });
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(raio * 0.07, raio * 0.07, raio * 1.1, 12), neon);
    haste.position.y = raio * 1.45;
    const ponta = new THREE.Mesh(new THREE.ConeGeometry(raio * 0.2, raio * 0.45, 16), neon);
    ponta.position.y = raio * 2.2;
    const base = new THREE.Mesh(new THREE.TorusGeometry(raio * 0.16, raio * 0.04, 8, 24), neon);
    base.rotation.x = Math.PI / 2;
    base.position.y = raio * 0.98;
    grupo.add(haste, ponta, base);
    // brilho em volta da seta
    const brilho = new THREE.Mesh(new THREE.CylinderGeometry(raio * 0.2, raio * 0.2, raio * 1.4, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: CIANO, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    brilho.position.y = raio * 1.7;
    grupo.add(brilho);
    modelo.setObject3D('mesh', grupo);
    el.appendChild(modelo);
    pai.appendChild(el);
    return { el, modelo, metal, neon, brilho: brilho.material };
  }

  AFRAME.registerComponent('medicao-esfera', {
    schema: {
      painel: { type: 'selector' }, prefixo: { default: 'med-' }, raio: { default: 0.2 }
    },

    init: function () {
      this.base = new THREE.Vector3(-0.35, 1.4, 0);
      this.esfera = criarEsferaMetal(this.el, this.data.raio);
      this.esfera.el.object3D.position.copy(this.base);
      this.esfera.el.setAttribute('pegavel', 'cair: false; distancia: 0.8');
      clicavel(this.esfera, true);
      this.esfera.el.addEventListener('item-pego', (e) => this.medir(e.detail && e.detail.cursorEl));
      this.esfera.el.addEventListener('item-solto', () => { this.volta = { t: 0 }; });

      this.resultado = null;
      this.contagem = { cima: 0, baixo: 0 };
      this.segredo = SEGREDOS[Math.floor(Math.random() * SEGREDOS.length)];
      this.volta = null;
      this.giro = new THREE.Euler();
      this.qPai = new THREE.Quaternion();

      this.letreiro = rotulo('', '#E6FBFF', 0.13);
      this.letreiro.position.set(-0.35, 2.05, 0);
      this.el.object3D.add(this.letreiro);
      this.progresso = rotulo('', '#E6FBFF', 0.13);
      this.progresso.position.set(0.82, 0.93, 0.1);
      this.el.object3D.add(this.progresso);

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

      ouvirAcoes(this, this.data.prefixo, { nova: this.nova, zerar: this.nova });
      this.atualizar();
    },

    // Orienta a esfera para a seta apontar para cima ou para baixo no mundo.
    travar: function (cima) {
      const obj = this.esfera.el.object3D;
      const alvo = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), cima ? 0 : Math.PI);
      obj.parent.getWorldQuaternion(this.qPai);
      obj.quaternion.copy(this.qPai.invert().multiply(alvo));
    },

    medir: function (cursorEl) {
      if (this.resultado !== null) return;
      this.resultado = Math.random() < this.segredo;
      if (this.resultado) this.contagem.cima += 1; else this.contagem.baixo += 1;
      this.travar(this.resultado);
      this.esfera.neon.color.set(this.resultado ? CIANO : MAGENTA);
      this.esfera.brilho.color.set(this.resultado ? CIANO : MAGENTA);
      QL.vibrar(cursorEl, 0.5, 80);
      if (this.contagem.cima + this.contagem.baixo === META_MED) {
        festa(this.el.object3D, new THREE.Vector3(0.82, 1.7, 0), '#ffd84a');
      }
      this.atualizar();
    },

    // Nova esfera, com outra chance secreta.
    nova: function () {
      const outros = SEGREDOS.filter((p) => p !== this.segredo);
      this.segredo = outros[Math.floor(Math.random() * outros.length)];
      this.contagem = { cima: 0, baixo: 0 };
      festa(this.el.object3D, this.base.clone(), '#c8d0d8');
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
      const revelado = total >= META_MED;
      this.progresso.userData.escrever(
        revelado ? `Segredo: ↑ ${pct(this.segredo)}` : `Medições ${total} de ${META_MED}`,
        revelado ? '#ffd84a' : '#E6FBFF'
      );
      let estado = 'Nenhuma medição ainda. Pegue a esfera!';
      if (total) estado = `Medições: ↑ ${cima} (${pct(cima / total)}) · ↓ ${baixo} (${pct(baixo / total)}), de ${total}.`;
      if (revelado) {
        estado += ` A chance secreta era ↑ ${pct(this.segredo)} · ↓ ${pct(1 - this.segredo)}. Quanto mais medições, mais perto o histograma chega dela. Use "Nova esfera" para outro segredo.`;
      } else if (total) {
        estado += ` Faltam ${META_MED - total} para revelar o segredo.`;
      }
      mostrarPainel(this.data.painel, 'Medição', TEXTO_MEDICAO.concat([estado]));
    },

    tick: function (tempo, dt) {
      if (!QL.visivel(this.el.object3D)) return;
      animarFestas(dt);
      this.esfera.metal.envMap = this.esfera.metal.envMap || obterAmbienteMetal(this.el.sceneEl.renderer);
      if (this.esfera.metal.envMap && !this.esfera.metal.userData.pronto) {
        this.esfera.metal.userData.pronto = true;
        this.esfera.metal.needsUpdate = true;
      }
      const obj = this.esfera.el.object3D;
      const peg = this.esfera.el.components.pegavel;
      if (this.volta) {
        // volta ao suporte e é preparada de novo
        this.volta.t = Math.min(1, this.volta.t + Math.min(dt, 50) / 500);
        obj.position.lerp(this.base, this.volta.t);
        if (this.volta.t >= 1) {
          this.volta = null;
          this.resultado = null;
          this.esfera.neon.color.set(CIANO);
          this.esfera.brilho.color.set(CIANO);
          this.atualizar();
        }
        return;
      }
      if (this.resultado === null && !(peg && peg.cursor)) {
        // spin indefinido: a seta gira sem parar em direções diferentes
        const t = tempo / 1000;
        this.giro.set(t * 1.3, t * 0.9, t * 0.5);
        obj.quaternion.setFromEuler(this.giro);
        this.esfera.brilho.opacity = 0.15 + 0.12 * Math.sin(t * 4);
      }
    }
  });

  QL.fenomenos = { rotulo, criarEletron, ouvirAcoes, CIANO, MAGENTA };
})();
