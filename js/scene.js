/* ════════════════════════════════════════════════════════════════════════════
   CENA DA HISTÓRIA (modo 'procedural')
   Um plano, câmera parada, quem dirige é a rolagem:
     A  0.00–0.16  Dani (recorte) + peças de conteúdo soltas orbitando
     B  0.16–0.34  a Dani encolhe e vira o avatar · o contorno do celular se desenha
     C  0.34–0.52  as peças viram o grid do feed · os formatos se organizam em volta
     D  0.52–0.70  stories, destaques e curtidas: o perfil ganha vida
     E  0.70–1.00  notificações pipocam e a Dani sai da tela do celular
   ════════════════════════════════════════════════════════════════════════════ */
(function () {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (p, a, b) => clamp((p - a) / (b - a));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeBack = t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  const ICON = {
    heart: new Path2D('M12 21s-7.5-4.6-10-9.2C.4 8.6 2.3 4.5 6.2 4.5c2.2 0 3.8 1.3 4.8 2.8 1-1.5 2.6-2.8 4.8-2.8 3.9 0 5.8 4.1 4.2 7.3C19.5 16.4 12 21 12 21z'),
    play: new Path2D('M8.5 5.5v13l10.5-6.5z'),
    chat: new Path2D('M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z'),
    bolt: new Path2D('M13.5 2L4 14h7l-1.5 8L19 10h-7z'),
    user: new Path2D('M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM3 22c0-5 4-8 9-8s9 3 9 8z'),
    star: new Path2D('M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z')
  };

  function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.roundRect(x, y, w, h, r); }

  function create(cfg, C) {
    const S = cfg.sequence;
    // textos do canvas: lidos na hora do desenho, trocáveis por setText()
    const T = { formats: S.formats, highlights: S.highlights, notifications: S.notifications.map(n => n.text), scene: Object.assign({}, cfg.scene) };
    const imgs = { portrait: null, smile: null, feed: [] };

    // peças: 9 posts (viram o grid), 6 formatos (etiquetas brancas), 11 ícones
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const tileCols = [C.accent, C.accent2, C.paper, C.magenta, '#2A2338', C.accent, C.paper, C.accent2, C.magenta];
    const iconTypes = ['heart', 'play', 'chat', 'bolt', 'heart', 'star', 'user', 'heart', 'play', 'chat', 'star'];
    const iconCols = [C.accent, C.accent2, C.paper, C.accent, C.magenta, C.accent2, C.paper, C.accent, C.magenta, C.accent2, C.accent];
    const pieces = [];
    for (let i = 0; i < 9; i++) pieces.push({ type: 'tile', col: tileCols[i], idx: i });
    T.formats.forEach((f, i) => pieces.push({ type: 'label', text: f, idx: i }));
    iconTypes.forEach((t, i) => pieces.push({ type: 'icon', icon: t, col: iconCols[i], idx: i }));
    pieces.forEach((pc, i) => Object.assign(pc, {
      a0: rnd() * Math.PI * 2, r0: .45 + rnd() * .6, spd: (rnd() < .5 ? -1 : 1) * (.05 + rnd() * .1),
      size: .7 + rnd() * .6, rot: (rnd() - .5) * 1.2, rs: (rnd() - .5) * .6, ph: rnd() * 6.28,
      ring: i / pieces.length * Math.PI * 2 + rnd() * .2, rj: rnd()
    }));
    const hearts = Array.from({ length: 16 }, () => ({ c: Math.floor(rnd() * 9), o: rnd(), dx: rnd() - .5, s: .6 + rnd() * .8 }));

    function setText(t) {
      if (t.formats) T.formats = t.formats; if (t.highlights) T.highlights = t.highlights;
      if (t.notifications) T.notifications = t.notifications; if (t.scene) T.scene = Object.assign({}, cfg.scene, t.scene);
      pieces.forEach(pc => { if (pc.type === 'label' && T.formats[pc.idx] != null) pc.text = T.formats[pc.idx]; });
    }
    // reduz o corpo da fonte até o texto caber em maxW (palavras longas de outros idiomas)
    function fit(g, str, wt, px, maxW, fam) {
      g.font = font(wt, px, fam); const w = g.measureText(str).width;
      if (w > maxW && w > 0) { px *= maxW / w; g.font = font(wt, px, fam); } return px;
    }

    function load(onProgress) {
      const list = [['portrait', S.images.portrait], ['smile', S.images.smile], ...S.images.feed.map((s, i) => ['feed' + i, s])];
      let done = 0;
      list.forEach(([k, src]) => {
        const im = new Image(); im.decoding = 'async';
        const fin = ok => { if (ok) { if (k.startsWith('feed')) imgs.feed[+k.slice(4)] = im; else imgs[k] = soften(im); } done++; onProgress(done / list.length); };
        im.onload = () => fin(true); im.onerror = () => fin(false); im.src = src;
      });
    }

    // o recorte encosta nas bordas da foto original (braço e ombros cortados):
    // dissolve as laterais e a base para não aparecer linha reta
    function soften(im) {
      const c = document.createElement('canvas'), w = c.width = im.naturalWidth, h = c.height = im.naturalHeight, g = c.getContext('2d');
      g.drawImage(im, 0, 0); g.globalCompositeOperation = 'destination-out';
      const side = (x0, x1) => { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), h); };
      side(0, w * .14); side(w, w * .86);
      const gb = g.createLinearGradient(0, h, 0, h * .84); gb.addColorStop(0, 'rgba(0,0,0,1)'); gb.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gb; g.fillRect(0, h * .84, w, h * .16);
      return c;
    }

    function layout(W, H) {
      const mobile = W / H < .8;
      const cy = mobile ? H * .345 : H * .5;
      const PH = mobile ? Math.min(H * .46, W * 1.08) : Math.min(H * .7, W * .6);
      const PW = PH * .49, cx = W / 2;
      const x0 = cx - PW / 2, y0 = cy - PH / 2, b = PW * .035;
      const sx = x0 + b, sy = y0 + b, sw = PW - 2 * b, sh = PH - 2 * b;
      const cell = sw / 3, cellH = cell * 4 / 3, gy = sy + sh * .465;
      return { mobile, cx, cy, PW, PH, x0, y0, sx, sy, sw, sh, cell, cellH, gy,
        av: { x: sx + sw * .2, y: sy + sh * .17, r: sw * .115 }, U: Math.min(W, H) };
    }

    function drawCover(g, im, x, y, w, h) {
      if (!im) return; const s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
      const dw = im.naturalWidth * s, dh = im.naturalHeight * s; g.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    }
    function icon(g, name, x, y, s, col) { g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 24, s / 24); g.fillStyle = col; g.fill(ICON[name]); g.restore(); }
    function ball(g, x, y, r, col) {
      const gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(.35, col); gr.addColorStop(1, shade(col));
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
    }
    function shade(hex) { const n = parseInt(hex.slice(1), 16); const f = .62; return `rgb(${(n >> 16 & 255) * f | 0},${(n >> 8 & 255) * f | 0},${(n & 255) * f | 0})`; }
    const font = (w, px, fam = 'Inter') => `${w} ${Math.round(px)}px "${fam}", system-ui, sans-serif`;

    function draw(g, W, H, p, t, vel) {
      const L = layout(W, H), { cx, cy, PW, PH, sx, sy, sw, sh, cell, cellH, gy, av, U, mobile } = L;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = C.bg; g.fillRect(0, 0, W, H);

      // luz de fundo
      const glow = g.createRadialGradient(cx, cy + PH * .1, 0, cx, cy, Math.max(W, H) * .7);
      glow.addColorStop(0, 'rgba(139,92,246,.30)'); glow.addColorStop(.45, 'rgba(255,79,163,.08)'); glow.addColorStop(1, 'rgba(14,12,19,0)');
      g.fillStyle = glow; g.fillRect(0, 0, W, H);

      const zoom = 1 + .05 * easeInOut(range(p, .86, 1));
      g.save(); g.translate(cx, cy); g.scale(zoom, zoom); g.translate(-cx, -cy);

      const kA = easeInOut(range(p, .08, .22));      // Dani → avatar
      const kP = easeInOut(range(p, .17, .34));      // contorno do celular
      const kF = range(p, .27, .40);                 // corpo do celular
      const kC = range(p, .32, .42);                 // interface do perfil
      const kD = range(p, .53, .60) * (1 - .6 * range(p, .82, .92));
      const kS = easeOut(range(p, .80, .94));        // Dani sai da tela

      // ── A: palavra gigante vazada atrás da Dani
      const bigA = 1 - range(p, .08, .22);
      if (bigA > 0) {
        g.save(); g.globalAlpha = bigA; g.textAlign = 'center'; g.textBaseline = 'middle';
        let fs = mobile ? W * .27 : W * .19;
        const w1 = T.scene.bigWord1, w2 = T.scene.bigWord2, bx = mobile ? cx : cx + W * .16;
        g.font = font(900, fs, 'Inter Tight');
        const bw = Math.max(g.measureText(w1).width, g.measureText(w2).width), room = mobile ? W * .92 : Math.min(W * .56, bx * 1.8);
        if (bw > room) fs *= room / bw;
        g.font = font(900, fs, 'Inter Tight'); g.lineWidth = Math.max(1, U * .0022); g.strokeStyle = 'rgba(255,79,163,.42)';
        g.strokeText(w1, bx, H * (mobile ? .14 : .3)); g.strokeText(w2, bx, H * (mobile ? .3 : .3) + fs * .86);
        g.restore();
      }

      // ── Dani: posição inicial (pôster) → enquadramento do avatar
      const pim = imgs.portrait, F = S.images.portraitFace || { x: .5, y: .27, w: .34 };
      const ar = pim ? pim.height / pim.width : 1.3;
      const hH0 = mobile ? H * .6 : H * .86;
      const start = { h: hH0, x: (mobile ? cx : cx + W * .16) - hH0 / ar / 2, y: (mobile ? H * .66 : H * 1.01) - hH0 };
      const tw = (av.r * 2 * 1.05) / F.w, th = tw * ar;          // o rosto preenche o avatar
      const tgt = { h: th, x: av.x - tw * F.x, y: av.y - th * F.y };
      const cur = { h: lerp(start.h, tgt.h, kA), x: lerp(start.x, tgt.x, kA), y: lerp(start.y, tgt.y, kA) };
      const curW = cur.h / ar;

      // disco rosa atrás da Dani (vira o fundo do avatar)
      const dR = lerp(start.h * .3, av.r, kA), dX = lerp(start.x + start.h / ar * F.x, av.x, kA), dY = lerp(start.y + start.h * (F.y + .12), av.y, kA);

      // ── celular
      const x0 = L.x0, y0 = L.y0, rad = PW * .16;
      if (kF > 0) {
        g.save(); g.shadowColor = 'rgba(255,79,163,.35)'; g.shadowBlur = U * .08 * kF; g.shadowOffsetY = U * .03;
        rr(g, x0, y0, PW, PH, rad); g.fillStyle = `rgba(23,20,31,${kF})`; g.fill(); g.restore();
        rr(g, sx, sy, sw, sh, rad * .82); g.fillStyle = `rgba(11,10,16,${kF})`; g.fill();
      }
      if (kP > 0) {
        const per = 2 * (PW + PH) - (8 - 2 * Math.PI) * rad;
        g.save(); rr(g, x0, y0, PW, PH, rad); g.setLineDash([per * kP, per]); g.lineWidth = Math.max(1.5, U * .003);
        g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke(); g.restore();
      }

      // ── interface do perfil
      if (kC > 0) {
        g.save(); rr(g, sx, sy, sw, sh, rad * .82); g.clip(); g.globalAlpha = kC;
        // ilha + status
        rr(g, sx + sw * .36, sy + sh * .018, sw * .28, sh * .028, sh); g.fillStyle = '#000'; g.fill();
        g.fillStyle = 'rgba(255,255,255,.85)'; g.font = font(700, sw * .045); g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillText('9:41', sx + sw * .08, sy + sh * .033);
        g.font = font(700, sw * .052); g.fillText(cfg.brand.handle, sx + sw * .06, sy + sh * .085);
        // números do perfil
        const PF = S.profile || {};
        [[PF.posts, T.scene.posts], [PF.followers, T.scene.followers], [PF.following, T.scene.following]].forEach(([n, l], i) => { const x = sx + sw * (.47 + i * .185);
          g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = font(700, sw * .05); g.fillText(n || '', x, av.y - sh * .012);
          g.fillStyle = 'rgba(255,255,255,.75)'; fit(g, l, 400, sw * .036, sw * .18); g.fillText(l, x, av.y + sh * .02); });
        // bio (3 linhas)
        const bio = Array.isArray(T.scene.bio) ? T.scene.bio : [T.scene.bio];
        g.textAlign = 'left'; g.fillStyle = '#fff'; fit(g, bio[0] || '', 700, sw * .04, sw * .88); g.fillText(bio[0] || '', sx + sw * .06, sy + sh * .255);
        g.fillStyle = 'rgba(255,255,255,.85)';
        bio.slice(1).forEach((t, k) => { fit(g, t, 400, sw * .036, sw * .88); g.fillText(t, sx + sw * .06, sy + sh * (.281 + k * .024)); });
        // botões Seguir / Mensagem
        const by = sy + sh * .34, bh = sh * .026;
        rr(g, sx + sw * .06, by, sw * .42, bh, 6); g.fillStyle = '#4A5DF9'; g.fill();
        rr(g, sx + sw * .51, by, sw * .43, bh, 6); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill();
        g.textAlign = 'center'; g.fillStyle = '#fff';
        fit(g, T.scene.follow, 600, sw * .034, sw * .38); g.fillText(T.scene.follow, sx + sw * .27, by + bh / 2 + 1);
        fit(g, T.scene.message, 600, sw * .034, sw * .39); g.fillText(T.scene.message, sx + sw * .725, by + bh / 2 + 1);
        // destaques
        T.highlights.forEach((h, i) => {
          const hx = sx + sw * (.15 + i * .235), hy = sy + sh * .4, hr = sw * .068;
          const k = clamp(kD * 3 - i * .4);
          g.beginPath(); g.arc(hx, hy, hr, 0, 6.2832); g.fillStyle = '#1E1A28'; g.fill();
          if (k > 0) { g.save(); g.globalAlpha *= k; ball(g, hx, hy, hr * .84, [C.accent, C.accent2, C.magenta, C.accent][i]); icon(g, ['heart', 'star', 'user', 'bolt'][i], hx, hy, hr * .9, '#fff'); g.restore(); }
          g.lineWidth = Math.max(1, sw * .006); g.strokeStyle = 'rgba(255,255,255,.25)'; g.stroke();
          g.fillStyle = 'rgba(255,255,255,.7)'; fit(g, h, 500, sw * .032, sw * .23); g.textAlign = 'center'; g.fillText(h, hx, hy + hr + sh * .02);
        });
        // abas
        g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(sx, gy - sh * .03, sw, 1);
        g.fillStyle = '#fff'; g.fillRect(sx, gy - sh * .03, sw / 3, Math.max(1.5, sh * .003));
        g.restore();
      }

      // ── avatar (a mesma foto, enquadrada no círculo)
      const avA = range(p, .205, .235);
      // disco rosa
      if (dR > 0) { g.save(); g.globalAlpha = 1; const gr = g.createRadialGradient(dX - dR * .3, dY - dR * .35, dR * .05, dX, dY, dR);
        gr.addColorStop(0, '#ff86c1'); gr.addColorStop(.5, C.accent); gr.addColorStop(1, C.magenta);
        g.shadowColor = 'rgba(255,79,163,.45)'; g.shadowBlur = U * .09 * (1 - kA); g.fillStyle = gr; g.beginPath(); g.arc(dX, dY, dR, 0, 6.2832); g.fill(); g.restore(); }
      if (pim && avA < 1) { // recorte da Dani (pôster → avatar)
        g.save(); g.globalAlpha = 1 - avA; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = U * .04 * (1 - kA); g.shadowOffsetY = U * .015 * (1 - kA);
        g.drawImage(pim, cur.x, cur.y, curW, cur.h); g.restore();
      }
      if (pim && avA > 0) {
        g.save(); g.globalAlpha = avA; g.beginPath(); g.arc(av.x, av.y, av.r, 0, 6.2832); g.clip();
        g.drawImage(pim, tgt.x, tgt.y, tgt.h / ar, tgt.h); g.restore();
      }
      // anel de stories
      if (kD > 0) {
        g.save(); g.globalAlpha = kD; const cg = g.createConicGradient(t * 1.6, av.x, av.y);
        cg.addColorStop(0, C.accent); cg.addColorStop(.33, C.accent2); cg.addColorStop(.66, '#FFC2E0'); cg.addColorStop(1, C.accent);
        g.strokeStyle = cg; g.lineWidth = av.r * .16; g.beginPath(); g.arc(av.x, av.y, av.r * 1.16, 0, 6.2832); g.stroke(); g.restore();
      }

      // ── peças
      const N = pieces.length;
      pieces.forEach((pc, i) => {
        const tt = t * (1 + Math.min(3, Math.abs(vel) * 400));
        const ccx = mobile ? cx : cx + W * .16 * (1 - kA);
        const ex = mobile ? W * .46 : Math.min(W * .26, H * .55), ey = mobile ? H * .26 : H * .4;
        const a = pc.a0 + tt * pc.spd;
        let x = ccx + Math.cos(a) * ex * pc.r0 + Math.sin(tt * .7 + pc.ph) * U * .01;
        let y = (mobile ? H * .34 : cy) + Math.sin(a) * ey * pc.r0 + Math.cos(tt * .9 + pc.ph) * U * .01;
        { const fx = cur.x + curW * F.x, fy = cur.y + cur.h * F.y, fr = cur.h * .22 * (1 - kA);
          const dx = x - fx, dy = y - fy, dd = Math.hypot(dx, dy) || 1; if (dd < fr) { x = fx + dx / dd * fr; y = fy + dy / dd * fr; } }
        const kR = easeInOut(range(p, .17 + i * .003, .34 + i * .003));
        const ra = pc.ring + t * .04;
        const rx = PW * .5 + (mobile ? U * .1 : U * .075) + pc.rj * U * (mobile ? .04 : .04);
        const ry = PH * .5 + U * .02 + pc.rj * U * .05;
        x = lerp(x, cx + Math.cos(ra) * rx, kR); y = lerp(y, cy + Math.sin(ra) * ry, kR);
        let base = U * .055 * pc.size, rot = pc.rot + Math.sin(t * .6 + pc.ph) * .15 * (1 - kR) + pc.rs * t * (1 - kR) * .2;
        let alpha = 1;
        if (pc.type === 'tile') {
          const kB = easeInOut(range(p, .36 + i * .012, .47 + i * .012));
          const gx = sx + (i % 3) * cell + cell / 2, gyy = gy + Math.floor(i / 3) * cellH + cellH / 2, gap = Math.max(1, sw * .006);
          x = lerp(x, gx, kB); y = lerp(y, gyy, kB); const sz = lerp(base * 1.4, cell - gap, kB), szh = lerp(base * 1.4, cellH - gap, kB); rot = lerp(rot, 0, kB);
          const ph = range(p, .44 + i * .012, .5 + i * .012);
          g.save(); if (kB > .9) { rr(g, sx, sy, sw, sh, rad * .82); g.clip(); } g.translate(x, y); g.rotate(rot);
          if (kB >= 1) { g.beginPath(); g.rect(-sz / 2, -szh / 2, sz, szh); } else rr(g, -sz / 2, -szh / 2, sz, szh, sz * .16 * (1 - kB));
          g.fillStyle = pc.col; g.fill();
          if (ph < 1) { // "post" desenhado: barras de texto
            g.fillStyle = pc.col === C.paper ? 'rgba(14,12,19,.75)' : 'rgba(255,255,255,.9)';
            rr(g, -sz * .32, -sz * .2, sz * .64, sz * .1, sz); g.fill(); rr(g, -sz * .32, -sz * .02, sz * .44, sz * .1, sz); g.fill();
            g.fillStyle = pc.col === C.accent ? C.bg : C.accent; rr(g, -sz * .32, sz * .17, sz * .2, sz * .1, sz); g.fill();
          }
          if (ph > 0 && imgs.feed[i]) { g.save(); g.globalAlpha = ph; g.beginPath(); g.rect(-sz / 2, -szh / 2, sz, szh); g.clip(); drawCover(g, imgs.feed[i], -sz / 2, -szh / 2, sz, szh); g.restore(); }
          g.restore();
          return;
        }
        alpha = 1 - .8 * range(p, .72, .82);
        g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(rot * (1 - kR * .7));
        if (pc.type === 'label') {
          let fs = (mobile ? U * .036 : U * .024) * (1 + .12 * Math.sin(Math.PI * range(p, .38, .5)));
          fs = fit(g, pc.text, 800, fs, W * .4, 'Inter Tight'); const tw2 = g.measureText(pc.text).width;
          g.fillStyle = C.paper; g.fillRect(-tw2 / 2 - fs * .35, -fs * .7, tw2 + fs * .7, fs * 1.4);
          g.fillStyle = C.bg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(pc.text, 0, fs * .04);
        } else {
          const r = base * .55; ball(g, 0, 0, r, pc.col); icon(g, pc.icon, 0, 0, r * 1.05, pc.col === C.paper ? C.accent : '#fff');
        }
        g.restore();
      });

      // ── corações subindo do feed
      if (kD > 0) {
        hearts.forEach(h => {
          const ph = (t * .32 + h.o) % 1, c = h.c;
          const hx = sx + (c % 3) * cell + cell / 2 + h.dx * cell * .6 + Math.sin(ph * 6 + h.o * 9) * cell * .12;
          const hy = gy + Math.floor(c / 3) * cellH + cellH * .5 - ph * sh * .45;
          g.save(); g.globalAlpha = kD * Math.sin(ph * Math.PI); icon(g, 'heart', hx, hy, sw * .07 * h.s, C.accent); g.restore();
        });
      }

      // ── E: a Dani sai da tela
      if (kS > 0 && imgs.smile) {
        g.save(); rr(g, sx, sy, sw, sh, rad * .82); g.fillStyle = `rgba(14,12,19,${.55 * kS})`; g.fill();
        const sg = g.createRadialGradient(cx, sy + sh * .75, 0, cx, sy + sh * .75, sw * .9);
        sg.addColorStop(0, `rgba(255,79,163,${.55 * kS})`); sg.addColorStop(1, 'rgba(255,79,163,0)'); g.fillStyle = sg; g.fill(); g.restore();
        const sar = 1400 / 1114, hh = PH * (mobile ? 1 : 1.06), ww = hh / sar;
        const yy = lerp(sy + sh + hh * .05, sy + sh - hh, kS);
        g.save(); g.beginPath(); g.roundRect(sx, sy, sw, sh, rad * .82); g.rect(-W, -H, W * 3, H + sy + 1); g.clip();
        g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = U * .05; g.shadowOffsetY = U * .02;
        g.drawImage(imgs.smile, cx - ww / 2, yy, ww, hh); g.restore();
      }

      // ── notificações
      S.notifications.forEach((n0, j) => {
        const k = range(p, .72 + j * .045, .79 + j * .045); if (k <= 0) return;
        const n = { icon: n0.icon, text: T.notifications[j] != null ? T.notifications[j] : n0.text };
        const e = easeBack(k); let fs = mobile ? U * .034 : U * .021;
        g.save(); fs = fit(g, n.text, 600, fs, (mobile ? W * .94 : W * .34) - fs * 3.6); const tw3 = g.measureText(n.text).width;
        const w = tw3 + fs * 3.6, h = fs * 2.6;
        let x, y = sy + sh * (.1 + j * .17);
        if (mobile) x = j % 2 ? cx + PW * .52 - w : cx - PW * .52;
        else x = j % 2 ? cx + PW * .3 : cx - PW * .2;
        if (mobile) x = clamp(x, W * .03, W * .97 - w);
        g.translate(x + w * .15, y + h / 2); g.scale(e, e); g.translate(-(x + w * .15), -(y + h / 2));
        g.globalAlpha = clamp(k * 2);
        g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = fs * 1.6; g.shadowOffsetY = fs * .5;
        rr(g, x, y, w, h, h / 2); g.fillStyle = j === 3 ? C.accent : C.paper; g.fill(); g.shadowColor = 'transparent';
        ball(g, x + h / 2, y + h / 2, h * .36, j === 3 ? C.bg === '#0E0C13' ? '#2A1830' : C.bg : C.accent);
        icon(g, n.icon, x + h / 2, y + h / 2, h * .38, '#fff');
        g.fillStyle = C.bg; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(n.text, x + h * .95, y + h / 2 + fs * .04);
        g.restore();
      });

      g.restore();
    }

    return { load, draw, setText };
  }

  window.HeroScene = { create };
})();
