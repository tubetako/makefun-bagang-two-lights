// Bagang of Two Lights — game loop and rules.
// Cast, read the bobber, hook on the !, then fight the fish with tension:
// hold to reel, let go when it runs. Dim the bagang lantern to trade fast
// small fish for rare shy ones. Earn 300 coins before dawn.


const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w;
canvas.height = VIEW.h;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261213;
const state = createState(seed);
state.shopCursor = 0;

for (let i = 0; i < 9; i++) {
  state.ambientFish.push({
    species: SPECIES[i % 4],
    x: 120 + state.rng() * 980,
    y: VIEW.waterY + 70 + state.rng() * 190,
    dir: state.rng() > 0.5 ? 1 : -1,
    speed: 14 + state.rng() * 26,
  });
}

const shot = Number(params.get('shot')) || 0;
if (shot >= 1 && shot <= 4) stageShot(state, shot);

let pendingSpecies = null;
let caughtTimer = 0;

function beginCharge() {
  if (state.overlay || state.phase === 'summary') return;
  if (state.phase === 'ready' || state.phase === 'caught') {
    state.phase = 'charging';
    state.power = 0;
    state.powerDir = 1;
    say(state, 'Charging… release to cast. Farther water, deeper fish.', 2);
  } else if (state.phase === 'bite') {
    hookFish();
  }
}

function releaseCast() {
  if (state.phase !== 'charging') return;
  const tip = rodTip(state);
  const power = state.power;
  state.phase = 'casting';
  state.bobber = {
    x: tip.x, y: tip.y,
    vx: 190 + power * 5.4,
    vy: -(235 + power * 2.5),
    landed: false,
    castDistance: 12 + power * 0.42,
  };
  sfx.cast();
  say(state, 'The lure flies over moon-road water…', 2.5);
}

function landBobber() {
  const b = state.bobber;
  b.landed = true;
  b.y = VIEW.waterY + 2;
  state.phase = 'waiting';
  state.waitTimer = biteDelay(state);
  state.nibbles = 0;
  pendingSpecies = rollSpecies(state);
  state.ripples.push({ x: b.x, age: 0 });
  spawnSplash(state, b.x, VIEW.waterY, 12);
  sfx.plop();
  const lampHint = ['The dim lamp keeps secrets. Something shy may come.',
    'Low lamp: the good fish gather under the net-light.',
    'Bright lamp: teri crowd in, quick and silver.'][state.lamp];
  say(state, lampHint, 4);
  advanceNight();
}

function advanceNight() {
  state.castsThisPhase += 1;
  if (state.castsThisPhase >= 4 && state.nightIndex < NIGHT_PHASES.length - 1) {
    state.castsThisPhase = 0;
    state.nightIndex += 1;
    say(state, `${NIGHT_PHASES[state.nightIndex].clock} — ${NIGHT_PHASES[state.nightIndex].name}. The water changes.`, 4);
  }
}

function hookFish() {
  const species = pendingSpecies ?? rollSpecies(state);
  state.fish = makeFishInstance(state, species);
  state.fish.x = state.bobber.x;
  state.fish.y = VIEW.waterY + 66;
  state.fight = startFight(state, state.fish, state.bobber.castDistance ?? 30);
  state.phase = 'fighting';
  state.bobber = null;
  spawnSplash(state, state.fish.x, VIEW.waterY, 30);
  sfx.hook(); sfx.splash();
  say(state, `${species.name} hooked! HOLD to reel — let go when the line sings ⚠`, 5);
}

function finishFight(result) {
  const fish = state.fish;
  if (result === 'caught') {
    recordCatch(state, fish);
    state.lastCatch = fish;
    state.phase = 'caught';
    caughtTimer = 0;
    spawnSplash(state, 520, VIEW.waterY, 36);
    sfx.caught();
    say(state, `${fish.species.name} in the basket — catch #${state.catchCount}. SPACE to cast, B to sell.`, 6);
  } else {
    state.phase = 'ready';
    state.shake = result === 'snapped' ? 1 : 0.4;
    if (result === 'snapped') { sfx.snap(); say(state, 'SNAP! The line parts like a sigh. Ease off in the red.', 5); }
    else say(state, 'It slips the hook and is gone into green dark.', 5);
  }
  state.fish = null;
  state.fight = null;
  pendingSpecies = null;
}

