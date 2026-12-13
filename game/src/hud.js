// Interface that stays out of the water: top bar, tonight's log on the
// right, one clear instruction at the bottom, catch card and shop.


const HUD_W = VIEW.w, HUD_H = VIEW.h;
const LAMP_NAMES = ['DIM', 'LOW', 'BRIGHT'];

function hudButtons(state) {
  const btns = [];
  SPOTS.forEach((s, i) => btns.push({ id: 'spot' + i, x: 18 + i * 168, y: HUD_H - 52, w: 158, h: 38, label: `${i + 1} ${s.name}` }));
  btns.push({ id: 'lamp', x: 530, y: HUD_H - 52, w: 150, h: 38, label: `L Lamp: ${LAMP_NAMES[state.lamp]}` });
  btns.push({ id: 'shop', x: 692, y: HUD_H - 52, w: 120, h: 38, label: 'B Shop / Sell' });
  btns.push({ id: 'help', x: 824, y: HUD_H - 52, w: 96, h: 38, label: 'H Help' });
  return btns;
}

function panel(ctx, x, y, w, h, alpha = 0.82) {
  ctx.save();
  ctx.fillStyle = `rgba(6,18,34,${alpha})`;
  ctx.strokeStyle = 'rgba(125,211,252,0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function text(ctx, str, x, y, size, color = '#eaf6ff', weight = '600', align = 'left') {
  ctx.save();
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 4;
  ctx.fillText(str, x, y);
  ctx.restore();
}

function drawTopBar(ctx, state) {
  panel(ctx, 14, 12, 800, 58, 0.78);
  text(ctx, 'BAGANG OF TWO LIGHTS', 30, 38, 21, '#ffe6a3', '800');
  text(ctx, 'aurora ahead · moon behind', 30, 60, 13, '#9fd8ef', '500');
  const phase = nightPhase(state);
  text(ctx, `${phase.clock} ${phase.name}`, 330, 38, 18, '#eaf6ff', '700');
  text(ctx, `${SPOTS[state.spot].name} · ${SPOTS[state.spot].depth}`, 330, 60, 13, '#9fd8ef', '500');
  text(ctx, `🪙 ${state.coins}`, 560, 38, 19, '#ffd166', '800');
  text(ctx, `goal ${state.goalCoins} tonight`, 560, 60, 12, '#9fd8ef', '500');
  text(ctx, `🎣 ${state.catchCount} caught`, 660, 38, 17, '#a7ff83', '800');
  text(ctx, `basket ${basketValue(state)}c`, 660, 60, 12, '#9fd8ef', '500');
}

function drawLogPanel(ctx, state) {
  const x = HUD_W - 262, y = 12, w = 248, h = 406;
  panel(ctx, x, y, w, h, 0.84);
  text(ctx, "TONIGHT'S LOG", x + 16, y + 30, 17, '#ffe6a3', '800');
  text(ctx, 'what the day was worth', x + 16, y + 50, 12, '#9fd8ef', '500');
  let rowY = y + 76;
  for (const row of logRows(state)) {
    const caught = row.count > 0;
    drawFish(ctx, row.species, x + 34, rowY - 6, 0.42, 0, caught ? 1 : 0.28,
      caught && row.species.rarity === 'legendary');
    text(ctx, row.species.name, x + 72, rowY - 8, 13.5, caught ? '#eaf6ff' : '#6f87a0', '700');
    text(ctx, caught ? `×${row.count}  best ${row.bestKg.toFixed(2)} kg` : 'not yet — ' + row.species.rarity,
      x + 72, rowY + 9, 11.5, caught ? '#a7ff83' : '#5d748c', '500');
    rowY += 42;
  }
  ctx.save();
  ctx.strokeStyle = 'rgba(125,211,252,0.35)';
  ctx.beginPath(); ctx.moveTo(x + 14, rowY - 8); ctx.lineTo(x + w - 14, rowY - 8); ctx.stroke();
  ctx.restore();
  text(ctx, `Basket: ${state.basket.length} fish = ${basketValue(state)} coins`, x + 16, rowY + 16, 13, '#ffd166', '700');
  text(ctx, `Earned tonight: ${state.earnedTonight} / ${state.goalCoins}`, x + 16, rowY + 36, 13, '#eaf6ff', '600');
  // Goal bar
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x + 16, rowY + 44, w - 32, 9, 5); ctx.fill();
  ctx.fillStyle = '#40ffaa';
  const frac = Math.min(1, state.earnedTonight / state.goalCoins);
  if (frac > 0) { ctx.beginPath(); ctx.roundRect(x + 16, rowY + 44, (w - 32) * frac, 9, 5); ctx.fill(); }
  ctx.restore();
}

