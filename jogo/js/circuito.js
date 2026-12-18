// Montador de circuitos da sala Circuit (e da exposição do circuito no museu do vertical slice).
//
// Um painel na frente do jogador tem três fios de qubit, cada um com uma entrada |0⟩,
// cinco encaixes e um detector. A barra da direita (que acompanha o jogador) tem as peças
// feitas no Blender (circuit-pecas.glb) e o cabo. Puxar uma peça da barra cria uma cópia na
// mão; soltá-la perto de um encaixe livre a prende ali. Soltar longe do painel descarta.
// Cabo: solte a primeira ponta em qualquer ponto do painel (peça, encaixe vazio, entrada ou
// detector, de qualquer fio); a outra ponta fica ao lado, puxe-a e solte em outro ponto.
// Um Controle ligado por cabo a uma porta de outro fio vira a versão controlada dessa porta
// (Controle + Alvo é a CNOT; Controle + Z é a CZ). Rodar simula os três qubits e mostra um
// fluxo de luz correndo pelos fios, pelas portas e pelos cabos até os detectores.
//
// Funciona com o mouse, o laser do controle (gatilho ou botão lateral) e a pinça das mãos.

(function () {
  const AMARELO = '#ffe600';
  const ROSA = '#ff2bd6';
  const PALETA = [
    ['porta-h', 'H'], ['porta-x', 'X'],
    ['porta-y', 'Y'], ['porta-z', 'Z'],
    ['porta-s', 'S'], ['porta-t', 'T'],
    ['porta-medicao', 'Medir'], ['cnot-controle', 'Controle'],
    ['cnot-alvo', 'Alvo'], ['cabo', 'Cabo']
  ];
  const FIOS = [1.6, 1.3, 1.0];                 // altura de cada fio (q0 em cima)
  const COLUNAS = [-0.6, -0.3, 0, 0.3, 0.6];    // encaixes ao longo do fio
  const FRENTE = 0.02;                          // frente do painel
  const ALCANCE = 0.16;                         // distância para prender no encaixe
  const X_ENTRADA = -0.98, X_SAIDA = 0.98;      // começo e fim de cada fio
  const BASE_PAINEL = 0.3;                      // altura da borda de baixo do painel (topo em 1,9 m)
  const Y_RODAR = 0.58;                         // botão Rodar, na faixa livre abaixo dos fios
  const DURACAO = 2800;                         // ms do fluxo do começo ao fim do fio
  const LUZ = 0x9ffcff;                         // cor do fluxo: ciano claro, contrasta com o fio amarelo
  // Texto fixo do painel da esquerda (é também o da narração): teoria geral, sem instruções,
  // do mesmo tamanho dos textos do Quântico.
  const TITULO_CIRCUITO = 'Circuito quântico';
  const TEXTO_CIRCUITO = [
    'Um circuito quântico é uma receita para qubits. Cada fio é um qubit que começa em 0, e cada porta muda o estado dele: a X troca 0 por 1, e a H cria uma superposição. Ligada por cabo, a porta Controle decide se o Alvo muda. No fim, a medição mostra o resultado.'
  ];

  // ---------- Simulação de 3 qubits (vetor de estado com 8 amplitudes complexas) ----------
  const R = Math.SQRT1_2;
  const PORTAS = {                              // matriz 2x2 [a, b, c, d], cada termo [re, im]
    'porta-h': [[R, 0], [R, 0], [R, 0], [-R, 0]],
    'porta-x': [[0, 0], [1, 0], [1, 0], [0, 0]],
    'cnot-alvo': [[0, 0], [1, 0], [1, 0], [0, 0]],
    'porta-y': [[0, 0], [0, -1], [0, 1], [0, 0]],
    'porta-z': [[1, 0], [0, 0], [0, 0], [-1, 0]],
    'porta-s': [[1, 0], [0, 0], [0, 0], [0, 1]],
    'porta-t': [[1, 0], [0, 0], [0, 0], [R, R]]
  };
  // ---------- Código Qiskit ----------
  const TITULO_CODIGO = 'Código em Qiskit';
  const LETRA = {
    'porta-h': 'h', 'porta-x': 'x', 'cnot-alvo': 'x', 'porta-y': 'y',
    'porta-z': 'z', 'porta-s': 's', 'porta-t': 't'
  };

  // Linhas de Python que montam no Qiskit o mesmo circuito do painel. Recebe a lista de
  // operacoes(), a mesma que o botão Rodar simula. Os qubits 0, 1 e 2 são os fios de cima para baixo.
  function codigoQiskit(ops) {
    const classes = new Set();
    let pi = false;
    const linhas = ops.map(({ nome, q, controles }) => {
      if (nome === 'porta-medicao') return `qc.measure(${q}, ${q})`;
      const g = LETRA[nome];
      const c = controles.slice().sort();
      if (!c.length) return `qc.${g}(${q})`;
      if (c.length === 1) {
        if (g !== 't') return `qc.c${g}(${c[0]}, ${q})`;
        pi = true;                              // o Qiskit não tem ct: é uma fase controlada de pi/4
        return `qc.cp(pi / 4, ${c[0]}, ${q})`;
      }
      if (g === 'x' || g === 'z') return `qc.cc${g}(${c.join(', ')}, ${q})`;
      const classe = `${g.toUpperCase()}Gate`;
      classes.add(classe);
      return `qc.append(${classe}().control(${c.length}), [${c.join(', ')}, ${q}])`;
    });
    const mede = ops.some((o) => o.nome === 'porta-medicao');
    const codigo = [];
    if (pi) codigo.push('from math import pi');
    codigo.push('from qiskit import QuantumCircuit');
    if (classes.size) codigo.push(`from qiskit.circuit.library import ${Array.from(classes).sort().join(', ')}`);
    codigo.push('', `qc = QuantumCircuit(${FIOS.length}${mede ? `, ${FIOS.length}` : ''})`);
    return codigo.concat(linhas.length ? linhas : ['# cada peça no painel vira uma linha aqui']);
  }

  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const soma = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const norma2 = (a) => a[0] * a[0] + a[1] * a[1];

  function aplicar(estado, U, alvo, controles) {
    const m = 1 << alvo;
    for (let i = 0; i < 8; i++) {
      if (i & m) continue;
      if (controles.some((c) => !(i & (1 << c)))) continue;
      const j = i | m, a = estado[i], b = estado[j];
      estado[i] = soma(mul(U[0], a), mul(U[1], b));
      estado[j] = soma(mul(U[2], a), mul(U[3], b));
    }
  }

  function chance1(estado, q) {
    let p = 0;
    for (let i = 0; i < 8; i++) if (i & (1 << q)) p += norma2(estado[i]);
    return p;
  }

  // Mede o qubit q: sorteia 0 ou 1 pela regra de Born e colapsa o estado.
  function medir(estado, q) {
    const um = Math.random() < chance1(estado, q);
    let resto = 0;
    for (let i = 0; i < 8; i++) {
      if (!!(i & (1 << q)) !== um) estado[i] = [0, 0];
      else resto += norma2(estado[i]);
    }
    const k = 1 / Math.sqrt(resto || 1);
    for (let i = 0; i < 8; i++) estado[i] = [estado[i][0] * k, estado[i][1] * k];
    return um ? 1 : 0;
  }

  AFRAME.registerComponent('montador-circuito', {
    schema: {
      modelo: { default: '#modelo-circuit' },
      paleta: { type: 'selector' },
      painel: { type: 'selector' },        // painel-texto com a explicação (opcional)
      prefixo: { default: 'circuito-' }   // ações dos botões (ex.: circuito-limpar)
    },

    init: function () {
      const painelEl = this.data.painel;
      this.vendoCodigo = false;   // o painel da esquerda alterna entre a explicação e o código
      if (painelEl) {
        const painel = painelEl.components['painel-texto'];
        if (painel) painel.mostrar(true, TITULO_CIRCUITO, TEXTO_CIRCUITO);
        else painelEl.textoPendente = [TITULO_CIRCUITO, TEXTO_CIRCUITO];
      }
      this.modelos = null;
      this.encaixes = [];
      this.pecas = new Set();
      this.cabos = [];
      this.pontos = [];        // onde um cabo pode ligar: entradas, encaixes e detectores
      this.resultados = [];    // texto sobre cada detector
      this.fluxo = null;
      this.v = new THREE.Vector3();
      this.w = new THREE.Vector3();

      const fonte = document.createElement('a-entity');
      fonte.setAttribute('gltf-model', this.data.modelo);
      fonte.object3D.visible = false;
      this.el.appendChild(fonte);
      fonte.addEventListener('model-loaded', () => {
        this.modelos = fonte.getObject3D('mesh');
        this.montarPainel();
        this.montarPaleta();
      });

      QL.fenomenos.ouvirAcoes(this, this.data.prefixo, { limpar: this.limpar, rodar: this.rodar, codigo: this.alternarCodigo });
    },

    // Cópia de uma peça do .glb, com o pivô na origem.
    copia: function (nome) {
      const original = this.modelos.getObjectByName(nome);
      const c = original.clone(true);
      c.position.set(0, 0, 0);
      return c;
    },

    montarPainel: function () {
      const raiz = this.el.object3D;
      const painel = this.copia('painel-circuito');
      // o painel desce bem abaixo do último fio: embaixo fica o botão Rodar, longe dos resultados
      painel.position.set(0, BASE_PAINEL, 0);
      painel.scale.y = (1.9 - BASE_PAINEL) / 1.2;
      raiz.add(painel);
      FIOS.forEach((y, q) => {
        const fio = this.copia('fio-qubit');
        fio.position.set(0, y, FRENTE + 0.02);
        fio.scale.x = 1.9;
        raiz.add(fio);
        const entrada = this.copia('entrada-qubit');
        entrada.position.set(X_ENTRADA, y, FRENTE + 0.01);
        raiz.add(entrada);
        const detector = this.copia('detector-saida');
        detector.position.set(X_SAIDA, y, FRENTE + 0.05);
        detector.scale.setScalar(0.85);
        raiz.add(detector);
        this.pontos.push({ q, col: -1, pos: new THREE.Vector3(X_ENTRADA, y, FRENTE + 0.1), obj: entrada });
        this.pontos.push({ q, col: COLUNAS.length, pos: new THREE.Vector3(X_SAIDA, y, FRENTE + 0.1), obj: detector });
        const res = QL.fenomenos.rotulo(' ', '#FFF3B0', 0.09);
        res.position.set(X_SAIDA, y + 0.14, FRENTE + 0.08);
        raiz.add(res);
        this.resultados[q] = res;
        const nome = QL.fenomenos.rotulo(`q${q}  |0⟩`, '#E6FBFF', 0.09);
        nome.position.set(-1.2, y, FRENTE + 0.05);
        raiz.add(nome);
        COLUNAS.forEach((x, col) => {
          const e = this.copia('encaixe');
          e.position.set(x, y, FRENTE);
          raiz.add(e);
          const encaixe = { obj: e, pos: new THREE.Vector3(x, y, FRENTE + 0.1), peca: null, q, x, col };
          this.encaixes.push(encaixe);
          this.pontos.push(encaixe);
        });
      });
      this.montarBotaoRodar();
      // anel rosa que mostra onde a ponta do cabo vai cair enquanto ela está na mão
      this.mira = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.009, 8, 32),
        new THREE.MeshBasicMaterial({ color: ROSA, fog: false }));
      this.mira.visible = false;
      this.el.object3D.add(this.mira);
    },

    // O botão de executar modelado no Blender, na faixa de baixo do painel, sob os detectores.
    montarBotaoRodar: function () {
      const el = document.createElement('a-entity');
      if (QL.visivel(this.el.object3D)) el.classList.add('botao');
      else el.dataset.classeAtiva = 'botao';
      el.setAttribute('aceno-alvo', '');   // também roda com olhar e aceno (olhar-aceno.js)
      const malha = this.copia('botao-executar');
      malha.rotation.x = Math.PI / 2;
      malha.scale.setScalar(0.7);
      el.setObject3D('mesh', malha);
      el.object3D.position.set(X_SAIDA, Y_RODAR, FRENTE + 0.02);
      const r = QL.fenomenos.rotulo('RODAR', AMARELO, 0.07);
      r.position.set(-0.3, 0, 0.04);
      el.object3D.add(r);
      el.addEventListener('mouseenter', () => malha.scale.setScalar(0.8));
      el.addEventListener('mouseleave', () => malha.scale.setScalar(0.7));
      el.addEventListener('click', (e) => {
        this.forca = e.detail && e.detail.forca;   // amplitude do aceno, quando vem dele
        QL.vibrar(e.detail && e.detail.cursorEl, 0.5, 40);
        this.el.sceneEl.emit('botao-acao', { acao: this.data.prefixo + 'rodar' });
      });
      this.el.appendChild(el);
    },

    // Barra da direita: uma miniatura de cada peça, que vira uma cópia ao ser puxada.
    montarPaleta: function () {
      const barra = this.data.paleta;
      if (!barra) return;
      // num mapa escondido a classe fica guardada, e o mapa a devolve quando abrir
      const escondido = !QL.visivel(this.el.object3D);
      PALETA.forEach(([nome, texto], i) => {
        const el = document.createElement('a-entity');
        if (escondido) el.dataset.classeAtiva = 'interagivel';
        else el.classList.add('interagivel');
        const x = (i % 2) ? 0.13 : -0.13;
        const y = 0.36 - Math.floor(i / 2) * 0.17;
        el.object3D.position.set(x, y, 0.03);
        const malha = nome === 'cabo' ? this.iconeCabo() : this.copia(nome);
        malha.scale.multiplyScalar(0.6);
        el.setObject3D('mesh', malha);
        const r = QL.fenomenos.rotulo(texto, '#E6FBFF', 0.05);
        r.position.set(0, -0.075, 0.02);
        el.object3D.add(r);
        const puxar = (e, soltar) => this.puxar(nome, e.detail && e.detail.cursorEl, soltar);
        el.addEventListener('mousedown', (e) => puxar(e, 'mouseup'));
        el.addEventListener('agarrar', (e) => puxar(e, e.detail.soltar));
        barra.appendChild(el);
      });
    },

    iconeCabo: function () {
      const g = new THREE.Group();
      const l = this.copia('cnot-ligacao');
      l.scale.y = 0.12;
      l.rotation.z = Math.PI / 4;
      g.add(l, this.ponta(), this.ponta());
      g.children[1].position.set(-0.045, -0.045, 0);
      g.children[2].position.set(0.045, 0.045, 0);
      return g;
    },

    ponta: function () {
      return new THREE.Mesh(new THREE.IcosahedronGeometry(0.034, 1),
        new THREE.MeshStandardMaterial({ color: ROSA, emissive: ROSA, emissiveIntensity: 0.8 }));
    },

    // Cria uma entidade pegável e já a coloca na mão (ou na frente da câmera, no mouse).
    novaEntidade: function (malha, cursor, soltar) {
      const el = document.createElement('a-entity');
      el.classList.add('interagivel');
      el.setAttribute('pegavel', 'cair: false; distancia: 0.6');
      el.setObject3D('mesh', malha);
      el.addEventListener('item-pego', (e) => {
        el.cursor = e.detail.cursorEl;
        if (el.cursor === this.el.sceneEl) this.olhar(false);
      });
      el.addEventListener('item-solto', () => { if (el.cursor === this.el.sceneEl) this.olhar(true); });
      this.el.appendChild(el);
      const pegar = () => el.components.pegavel.pegar(cursor, soltar);
      if (el.hasLoaded) pegar(); else el.addEventListener('loaded', pegar, { once: true });
      return el;
    },

    // No PC, arrastar com o mouse move a peça, e não o olhar (como o qubit).
    olhar: function (ativo) {
      const camera = this.el.sceneEl.camera && this.el.sceneEl.camera.el;
      if (camera) camera.setAttribute('look-controls', 'enabled', ativo);
    },

    // Peça presa ao mouse: fica na linha do ponteiro, a 0,6 m da câmera.
    seguirMouse: function (el) {
      const rc = this.el.sceneEl.components.raycaster;
      if (!rc || !rc.raycaster) return;
      const ray = rc.raycaster.ray;
      this.w.copy(ray.origin).addScaledVector(ray.direction, 0.6);
      el.object3D.parent.worldToLocal(this.w);
      el.object3D.position.copy(this.w);
    },

    puxar: function (nome, cursor, soltar) {
      if (!cursor || !this.modelos) return;
      if (nome === 'cabo') {
        const el = this.novaEntidade(this.ponta(), cursor, soltar);
        el.ehPonta = true;
        el.addEventListener('item-solto', () => this.soltarPrimeiraPonta(el));
        return;
      }
      const el = this.novaEntidade(this.copia(nome), cursor, soltar);
      el.nomePeca = nome;
      this.pecas.add(el);
      el.addEventListener('item-pego', () => this.liberar(el));
      el.addEventListener('item-solto', () => this.encaixar(el));
    },

    posLocal: function (el, alvo) {
      el.object3D.getWorldPosition(alvo);
      return this.el.object3D.worldToLocal(alvo);
    },

    // Onde a peça "cai" no painel: a própria posição, se estiver perto dele; senão, o ponto
    // em que a linha que sai do cursor (mão, controle ou câmera) e passa pela peça cruza o painel.
    // Assim dá para montar de longe, mirando o encaixe com o laser ou com o centro da tela.
    alvoNoPainel: function (el, alvo) {
      this.posLocal(el, alvo);
      const plano = FRENTE + 0.1;
      if (Math.abs(alvo.z - plano) < 0.2 || !el.cursor) return alvo;
      // raio do laser ou do mouse; na mão (sem raio), a linha da mão até a peça
      const rc = el.cursor.components && el.cursor.components.raycaster;
      const origem = new THREE.Vector3();
      const ponta = new THREE.Vector3();
      if (rc && rc.raycaster) {
        origem.copy(rc.raycaster.ray.origin);
        ponta.copy(origem).add(rc.raycaster.ray.direction);
      } else {
        el.cursor.object3D.getWorldPosition(origem);
        el.object3D.getWorldPosition(ponta);
      }
      this.el.object3D.worldToLocal(origem);
      this.el.object3D.worldToLocal(ponta);
      const dir = ponta.sub(origem);
      if (Math.abs(dir.z) < 1e-4) return alvo;
      const t = (plano - origem.z) / dir.z;
      if (t <= 0) return alvo;
      return alvo.copy(origem).addScaledVector(dir, t);
    },

    encaixeLivreMaisPerto: function (el) {
      this.alvoNoPainel(el, this.v);
      let melhor = null, menor = ALCANCE;
      this.encaixes.forEach((e) => {
        if (e.peca && e.peca !== el) return;
        const d = e.pos.distanceTo(this.v);
        if (d < menor) { menor = d; melhor = e; }
      });
      return melhor;
    },

    liberar: function (el) {
      this.encaixes.forEach((e) => { if (e.peca === el) e.peca = null; });
    },

    encaixar: function (el) {
      const e = this.encaixeLivreMaisPerto(el);
      if (!e) { this.remover(el); return; }
      e.peca = el;
      el.object3D.position.copy(e.pos);
      el.object3D.quaternion.identity();
      QL.vibrar(el.cursor, 0.6, 60);
      this.el.sceneEl.emit('botao-acao', { acao: 'circuito-encaixou' }); // bipe de confirmação
    },

    remover: function (el) {
      this.liberar(el);
      this.pecas.delete(el);
      this.cabos = this.cabos.filter((c) => {
        if (c.a.peca !== el && !(c.b && c.b.peca === el)) return true;
        this.apagarCabo(c);
        return false;
      });
      el.parentNode && el.parentNode.removeChild(el);
    },

    // Ponta de cabo: { peca } quando cai numa peça (o cabo acompanha a peça) ou { ponto }
    // quando cai num encaixe vazio, numa entrada ou num detector.
    pontoMaisPerto: function (pontaEl) {
      this.alvoNoPainel(pontaEl, this.v);
      let melhor = null, menor = ALCANCE;
      this.pontos.forEach((pt) => {
        const d = pt.pos.distanceTo(this.v);
        if (d < menor) { menor = d; melhor = pt; }
      });
      if (!melhor) return null;
      return melhor.peca ? { peca: melhor.peca } : { ponto: melhor };
    },

    // Fio (q) e coluna (-1 entrada, 0 a 4 encaixes, 5 detector) de uma ponta de cabo.
    gradeDe: function (p) {
      if (p.peca) {
        const e = this.encaixes.find((x) => x.peca === p.peca);
        return e ? { q: e.q, col: e.col } : { q: -9, col: -9 };
      }
      return { q: p.ponto.q, col: p.ponto.col };
    },

    // Ponto onde a ponta do cabo fica: no centro da peça, ou rente ao hexágono vazio
    // (sem flutuar à frente dele, o que de lado parecia cair fora do encaixe).
    posPonto: function (p, alvo) {
      if (p.peca) return alvo.copy(p.peca.object3D.position);
      alvo.copy(p.ponto.pos);
      alvo.z = FRENTE + 0.04;
      return alvo;
    },

    // Anel rosa no hexágono de cada ponta ligada: mostra em qual encaixe o cabo entrou.
    marca: function () {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.008, 6, 6),
        new THREE.MeshBasicMaterial({ color: ROSA, fog: false }));
      m.rotation.z = Math.PI / 6;   // vértices alinhados com os do hexágono
      this.el.object3D.add(m);
      return m;
    },

    posMarca: function (p, m) {
      this.posPonto(p, m.position);
      m.position.z = FRENTE + 0.03;
    },

    mesmoPonto: function (a, b) {
      const ga = this.gradeDe(a), gb = this.gradeDe(b);
      return ga.q === gb.q && ga.col === gb.col;
    },

    soltarPrimeiraPonta: function (ponta) {
      const a = this.pontoMaisPerto(ponta);
      if (ponta.parentNode) ponta.parentNode.removeChild(ponta);
      if (!a) return;
      // a outra ponta aparece ao lado, pronta para ser puxada
      const solta = document.createElement('a-entity');
      solta.classList.add('interagivel');
      solta.setAttribute('pegavel', 'cair: false; distancia: 0.6');
      solta.setObject3D('mesh', this.ponta());
      solta.ehPonta = true;
      this.posPonto(a, solta.object3D.position).add(new THREE.Vector3(0.12, -0.08, 0.06));
      this.el.appendChild(solta);
      const cabo = { a, b: null, solta, linha: this.copia('cnot-ligacao'), marcas: [this.marca()] };
      this.el.object3D.add(cabo.linha);
      this.cabos.push(cabo);
      solta.addEventListener('item-solto', () => {
        const b = this.pontoMaisPerto(solta);
        if (!b || this.mesmoPonto(a, b)) return; // fica pendurada até ser ligada
        cabo.b = b;
        cabo.marcas.push(this.marca());
        solta.parentNode.removeChild(solta);
        cabo.solta = null;
        QL.vibrar(solta.cursor, 0.6, 60);
        this.el.sceneEl.emit('botao-acao', { acao: 'circuito-ligou' });
      });
      solta.addEventListener('item-pego', (e) => {
        solta.cursor = e.detail.cursorEl;
        if (solta.cursor === this.el.sceneEl) this.olhar(false);
      });
      solta.addEventListener('item-solto', () => { if (solta.cursor === this.el.sceneEl) this.olhar(true); });
      solta.object3D.visible = true;
      this.el.sceneEl.emit('botao-acao', { acao: 'circuito-cabo' });
    },

    apagarCabo: function (c) {
      this.el.object3D.remove(c.linha);
      c.marcas.forEach((m) => this.el.object3D.remove(m));
      if (c.solta && c.solta.parentNode) c.solta.parentNode.removeChild(c.solta);
    },

    limpar: function () {
      this.pararFluxo();
      Array.from(this.pecas).forEach((p) => this.remover(p));
      this.cabos.forEach((c) => this.apagarCabo(c));
      this.cabos = [];
      this.resultados.forEach((r) => r.userData.escrever(' ', '#FFF3B0'));
    },

    pecaEm: function (q, col) {
      const e = this.encaixes.find((x) => x.q === q && x.col === col);
      return e ? e.peca : null;
    },

    // As portas e medições do painel em ordem (coluna a coluna, de cima para baixo), cada uma
    // com os fios que a controlam. É a base da simulação e do código em Qiskit.
    operacoes: function () {
      // controles de cada porta: Controle ligado por cabo a uma porta de outro fio
      const controles = new Map();
      const ligar = (alvo, q) => {
        if (!controles.has(alvo)) controles.set(alvo, new Set());
        controles.get(alvo).add(q);
      };
      this.cabos.forEach((c) => {
        if (!c.b) return;
        const ga = this.gradeDe(c.a), gb = this.gradeDe(c.b);
        const pa = this.pecaEm(ga.q, ga.col), pb = this.pecaEm(gb.q, gb.col);
        [[pa, ga, pb, gb], [pb, gb, pa, ga]].forEach(([ctrl, gc, alvo, gt]) => {
          if (ctrl && alvo && ctrl.nomePeca === 'cnot-controle' && PORTAS[alvo.nomePeca] && gc.q !== gt.q) ligar(alvo, gc.q);
        });
      });
      // Alvo sem cabo usa o Controle da mesma coluna, como no desenho da CNOT
      this.encaixes.forEach((e) => {
        if (!e.peca || e.peca.nomePeca !== 'cnot-alvo' || controles.has(e.peca)) return;
        this.encaixes.forEach((o) => {
          if (o.col === e.col && o.q !== e.q && o.peca && o.peca.nomePeca === 'cnot-controle') ligar(e.peca, o.q);
        });
      });
      const ops = [];
      COLUNAS.forEach((_, col) => {
        FIOS.forEach((_, q) => {
          const p = this.pecaEm(q, col);
          if (!p || !(PORTAS[p.nomePeca] || p.nomePeca === 'porta-medicao')) return;
          ops.push({ nome: p.nomePeca, q, controles: Array.from(controles.get(p) || []) });
        });
      });
      return ops;
    },

    // Percorre o circuito e devolve o resultado de cada fio.
    simular: function () {
      const estado = Array.from({ length: 8 }, (_, i) => (i === 0 ? [1, 0] : [0, 0]));
      const medidos = [];
      this.operacoes().forEach(({ nome, q, controles }) => {
        if (nome === 'porta-medicao') medidos[q] = medir(estado, q);
        else aplicar(estado, PORTAS[nome], q, controles);
      });
      return FIOS.map((_, q) => (medidos[q] !== undefined
        ? { medido: medidos[q] }
        : { p1: chance1(estado, q) }));
    },

    // ---------- Código Qiskit no painel da esquerda ----------
    alternarCodigo: function () {
      const painel = this.data.painel && this.data.painel.components['painel-texto'];
      if (!painel) return;
      this.vendoCodigo = !this.vendoCodigo;
      this.codigo = null;
      if (this.vendoCodigo) this.atualizarCodigo(painel);
      else painel.mostrar(true, TITULO_CIRCUITO, TEXTO_CIRCUITO);
    },

    // Redesenha o painel só quando o circuito muda.
    atualizarCodigo: function (painel) {
      const linhas = codigoQiskit(this.operacoes());
      const codigo = linhas.join('\n');
      if (codigo === this.codigo) return;
      this.codigo = codigo;
      painel.escreverCodigo(TITULO_CODIGO, linhas);
    },

    // ---------- Fluxo de luz ao rodar ----------
    rodar: function () {
      if (!this.modelos || this.fluxo) return;
      const resultado = this.simular();
      // aceno mais forte, fluxo mais rápido: 15 graus dão o tempo normal
      const forca = this.forca;
      this.forca = null;
      const duracao = forca ? Math.min(4000, Math.max(1500, DURACAO * 15 / forca)) : DURACAO;
      this.resultados.forEach((r) => r.userData.escrever(' ', '#FFF3B0'));
      const brilho = (raio, opacidade) => new THREE.Mesh(new THREE.SphereGeometry(raio, 12, 8),
        new THREE.MeshBasicMaterial({ color: LUZ, transparent: true, opacity: opacidade, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      const fluxo = { t0: null, duracao, resultado, trilhas: [], cabecas: [], pulsos: [], piscando: [], feitos: new Set(), fim: null };
      FIOS.forEach((y) => {
        const geo = new THREE.BoxGeometry(1, 0.024, 0.024);
        geo.translate(0.5, 0, 0);
        const trilha = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: LUZ, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
        trilha.position.set(X_ENTRADA, y, FRENTE + 0.07);
        trilha.scale.x = 0.001;
        const cabeca = new THREE.Group();
        cabeca.add(brilho(0.032, 1), brilho(0.075, 0.4));
        cabeca.position.set(X_ENTRADA, y, FRENTE + 0.08);
        this.el.object3D.add(trilha, cabeca);
        fluxo.trilhas.push(trilha);
        fluxo.cabecas.push(cabeca);
      });
      fluxo.brilho = brilho;
      this.fluxo = fluxo;
    },

    pararFluxo: function () {
      const f = this.fluxo;
      if (!f) return;
      f.trilhas.concat(f.cabecas, f.pulsos.map((p) => p.malha)).forEach((m) => this.el.object3D.remove(m));
      f.piscando.forEach((p) => p.obj.scale.setScalar(p.escala));
      this.fluxo = null;
    },

    piscar: function (obj, agora) {
      if (this.fluxo.piscando.some((p) => p.obj === obj)) return;
      this.fluxo.piscando.push({ obj, t: agora, escala: obj.scale.x });
    },

    mostrarResultado: function () {
      this.fluxo.resultado.forEach((r, q) => {
        if (r.medido !== undefined) this.resultados[q].userData.escrever(`mediu ${r.medido}`, '#FFF3B0');
        else {
          const p1 = Math.round(r.p1 * 100);
          this.resultados[q].userData.escrever(`0: ${100 - p1}%  1: ${p1}%`, '#FFF3B0');
        }
      });
      this.el.sceneEl.emit('botao-acao', { acao: 'circuito-resultado' });
    },

    animarFluxo: function (agora) {
      const f = this.fluxo;
      if (f.t0 === null) f.t0 = agora;
      const s = Math.min(1, (agora - f.t0) / f.duracao);
      const x = X_ENTRADA + s * (X_SAIDA - X_ENTRADA);
      f.trilhas.forEach((t) => { t.scale.x = Math.max(0.001, x - X_ENTRADA); });
      f.cabecas.forEach((c) => { c.position.x = x; c.visible = s < 1; });

      // a cabeça passou por uma peça: a peça pisca; por uma ponta de cabo: um pulso corre pelo cabo
      this.encaixes.forEach((e) => {
        if (e.peca && e.x <= x) this.piscar(e.peca.object3D, agora);
      });
      this.pontos.forEach((pt) => { if (pt.obj && pt.col === COLUNAS.length && s >= 1) this.piscar(pt.obj, agora); });
      this.cabos.forEach((c, i) => {
        if (!c.b || f.feitos.has(i)) return;
        const pa = this.posPonto(c.a, new THREE.Vector3()), pb = this.posPonto(c.b, new THREE.Vector3());
        const [ini, fim] = pa.x <= pb.x ? [pa, pb] : [pb, pa];
        if (ini.x > x) return;
        f.feitos.add(i);
        const malha = new THREE.Group();
        malha.add(f.brilho(0.03, 1), f.brilho(0.065, 0.4));
        this.el.object3D.add(malha);
        f.pulsos.push({ malha, ini: ini.setZ(ini.z + 0.04), fim: fim.setZ(fim.z + 0.04), t: agora });
      });
      f.pulsos.forEach((p) => {
        const k = Math.min(1, (agora - p.t) / 450);
        p.malha.position.lerpVectors(p.ini, p.fim, k);
        p.malha.visible = k < 1;
      });
      f.piscando.forEach((p) => {
        const k = (agora - p.t) / 350;
        p.obj.scale.setScalar(p.escala * (k < 1 ? 1 + 0.35 * Math.sin(Math.PI * k) : 1));
      });

      if (s >= 1 && f.fim === null) { f.fim = agora; this.mostrarResultado(); }
      if (f.fim !== null) {
        const k = (agora - f.fim) / 1400;   // a trilha apaga devagar depois do fim
        f.trilhas.forEach((t) => { t.material.opacity = 0.95 * Math.max(0, 1 - k); });
        if (k >= 1) this.pararFluxo();
      }
    },

    tick: function (agora) {
      if (!this.modelos || !QL.visivel(this.el.object3D)) return;
      if (this.fluxo) this.animarFluxo(agora);
      if (this.vendoCodigo && !(agora < this.proximoCodigo)) {
        this.proximoCodigo = agora + 200;
        this.atualizarCodigo(this.data.painel.components['painel-texto']);
      }
      // encaixe livre mais perto da peça que está na mão cresce um pouco
      let alvo = null, pontoCabo = null;
      this.el.querySelectorAll('[pegavel]').forEach((p) => {
        const peg = p.components.pegavel;
        if (!peg || !peg.cursor) return;
        if (peg.cursor === this.el.sceneEl) this.seguirMouse(p);
        if (!alvo && this.pecas.has(p)) alvo = this.encaixeLivreMaisPerto(p);
        if (!pontoCabo && p.ehPonta) pontoCabo = this.pontoMaisPerto(p);
      });
      this.mira.visible = !!pontoCabo;
      if (pontoCabo) {
        this.posPonto(pontoCabo, this.mira.position);
        this.mira.position.z = Math.max(this.mira.position.z, FRENTE + 0.06);
      }
      this.encaixes.forEach((e) => e.obj.scale.setScalar(e === alvo ? 1.35 : 1));

      // cabos: a barra vai do centro de uma peça até a outra (ou até a ponta solta)
      this.cabos.forEach((c) => {
        this.posPonto(c.a, this.v);
        if (c.b) this.posPonto(c.b, this.w);
        else this.posLocal(c.solta, this.w);
        const d = this.w.clone().sub(this.v);
        const comp = Math.max(0.001, d.length());
        c.linha.position.copy(this.v).add(this.w).multiplyScalar(0.5);
        c.linha.position.z += 0.03;
        c.linha.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
        c.linha.scale.set(1, comp, 1);
        this.posMarca(c.a, c.marcas[0]);
        if (c.b) this.posMarca(c.b, c.marcas[1]);
      });
    }
  });
})();
