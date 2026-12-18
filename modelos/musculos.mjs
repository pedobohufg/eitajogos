/* © 2026 Lab.EITA/UFG. Autor: Pedro Henrique Gonçalves. Todos os direitos reservados.
   Visual Músculos dos jogos com câmera: músculos e ossos em 3D (BodyParts3D, © The Database Center for Life Science,
   CC BY 4.0, modificado; ver modelos/LEIA-ME.md) presos aos pontos do corpo do MediaPipe Pose.

   O modelo é o lado direito (pelve, tronco e perna). O jogo monta os dois lados: o esquerdo é o direito espelhado,
   cada um com a sua pose. Cada lado tem quatro segmentos: tronco (com a pelve), coxa, perna e pé. A pose de cada
   segmento é absoluta, em graus: "fl" inclina para a frente (flexão do tronco; na coxa e na perna, o segmento
   apontando para cima inclinado para a frente) e "ab" inclina para fora, no plano da frente.

   Como a tela mostra o vídeo espelhado, o modelo também é espelhado: o lado direito do modelo fica do lado em que
   aparece o lado direito da pessoa.

   Uso:
     const M = await carregarMusculos();            // baixa three.js e o modelo
     const ok = M.desenhar(ctx, W, H, CAM.P, p => toScr(p, cv), dt);   // pose pelos pontos e desenho
     M.alvo('D', { vl: [0.8, 'con'] }); M.alvo('E', {...});            // antes de desenhar, a cada quadro
     M.legenda(ctx, X, Y, w, U, { hPanel, hText, HUDC }, 'Levantar');
   As cores mostram o que costuma trabalhar em cada fase; é ilustração, não medida. */

const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const MODELO_URL = new URL('./musculos-bp3d.json', import.meta.url).href;

export const NOMES = { deltoide: 'Deltoide', manguito: 'Manguito rotador', trapezio: 'Trapézio', serratil: 'Serrátil anterior', peitoral: 'Peitoral maior', biceps: 'Bíceps braquial', braquial: 'Braquial', triceps: 'Tríceps braquial', braquiorradial: 'Braquiorradial', flexores: 'Flexores do punho', extensores: 'Extensores do punho', gmax: 'Glúteo máximo', gmed: 'Glúteo médio', iliopsoas: 'Iliopsoas', rf: 'Reto femoral', vl: 'Vasto lateral', vm: 'Vasto medial', vi: 'Vasto intermédio', isquio: 'Isquiotibiais', gastro: 'Gastrocnêmio', soleo: 'Sóleo', tib: 'Tibial anterior', fibular: 'Fibulares', abd: 'Oblíquo externo', eretores: 'Eretores da espinha' };
export const PERNAS = ['gmax', 'gmed', 'iliopsoas', 'rf', 'vl', 'vm', 'vi', 'isquio', 'gastro', 'soleo', 'tib', 'fibular', 'abd', 'eretores'];
export const BRACOS = ['deltoide', 'manguito', 'trapezio', 'serratil', 'peitoral', 'biceps', 'braquial', 'triceps', 'braquiorradial', 'flexores', 'extensores'];
export const ORDEM = [...PERNAS, ...BRACOS];
export const COR = { con: '#FF5A36', exc: '#8F6BFF', iso: '#FFB52E', rep: '#B05C56' };
export const TIPO = { con: 'concêntrica', exc: 'excêntrica', iso: 'isométrica', rep: 'repouso' };
/* os três vastos andam juntos na legenda */
const NA_LEGENDA = PERNAS.filter(g => g !== 'vm' && g !== 'vi');
/* do braço: o que fica sempre no tronco e o que vai com o braço (o resto se divide entre tronco e braço pela distância ao ombro) */
const SO_TRONCO = /^(m_(trapezio|serratil|abd|eretores)_|o_(clavicula|escapula|esterno|manubrio|quadril|sacro|lombar))/, DO_BRACO = /^(m_(deltoide|peitoral|biceps|braquial|triceps|braquiorradial|manguito|flexores|extensores)_|o_(umero|radio|ulna|mao_))/;

/* pontos do MediaPipe Pose de cada lado (lado anatômico da pessoa) */
const IDX = { D: { o: 12, q: 24, j: 26, t: 28, c: 30, d: 32, co: 14, pu: 16, in: 20 }, E: { o: 11, q: 23, j: 25, t: 27, c: 29, d: 31, co: 13, pu: 15, in: 19 } };
const NSEG = 7; /* tronco, coxa, perna, pé, braço, antebraço, mão */

let carregando = null;
export function carregarMusculos() {
  if (!carregando) carregando = Promise.all([import(THREE_URL), fetch(MODELO_URL).then(r => { if (!r.ok) throw new Error('modelo ' + r.status); return r.json(); })])
    .then(([T, dados]) => new Musculos(T, dados));
  return carregando;
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const sst = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const RAD = Math.PI / 180, GRAU = 180 / Math.PI;
function b64(s, Tipo) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Tipo(u.buffer); }