function drawBottomBar(ctx, state) {
  // Instruction ribbon
  panel(ctx, 14, HUD_H - 104, 906, 42, 0.78);
  text(ctx, state.message, 30, HUD_H - 77, 16.5, '#ffffff', '650');
  for (const b of hudButtons(state)) {
    const active = (b.id === 'spot' + state.spot) || (b.id === 'lamp' && state.lamp < 2);
    ctx.save();
    ctx.fillStyle = active ? 'rgba(32,110,90,0.92)' : 'rgba(10,32,54,0.88)';
    ctx.strokeStyle = active ? '#40ffaa' : 'rgba(125,211,252,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 10); ctx.fill(); ctx.stroke();
    ctx.restore();
    text(ctx, b.label, b.x + b.w / 2, b.y + 24, 13.5, '#eaf6ff', '700', 'center');
  }
  text(ctx, `${RODS[state.rod].name} · ${lureName(state)}`, HUD_W - 18, HUD_H - 24, 13, '#9fd8ef', '600', 'right');
}

function drawPowerMeter(ctx, state) {
  if (state.phase !== 'charging') return;
  const x = 560, y = 150, w = 300, h = 22;
  panel(ctx, x - 14, y - 34, w + 28, 74, 0.85);
  text(ctx, 'CAST POWER — release to throw', x + w / 2, y - 12, 14, '#ffe6a3', '800', 'center');
  ctx.save();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#40ffaa'); grad.addColorStop(0.65, '#ffd166'); grad.addColorStop(1, '#ff5d5d');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, w * state.power / 100, h, 8); ctx.fill();
  ctx.restore();
  const dist = Math.round(12 + state.power * 0.42);
  text(ctx, `${dist} m`, x + w / 2, y + 17, 14, '#062033', '800', 'center');
}

function drawFightHud(ctx, state) {
  if (state.phase !== 'fighting') return;
  const f = state.fight;
  const x = 420, y = 138, w = 430;
  panel(ctx, x - 16, y - 40, w + 32, 134, 0.86);
  const sp = state.fish.species;
  text(ctx, `${sp.name} on the line!`, x + w / 2, y - 14, 19, '#ffffff', '800', 'center');
  // Tension bar with green sweet zone
  text(ctx, 'TENSION', x, y + 14, 12, '#9fd8ef', '700');
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x + 78, y, w - 78, 18, 7); ctx.fill();
  ctx.fillStyle = 'rgba(64,255,170,0.35)';
  ctx.fillRect(x + 78 + (w - 78) * 0.32, y, (w - 78) * 0.34, 18);
  ctx.fillStyle = f.tension > 82 ? '#ff5d5d' : f.tension > 58 ? '#ffd166' : '#40ffaa';
  ctx.beginPath(); ctx.roundRect(x + 78, y, (w - 78) * Math.min(1, f.tension / 100), 18, 7); ctx.fill();
  ctx.restore();
  // Distance + stamina
  text(ctx, 'LINE OUT', x, y + 42, 12, '#9fd8ef', '700');
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x + 78, y + 28, w - 78, 14, 6); ctx.fill();
  ctx.fillStyle = '#7fd4ff';
  ctx.beginPath(); ctx.roundRect(x + 78, y + 28, (w - 78) * Math.min(1, f.distance / (f.maxDistance + 14)), 14, 6); ctx.fill();
  ctx.restore();
  text(ctx, `${f.distance.toFixed(0)} m · fish stamina ${Math.round(f.stamina)}%`, x + w / 2, y + 64, 13, '#eaf6ff', '600', 'center');
  if (f.surgeWarn > 0) {
    // The line sings a half-second before the run: the readable telegraph.
    text(ctx, '⚠ IT WILL RUN — LET GO!', x + w / 2, y + 88, 17, '#ffd166', '800', 'center');
  } else if (f.surge > 0) {
    text(ctx, 'IT RUNS! Hold only if tension is low…', x + w / 2, y + 88, 13, '#ffb3b3', '700', 'center');
  } else {
    text(ctx, 'Hold to reel · keep tension in the green', x + w / 2, y + 88, 12.5, '#9fd8ef', '600', 'center');
  }
}

