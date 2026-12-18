/* © 2026 Lab.EITA/UFG. Autor: Pedro Henrique Gonçalves. Todos os direitos reservados.
   Visual Músculos dos jogos de mão: a mão e o antebraço em 3D (BodyParts3D, © The Database Center for Life Science,
   CC BY 4.0, modificado; ver modelos/LEIA-ME.md) presos aos 21 pontos de cada mão do MediaPipe Hand Landmarker.

   O modelo é a mão direita; a esquerda é a mesma espelhada. Cada mão tem 17 segmentos: antebraço, palma, os três
   do polegar (metacarpo, falange proximal e distal) e as três falanges de cada dedo. A palma gira para a posição
   lida (do punho ao dedo médio e do indicador ao mínimo, com a profundidade do MediaPipe); cada falange gira da
   direção em repouso para a direção lida. O antebraço segue a palma, porque o rastreamento da mão não vê o cotovelo.
   Cada vértice segue o segmento mais perto dele no modelo em repouso (os tendões dos dedos seguem os dedos).

   Uso:
     const M = await carregarMaos();
     M.desenhar(ctx, W, H, { D: CAM.Hs.D, E: CAM.Hs.E }, p => toScr(p, cv), dt, { largura: cv.w });
     M.legenda(ctx, X, Y, w, U, { hPanel, hText, HUDC });
   As cores mostram o que costuma trabalhar em cada fase; é ilustração, não medida. */

import { COR, TIPO } from './musculos.mjs';

const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const MODELO_URL = new URL('./maos-bp3d.json', import.meta.url).href;

export const NOMES = { flexores: 'Flexores dos dedos', flexpolegar: 'Flexor do polegar', extensores: 'Extensores dos dedos', extpolegar: 'Extensores do polegar', tenar: 'Tenar (polegar)', adutor: 'Adutor do polegar', hipotenar: 'Hipotenar (mínimo)', interosseos: 'Interósseos', lumbricais: 'Lumbricais', braquiorradial: 'Braquiorradial' };
export const ORDEM = ['flexores', 'flexpolegar', 'extensores', 'extpolegar', 'tenar', 'adutor', 'hipotenar', 'interosseos', 'lumbricais', 'braquiorradial'];
const NA_LEGENDA = ['flexores', 'extensores', 'tenar', 'adutor', 'hipotenar', 'interosseos', 'lumbricais', 'extpolegar', 'flexpolegar'];

/* segmentos: [nome, junta de onde sai, junta aonde vai, pontos do MediaPipe (de, para)] */
const SEG = [['antebraco', 'cotovelo', 'punho', null], ['palma', 'punho', 'd3_0', null],
  ['d1a', 'd1_0', 'd1_1', [1, 2]], ['d1b', 'd1_1', 'd1_2', [2, 3]], ['d1c', 'd1_2', 'd1_3', [3, 4]]];
for (let k = 2; k <= 5; k++) { const b = (k - 1) * 4 + 1; SEG.push([`d${k}a`, `d${k}_0`, `d${k}_1`, [b, b + 1]], [`d${k}b`, `d${k}_1`, `d${k}_2`, [b + 1, b + 2]], [`d${k}c`, `d${k}_2`, `d${k}_3`, [b + 2, b + 3]]); }
const NS = SEG.length;
/* de qual segmento cada um sai (para encadear): os dedos saem da palma; o polegar sai da palma também */
const PAI = SEG.map(([n]) => n === 'antebraco' ? -1 : n === 'palma' ? 0 : /a$/.test(n) ? 1 : SEG.findIndex(s => s[0] === n.slice(0, 2) + (n.endsWith('b') ? 'a' : 'b')));

let carregando = null;
export function carregarMaos() {
  if (!carregando) carregando = Promise.all([import(THREE_URL), fetch(MODELO_URL).then(r => { if (!r.ok) throw new Error('modelo ' + r.status); return r.json(); })])
    .then(([T, dados]) => new Maos(T, dados));
  return carregando;
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
function b64(s, Tipo) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Tipo(u.buffer); }
/* distância de um ponto ao segmento de reta a-b */
function distSeg(p, a, b) { const ab = b.clone().sub(a), t = clamp(p.clone().sub(a).dot(ab) / (ab.lengthSq() || 1), 0, 1); return p.distanceTo(a.clone().addScaledVector(ab, t)); }