function chooseSpot(i) {
  if (state.phase === 'fighting' || state.phase === 'casting') return;
  state.spot = i;
  say(state, `${SPOTS[i].name} (${SPOTS[i].depth}) — ${SPOTS[i].hint}`, 4);
}

function cycleLamp() {
  state.lamp = (state.lamp + 2) % 3;   // bright -> low -> dim -> bright
  const names = ['DIM — rare fish dare to approach, bites come slow.',
    'LOW — the bagang way: lanterns out one by one, fish concentrate.',
    'BRIGHT — teri and selar crowd the light, fast bites.'];
  say(state, 'Lamp ' + names[state.lamp], 4);
}

function shopAction(row) {
  if (!row) return;
  if (row.kind === 'sell') {
    const value = basketValue(state);
    if (value <= 0) { say(state, 'The basket is empty. Catch something first.', 3); return; }
    sellBasket(state);
    sfx.coin();
    say(state, `Sold for ${value} coins. Earned tonight: ${state.earnedTonight}/${state.goalCoins}.`, 4);
    return;
  }
  if (row.kind === 'lure') {
    const lure = row.item;
    if (!state.ownedLures.includes(lure.id)) {
      if (state.coins < lure.price) { say(state, `Need ${lure.price} coins for ${lure.name}.`, 3); return; }
      state.coins -= lure.price;
      state.ownedLures.push(lure.id);
      sfx.buy();
    }
    state.lure = lure.id;
    say(state, `${lure.name} tied on. ${lure.hint}`, 4);
  }
  if (row.kind === 'rod') {
    const rod = row.item;
    if (!state.ownedRods.includes(row.index)) {
      if (state.coins < rod.price) { say(state, `Need ${rod.price} coins for ${rod.name}.`, 3); return; }
      state.coins -= rod.price;
      state.ownedRods.push(row.index);
      sfx.buy();
    }
    state.rod = row.index;
    say(state, `${rod.name} in hand. ${rod.hint}`, 4);
  }
}

function newNight() {
  const keep = {
    log: state.log, coins: state.coins, lure: state.lure, ownedLures: state.ownedLures,
    rod: state.rod, ownedRods: state.ownedRods, catchCount: state.catchCount,
  };
  Object.assign(state, createState(seed + state.catchCount * 7 + 1), keep);
  state.shopCursor = 0;
  say(state, 'Another night. Aurora ahead, moon behind. Hold SPACE to cast.', 5);
}

const input = createInput(canvas, {
  onPress() { beginCharge(); },
  onRelease() { releaseCast(); },
  onClick(x, y) {
    if (state.overlay === 'shop') {
      const rows = shopRows(state);
      for (let i = 0; i < rows.length; i++) {
        const rowY = 76 + 92 + i * 58;
        if (x >= 324 && x <= 836 && y >= rowY && y <= rowY + 52) {
          state.shopCursor = i;
          shopAction(rows[i]);
          return true;
        }
      }
      return true;
    }
    for (const b of hudButtons(state)) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        if (b.id.startsWith('spot')) chooseSpot(Number(b.id.slice(4)));
        else if (b.id === 'lamp') cycleLamp();
        else if (b.id === 'shop') state.overlay = 'shop';
        else if (b.id === 'help') state.overlay = 'help';
        return true;
      }
    }
    return false;
  },
  onKey(code) {
    if (code === 'Digit1') chooseSpot(0);
    else if (code === 'Digit2') chooseSpot(1);
    else if (code === 'Digit3') chooseSpot(2);
    else if (code === 'KeyL') cycleLamp();
    else if (code === 'KeyM') { setMuted(!isMuted()); say(state, isMuted() ? 'Sound off.' : 'Sound on.', 2); }
    else if (code === 'KeyB') state.overlay = state.overlay === 'shop' ? null : 'shop';
    else if (code === 'KeyH') state.overlay = state.overlay === 'help' ? null : 'help';
    else if (code === 'Escape') state.overlay = null;
    else if (code === 'ArrowUp' && state.overlay === 'shop') {
      state.shopCursor = Math.max(0, state.shopCursor - 1);
    } else if (code === 'ArrowDown' && state.overlay === 'shop') {
      state.shopCursor = Math.min(shopRows(state).length - 1, state.shopCursor + 1);
    } else if (code === 'Enter') {
      if (state.overlay === 'shop') shopAction(shopRows(state)[state.shopCursor]);
      else if (state.phase === 'summary') newNight();
      else if (state.phase === 'caught') { state.phase = 'ready'; }
    }
  },
});