function drawBiteCue(ctx, state) {
  if (state.phase !== 'bite' || !state.bobber) return;
  const b = state.bobber;
  const bounce = Math.abs(Math.sin(state.t * 14)) * 10;
  ctx.save();
  ctx.fillStyle = '#ffd166';
  ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(b.x, b.y - 58 - bounce, 24, 0, 7); ctx.fill(); ctx.stroke();
  ctx.restore();
  text(ctx, '!', b.x, b.y - 46 - bounce, 34, '#5c3800', '900', 'center');
  text(ctx, 'HOOK IT!  SPACE / CLICK', b.x, b.y - 96 - bounce, 16, '#ffffff', '800', 'center');
}

function drawCatchCard(ctx, state) {
  if (state.phase !== 'caught' || !state.lastCatch) return;
  const fish = state.lastCatch, sp = fish.species;
  const x = 330, y = 128, w = 520, h = 300;
  panel(ctx, x, y, w, h, 0.92);
  const rarityColor = { common: '#9fd8ef', uncommon: '#a7ff83', rare: '#c39bff', legendary: '#ffd166' }[sp.rarity];
  text(ctx, sp.rarity.toUpperCase() + ' CATCH!', x + w / 2, y + 40, 17, rarityColor, '800', 'center');
  text(ctx, sp.name, x + w / 2, y + 76, 34, '#ffffff', '900', 'center');
  text(ctx, sp.latin, x + w / 2, y + 100, 15, '#9fd8ef', '500', 'center');
  drawFish(ctx, sp, x + w / 2, y + 168, sp.size * 1.55, -0.06, 1, sp.rarity !== 'common');
  text(ctx, `${fish.kg.toFixed(2)} kg · ${fish.cm} cm · worth ${fish.value} coins`, x + w / 2, y + 232, 18, '#ffd166', '800', 'center');
  text(ctx, `Catch #${state.catchCount} tonight — added to the log.`, x + w / 2, y + 258, 14.5, '#a7ff83', '700', 'center');
  text(ctx, sp.note, x + w / 2, y + 282, 13.5, '#cfe8f7', '500', 'center');
}

function shopRows(state) {
  const rows = [];
  LURES.forEach((l, i) => rows.push({
    id: 'lure:' + l.id, kind: 'lure', item: l,
    label: `${l.name}`, hint: l.hint,
    right: state.lure === l.id ? 'IN USE' : state.ownedLures.includes(l.id) ? 'use it' : `${l.price} coins`,
  }));
  RODS.forEach((r, i) => rows.push({
    id: 'rod:' + i, kind: 'rod', item: r, index: i,
    label: r.name, hint: r.hint,
    right: state.rod === i ? 'IN HAND' : state.ownedRods.includes(i) ? 'use it' : `${r.price} coins`,
  }));
  rows.push({ id: 'sell', kind: 'sell', label: `Sell basket (${state.basket.length} fish)`,
    hint: 'The shore buyer pays cash, no questions.', right: `${basketValue(state)} coins` });
  return rows;
}

function drawShop(ctx, state) {
  if (state.overlay !== 'shop') return;
  ctx.save();
  ctx.fillStyle = 'rgba(2,8,18,0.55)'; ctx.fillRect(0, 0, HUD_W, HUD_H);
  ctx.restore();
  const x = 300, y = 76, w = 560, h = 548;
  panel(ctx, x, y, w, h, 0.96);
  text(ctx, 'SHORE SHOP — what the night was worth', x + w / 2, y + 42, 20, '#ffe6a3', '800', 'center');
  text(ctx, `You have 🪙 ${state.coins} · earned tonight ${state.earnedTonight} / ${state.goalCoins}`, x + w / 2, y + 68, 14.5, '#eaf6ff', '600', 'center');
  let rowY = y + 92;
  shopRows(state).forEach((row, i) => {
    const selected = state.shopCursor === i;
    ctx.save();
    ctx.fillStyle = selected ? 'rgba(32,110,90,0.85)' : 'rgba(255,255,255,0.06)';
    ctx.strokeStyle = selected ? '#40ffaa' : 'rgba(125,211,252,0.3)';
    ctx.beginPath(); ctx.roundRect(x + 24, rowY, w - 48, 52, 10); ctx.fill(); ctx.stroke();
    ctx.restore();
    text(ctx, `${i + 1}. ${row.label}`, x + 42, rowY + 23, 16, '#ffffff', '750');
    text(ctx, row.hint, x + 42, rowY + 42, 12, '#9fd8ef', '500');
    text(ctx, row.right, x + w - 42, rowY + 32, 15, '#ffd166', '800', 'right');
    rowY += 58;
  });
  text(ctx, '↑↓ choose · ENTER buy/use · B or ESC close', x + w / 2, y + h - 18, 13, '#9fd8ef', '600', 'center');
}

