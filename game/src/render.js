// Drawing the dream-night: aurora ahead, moon behind, a bagang platform
// with its petromaks lantern, and the water opened like a cutaway so the
// fish below are part of the scene, not a secret.


const W = VIEW.w, H = VIEW.h, WY = VIEW.waterY;

function rodTip(state) {
  const bend = state.phase === 'charging' ? state.power * 0.5
    : state.phase === 'fighting' ? 26 + state.fight.tension * 0.45
    : state.phase === 'bite' ? 30 : 10;
  return { x: 468 + bend * 0.35, y: 252 + bend };
}

function fisherHand() { return { x: 392, y: 296 }; }

function skyGradient(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, WY);
  const deep = state.nightIndex >= 3;
  g.addColorStop(0, deep ? '#050914' : '#0a1230');
  g.addColorStop(0.55, deep ? '#0b1e3f' : '#16305e');
  g.addColorStop(1, state.nightIndex === 0 ? '#7a4a63' : '#1d4e5f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, WY);
}

function drawStars(ctx, state) {
  ctx.save();
  for (let i = 0; i < 150; i++) {
    const x = (i * 173.3) % W, y = (i * 97.7) % (WY - 60);
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(state.t * 0.7 + i * 1.7));
    ctx.globalAlpha = tw * (state.nightIndex === 0 ? 0.45 : 0.9);
    ctx.fillStyle = i % 9 === 0 ? '#ffe9b8' : '#dfeaff';
    const r = i % 11 === 0 ? 1.9 : 1.1;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function drawAurora(ctx, state) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const bands = [
    { y: 74, amp: 34, color: 'rgba(64,255,170,', a: 0.30, speed: 0.22 },
    { y: 112, amp: 44, color: 'rgba(46,196,182,', a: 0.22, speed: 0.16 },
    { y: 52, amp: 26, color: 'rgba(155,93,229,', a: 0.16, speed: 0.12 },
  ];
  for (const b of bands) {
    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath();
      for (let x = -20; x <= W + 20; x += 16) {
        const y = b.y + layer * 15
          + Math.sin(x * 0.006 + state.t * b.speed + layer) * b.amp
          + Math.sin(x * 0.017 - state.t * b.speed * 1.7) * 12;
        if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      for (let x = W + 20; x >= -20; x -= 16) {
        const y = b.y + 64 + layer * 15
          + Math.sin(x * 0.006 + state.t * b.speed + layer) * b.amp
          + Math.sin(x * 0.017 - state.t * b.speed * 1.7) * 12;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, b.y - 30, 0, b.y + 110);
      grad.addColorStop(0, b.color + (b.a * (1 - layer * 0.3)) + ')');
      grad.addColorStop(1, b.color + '0)');
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }
  // Aurora rays
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = '#7dffce';
  for (let i = 0; i < 26; i++) {
    const x = (i * 61 + Math.sin(state.t * 0.3 + i) * 18) % W;
    ctx.fillRect(x, 40 + Math.sin(i * 2.3) * 22, 3, 120 + (i % 5) * 22);
  }
  ctx.restore();
}

function drawMoon(ctx, state) {
  const x = 884, y = 96, r = 40;
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.4);
  glow.addColorStop(0, 'rgba(255,244,200,0.5)');
  glow.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 3.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#fdf6d8';
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(214,198,150,0.55)';
  [[-13, -8, 8], [12, 10, 6], [4, -20, 5], [-4, 18, 4]].forEach(([dx, dy, cr]) => {
    ctx.beginPath(); ctx.arc(x + dx, y + dy, cr, 0, 7); ctx.fill();
  });
  ctx.restore();
}

function drawShore(ctx, state) {
  ctx.save();
  // Far mountains
  ctx.fillStyle = '#10233f';
  ctx.beginPath();
  ctx.moveTo(0, WY);
  [[0, 300], [130, 218], [250, 292], [390, 196], [540, 300], [690, 226], [830, 308], [980, 240], [1120, 316], [1280, 262], [1280, WY]]
    .forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath(); ctx.fill();
  // Snow/aurora rim light
  ctx.strokeStyle = 'rgba(125,255,206,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath();
  [[130, 218], [390, 196], [690, 226], [980, 240]].forEach(([x, y]) => {
    ctx.moveTo(x - 34, y + 26); ctx.lineTo(x, y); ctx.lineTo(x + 34, y + 26);
  });
  ctx.stroke();
  // Pine shore left and right
  ctx.fillStyle = '#07182b';
  ctx.fillRect(0, WY - 26, 210, 26);
  ctx.fillRect(1080, WY - 20, 200, 20);
  for (let i = 0; i < 15; i++) {
    const x = 8 + i * 14 + (i % 3) * 4, hgt = 44 + (i % 5) * 13;
    drawPine(ctx, x, WY - 22, hgt);
  }
  for (let i = 0; i < 10; i++) drawPine(ctx, 1096 + i * 19, WY - 16, 36 + (i % 4) * 12);
  ctx.restore();
}