function update(dt) {
  state.t += dt;
  if (state.messageTimer > 0) state.messageTimer -= dt;
  state.shake = Math.max(0, state.shake - dt * 2);
  for (const r of state.ripples) r.age += dt;
  state.ripples = state.ripples.filter((r) => r.age < 1.6);
  for (const p of state.particles) {
    p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
  }
  state.particles = state.particles.filter((p) => p.age < p.life);
  for (const a of state.ambientFish) {
    if (a.speed === 0) continue;
    a.x += a.dir * a.speed * dt;
    a.y += Math.sin(state.t * 1.6 + a.x * 0.02) * 9 * dt;
    if (a.x > 1010) a.dir = -1;
    if (a.x < 90) a.dir = 1;
  }
  if (state.overlay) return;

  if (state.phase === 'charging') {
    state.power += state.powerDir * dt * 115;
    if (state.power >= 100) { state.power = 100; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  } else if (state.phase === 'casting' && state.bobber) {
    const b = state.bobber;
    b.vy += 640 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y >= VIEW.waterY && b.vy > 0) landBobber();
  } else if (state.phase === 'waiting' && state.bobber) {
    state.waitTimer -= dt;
    state.bobber.y = VIEW.waterY + 2 + Math.sin(state.t * 2.6) * 2.5;
    // Nibbles telegraph the real bite.
    if (state.waitTimer < 1.1 && state.nibbles === 0) {
      state.nibbles = 1; sfx.nibble();
      state.ripples.push({ x: state.bobber.x, age: 0.15 });
      say(state, 'A nibble… wait for the plunge.', 2);
    }
    if (state.waitTimer <= 0) {
      state.phase = 'bite';
      state.biteTimer = pendingSpecies?.rarity === 'legendary' ? 0.75 : 1.05;
      state.bobber.y = VIEW.waterY + 12;
      state.ripples.push({ x: state.bobber.x, age: 0 });
      spawnSplash(state, state.bobber.x, VIEW.waterY, 16);
      sfx.bite();
      say(state, 'HOOK IT! Press SPACE or click NOW!', 1.2);
    }
  } else if (state.phase === 'bite') {
    state.biteTimer -= dt;
    if (state.bobber) state.bobber.y = VIEW.waterY + 10 + Math.sin(state.t * 16) * 3;
    if (state.biteTimer <= 0) {
      state.phase = 'ready';
      state.bobber = null;
      pendingSpecies = null;
      say(state, 'Too slow — it tasted the lure and left. Cast again.', 4);
    }
  } else if (state.phase === 'fighting' && state.fish) {
    const result = tickFight(state, dt, input.holding, rodPower(state));
    const f = state.fish, fight = state.fight;
    // Fish position follows line-out distance; it leaps when close and strong.
    const targetX = 520 + fight.distance * 11.5;
    f.x += (targetX - f.x) * Math.min(1, dt * 3.2);
    const leapCycle = Math.sin(state.t * 2.1);
    const nearSurface = fight.distance < 24 && fight.stamina > 18;
    f.y = nearSurface && leapCycle > 0.55
      ? VIEW.waterY - 26 - (leapCycle - 0.55) * 90
      : VIEW.waterY + 58 + Math.sin(state.t * 3.1) * 16 + fight.distance * 1.1;
    f.angle = Math.sin(state.t * 5.2) * 0.34 - 0.12 + (fight.surge > 0 ? 0.3 : 0);
    if (nearSurface && leapCycle > 0.92 && state.rng() > 0.6) {
      spawnSplash(state, f.x, VIEW.waterY, 10);
      sfx.splash();
    }
    if (input.holding && fight.reelClick <= 0) { sfx.reel(); fight.reelClick = 0.09; }
    if (result) finishFight(result);
  } else if (state.phase === 'caught') {
    caughtTimer += dt;
    if (caughtTimer > 9) state.phase = 'ready';
  }

  // Dawn ends the night after the last phase has had its casts.
  if (state.nightIndex >= NIGHT_PHASES.length - 1 && state.castsThisPhase >= 4
      && (state.phase === 'ready' || state.phase === 'caught')) {
    if (basketValue(state) > 0) sellBasket(state);
    state.phase = 'summary';
    state.overlay = null;
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  else { state.t += dt * 0.12; }   // staged shots stay posed, water still breathes
  ctx.save();
  if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake * 7, (Math.random() - 0.5) * state.shake * 5);
  drawScene(ctx, state);
  ctx.restore();
  drawHud(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
