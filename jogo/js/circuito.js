// Montador de circuitos da sala Circuit (e da exposição do circuito no museu do vertical slice).
//
// Um painel na frente do jogador tem três fios de qubit, cada um com uma entrada |0⟩,
// cinco encaixes e um detector. A barra da direita (que acompanha o jogador) tem as peças
// feitas no Blender (circuit-pecas.glb) e o cabo. Puxar uma peça da barra cria uma cópia na
// mão; soltá-la perto de um encaixe livre a prende ali. Soltar longe do painel descarta.
// Cabo: solte a primeira ponta numa peça do painel; a outra ponta fica ao lado, puxe-a e
// solte em outra peça para ligar as duas.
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

  AFRAME.registerComponent('montador-circuito', {
    schema: {
      modelo: { default: '#modelo-circuit' },
      paleta: { type: 'selector' },
      prefixo: { default: 'circuito-' }   // ações dos botões (ex.: circuito-limpar)
    },

    init: function () {
      this.modelos = null;
      this.encaixes = [];
      this.pecas = new Set();
      this.cabos = [];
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

      QL.fenomenos.ouvirAcoes(this, this.data.prefixo, { limpar: this.limpar });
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
      painel.position.set(0, 0.7, 0);
      raiz.add(painel);
      FIOS.forEach((y, q) => {
        const fio = this.copia('fio-qubit');
        fio.position.set(0, y, FRENTE + 0.02);
        fio.scale.x = 1.9;
        raiz.add(fio);
        const entrada = this.copia('entrada-qubit');
        entrada.position.set(-0.98, y, FRENTE + 0.01);
        raiz.add(entrada);
        const detector = this.copia('detector-saida');
        detector.position.set(0.98, y, FRENTE + 0.05);
        detector.scale.setScalar(0.85);
        raiz.add(detector);
        const nome = QL.fenomenos.rotulo(`q${q}  |0⟩`, '#E6FBFF', 0.09);
        nome.position.set(-1.2, y, FRENTE + 0.05);
        raiz.add(nome);
        COLUNAS.forEach((x) => {
          const e = this.copia('encaixe');
          e.position.set(x, y, FRENTE);
          raiz.add(e);
          this.encaixes.push({ obj: e, pos: new THREE.Vector3(x, y, FRENTE + 0.1), peca: null, q, x });
        });
      });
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
        const r = QL.fenomenos.rotulo(texto, '#E6FBFF', 0.035);
        r.position.set(0, -0.07, 0.02);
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
      return new THREE.Mesh(new THREE.IcosahedronGeometry(0.022, 1),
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
        if (c.a !== el && c.b !== el) return true;
        this.apagarCabo(c);
        return false;
      });
      el.parentNode && el.parentNode.removeChild(el);
    },

    // A peça encaixada mais perto da ponta do cabo.
    pecaMaisPerto: function (pontaEl, exceto) {
      this.alvoNoPainel(pontaEl, this.v);
      let melhor = null, menor = ALCANCE;
      this.pecas.forEach((p) => {
        if (p === exceto || !this.encaixes.some((e) => e.peca === p)) return;
        const d = p.object3D.position.distanceTo(this.v);
        if (d < menor) { menor = d; melhor = p; }
      });
      return melhor;
    },

    soltarPrimeiraPonta: function (ponta) {
      const a = this.pecaMaisPerto(ponta);
      if (ponta.parentNode) ponta.parentNode.removeChild(ponta);
      if (!a) return;
      // a outra ponta aparece ao lado da peça, pronta para ser puxada
      const solta = document.createElement('a-entity');
      solta.classList.add('interagivel');
      solta.setAttribute('pegavel', 'cair: false; distancia: 0.6');
      solta.setObject3D('mesh', this.ponta());
      solta.object3D.position.copy(a.object3D.position).add(new THREE.Vector3(0.12, -0.08, 0.06));
      this.el.appendChild(solta);
      const cabo = { a, b: null, solta, linha: this.copia('cnot-ligacao') };
      this.el.object3D.add(cabo.linha);
      this.cabos.push(cabo);
      solta.addEventListener('item-solto', () => {
        const b = this.pecaMaisPerto(solta, a);
        if (!b) return; // fica pendurada até ser ligada
        cabo.b = b;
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
      if (c.solta && c.solta.parentNode) c.solta.parentNode.removeChild(c.solta);
    },

    limpar: function () {
      Array.from(this.pecas).forEach((p) => this.remover(p));
      this.cabos.forEach((c) => this.apagarCabo(c));
      this.cabos = [];
    },

    tick: function () {
      if (!this.modelos || !QL.visivel(this.el.object3D)) return;
      // encaixe livre mais perto da peça que está na mão cresce um pouco
      let alvo = null;
      this.el.querySelectorAll('[pegavel]').forEach((p) => {
        const peg = p.components.pegavel;
        if (!peg || !peg.cursor) return;
        if (peg.cursor === this.el.sceneEl) this.seguirMouse(p);
        if (!alvo && this.pecas.has(p)) alvo = this.encaixeLivreMaisPerto(p);
      });
      this.encaixes.forEach((e) => e.obj.scale.setScalar(e === alvo ? 1.35 : 1));

      // cabos: a barra vai do centro de uma peça até a outra (ou até a ponta solta)
      this.cabos.forEach((c) => {
        this.v.copy(c.a.object3D.position);
        if (c.b) this.w.copy(c.b.object3D.position);
        else this.posLocal(c.solta, this.w);
        const d = this.w.clone().sub(this.v);
        const comp = Math.max(0.001, d.length());
        c.linha.position.copy(this.v).add(this.w).multiplyScalar(0.5);
        c.linha.position.z += 0.03;
        c.linha.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
        c.linha.scale.set(1, comp, 1);
      });
    }
  });
})();