function drawPine(ctx, x, baseY, hgt) {
  ctx.fillStyle = '#062033';
  ctx.fillRect(x - 2, baseY - 8, 4, 8);
  for (let tier = 0; tier < 3; tier++) {
    const wdt = 22 - tier * 5, y = baseY - 6 - tier * (hgt / 3);
    ctx.beginPath();
    ctx.moveTo(x - wdt / 2, y); ctx.lineTo(x + wdt / 2, y); ctx.lineTo(x, y - hgt / 2.4);
    ctx.closePath(); ctx.fill();
  }
}

function waterGradient(ctx, state) {
  const g = ctx.createLinearGradient(0, WY, 0, H);
  g.addColorStop(0, SPOTS[state.spot].tint);
  g.addColorStop(0.35, '#082a44');
  g.addColorStop(1, '#03101f');
  ctx.fillStyle = g;
  ctx.fillRect(0, WY, W, H - WY);
}

function drawReflections(ctx, state) {
  ctx.save();
  // Moon road
  for (let i = 0; i < 34; i++) {
    const y = WY + 8 + i * 8.6;
    const wdt = 26 + i * 2.6 + Math.sin(state.t * 2 + i * 1.9) * 12;
    ctx.globalAlpha = Math.max(0.03, 0.34 - i * 0.009);
    ctx.fillStyle = '#ffeec0';
    ctx.fillRect(884 - wdt / 2 + Math.sin(state.t * 1.4 + i) * 9, y, wdt, 3);
  }
  // Aurora shimmer
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = '#40ffaa';
  for (let i = 0; i < 22; i++) {
    const x = (i * 97 + state.t * 14) % W;
    ctx.fillRect(x, WY + 14 + (i % 6) * 16, 44 + (i % 4) * 18, 3);
  }
  ctx.restore();
}