class Maos {
  constructor(T, M) {
    this.T = T; const J = {}; for (const k in M.juntas) J[k] = new T.Vector3(...M.juntas[k]); this.J = J;
    this.dir0 = SEG.map(([, a, b]) => J[b].clone().sub(J[a]).normalize());
    /* referencial da palma em repouso: do punho ao médio, e do indicador ao mínimo */
    this.palma0 = this.base(J.d3_0.clone().sub(J.punho), J.d5_0.clone().sub(J.d2_0));
    this.Lpalma = J.punho.distanceTo(J.d3_0); this.Llargura = J.d2_0.distanceTo(J.d5_0);
    this.ren = new T.WebGLRenderer({ canvas: document.createElement('canvas'), alpha: true, antialias: true, premultipliedAlpha: true });
    this.ren.setPixelRatio(1); this.ren.setClearColor(0, 0);
    this.cena = new T.Scene(); this.cam = new T.OrthographicCamera(0, 2, 0, -2, -1e5, 1e5);
    this.cena.add(new T.HemisphereLight(0xdfe6ff, 0x1a1428, 1.1));
    const sol = new T.DirectionalLight(0xffffff, 2.2); sol.position.set(-.4, .8, 1); this.cena.add(sol);
    const rec = new T.DirectionalLight(0x9fb4ff, .7); rec.position.set(.6, .2, -1); this.cena.add(rec);
    this.base3 = new T.Color('#A6544E'); const osso = new T.MeshStandardMaterial({ color: 0xefe4cc, roughness: .7, metalness: 0 });
    /* pesos: cada vértice no segmento mais perto (e um pouco no segundo, para a dobra ficar lisa) */
    const caps = SEG.map(([n, a, b]) => n === 'palma' ? ['d2_0', 'd3_0', 'd4_0', 'd5_0'].map(m => [J.punho, J[m]]) : [[J[a], J[b]]]);
    const [mn, mx] = M.caixa, partes = [];
    for (const pt of M.partes) {
      const q = b64(pt.p, Uint16Array), n = q.length / 3, pos = new Float32Array(q.length);
      for (let i = 0; i < q.length; i++) { const c = i % 3; pos[i] = mn[c] + q[i] / 65535 * (mx[c] - mn[c]); }
      const idx = b64(pt.i, pt.i32 ? Uint32Array : Uint16Array), w = new Float32Array(n * NS), v = new T.Vector3(), d = new Float32Array(NS);
      const rigido = /^o_/.test(pt.nome); let fixo = -1;
      if (rigido) { const c = new T.Vector3(); for (let i = 0; i < n; i++) c.add(v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2])); c.divideScalar(n);
        fixo = /radio|ulna/.test(pt.nome) ? 0 : /carpo|meta[2-5]/.test(pt.nome) ? 1 : -1;
        if (fixo < 0) { let m = 1e9; caps.forEach((cs, s) => { const x = Math.min(...cs.map(([a, b]) => distSeg(c, a, b))); if (x < m) { m = x; fixo = s; } }); } }
      for (let i = 0; i < n; i++) {
        if (fixo >= 0) { w[i * NS + fixo] = 1; continue; }
        v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); let m1 = 1e9, s1 = 0, m2 = 1e9, s2 = 0;
        for (let s = 0; s < NS; s++) { d[s] = Math.min(...caps[s].map(([a, b]) => distSeg(v, a, b))); if (d[s] < m1) { m2 = m1; s2 = s1; m1 = d[s]; s1 = s; } else if (d[s] < m2) { m2 = d[s]; s2 = s; } }
        const k = Math.exp(-(m2 - m1) / .004); w[i * NS + s1] = 1 / (1 + k); w[i * NS + s2] += k / (1 + k);
      }
      partes.push({ nome: pt.nome, grupo: pt.grupo, pos, idx, w });
    }
    this.maos = {};
    for (const L of ['D', 'E']) {
      const g = new T.Group(); this.cena.add(g);
      const mao = { g, partes: [], mats: {}, seg: Array.from({ length: NS }, () => new T.Matrix4()), nm: Array.from({ length: NS }, () => new T.Matrix3()), ativ: {}, tipo: {}, alvo: {},
        dir: this.dir0.map(d => d.clone()), pts: Array.from({ length: 21 }, () => new T.Vector3()), R: new T.Matrix4(), esc: 0, amostras: [], est: { c: 0, vc: 0 }, visto: false };
      for (const gr of ORDEM) { mao.ativ[gr] = .04; mao.tipo[gr] = 'rep'; }
      for (const p of partes) {
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(Float32Array.from(p.pos), 3)); geo.setIndex(new T.BufferAttribute(p.idx, 1)); geo.computeVertexNormals();
        const mat = p.grupo ? (mao.mats[p.grupo] || (mao.mats[p.grupo] = new T.MeshStandardMaterial({ color: this.base3.clone(), roughness: .55, metalness: 0, emissive: new T.Color(0) }))) : osso;
        const m = new T.Mesh(geo, mat); m.frustumCulled = false; g.add(m);
        mao.partes.push({ geo, base: p.pos, nbase: Float32Array.from(geo.attributes.normal.array), w: p.w });
      }
      this.maos[L] = mao;
    }
    this.cor = new T.Color(); this.titulo = '';
  }
  base(a, b) { const T = this.T, x = a.clone().normalize(), z = new T.Vector3().crossVectors(x, b).normalize(), y = new T.Vector3().crossVectors(z, x); return new T.Matrix4().makeBasis(x, y, z); }
  /* pose: a palma gira toda; cada falange vai de uma junta lida à outra (gira e estica ao longo do osso),
     para a ponta de cada dedo cair na ponta lida e a pinça fechar quando os dedos se tocam */
  segmentos(L) {
    const T = this.T, m = this.maos[L], J = this.J, t = v => new T.Matrix4().makeTranslation(v.x, v.y, v.z), em = (M, R, piv, novo) => M.copy(t(novo)).multiply(R).multiply(t(piv.clone().negate()));
    em(m.seg[1], m.R, J.punho, J.punho); em(m.seg[0], m.R, J.punho, J.punho);
    const fim = [];
    SEG.forEach(([n, a, b], s) => {
      if (s < 2) { fim[s] = J[b].clone().applyMatrix4(m.seg[s]); return; }
      const pts = SEG[s][3], inicio = J.punho.clone().add(m.pts[pts[0]]), alvo = J.punho.clone().add(m.pts[pts[1]]), d = alvo.clone().sub(inicio), L0 = J[b].distanceTo(J[a]);
      const k = clamp(d.length() / L0, .6, 1.6), d0 = this.dir0[s], dn = d.lengthSq() > 1e-12 ? d.normalize() : m.dir[s];
      const R = new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(d0, dn));
      /* estica só ao longo do osso: I + (k - 1) d0 d0ᵀ */
      const E = new T.Matrix4().set(1 + (k - 1) * d0.x * d0.x, (k - 1) * d0.x * d0.y, (k - 1) * d0.x * d0.z, 0, (k - 1) * d0.y * d0.x, 1 + (k - 1) * d0.y * d0.y, (k - 1) * d0.y * d0.z, 0, (k - 1) * d0.z * d0.x, (k - 1) * d0.z * d0.y, 1 + (k - 1) * d0.z * d0.z, 0, 0, 0, 0, 1);
      em(m.seg[s], R.multiply(E), J[a], inicio); fim[s] = J[b].clone().applyMatrix4(m.seg[s]);
    });
    return fim;
  }
  deformar(L) {
    const m = this.maos[L], e = m.seg.map(x => x.elements); m.seg.forEach((x, i) => m.nm[i].setFromMatrix4(x)); const n = m.nm.map(x => x.elements);
    for (const o of m.partes) {
      const P = o.geo.attributes.position.array, N = o.geo.attributes.normal.array, B = o.base, NB = o.nbase, W = o.w, nv = B.length / 3;
      for (let i = 0; i < nv; i++) {
        const x = B[i * 3], y = B[i * 3 + 1], z = B[i * 3 + 2], nx = NB[i * 3], ny = NB[i * 3 + 1], nz = NB[i * 3 + 2]; let X = 0, Y = 0, Z = 0, NX = 0, NY = 0, NZ = 0;
        for (let s = 0; s < NS; s++) {
          const w = W[i * NS + s]; if (!w) continue; const q = e[s], r = n[s];
          X += w * (q[0] * x + q[4] * y + q[8] * z + q[12]); Y += w * (q[1] * x + q[5] * y + q[9] * z + q[13]); Z += w * (q[2] * x + q[6] * y + q[10] * z + q[14]);
          NX += w * (r[0] * nx + r[3] * ny + r[6] * nz); NY += w * (r[1] * nx + r[4] * ny + r[7] * nz); NZ += w * (r[2] * nx + r[5] * ny + r[8] * nz);
        }
        P[i * 3] = X; P[i * 3 + 1] = Y; P[i * 3 + 2] = Z; const l = Math.hypot(NX, NY, NZ) || 1; N[i * 3] = NX / l; N[i * 3 + 1] = NY / l; N[i * 3 + 2] = NZ / l;
      }
      o.geo.attributes.position.needsUpdate = true; o.geo.attributes.normal.needsUpdate = true;
    }
  }
  /* lê os 21 pontos de uma mão (normalizados, com z do MediaPipe) */
  lerMao(L, P, tela, dt, o) {
    const T = this.T, m = this.maos[L], S = P.map(p => tela(p)), suave = 1 - Math.exp(-dt / .07), lz = o.largura || 0;
    /* direção no referencial do modelo: a direita é espelhada como o vídeo; a profundidade vem do z do MediaPipe */
    const dir = (i, j) => { const wx = S[j].x - S[i].x, wy = -(S[j].y - S[i].y), wz = lz && P[i].z != null && P[j].z != null ? -(P[j].z - P[i].z) * lz : 0; return new T.Vector3(L === 'D' ? -wx : wx, wy, wz).normalize(); };
    const alvoR = this.base(dir(0, 9), dir(5, 17)).multiply(this.palma0.clone().transpose());
    const q0 = new T.Quaternion().setFromRotationMatrix(m.R), q1 = new T.Quaternion().setFromRotationMatrix(alvoR); m.R.makeRotationFromQuaternion(m.visto ? q0.slerp(q1, suave) : q1);
    SEG.forEach(([, , , pts], s) => { if (pts) m.dir[s].lerp(dir(pts[0], pts[1]), m.visto ? suave : 1).normalize(); });
    /* escala: o maior entre o comprimento e a largura da palma (percentil 90 dos últimos 4 s) */
    const agora = performance.now() / 1000, d2 = (i, j) => Math.hypot(S[j].x - S[i].x, S[j].y - S[i].y), e = Math.max(d2(0, 9) / this.Lpalma, d2(5, 17) / this.Llargura);
    m.amostras.push([agora, e]); while (m.amostras.length && m.amostras[0][0] < agora - 4) m.amostras.shift();
    const ord = m.amostras.map(a => a[1]).sort((a, b) => a - b), ref = ord[Math.min(ord.length - 1, Math.floor(ord.length * .9))];
    const primeira = !m.visto; m.esc = m.visto && m.esc ? lerp(m.esc, ref, suave * .5) : ref; m.visto = true;
    for (let i = 1; i < 21; i++) {
      const wx = S[i].x - S[0].x, wy = -(S[i].y - S[0].y), wz = lz && P[i].z != null && P[0].z != null ? -(P[i].z - P[0].z) * lz : 0;
      const alvo = new T.Vector3(L === 'D' ? -wx : wx, wy, wz).divideScalar(m.esc || 1); if (primeira) m.pts[i].copy(alvo); else m.pts[i].lerp(alvo, suave);
    }
    /* mão fechando ou abrindo: dobra média dos dedos em relação à palma; pinça: polegar perto do indicador */
    const eixo = dir(0, 9); let dobra = 0;
    for (const k of [2, 3, 4, 5]) { const b = (k - 1) * 4 + 1, a1 = dir(b, b + 1), a2 = dir(b + 1, b + 2), a3 = dir(b + 2, b + 3); dobra += Math.acos(clamp(eixo.dot(a1), -1, 1)) + Math.acos(clamp(a1.dot(a2), -1, 1)) + Math.acos(clamp(a2.dot(a3), -1, 1)); }
    const c = clamp(dobra / 4 / 3.6, 0, 1), est = m.est; if (dt > 0) est.vc = lerp(est.vc, (c - est.c) / dt, .25); est.c = c;
    est.pinca = d2(4, 8) / (d2(0, 9) || 1);
    return S;
  }
  /* músculos de cada mão pela própria pose: fechando, abrindo, fechada, pinça, aberta */
  automatico(L) {
    const m = this.maos[L], s = m.est, mapa = {}, pos = (g, v, t) => { if (!mapa[g] || mapa[g][0] < v) mapa[g] = [clamp(v, 0, 1), t]; };
    let t = 'Mão aberta';
    if (s.pinca < .3) { pos('tenar', .85, 'iso'); pos('adutor', .7, 'iso'); pos('interosseos', .5, 'iso'); pos('flexores', .5, 'iso'); pos('flexpolegar', .6, 'iso'); pos('lumbricais', .4, 'iso'); pos('extensores', .25, 'iso'); t = 'Pinça'; }
    if (s.vc > .6) { pos('flexores', .9, 'con'); pos('flexpolegar', .6, 'con'); pos('lumbricais', .5, 'con'); pos('interosseos', .4, 'con'); pos('tenar', .45, 'con'); pos('hipotenar', .35, 'con'); pos('extensores', .3, 'iso'); t = 'Fechando a mão'; }
    else if (s.vc < -.6) { pos('extensores', .85, 'con'); pos('extpolegar', .6, 'con'); pos('interosseos', .4, 'con'); pos('hipotenar', .3, 'con'); pos('flexores', .3, 'exc'); t = 'Abrindo a mão'; }
    else if (s.c > .5) { pos('flexores', .75, 'iso'); pos('flexpolegar', .45, 'iso'); pos('extensores', .45, 'iso'); pos('tenar', .4, 'iso'); pos('adutor', .35, 'iso'); pos('lumbricais', .3, 'iso'); if (t !== 'Pinça') t = 'Mão fechada'; }
    else if (t !== 'Pinça') { pos('extensores', .2, 'iso'); pos('interosseos', .15, 'iso'); }
    pos('braquiorradial', .1, 'iso');
    m.alvo = mapa; return t;
  }
  atualizarCores(dt) {
    const k = 1 - Math.exp(-dt / .14);
    for (const L of ['D', 'E']) {
      const m = this.maos[L];
      for (const g of ORDEM) {
        const a = m.visto ? m.alvo[g] : null, alvo = a ? a[0] : .04; m.ativ[g] += (alvo - m.ativ[g]) * k; if (a && a[0] > .1) m.tipo[g] = a[1]; else if (m.ativ[g] < .12) m.tipo[g] = 'rep';
        const mat = m.mats[g]; if (!mat) continue; const x = m.ativ[g], c = this.cor.set(COR[m.tipo[g]]);
        mat.color.copy(this.base3).lerp(c, Math.min(1, x * 1.15)); mat.emissive.copy(c).multiplyScalar(.5 * x);
      }
    }
  }
  /* desenha as mãos dadas ({ D: pontos, E: pontos }); false se nenhuma */
  desenhar(x, W, H, maos, tela, dt, o = {}) {
    let alguma = false, titulo = '';
    for (const L of ['D', 'E']) {
      const m = this.maos[L], P = maos && maos[L]; m.g.visible = false; if (!P || P.length < 21) { m.visto = false; m.amostras = []; continue; }
      const S = this.lerMao(L, P, tela, dt, o); const t = this.automatico(L); if (!titulo || t !== 'Mão aberta') titulo = t;
      const fim = this.segmentos(L); this.deformar(L);
      /* encaixe: a translação que melhor põe o punho, as bases dos dedos e as juntas sobre os pontos */
      const g = m.g; g.visible = true; g.rotation.set(0, 0, 0); g.scale.set(L === 'D' ? -m.esc : m.esc, m.esc, m.esc); g.position.set(0, 0, 0); g.updateMatrixWorld(true);
      const pares = [[this.J.punho.clone().applyMatrix4(m.seg[1]), 0, 3], ...[[2, 5], [3, 9], [4, 13], [5, 17]].map(([k, i]) => [this.J[`d${k}_0`].clone().applyMatrix4(m.seg[1]), i, 2])]; SEG.forEach(([, , , pts], s) => { if (pts) pares.push([fim[s], pts[1], 1]); });
      let sx = 0, sy = 0, sw = 0; for (const [p, i, w] of pares) { const q = p.clone().applyMatrix4(g.matrixWorld); sx += w * (S[i].x - q.x); sy += w * (-S[i].y - q.y); sw += w; }
      g.position.set(sx / sw, sy / sw, 0); alguma = true;
    }
    this.titulo = titulo; this.atualizarCores(dt);
    if (!alguma) return false;
    const c = this.ren.domElement; if (c.width !== W || c.height !== H) { this.ren.setSize(W, H, false); this.cam.right = W; this.cam.bottom = -H; this.cam.updateProjectionMatrix(); }
    this.ren.render(this.cena, this.cam); x.drawImage(c, 0, 0, W, H); return true;
  }
  legenda(x, X, Y, w, U, f, o = {}) {
    const itens = o.grupos || NA_LEGENDA, linha = U * 4.9, h = U * 16.9 + itens.length * linha;
    f.hPanel(x, X, Y, w, h, 'Músculos · ' + (this.titulo || 'Mão'), U);
    itens.forEach((g, i) => {
      const yy = Y + U * 7.5 + i * linha, D = this.maos.D, E = this.maos.E, forte = D.ativ[g] >= E.ativ[g] ? D : E, a = forte.ativ[g], md = forte.tipo[g];
      f.hText(x, NOMES[g], X + U * 2, yy, { s: Math.round(U * 1.8), c: f.HUDC.tx, glow: false });
      f.hText(x, a < .12 ? 'repouso' : TIPO[md], X + w - U * 2, yy, { a: 'right', s: Math.round(U * 1.5), c: '#8FB8C8', glow: false });
      const barra = (m, y0, alt) => { x.fillStyle = 'rgba(143,184,200,.22)'; x.fillRect(X + U * 2, y0, w - U * 4, alt); x.fillStyle = COR[m.tipo[g]]; x.fillRect(X + U * 2, y0, (w - U * 4) * clamp(m.ativ[g], 0, 1), alt); };
      barra(E, yy + U * .7, U * .6); barra(D, yy + U * 1.5, U * .6);
    });
    const yy = Y + U * 8.5 + itens.length * linha;
    f.hText(x, 'Ilustração, não medida.', X + U * 2, yy, { s: Math.round(U * 1.5), c: '#8FB8C8', glow: false });
    f.hText(x, 'Barras: mão esquerda em cima, direita embaixo.', X + U * 2, yy + U * 2.4, { s: Math.round(U * 1.35), c: '#8FB8C8', glow: false });
    f.hText(x, 'Anatomia: BodyParts3D, © DBCLS, CC BY 4.0', X + U * 2, yy + U * 4.8, { s: Math.round(U * 1.35), c: '#8FB8C8', glow: false });
    return h;
  }
}
