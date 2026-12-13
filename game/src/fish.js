// Which fish bites, and how it fights once hooked.
// Reading the water matters: spot, lamp brightness, lure and night phase
// all move the odds. Dimming the bagang lamp (the old Bugis technique of
// putting lanterns out one by one) concentrates the rare, shy fish.


function speciesWeights(state) {
  return SPECIES.map((sp) => {
    if (!sp.spots.includes(state.spot)) return 0;
    let w = { common: 46, uncommon: 22, rare: 9, legendary: 2.2 }[sp.rarity];
    if (sp.lure === state.lure) w *= 2.6; else w *= 0.45;
    // Bright lamp: small fish crowd in fast. Dim lamp: shy giants approach.
    if (state.lamp === 2) w *= sp.rarity === 'common' ? 1.7 : 0.35;
    if (state.lamp === 1) w *= sp.rarity === 'uncommon' || sp.rarity === 'rare' ? 1.8 : 0.8;
    if (state.lamp === 0) w *= sp.rarity === 'rare' ? 3.2 : sp.rarity === 'legendary' ? 6 : 0.35;
    // Deep night is when the dream fish feed.
    if (state.nightIndex >= 3 && (sp.rarity === 'rare' || sp.rarity === 'legendary')) w *= 1.8;
    return w;
  });
}

function rollSpecies(state) {
  const weights = speciesWeights(state);
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = state.rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

function makeFishInstance(state, species) {
  const kg = range(state.rng, species.kg[0], species.kg[1]);
  const sizeFrac = (kg - species.kg[0]) / Math.max(0.001, species.kg[1] - species.kg[0]);
  const value = Math.max(1, Math.round(species.price * (0.55 + sizeFrac * 1.15)));
  return {
    species,
    kg: Math.round(kg * 100) / 100,
    cm: Math.round(9 + species.size * 34 * (0.7 + sizeFrac * 0.6)),
    value,
    sizeFrac,
    x: 0, y: 0, vx: 0, vy: 0, angle: 0, leap: 0,
  };
}

// Seconds until the next bite: bright lamp and late night bite faster.
function biteDelay(state) {
  const lampFactor = [1.7, 1.15, 0.7][state.lamp];
  const base = range(state.rng, 1.6, 4.2);
  return base * lampFactor / nightPhase(state).bite;
}

function startFight(state, fish, castDistance) {
  return {
    distance: Math.max(26, castDistance),   // metres of line out
    maxDistance: Math.max(26, castDistance),
    tension: 18,
    stamina: 55 + fish.species.fight * 55 + fish.sizeFrac * 30,
    surge: 0,            // seconds of surge remaining (fish runs)
    surgeTimer: range(state.rng, 1.2, 2.6),
    surgeWarn: 0,        // telegraph before a surge: stop reeling!
    strain: 0,           // time spent in the red
    reelClick: 0,
  };
}

// One tick of the fight. holding = player reels. Returns 'caught'|'snapped'|'escaped'|null.
function tickFight(state, dt, holding, rodPowerValue) {
  const f = state.fight, fish = state.fish;
  const strength = fish.species.fight * (0.75 + fish.sizeFrac * 0.6);

  if (f.surgeWarn > 0) {
    f.surgeWarn -= dt;
    if (f.surgeWarn <= 0) { f.surge = range(state.rng, 0.7, 1.3); }
  } else if (f.surge > 0) {
    f.surge -= dt;
  } else {
    f.surgeTimer -= dt;
    if (f.surgeTimer <= 0) {
      f.surgeWarn = 0.55;                       // the line sings: let go!
      f.surgeTimer = range(state.rng, 1.6, 3.2) / strength;
    }
  }

  const surging = f.surge > 0;
  if (holding) {
    const gain = (surging ? 2.2 : 5.2) * rodPowerValue;
    f.distance -= gain * dt * (f.stamina > 25 ? 0.75 : 1.25);
    f.tension += (surging ? 46 : 17) * strength * dt / rodPowerValue;
    f.stamina -= 7.5 * dt;
    f.reelClick -= dt;
  } else {
    f.tension -= 34 * dt;
    f.distance += (surging ? 6.5 : 1.1) * strength * dt;
    f.stamina -= 1.6 * dt;                      // even resting, it tires a little
  }
  if (surging && !holding) f.tension += 9 * strength * dt;

  f.tension = Math.max(0, Math.min(112, f.tension));
  f.stamina = Math.max(0, f.stamina);
  f.distance = Math.min(f.maxDistance + 14, f.distance);

  if (f.tension > 92) f.strain += dt; else f.strain = Math.max(0, f.strain - dt * 1.5);
  if (f.strain > 0.85 || f.tension >= 112) return 'snapped';
  if (f.distance >= f.maxDistance + 13.5) return 'escaped';
  if (f.distance <= 2.5) return 'caught';
  return null;
}
