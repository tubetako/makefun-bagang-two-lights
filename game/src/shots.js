// Screenshot staging (?shot=1..4): real game state, posed at its best
// moments so the maker's screenshots show a complete fishing game —
// water, line, fish on the end of it, counted catch, log and shop.


function seedLog(state) {
  const rngState = state.rng;
  const add = (id, kg, value) => {
    const sp = SPECIES.find((s) => s.id === id);
    recordCatch(state, { species: sp, kg, cm: 30, value, sizeFrac: 0.6 });
  };
  add('teri', 0.12, 5); add('teri', 0.09, 4); add('teri', 0.15, 6);
  add('selar', 0.64, 11); add('selar', 0.41, 8);
  add('kerong', 1.24, 19);
  add('cumi', 0.72, 24);
  state.rng = rngState;
  state.coins = 86;
  state.earnedTonight = 132;
  state.nightIndex = 3;
}

function stageShot(state, shot) {
  seedLog(state);
  if (shot === 1) {
    // Cover: Moonback Kingfish leaping on a taut line, aurora + moon.
    state.spot = 2; state.lamp = 0; state.lure = 'spoon'; state.ownedLures.push('shrimp', 'spoon');
    state.rod = 1; state.ownedRods.push(1);
    const sp = SPECIES.find((s) => s.id === 'moon');
    state.fish = makeFishInstance(state, sp);
    state.fish.kg = 7.84; state.fish.cm = 88; state.fish.value = 168; state.fish.sizeFrac = 0.85;
    state.fish.x = 792; state.fish.y = 356; state.fish.angle = -0.62;
    state.fight = startFight(state, state.fish, 38);
    state.fight.distance = 17; state.fight.tension = 64; state.fight.stamina = 42;
    state.phase = 'fighting';
    state.message = 'The Moonback Kingfish! Keep tension in the green — let go when it runs.';
    spawnSplash(state, 792, 392, 46);
    spawnSplash(state, 730, 392, 22);
  } else if (shot === 2) {
    // The bite: bobber down, ! up, squid rising to the glow shrimp.
    state.spot = 1; state.lamp = 2; state.lure = 'shrimp'; state.ownedLures.push('shrimp');
    state.bobber = { x: 748, y: 400, vx: 0, vy: 0, landed: true };
    state.phase = 'bite';
    state.biteTimer = 0.8;
    state.message = 'The bobber plunges — HOOK IT!';
    state.ripples.push({ x: 748, age: 0.4 }, { x: 748, age: 0.9 });
    // A cumi lentera rising under the bobber is posed via ambient fish.
    state.ambientFish.push({
      species: SPECIES.find((s) => s.id === 'cumi'), x: 712, y: 500, dir: 1, speed: 0,
    });
  } else if (shot === 3) {
    // Catch card: Aurora Trout counted into the log.
    state.spot = 2; state.lamp = 0; state.lure = 'spoon'; state.ownedLures.push('shrimp', 'spoon');
    const sp = SPECIES.find((s) => s.id === 'aurora');
    const fish = makeFishInstance(state, sp);
    fish.kg = 3.46; fish.cm = 61; fish.value = 74; fish.sizeFrac = 0.8;
    recordCatch(state, fish);
    state.lastCatch = fish;
    state.phase = 'caught';
    state.message = 'Aurora Trout in the basket. Press SPACE to cast again, B to sell.';
    spawnSplash(state, 560, 392, 18);
  } else if (shot === 4) {
    // Shop: gear that changes the cast, and the night's worth.
    state.spot = 1; state.lamp = 1;
    state.phase = 'ready';
    state.overlay = 'shop';
    state.shopCursor = 6;
    state.message = 'Sell the basket, upgrade the rod, chase the Moonback.';
  }
  state.t = 7.3;
}

function spawnSplash(state, x, y, count) {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: x + (state.rng() - 0.5) * 70,
      y: y - state.rng() * 8,
      vx: (state.rng() - 0.5) * 130,
      vy: -60 - state.rng() * 190,
      r: 1.6 + state.rng() * 3.2,
      age: state.rng() * 0.25,
      life: 0.65 + state.rng() * 0.5,
      color: i % 4 === 0 ? '#ffe6a3' : '#cfeeff',
    });
  }
}