function drawHelp(ctx, state) {
  if (state.overlay !== 'help') return;
  ctx.save();
  ctx.fillStyle = 'rgba(2,8,18,0.55)'; ctx.fillRect(0, 0, HUD_W, HUD_H);
  ctx.restore();
  const x = 270, y = 92, w = 640, h = 500;
  panel(ctx, x, y, w, h, 0.96);
  text(ctx, 'HOW TO FISH THE BAGANG', x + w / 2, y + 44, 21, '#ffe6a3', '800', 'center');
  const lines = [
    'Grandfather fished a bagang: a bamboo platform, a petromaks',
    'lantern a metre over dark water, and patience. Tonight the',
    'platform dreams itself under a northern sky — aurora ahead,',
    'moon behind, two lights and you between them.',
    '',
    'HOLD SPACE / mouse — charge the cast, release to throw.',
    'Watch the bobber. Small dips are nibbles. When ! appears,',
    'press SPACE / click at once to hook.',
    'HOLD to reel. Keep TENSION in the green. When the line',
    'sings ⚠ the fish is about to run — LET GO or it snaps.',
    '',
    '1/2/3 — move between spots. Depth and species change.',
    'L — dim the lantern, the old bagang way: bright gathers',
    'teri fast; dim coaxes rare, shy fish out of the deep.',
    'B — shop: lures, rods, and selling your basket.',
    'M — sound on/off. Earn 300 coins before dawn.',
  ];
  lines.forEach((line, i) => text(ctx, line, x + 44, y + 84 + i * 24, 15.5, '#eaf6ff', '550'));
  text(ctx, 'H or ESC to close', x + w / 2, y + h - 20, 13, '#9fd8ef', '600', 'center');
}

function drawSummary(ctx, state) {
  if (state.phase !== 'summary') return;
  ctx.save();
  ctx.fillStyle = 'rgba(2,8,18,0.5)'; ctx.fillRect(0, 0, HUD_W, HUD_H);
  ctx.restore();
  const x = 340, y = 140, w = 520, h = 360;
  panel(ctx, x, y, w, h, 0.96);
  text(ctx, state.won ? '🌅 DAWN — THE NIGHT PAID' : '🌅 DAWN — THE LANTERN FADES', x + w / 2, y + 52, 23, '#ffe6a3', '900', 'center');
  text(ctx, `Caught ${state.catchCount} fish · earned ${state.earnedTonight} of ${state.goalCoins} coins`, x + w / 2, y + 94, 17, '#ffffff', '700', 'center');
  if (state.bestCatch) {
    text(ctx, `Best: ${state.bestCatch.species.name}, ${state.bestCatch.kg.toFixed(2)} kg (${state.bestCatch.value}c)`, x + w / 2, y + 126, 15.5, '#a7ff83', '650', 'center');
    drawFish(ctx, state.bestCatch.species, x + w / 2, y + 196, state.bestCatch.species.size * 1.4, -0.05, 1, true);
  }
  text(ctx, state.won ? 'Grandfather would nod. Aurora ahead, moon behind.'
    : 'The fish keep their secrets. Tomorrow, dim the lamp lower.', x + w / 2, y + 282, 15, '#cfe8f7', '550', 'center');
  text(ctx, 'Press ENTER for another night (log & gear kept)', x + w / 2, y + 322, 15, '#ffd166', '800', 'center');
}

function drawHud(ctx, state) {
  drawTopBar(ctx, state);
  drawLogPanel(ctx, state);
  drawBottomBar(ctx, state);
  drawPowerMeter(ctx, state);
  drawFightHud(ctx, state);
  drawBiteCue(ctx, state);
  drawCatchCard(ctx, state);
  drawShop(ctx, state);
  drawHelp(ctx, state);
  drawSummary(ctx, state);
}