function drawUnderwater(ctx, state) {
  ctx.save();
  // Lantern light cone into the water (the bagang secret)
  const lampGlow = [0.10, 0.20, 0.34][state.lamp];
  const cone = ctx.createRadialGradient(560, WY, 10, 560, WY, 340);
  cone.addColorStop(0, `rgba(255,196,86,${lampGlow})`);
  cone.addColorStop(1, 'rgba(255,196,86,0)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(548, WY - 6); ctx.lineTo(760, H); ctx.lineTo(360, H); ctx.lineTo(572, WY - 6);
  ctx.closePath(); ctx.fill();
  // Plankton sparkles gathering in the light
  ctx.fillStyle = 'rgba(255,230,160,0.7)';
  for (let i = 0; i < 40; i++) {
    const x = 430 + ((i * 53 + state.t * (6 + i % 5)) % 280);
    const y = WY + 24 + ((i * 37) % 190) + Math.sin(state.t + i) * 5;
    ctx.globalAlpha = 0.25 + (i % 4) * 0.16;
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Seabed rocks and weed
  ctx.fillStyle = '#0a2436';
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, H - 26 - Math.abs(Math.sin(x * 0.021)) * 30);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(46,196,150,0.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 49 + (i % 3) * 9, base = H - 18 - (i % 4) * 7;
    ctx.beginPath(); ctx.moveTo(x, base);
    ctx.quadraticCurveTo(x + Math.sin(state.t * 1.3 + i) * 9, base - 34, x + Math.sin(state.t + i * 2) * 13, base - 58 - (i % 3) * 16);
    ctx.stroke();
  }
  // Ambient fish school
  for (const a of state.ambientFish) {
    drawFish(ctx, a.species, a.x, a.y, a.species.size * 0.55, a.dir > 0 ? 0 : Math.PI, 0.55);
  }
  ctx.restore();
}

function drawFish(ctx, sp, x, y, scale, angle, alpha = 1, glow = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  const L = 92 * scale, Hh = 34 * scale;
  if (glow) {
    ctx.shadowColor = sp.stripe;
    ctx.shadowBlur = 26;
  }
  if (sp.id === 'cumi') { drawSquid(ctx, sp, L, Hh); ctx.restore(); return; }
  // Tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.68, -Hh * 0.72);
  ctx.lineTo(-L * 0.60, 0);
  ctx.lineTo(-L * 0.68, Hh * 0.72);
  ctx.closePath(); ctx.fill();
  // Body
  const body = ctx.createLinearGradient(0, -Hh / 2, 0, Hh / 2);
  body.addColorStop(0, sp.color); body.addColorStop(0.62, sp.color); body.addColorStop(1, sp.belly);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-L * 0.46, 0);
  ctx.quadraticCurveTo(-L * 0.1, -Hh * 0.62, L * 0.30, -Hh * 0.34);
  ctx.quadraticCurveTo(L * 0.52, -Hh * 0.08, L * 0.52, 0);
  ctx.quadraticCurveTo(L * 0.52, Hh * 0.10, L * 0.30, Hh * 0.36);
  ctx.quadraticCurveTo(-L * 0.1, Hh * 0.62, -L * 0.46, 0);
  ctx.fill();
  // Dorsal fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.18, -Hh * 0.42);
  ctx.quadraticCurveTo(L * 0.02, -Hh * 0.95, L * 0.20, -Hh * 0.38);
  ctx.closePath(); ctx.fill();
  // Stripe / glow line
  ctx.strokeStyle = sp.stripe; ctx.lineWidth = Math.max(2, 4.5 * scale); ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-L * 0.40, Hh * 0.02);
  ctx.quadraticCurveTo(0, -Hh * 0.16, L * 0.40, -Hh * 0.02);
  ctx.stroke();
  // Scales hint
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(-L * 0.2 + i * L * 0.14, 0, Hh * 0.30, -1.1, 1.1);
    ctx.stroke();
  }
  // Pectoral fin, gill, eye, mouth
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(L * 0.08, Hh * 0.16);
  ctx.quadraticCurveTo(-L * 0.08, Hh * 0.62, L * 0.20, Hh * 0.40);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(10,20,35,0.4)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(L * 0.28, 0, Hh * 0.34, -1.2, 1.2); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(L * 0.38, -Hh * 0.14, Math.max(2.4, 4.6 * scale), 0, 7); ctx.fill();
  ctx.fillStyle = '#101828';
  ctx.beginPath(); ctx.arc(L * 0.40, -Hh * 0.14, Math.max(1.4, 2.6 * scale), 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(10,20,35,0.55)';
  ctx.beginPath(); ctx.arc(L * 0.47, Hh * 0.08, Hh * 0.12, 0.4, 2.4); ctx.stroke();
  ctx.restore();
}

function drawSquid(ctx, sp, L, Hh) {
  ctx.fillStyle = sp.color;
  ctx.beginPath();
  ctx.ellipse(-L * 0.08, 0, L * 0.46, Hh * 0.58, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = sp.belly;
  ctx.beginPath();
  ctx.ellipse(-L * 0.02, Hh * 0.2, L * 0.34, Hh * 0.3, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.5, 0); ctx.lineTo(-L * 0.78, -Hh * 0.8); ctx.lineTo(-L * 0.34, -Hh * 0.3);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-L * 0.5, 0); ctx.lineTo(-L * 0.78, Hh * 0.8); ctx.lineTo(-L * 0.34, Hh * 0.3);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = sp.color; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(L * 0.34, i * Hh * 0.14);
    ctx.quadraticCurveTo(L * 0.62, i * Hh * 0.3, L * 0.8, i * Hh * 0.42);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff3b0';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(-L * 0.3 + i * L * 0.11, Math.sin(i * 2.1) * Hh * 0.22, 2.6, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#101828';
  ctx.beginPath(); ctx.arc(L * 0.26, -Hh * 0.16, 4, 0, 7); ctx.fill();
}

