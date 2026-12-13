// Game state: one night on the bagang, from dusk to before dawn.


function createState(seed) {
  return {
    rng: makeRng(seed),
    seed,
    t: 0,
    phase: 'ready',          // ready | charging | casting | waiting | bite | fighting | caught | summary
    overlay: null,           // null | 'shop' | 'help'
    spot: 0,
    lamp: 2,                 // 2 bright, 1 low, 0 dim — bagang dimming concentrates rare fish
    nightIndex: 0,           // index into NIGHT_PHASES, advances every few casts
    castsThisPhase: 0,
    coins: 20,
    earnedTonight: 0,
    lure: 'bread',
    ownedLures: ['bread'],
    rod: 0,
    ownedRods: [0],
    log: {},                 // speciesId -> { count, bestKg, totalValue }
    basket: [],              // unsold catches { speciesId, kg, value }
    catchCount: 0,
    bestCatch: null,
    power: 0,
    powerDir: 1,
    bobber: null,            // { x, y, vx, vy, landed }
    waitTimer: 0,
    biteTimer: 0,
    nibbles: 0,
    fish: null,              // hooked fish instance
    fight: null,             // { distance, tension, stamina, surge, surgeTimer, strain }
    lastCatch: null,
    message: 'Hold SPACE or mouse to cast. Aurora ahead, moon behind.',
    messageTimer: 0,
    particles: [],
    ripples: [],
    ambientFish: [],
    shake: 0,
    goalCoins: GOAL_COINS,
    won: false,
  };
}

function nightPhase(state) { return NIGHT_PHASES[Math.min(state.nightIndex, NIGHT_PHASES.length - 1)]; }
function rodPower(state) { return RODS[state.rod].power; }
function lureName(state) { return LURES.find((l) => l.id === state.lure).name; }

function basketValue(state) {
  return state.basket.reduce((sum, c) => sum + c.value, 0);
}

function logRows(state) {
  return SPECIES.map((sp) => ({
    species: sp,
    count: state.log[sp.id]?.count ?? 0,
    bestKg: state.log[sp.id]?.bestKg ?? 0,
  }));
}

function recordCatch(state, fish) {
  const entry = state.log[fish.species.id] ?? { count: 0, bestKg: 0, totalValue: 0 };
  entry.count += 1;
  entry.bestKg = Math.max(entry.bestKg, fish.kg);
  entry.totalValue += fish.value;
  state.log[fish.species.id] = entry;
  state.basket.push({ speciesId: fish.species.id, kg: fish.kg, value: fish.value });
  state.catchCount += 1;
  if (!state.bestCatch || fish.value > state.bestCatch.value) state.bestCatch = fish;
}

function sellBasket(state) {
  const value = basketValue(state);
  state.coins += value;
  state.earnedTonight += value;
  state.basket = [];
  if (state.earnedTonight >= state.goalCoins) state.won = true;
  return value;
}

function say(state, text, seconds = 4) {
  state.message = text;
  state.messageTimer = seconds;
}