class Musculos {
  constructor(T, M) {
    this.T = T; const j = k => new T.Vector3(...M.juntas[k]);
    this.A0 = j('tornozelo'); this.K0 = j('joelho'); this.H0 = j('quadril'); this.C0 = new T.Vector3(0, this.H0.y, this.H0.z);
    this.Lcoxa = this.H0.distanceTo(this.K0); this.Lperna = this.K0.distanceTo(this.A0);
    this.S0 = j('ombro'); this.E0 = j('cotovelo'); this.W0 = j('punho'); this.M0 = j('mao');
    this.Lbraco = this.S0.distanceTo(this.E0); this.Lante = this.E0.distanceTo(this.W0);
    this.dir0 = { U: this.E0.clone().sub(this.S0).normalize(), A: this.W0.clone().sub(this.E0).normalize(), M: this.M0.clone().sub(this.W0).normalize() };
    this.ren = new T.WebGLRenderer({ canvas: document.createElement('canvas'), alpha: true, antialias: true, premultipliedAlpha: true });
    this.ren.setPixelRatio(1); this.ren.setClearColor(0, 0);
    this.cena = new T.Scene(); this.cam = new T.OrthographicCamera(0, 2, 0, -2, -1e5, 1e5);
    this.cena.add(new T.HemisphereLight(0xdfe6ff, 0x1a1428, 1.1));
    const sol = new T.DirectionalLight(0xffffff, 2.2); sol.position.set(-.4, .8, 1); this.cena.add(sol);
    const rec = new T.DirectionalLight(0x9fb4ff, .7); rec.position.set(.6, .2, -1); this.cena.add(rec);
    this.raiz = new T.Group(); this.cena.add(this.raiz);
    this.base = new T.Color('#A6544E'); const osso = new T.MeshStandardMaterial({ color: 0xefe4cc, roughness: .7, metalness: 0 });
    const [mn, mx] = M.caixa; this.lados = {};
    for (const L of ['D', 'E']) {
      const g = new T.Group(); if (L === 'E') g.scale.x = -1; this.raiz.add(g);
      const lado = { partes: [], mats: {}, seg: Array.from({ length: NSEG }, () => new T.Matrix4()), nm: Array.from({ length: NSEG }, () => new T.Matrix3()), ativ: {}, tipo: {}, alvo: {} };
      for (const gr of ORDEM) { lado.ativ[gr] = .04; lado.tipo[gr] = 'rep'; }
      for (const pt of M.partes) {
        const q = b64(pt.p, Uint16Array), n = q.length / 3, pos = new Float32Array(q.length);
        for (let i = 0; i < q.length; i++) { const c = i % 3; pos[i] = mn[c] + q[i] / 65535 * (mx[c] - mn[c]); }
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
        geo.setIndex(new T.BufferAttribute(b64(pt.i, pt.i32 ? Uint32Array : Uint16Array), 1)); geo.computeVertexNormals();
        const gr = pt.grupo, w = new Float32Array(n * NSEG), nome = pt.nome; let fixo = null, braco = false;
        if (SO_TRONCO.test(nome)) fixo = [1, 0, 0, 0, 0, 0, 0];
        else if (DO_BRACO.test(nome)) braco = true;
        else if (!gr) fixo = /femur/.test(nome) ? [0, 1, 0, 0, 0, 0, 0] : /patela|tibia|fibula/.test(nome) ? [0, 0, 1, 0, 0, 0, 0] : [0, 0, 0, 1, 0, 0, 0];
        for (let i = 0; i < n; i++) w.set(fixo || (braco ? this.pesosBraco(pos[i * 3], pos[i * 3 + 1]) : [...this.pesos(pos[i * 3 + 1]), 0, 0, 0]), i * NSEG);
        const mat = gr ? (lado.mats[gr] || (lado.mats[gr] = new T.MeshStandardMaterial({ color: this.base.clone(), roughness: .55, metalness: 0, emissive: new T.Color(0) }))) : osso;
        const m = new T.Mesh(geo, mat); m.frustumCulled = false; g.add(m);
        lado.partes.push({ geo, base: Float32Array.from(pos), nbase: Float32Array.from(geo.attributes.normal.array), w });
      }
      this.lados[L] = lado;
    }
    /* estado da leitura dos pontos */
    this.ang = { D: { T: { fl: 5, ab: 0 }, C: { fl: 0, ab: 0 }, P: { fl: 0, ab: 0 }, F: { fl: 0, ab: 0 } }, E: { T: { fl: 5, ab: 0 }, C: { fl: 0, ab: 0 }, P: { fl: 0, ab: 0 }, F: { fl: 0, ab: 0 } } };
    this.dir = { D: { U: this.dir0.U.clone(), A: this.dir0.A.clone(), M: this.dir0.M.clone() }, E: { U: this.dir0.U.clone(), A: this.dir0.A.clone(), M: this.dir0.M.clone() } }; this.zf = [];
    this.ref = { coxa: 0, perna: 0, braco: 0, ante: 0 }; this.amostras = { coxa: [], perna: [], braco: [], ante: [] }; this.relogio = 0; this.esc = 0; this.fwd = 1; this.vista = 'lado'; this.cores = new T.Color();
  }
  /* peso de cada segmento pela altura do vértice no modelo em pé: tronco, coxa, perna, pé */
  pesos(y) {
    const H0 = this.H0, K0 = this.K0, A0 = this.A0, wT = sst(H0.y - .04, H0.y + .05, y), wF = 1 - sst(A0.y - .03, A0.y + .01, y), acima = sst(K0.y - .035, K0.y + .035, y),
      wC = acima * (1 - wT), wP = (1 - acima) * (1 - wF), s = wT + wC + wP + wF; return [wT / s, wC / s, wP / s, wF / s];
  }
  /* braço: pela distância lateral ao ombro, do tronco para o braço; depois, pela altura, braço, antebraço e mão */
  pesosBraco(x, y) {
    const lat = -x, lj = -this.S0.x, wB = sst(lj - .05, lj - .005, lat), acimaC = sst(this.E0.y - .03, this.E0.y + .03, y), acimaP = sst(this.W0.y - .015, this.W0.y + .015, y);
    return [1 - wB, 0, 0, 0, wB * acimaC, wB * (1 - acimaC) * acimaP, wB * (1 - acimaP)];
  }
  rot(a) { const T = this.T; return new T.Matrix4().makeRotationZ(a.ab * RAD).multiply(new T.Matrix4().makeRotationX(a.fl * RAD)); }
  /* encadeia os segmentos de um lado a partir do centro do quadril parado na origem do modelo */
  segmentos(L) {
    const T = this.T, A = this.ang[L], [mT, mC, mP, mF] = this.lados[L].seg, t = v => new T.Matrix4().makeTranslation(v.x, v.y, v.z);
    const em = (m, R, piv, novo) => m.copy(t(novo)).multiply(R).multiply(t(piv.clone().negate()));
    em(mT, this.rot(A.T), this.C0, this.C0); const H = this.H0.clone().applyMatrix4(mT);
    em(mC, this.rot(A.C), this.H0, H); const K = this.K0.clone().applyMatrix4(mC);
    em(mP, this.rot(A.P), this.K0, K); const Ab = this.A0.clone().applyMatrix4(mP);
    em(mF, this.rot(A.F), this.A0, Ab);
    /* braço: cada segmento gira da direção em repouso para a direção lida */
    const [, , , , mU, mA, mM] = this.lados[L].seg, d = this.dir[L], q = new T.Matrix4(), gira = (de, para) => q.clone().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(de, para));
    const So = this.S0.clone().applyMatrix4(mT); em(mU, gira(this.dir0.U, d.U), this.S0, So);
    const Co = this.E0.clone().applyMatrix4(mU); em(mA, gira(this.dir0.A, d.A), this.E0, Co);
    const Pu = this.W0.clone().applyMatrix4(mA); em(mM, gira(this.dir0.M, d.M), this.W0, Pu);
    return { H, K, A: Ab, S: So, C: Co, P: Pu };
  }
  deformar(L) {
    const lado = this.lados[L], e = lado.seg.map(m => m.elements); lado.seg.forEach((m, i) => lado.nm[i].setFromMatrix4(m)); const n = lado.nm.map(m => m.elements);
    for (const o of lado.partes) {
      const P = o.geo.attributes.position.array, N = o.geo.attributes.normal.array, B = o.base, NB = o.nbase, W = o.w, nv = B.length / 3;
      for (let i = 0; i < nv; i++) {
        const x = B[i * 3], y = B[i * 3 + 1], z = B[i * 3 + 2], nx = NB[i * 3], ny = NB[i * 3 + 1], nz = NB[i * 3 + 2]; let X = 0, Y = 0, Z = 0, NX = 0, NY = 0, NZ = 0;
        for (let s = 0; s < NSEG; s++) {
          const w = W[i * NSEG + s]; if (!w) continue; const m = e[s], q = n[s];
          X += w * (m[0] * x + m[4] * y + m[8] * z + m[12]); Y += w * (m[1] * x + m[5] * y + m[9] * z + m[13]); Z += w * (m[2] * x + m[6] * y + m[10] * z + m[14]);
          NX += w * (q[0] * nx + q[3] * ny + q[6] * nz); NY += w * (q[1] * nx + q[4] * ny + q[7] * nz); NZ += w * (q[2] * nx + q[5] * ny + q[8] * nz);
        }
        P[i * 3] = X; P[i * 3 + 1] = Y; P[i * 3 + 2] = Z; const l = Math.hypot(NX, NY, NZ) || 1; N[i * 3] = NX / l; N[i * 3 + 1] = NY / l; N[i * 3 + 2] = NZ / l;
      }
      o.geo.attributes.position.needsUpdate = true; o.geo.attributes.normal.needsUpdate = true;
    }
  }
  /* lê a pose nos pontos (em pixels pela função tela); devolve a âncora (centro do quadril na tela) ou null */
  lerPontos(P, tela, dt, o = {}) {
    if (!P) return null; const agora = performance.now(); if (this.ultimo && agora - this.ultimo > 1000) { this.amostras = { coxa: [], perna: [], braco: [], ante: [] }; this.esc = 0; } this.ultimo = agora;
    /* ponto que conta: visível e dentro da imagem (o MediaPipe inventa o quadril e os joelhos fora do quadro,
       às vezes com visibilidade alta, quando a pessoa está sentada perto da câmera) */
    const dentro = p => p.x > -.01 && p.x < 1.01 && p.y > -.01 && p.y < 1.01;
    const v = (i, t = .4) => P[i] && P[i].v >= t && dentro(P[i]), S = i => tela(P[i]), suave = 1 - Math.exp(-dt / (o.suave || .08));
    const temQuadril = v(23, .45) && v(24, .45), temOmbros = v(11, .45) && v(12, .45); if (!temQuadril && !temOmbros) return null;
    const oc = temOmbros ? { x: (S(11).x + S(12).x) / 2, y: (S(11).y + S(12).y) / 2 } : null;
    /* sem o quadril na imagem (sentado perto da câmera), o tronco fica de pé, abaixo dos ombros */
    const qc = temQuadril ? { x: (S(23).x + S(24).x) / 2, y: (S(23).y + S(24).y) / 2 } : { x: oc.x, y: oc.y + (this.esc || Math.abs(S(11).x - S(12).x) / .36) * .5 };
    const larg = temOmbros ? Math.abs(S(11).x - S(12).x) : Math.abs(S(23).x - S(24).x) * 1.6, alt = oc ? Math.abs(qc.y - oc.y) : larg, tronco = oc && temQuadril ? Math.hypot(qc.x - oc.x, qc.y - oc.y) : 0;
    const frente = o.vista ? o.vista === 'frente' : larg > .5 * alt; this.vista = frente ? 'frente' : 'lado';
    /* tamanho de cada segmento: o percentil 90 dos últimos 4 segundos (o maior tamanho "esticado", sem guardar
       o de quando a pessoa ainda estava perto da câmera); parado mais de 1 s, recomeça */
    this.relogio += dt; const segs = [];
    const comp = (i, j) => Math.hypot(S(j).x - S(i).x, S(j).y - S(i).y);
    for (const L of ['D', 'E']) {
      const I = IDX[L]; if (v(I.q) && v(I.j)) segs.push(['coxa', comp(I.q, I.j)]); if (v(I.j) && v(I.t)) segs.push(['perna', comp(I.j, I.t)]);
      if (v(I.o) && v(I.co)) segs.push(['braco', comp(I.o, I.co)]); if (v(I.co) && v(I.pu)) segs.push(['ante', comp(I.co, I.pu)]);
    }
    for (const k of ['coxa', 'perna', 'braco', 'ante']) {
      const a = this.amostras[k]; for (const [n, l] of segs) if (n === k) a.push([this.relogio, l]);
      while (a.length && a[0][0] < this.relogio - 4) a.shift();
      if (a.length) { const o = a.map(p => p[1]).sort((p, q) => p - q); this.ref[k] = o[Math.min(o.length - 1, Math.floor(o.length * .9))]; } else this.ref[k] = 0;
    }
    if (!this.ref.perna && this.ref.coxa) this.ref.perna = this.ref.coxa * this.Lperna / this.Lcoxa;
    if (!this.ref.coxa && this.ref.perna) this.ref.coxa = this.ref.perna * this.Lcoxa / this.Lperna;
    /* escala pelas pernas (o maior tamanho visto de cada segmento); se elas ainda não apareceram esticadas
       (sentado de frente, por exemplo), pelo tronco, do quadril aos ombros (uns 55 cm) */
    const ePernas = this.ref.coxa ? (this.ref.coxa + this.ref.perna) / (this.Lcoxa + this.Lperna) : 0, eTronco = tronco ? tronco / .55 : 0,
      eBracos = this.ref.braco && this.ref.ante ? (this.ref.braco + this.ref.ante) / (this.Lbraco + this.Lante) : 0, eOmbros = temOmbros ? Math.abs(S(11).x - S(12).x) / .32 : 0;
    /* sem as pernas: os braços (o maior tamanho visto) ou a largura dos ombros, a que for maior */
    let e = ePernas && (!eTronco || ePernas > eTronco * .6) ? ePernas : eTronco || ePernas || Math.max(eBracos, frente ? eOmbros : 0) || alt / .55;
    /* de frente, a largura dos ombros segura a escala: o modelo nunca fica mais estreito que a pessoa */
    if (frente && eOmbros) e = Math.max(e, eOmbros * .95);
    this.esc = this.esc ? lerp(this.esc, e, suave * .5) : e;
    const ajusta = (a, k, x) => { a[k] = lerp(a[k], x, suave); };
    if (!frente) {
      /* de lado: para onde a pessoa olha (dedos à frente do calcanhar; senão, joelho à frente do quadril) */
      for (const L of ['D', 'E']) { const I = IDX[L]; if (v(I.d, .3) && v(I.c, .3)) { const d = S(I.d).x - S(I.c).x; if (Math.abs(d) > this.esc * .05) { this.fwd = d > 0 ? 1 : -1; break; } } }
      const incl = (de, ate) => Math.atan2(this.fwd * (ate.x - de.x), de.y - ate.y) * GRAU;
      const tr = oc ? incl(qc, oc) : this.ang.D.T.fl;
      for (const L of ['D', 'E']) {
        const I = IDX[L], A = this.ang[L], outro = IDX[L === 'D' ? 'E' : 'D'], ok = (i, j) => v(i, .3) && v(j, .3);
        ajusta(A.T, 'fl', clamp(tr, -40, 100)); ajusta(A.T, 'ab', 0);
        const q = ok(I.q, I.j) ? I : outro;
        if (ok(q.q, q.j)) ajusta(A.C, 'fl', clamp(incl(S(q.j), S(q.q)), -150, 60));
        const p = ok(I.j, I.t) ? I : outro;
        if (ok(p.j, p.t)) ajusta(A.P, 'fl', clamp(incl(S(p.t), S(p.j)), -60, 120));
        const f = ok(I.c, I.d) ? I : outro;
        if (ok(f.c, f.d)) { const c = S(f.c), d = S(f.d); ajusta(A.F, 'fl', clamp(Math.atan2(d.y - c.y, this.fwd * (d.x - c.x)) * GRAU, -60, 60)); }
        ajusta(A.C, 'ab', 0); ajusta(A.P, 'ab', 0); ajusta(A.F, 'ab', 0);
      }
    } else {
      /* de frente: inclinação para fora pelo desenho na tela; flexão pelo encurtamento do segmento */
      const ab = (de, ate, s) => s * Math.atan2(ate.x - de.x, de.y - ate.y) * GRAU;
      const tr = oc ? ab(qc, oc, 1) : 0, encurta = (l, ref) => ref ? Math.acos(clamp(l / ref, 0, 1)) * GRAU : 0, refC = Math.max(this.ref.coxa, this.esc * this.Lcoxa * .95), refP = Math.max(this.ref.perna, this.esc * this.Lperna * .95);
      for (const L of ['D', 'E']) {
        const I = IDX[L], A = this.ang[L], s = L === 'D' ? 1 : -1;
        ajusta(A.T, 'ab', clamp(s * tr, -40, 40)); ajusta(A.T, 'fl', o.troncoFrente ?? 5);
        if (v(I.q) && v(I.j)) { const a = S(I.q), b = S(I.j); ajusta(A.C, 'ab', clamp(ab(b, a, s), -45, 45)); ajusta(A.C, 'fl', -encurta(Math.hypot(b.x - a.x, b.y - a.y), refC)); }
        if (v(I.j) && v(I.t)) { const a = S(I.j), b = S(I.t); ajusta(A.P, 'ab', clamp(ab(b, a, s), -45, 45)); ajusta(A.P, 'fl', encurta(Math.hypot(b.x - a.x, b.y - a.y), refP) * .5); }
        ajusta(A.F, 'fl', 0); ajusta(A.F, 'ab', A.P.ab);
      }
    }
    /* braços: direção de cada segmento na tela, com a profundidade do MediaPipe (o.z, na escala da largura da imagem),
       levada para o referencial do modelo (que gira de lado e é espelhado como o vídeo) */
    if (o.z) for (let i = 11; i <= 22; i++) if (o.z[i] != null) this.zf[i] = this.zf[i] == null ? o.z[i] : lerp(this.zf[i], o.z[i], suave * .6);
    const th = this.vista === 'lado' ? this.fwd * Math.PI / 2 : 0, c = Math.cos(-th), sn = Math.sin(-th), larguraZ = o.largura || 0;
    const dirModelo = (i, j, L) => {
      const a = S(i), b = S(j), wx = b.x - a.x, wy = -(b.y - a.y), wz = larguraZ && this.zf[i] != null && this.zf[j] != null ? -(this.zf[j] - this.zf[i]) * larguraZ : 0;
      const mx = c * wx + sn * wz, mz = -sn * wx + c * wz; return new this.T.Vector3(L === 'D' ? -mx : mx, wy, mz).normalize();
    };
    for (const L of ['D', 'E']) {
      const I = IDX[L], d = this.dir[L], k = suave * .8, junta = (alvo, nova) => alvo.lerp(nova, k).normalize();
      if (v(I.o) && v(I.co)) junta(d.U, dirModelo(I.o, I.co, L));
      if (v(I.co) && v(I.pu)) junta(d.A, dirModelo(I.co, I.pu, L)); else d.A.lerp(d.U, k * .3).normalize();
      if (v(I.pu, .3) && v(I.in, .3)) junta(d.M, dirModelo(I.pu, I.in, L)); else d.M.lerp(d.A, k).normalize();
    }
    const pt = (i, t) => v(i, t) ? S(i) : null;
    this.tela = { qc, oc, t: { D: pt(IDX.D.t, .3), E: pt(IDX.E.t, .3) }, j: { D: { q: pt(IDX.D.q, .45), j: pt(IDX.D.j, .4), t: pt(IDX.D.t, .35), o: pt(IDX.D.o, .45), co: pt(IDX.D.co, .4), pu: pt(IDX.D.pu, .35) }, E: { q: pt(IDX.E.q, .45), j: pt(IDX.E.j, .4), t: pt(IDX.E.t, .35), o: pt(IDX.E.o, .45), co: pt(IDX.E.co, .4), pu: pt(IDX.E.pu, .35) } } };
    return { ancora: qc, vista: this.vista };
  }
  /* músculos pela própria pose, sem saber o jogo: sentado, levantar e sentar, em pé, apoio num pé, perna no ar,
     passo (de lado: o pé à frente ou atrás do quadril) e tronco inclinado. Devolve o título da fase. */
  automatico(dt) {
    const tl = this.tela, e = this.esc || 1, A = this.ang, est = this.auto || (this.auto = { h: null, vh: 0, C: { D: 0, E: 0 }, vC: { D: 0, E: 0 } });
    if (!tl) return '';
    const h = -tl.qc.y / e; if (est.h != null && dt > 0) est.vh = lerp(est.vh, (h - est.h) / dt, .25); est.h = h;
    const joelho = L => A[L].P.fl - A[L].C.fl, mapa = { D: {}, E: {} }, pos = (L, g, v, t) => { const m = mapa[L]; if (!m[g] || m[g][0] < v) m[g] = [clamp(v, 0, 1), t]; }, ambos = (g, v, t) => { pos('D', g, v, t); pos('E', g, v, t); };
    for (const L of ['D', 'E']) { if (dt > 0) est.vC[L] = lerp(est.vC[L], (A[L].C.fl - est.C[L]) / dt, .25); est.C[L] = A[L].C.fl; }
    const fletidos = ['D', 'E'].every(L => joelho(L) > 30 && A[L].C.fl < -25), sentado = ['D', 'E'].every(L => joelho(L) > 60 && A[L].C.fl < -50);
    let titulo;
    if (fletidos && est.vh > .12) {
      titulo = 'Levantar'; for (const [g, v] of [['vl', 1], ['vm', .95], ['vi', .95], ['rf', .8], ['gmax', .9], ['isquio', .55], ['eretores', .6], ['gmed', .4], ['soleo', .45], ['gastro', .35], ['tib', .35], ['abd', .15]]) ambos(g, v, 'con');
    } else if (fletidos && est.vh < -.12) {
      titulo = 'Sentar devagar'; for (const [g, v] of [['vl', .85], ['vm', .8], ['vi', .8], ['rf', .6], ['gmax', .6], ['isquio', .4], ['eretores', .5], ['tib', .5], ['soleo', .3], ['gastro', .2]]) ambos(g, v, 'exc');
    } else if (sentado) {
      titulo = 'Sentado'; if (A.D.T.fl > 20) { ambos('eretores', .35, 'exc'); ambos('tib', .4, 'iso'); ambos('abd', .2, 'iso'); titulo = 'Sentado, inclinando o tronco'; }
    } else {
      /* em pé: qual pé está no ar (mais alto que o outro) */
      const alto = L => { const p = tl.t[L], o = tl.t[L === 'D' ? 'E' : 'D']; return p && o ? (o.y - p.y) / e : 0; };
      const noAr = L => alto(L) > .035 || (joelho(L) > 45 && A[L].C.fl < -15);
      const ar = { D: noAr('D'), E: noAr('E') };
      for (const L of ['D', 'E']) {
        const O = L === 'D' ? 'E' : 'D';
        if (ar[L]) {
          if (est.vC[L] < -20) { pos(L, 'iliopsoas', 1, 'con'); pos(L, 'rf', .7, 'con'); pos(L, 'tib', .55, 'con'); pos(L, 'abd', .2, 'iso'); }
          else if (est.vC[L] > 20) { pos(L, 'iliopsoas', .45, 'exc'); pos(L, 'rf', .35, 'exc'); pos(L, 'isquio', .5, 'exc'); pos(L, 'tib', .4, 'iso'); }
          else { pos(L, 'iliopsoas', .55, 'iso'); pos(L, 'isquio', joelho(L) > 45 ? .45 : .2, 'iso'); pos(L, 'tib', .35, 'iso'); }
        } else {
          const so = ar[O], frente = this.vista === 'lado' && tl.t[L] ? this.fwd * (tl.t[L].x - tl.qc.x) / e : 0;
          if (frente > .08) { pos(L, 'gmax', .6, 'con'); pos(L, 'vl', .6, 'exc'); pos(L, 'vm', .55, 'exc'); pos(L, 'vi', .55, 'exc'); pos(L, 'tib', .45, 'exc'); pos(L, 'isquio', .3, 'con'); pos(L, 'gmed', .6, 'iso'); }
          else if (frente < -.08) { pos(L, 'soleo', .9, 'con'); pos(L, 'gastro', .8, 'con'); pos(L, 'fibular', .35, 'con'); pos(L, 'gmed', .4, 'iso'); pos(L, 'iliopsoas', .35, 'exc'); }
          if (so) { pos(L, 'gmed', .85, 'iso'); pos(L, 'soleo', .55, 'iso'); pos(L, 'gastro', .3, 'iso'); pos(L, 'fibular', .45, 'iso'); pos(L, 'tib', .4, 'iso'); pos(L, 'vl', .25, 'iso'); pos(L, 'gmax', .3, 'iso'); }
          else { pos(L, 'soleo', .25, 'iso'); pos(L, 'gmed', .15, 'iso'); pos(L, 'fibular', .1, 'iso'); }
        }
      }
      const andando = this.vista === 'lado' && (ar.D || ar.E) && ['D', 'E'].some(L => tl.t[L] && Math.abs(this.fwd * (tl.t[L].x - tl.qc.x) / e) > .08);
      titulo = andando ? 'Andando' : ar.D && ar.E ? 'Em pé' : ar.D || ar.E ? 'Apoio num pé só' : 'Em pé';
      const tr = A.D.T.fl;
      if (tr > 12) { const k = clamp((tr - 10) / 35, 0, 1); ambos('eretores', .3 + .6 * k, 'iso'); ambos('gmax', .5 * k, 'iso'); ambos('isquio', .55 * k, 'iso'); ambos('gastro', .5 * k, 'iso'); ambos('soleo', .6 * k, 'iso'); titulo = 'Tronco inclinado para a frente'; }
      else ambos('eretores', .15, 'iso');
      ambos('abd', .12, 'iso');
    }
    /* braços: elevação do ombro (ângulo do braço com a vertical para baixo) e flexão do cotovelo, e como mudam */
    const eb = this.estBraco || (this.estBraco = { D: { el: 0, co: 0, vel: 0, vco: 0 }, E: { el: 0, co: 0, vel: 0, vco: 0 } }); let tBraco = '', forca = 0;
    for (const L of ['D', 'E']) {
      const d = this.dir[L], s = eb[L], el = Math.acos(clamp(-d.U.y, -1, 1)) * GRAU, co = Math.acos(clamp(d.U.dot(d.A), -1, 1)) * GRAU;
      if (dt > 0) { s.vel = lerp(s.vel, (el - s.el) / dt, .25); s.vco = lerp(s.vco, (co - s.co) / dt, .25); } s.el = el; s.co = co;
      const k = clamp((el - 15) / 90, 0, 1), frente = d.U.z > -d.U.x;
      if (el > 25) {
        const t = s.vel > 25 ? 'con' : s.vel < -25 ? 'exc' : 'iso';
        pos(L, 'deltoide', .35 + .65 * k, t); pos(L, 'manguito', .3 + .4 * k, t); pos(L, 'trapezio', el > 60 ? .3 + .4 * k : .15, t); pos(L, 'serratil', el > 60 ? .3 + .5 * k : .1, t);
        if (frente) { pos(L, 'peitoral', .25 + .25 * k, t); pos(L, 'biceps', .2, 'iso'); }
        const f = .35 + .65 * k; if (f > forca) { forca = f; tBraco = t === 'con' ? 'Subindo o braço' : t === 'exc' ? 'Baixando o braço' : 'Braço parado no alto'; }
      } else { pos(L, 'trapezio', .08, 'iso'); }
      if (Math.abs(s.vco) > 30 && co > 20) {
        const dobra = s.vco > 0, contraGravidade = d.A.y > 0; /* antebraço apontando para cima: o tríceps segura */
        if (dobra) { pos(L, 'biceps', .8, 'con'); pos(L, 'braquial', .8, 'con'); pos(L, 'braquiorradial', .55, 'con'); if (!tBraco) tBraco = 'Dobrando o cotovelo'; }
        else if (contraGravidade) { pos(L, 'triceps', .7, 'con'); if (!tBraco) tBraco = 'Esticando o cotovelo'; }
        else { pos(L, 'biceps', .55, 'exc'); pos(L, 'braquial', .55, 'exc'); if (!tBraco) tBraco = 'Esticando o cotovelo'; }
      } else if (co > 45 && d.A.y > -.5) { pos(L, 'biceps', .4, 'iso'); pos(L, 'braquial', .45, 'iso'); }
      if (el > 40 && co < 35) { pos(L, 'triceps', .3, 'iso'); pos(L, 'extensores', .3, 'iso'); pos(L, 'flexores', .2, 'iso'); }
    }
    if (tBraco) titulo = tBraco;
    this.alvo('D', mapa.D); this.alvo('E', mapa.E); return titulo;
  }
  /* músculo-alvo de um lado: { grupo: [intensidade 0 a 1, 'con'|'exc'|'iso'] } */
  alvo(L, mapa) { this.lados[L].alvo = mapa || {}; }
  atualizarCores(dt) {
    const T = this.T, k = 1 - Math.exp(-dt / .14);
    for (const L of ['D', 'E']) {
      const lado = this.lados[L];
      for (const g of ORDEM) {
        const a = lado.alvo[g], alvo = a ? a[0] : .04; lado.ativ[g] += (alvo - lado.ativ[g]) * k; if (a && a[0] > .1) lado.tipo[g] = a[1]; else if (lado.ativ[g] < .12) lado.tipo[g] = 'rep';
        const m = lado.mats[g]; if (!m) continue; const x = lado.ativ[g], c = this.cores.set(COR[lado.tipo[g]]);
        m.color.copy(this.base).lerp(c, Math.min(1, x * 1.15)); m.emissive.copy(c).multiplyScalar(.5 * x);
      }
    }
  }
  /* pose pelos pontos, cores e desenho sobre o canvas 2D; false se não deu (sem quadril na imagem) */
  desenhar(x, W, H, P, tela, dt, o = {}) {
    const lido = this.lerPontos(P, tela, dt, o); if (!lido) return false;
    if (o.ajustar) o.ajustar(this.ang, this.vista);
    if (o.automatico) this.titulo = this.automatico(dt);
    const jt = {}; for (const L of ['D', 'E']) { jt[L] = this.segmentos(L); this.deformar(L); }
    this.atualizarCores(dt);
    const c = this.ren.domElement; if (c.width !== W || c.height !== H) { this.ren.setSize(W, H, false); this.cam.right = W; this.cam.bottom = -H; this.cam.updateProjectionMatrix(); }
    const r = this.raiz; r.rotation.set(0, this.vista === 'lado' ? this.fwd * Math.PI / 2 : 0, 0); r.scale.set(-this.esc, this.esc, this.esc); r.position.set(0, 0, 0); r.updateMatrixWorld(true);
    /* encaixe: a translação que melhor põe quadris, joelhos e tornozelos do modelo sobre os pontos da pessoa
       (o quadril pesa mais); sem pontos das pernas, o centro do quadril */
    let sx = 0, sy = 0, sw = 0;
    const junta = { q: 'H', j: 'K', t: 'A', o: 'S', co: 'C', pu: 'P' };
    for (const L of ['D', 'E']) for (const [k, w] of [['q', 2], ['j', 1], ['t', 1], ['o', 1.5], ['co', .7], ['pu', .5]]) {
      const alvo = this.tela.j[L][k]; if (!alvo) continue; const m = jt[L][junta[k]].clone();
      if (L === 'E') m.x = -m.x; m.applyMatrix4(r.matrixWorld); sx += w * (alvo.x - m.x); sy += w * (-alvo.y - m.y); sw += w;
    }
    if (sw) r.position.set(sx / sw, sy / sw, 0);
    else { const p = this.C0.clone().applyMatrix4(this.lados.D.seg[0]).applyMatrix4(r.matrixWorld); r.position.set(lido.ancora.x - p.x, -lido.ancora.y - p.y, 0); }
    this.ren.render(this.cena, this.cam); x.drawImage(c, 0, 0, W, H); return true;
  }
  /* painel "quem está trabalhando agora" com as funções de desenho do jogo; porLado mostra direito e esquerdo */
  legenda(x, X, Y, w, U, f, titulo, o = {}) {
    const itens = (o.grupos || NA_LEGENDA), porLado = !!o.porLado, linha = U * (porLado ? 4.9 : 4.3), h = U * (porLado ? 16.9 : 14.5) + itens.length * linha;
    f.hPanel(x, X, Y, w, h, 'Músculos · ' + titulo, U);
    itens.forEach((g, i) => {
      const yy = Y + U * 7.5 + i * linha, D = this.lados.D, E = this.lados.E, forte = D.ativ[g] >= E.ativ[g] ? D : E, a = forte.ativ[g], md = forte.tipo[g];
      f.hText(x, NOMES[g], X + U * 2, yy, { s: Math.round(U * 1.9), c: f.HUDC.tx, glow: false });
      f.hText(x, a < .12 ? 'repouso' : TIPO[md] + (porLado && Math.abs(D.ativ[g] - E.ativ[g]) > .15 ? (forte === D ? ' · D' : ' · E') : ''), X + w - U * 2, yy, { a: 'right', s: Math.round(U * 1.6), c: '#8FB8C8', glow: false });
      const barra = (lado, y0, alt) => { x.fillStyle = 'rgba(143,184,200,.22)'; x.fillRect(X + U * 2, y0, w - U * 4, alt); x.fillStyle = COR[lado.tipo[g]]; x.fillRect(X + U * 2, y0, (w - U * 4) * clamp(lado.ativ[g], 0, 1), alt); };
      if (porLado) { barra(E, yy + U * .7, U * .6); barra(D, yy + U * 1.5, U * .6); } else barra(forte, yy + U * .8, U * .8);
    });
    const yy = Y + U * 8.5 + itens.length * linha;
    let yl = yy; f.hText(x, 'Ilustração, não medida.', X + U * 2, yl, { s: Math.round(U * 1.5), c: '#8FB8C8', glow: false });
    if (porLado) { yl += U * 2.4; f.hText(x, 'Barras: esquerdo em cima, direito embaixo.', X + U * 2, yl, { s: Math.round(U * 1.35), c: '#8FB8C8', glow: false }); }
    f.hText(x, 'Anatomia: BodyParts3D, © DBCLS, CC BY 4.0', X + U * 2, yl + U * 2.4, { s: Math.round(U * 1.35), c: '#8FB8C8', glow: false });
    return h;
  }
}