function drawBagang(ctx, state) {
  ctx.save();
  const bob = Math.sin(state.t * 1.1) * 3;
  // Bamboo stilts into the water
  ctx.strokeStyle = '#5d4a2f'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  [[238, 560], [300, 600], [430, 610], [500, 566]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.moveTo(x, WY - 6 + bob); ctx.lineTo(x + (x < 370 ? -16 : 16), y); ctx.stroke();
  });
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(226, WY + 66); ctx.lineTo(516, WY + 52); ctx.stroke();
  // Lift net frame under the platform (the bagang net, waiting)
  ctx.strokeStyle = 'rgba(190,220,235,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(270, WY + 92); ctx.lineTo(492, WY + 92); ctx.lineTo(452, WY + 168); ctx.lineTo(310, WY + 168);
  ctx.closePath(); ctx.stroke();
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(270 + i * 37, WY + 92); ctx.lineTo(310 + i * 24, WY + 168); ctx.stroke();
  }
  // Platform deck
  ctx.fillStyle = '#7a5a36';
  ctx.fillRect(214, WY - 18 + bob, 316, 14);
  ctx.fillStyle = '#8f6c42';
  for (let i = 0; i < 8; i++) ctx.fillRect(218 + i * 40, WY - 18 + bob, 34, 5);
  // Hut (anjang-anjang)
  ctx.fillStyle = '#4a3620';
  ctx.fillRect(232, WY - 104 + bob, 104, 88);
  ctx.fillStyle = '#2e2114';
  ctx.beginPath();
  ctx.moveTo(218, WY - 100 + bob); ctx.lineTo(284, WY - 146 + bob); ctx.lineTo(352, WY - 100 + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(256, WY - 82 + bob, 26, 30);            // warm window
  ctx.strokeStyle = '#4a3620'; ctx.lineWidth = 3;
  ctx.strokeRect(256, WY - 82 + bob, 26, 30);
  ctx.beginPath(); ctx.moveTo(269, WY - 82 + bob); ctx.lineTo(269, WY - 52 + bob); ctx.stroke();
  // Petromaks lantern pole over the water
  ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(500, WY - 16 + bob); ctx.lineTo(560, WY - 118 + bob); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(560, WY - 118 + bob); ctx.lineTo(560, WY - 92 + bob); ctx.stroke();
  const lampR = [26, 52, 86][state.lamp];
  const glow = ctx.createRadialGradient(560, WY - 78 + bob, 4, 560, WY - 78 + bob, lampR * 2.1);
  glow.addColorStop(0, 'rgba(255,214,120,0.85)');
  glow.addColorStop(0.35, 'rgba(255,180,70,0.35)');
  glow.addColorStop(1, 'rgba(255,180,70,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(560, WY - 78 + bob, lampR * 2.1, 0, 7); ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  ctx.fillRect(548, WY - 94 + bob, 24, 8);
  ctx.fillStyle = state.lamp === 0 ? '#c98f3d' : '#ffe6a3';
  ctx.beginPath(); ctx.arc(560, WY - 78 + bob, 10, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 2;
  ctx.strokeRect(549, WY - 90 + bob, 22, 26);
  // Catch basket with tonight's fish
  ctx.fillStyle = '#9a743f';
  ctx.beginPath();
  ctx.moveTo(452, WY - 44 + bob); ctx.lineTo(500, WY - 44 + bob);
  ctx.lineTo(492, WY - 16 + bob); ctx.lineTo(460, WY - 16 + bob);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6e5227'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(454 + i * 3, WY - 36 + i * 8 + bob); ctx.lineTo(498 - i * 3, WY - 36 + i * 8 + bob); ctx.stroke();
  }
  if (state.basket.length > 0) {
    drawFish(ctx, state.basket[state.basket.length - 1].speciesId
      ? { id: 'teri', color: '#cfd8e6', belly: '#fff', fin: '#8fa3bd', stripe: '#7fd4ff' }
      : null, 476, WY - 48 + bob, 0.34, -0.5, 1);
  }
  ctx.restore();
  return bob;
}

function drawFisher(ctx, state, bob) {
  ctx.save();
  const x = 384, y = WY - 18 + bob;
  const lean = state.phase === 'fighting' ? -7 - state.fight.tension * 0.05
    : state.phase === 'charging' ? -state.power * 0.12 : 0;
  ctx.translate(x, y);
  ctx.rotate(lean * Math.PI / 180);
  // Legs seated on deck edge
  ctx.strokeStyle = '#243447'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(26, -26); ctx.lineTo(30, 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-4, -32); ctx.lineTo(16, -20); ctx.lineTo(14, 4); ctx.stroke();
  // Coat
  ctx.fillStyle = '#b5522f';
  ctx.beginPath();
  ctx.moveTo(-16, -34); ctx.quadraticCurveTo(-20, -78, 2, -88);
  ctx.quadraticCurveTo(24, -80, 20, -34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b04b';
  ctx.fillRect(-15, -44, 34, 7);
  // Head, cap, scarf
  ctx.fillStyle = '#c98a5e';
  ctx.beginPath(); ctx.arc(4, -100, 14, 0, 7); ctx.fill();
  ctx.fillStyle = '#1d4e5f';
  ctx.beginPath(); ctx.arc(4, -106, 15, Math.PI, 0); ctx.fill();
  ctx.fillRect(10, -108, 20, 5);
  ctx.fillStyle = '#f2d492';
  ctx.fillRect(-8, -90, 26, 8);
  // Arms to the rod
  ctx.strokeStyle = '#b5522f'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(10, -74); ctx.lineTo(38, -62); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -66); ctx.lineTo(26, -52); ctx.stroke();
  ctx.fillStyle = '#c98a5e';
  ctx.beginPath(); ctx.arc(40, -61, 6, 0, 7); ctx.fill();
  ctx.restore();
  // Rod
  const hand = fisherHand();
  const tip = rodTip(state);
  ctx.save();
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hand.x - 26, hand.y + 16);
  ctx.quadraticCurveTo((hand.x + tip.x) / 2, (hand.y + tip.y) / 2 - 16, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#6e5227'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hand.x - 26, hand.y + 16);
  ctx.quadraticCurveTo((hand.x + tip.x) / 2, (hand.y + tip.y) / 2 - 16, tip.x, tip.y);
  ctx.stroke();
  // Reel
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(hand.x + 2, hand.y + 8, 8, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8b04b';
  ctx.beginPath(); ctx.arc(hand.x + 2, hand.y + 8, 3.5, 0, 7); ctx.fill();
  ctx.restore();
}

function drawLineAndBobber(ctx, state) {
  const tip = rodTip(state);
  ctx.save();
  if (state.phase === 'fighting' && state.fish) {
    const f = state.fish;
    const tension = state.fight.tension;
    ctx.strokeStyle = tension > 82 ? '#ff5d5d' : tension > 58 ? '#ffd166' : 'rgba(240,248,255,0.92)';
    ctx.lineWidth = tension > 82 ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    const sag = Math.max(0, 46 - tension * 0.55);
    ctx.quadraticCurveTo((tip.x + f.x) / 2, Math.max(tip.y, f.y) + sag, f.x, f.y);
    ctx.stroke();
    drawFish(ctx, f.species, f.x, f.y, f.species.size * (0.8 + f.sizeFrac * 0.45),
      f.angle, 1, f.species.rarity === 'rare' || f.species.rarity === 'legendary');
  } else if (state.bobber) {
    const b = state.bobber;
    ctx.strokeStyle = 'rgba(240,248,255,0.85)'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, b.y) - 30, b.x, b.y);
    ctx.stroke();
    if (b.landed) {
      // Lure sinking below the bobber, fish shadow approaching
      ctx.strokeStyle = 'rgba(200,230,255,0.5)';
      ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + Math.sin(state.t * 2) * 6, b.y + 74); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(b.x + Math.sin(state.t * 2) * 6, b.y + 78, 4, 0, 7); ctx.fill();
    }
    // Bobber: red and white
    ctx.fillStyle = '#f4f4f4';
    ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(b.x, b.y, 8, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, 7); ctx.stroke();
  }
  ctx.restore();
}

function drawSurface(ctx, state) {
  ctx.save();
  ctx.strokeStyle = 'rgba(170,225,255,0.75)'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 14) {
    const y = WY + Math.sin(x * 0.045 + state.t * 2.2) * 3 + Math.sin(x * 0.013 - state.t) * 2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (const r of state.ripples) {
    ctx.globalAlpha = Math.max(0, 0.65 - r.age * 0.5);
    ctx.strokeStyle = '#bfe9ff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, WY + 4, r.age * 46, r.age * 10, 0, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function drawScene(ctx, state) {
  skyGradient(ctx, state);
  drawStars(ctx, state);
  drawAurora(ctx, state);
  drawMoon(ctx, state);
  drawShore(ctx, state);
  waterGradient(ctx, state);
  drawUnderwater(ctx, state);
  drawReflections(ctx, state);
  const bob = drawBagang(ctx, state);
  drawFisher(ctx, state, bob);
  drawLineAndBobber(ctx, state);
  drawSurface(ctx, state);
  if (state.shake > 0) {
    ctx.save();
    ctx.globalAlpha = state.shake * 0.25;
    ctx.fillStyle = '#ff5d5d';
    ctx.fillRect(0, 0, W, 6); ctx.fillRect(0, H - 6, W, 6);
    ctx.restore();
  }
}
