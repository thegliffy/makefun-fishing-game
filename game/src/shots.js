// Screenshot scenes: ?shot=title|fight|catch|shop|log&seed=N plays the REAL rules
// forward with a scripted input, so every seed reproduces the same frame.

const STEP = 1 / 60;

function runShot(game, shotName) {
  const input = game.input;
  let waited = 0;

  function run(seconds) {
    const steps = Math.round(seconds * 60);
    for (let i = 0; i < steps; i += 1) { game.step(STEP); waited += STEP; }
  }

  function runUntil(predicate, maxSeconds) {
    let guard = 0;
    while (predicate() && guard < maxSeconds * 60) { game.step(STEP); guard += 1; waited += STEP; }
  }

  // A skilled autopilot: reel while tension is comfortable, give slack before it bites.
  function smartReel(keepGoing, maxSeconds) {
    let guard = 0;
    while (keepGoing() && guard < maxSeconds * 60) {
      const f = game.fish;
      input.hold = f.tension < 0.55;
      game.step(STEP);
      guard += 1;
      waited += STEP;
    }
    input.hold = false;
  }

  // One consistent day of fishing for the shop and log shots: three catches that add
  // up, and a purse that equals 40 starting coins + takings − the gear bought (rod 90
  // + bait 60). The HUD then reads 'Caught 3' and 'Takings: 183' beside the purse,
  // which leaves 73 coins — enough for the 70-coin Wobble Spinner to show a green BUY.
  function seedConsistentDay() {
    const state = game.state;
    state.day = 3;
    state.gear = { rod: 1, lure: 0, bait: 1 };
    const mult = currentGearStats(state).coinMult * currentWeather(state).coinMult;
    const seeds = [
      { id: 'reedperch', weight: 1.2 },
      { id: 'goldenbream', weight: 2.6 },
      { id: 'tomcat', weight: 3.0 },
    ];
    for (const seed of seeds) {
      const species = FISH_SPECIES.find((s) => s.id === seed.id);
      const coins = Math.max(1, Math.round(species.value * seed.weight * mult));
      const entry = {
        speciesId: species.id, species, name: species.name,
        weight: seed.weight, coins, day: state.day,
        zone: species.zone, legendary: !!species.legendary,
      };
      state.log.push(entry);
      state.catchesToday.push(entry);
      state.records[species.id] = seed.weight;
    }
    state.dayTakings = state.catchesToday.reduce((sum, e) => sum + e.coins, 0);
    state.totalCaught = state.catchesToday.length;
    state.coins = GAMEPLAY.startCoins + state.dayTakings - 150; // rod 90 + bait 60
    state.castsLeft = GAMEPLAY.castsPerDay - state.catchesToday.length;
    game.weather = currentWeather(state);
  }

  // Leave the title screen with one click.
  input.clicked = true;
  game.step(STEP);
  input.clicked = false;

  if (shotName === 'title') {
    game.mode = MODE.TITLE;
  }

  if (shotName === 'fight') {
    // A Bronze Carp on a deep line — mid-fight, tension climbing into the amber band,
    // with the bobber held clear of the two zone buoys so the line reads as one chain.
    game.forceFight('carp', 6, 0.62);
    smartReel(() => game.mode === MODE.FIGHT && game.fish && game.fish.fishDistance > 0.5, 25);
    if (game.mode === MODE.FIGHT) {
      const nearBuoy = (f) => {
        const bx = lureXForDistance(f.fishDistance);
        return Math.abs(bx - SCENE.buoyShallowX) < 70 || Math.abs(bx - SCENE.buoyDeepX) < 70;
      };
      let guard = 0;
      while (game.mode === MODE.FIGHT && game.fish && guard < 10 * 60) {
        if (game.fish.tension >= 0.5 && !nearBuoy(game.fish)) break;
        input.hold = game.fish.tension < 0.55;
        game.step(STEP); guard += 1; waited += STEP;
      }
      input.hold = false;
    }
  }

  if (shotName === 'catch') {
    game.forceFight('carp', 5.2, 0.55);
    smartReel(() => game.mode === MODE.FIGHT, 40);
    input.hold = false;
    game.cardTime = 1;
  }

  if (shotName === 'shop') {
    seedConsistentDay();
    game.openModal('shop');
  }

  if (shotName === 'log') {
    seedConsistentDay();
    game.openModal('log');
  }

  game.render();
  return { mode: game.mode, waited: Math.round(waited * 10) / 10 };
}
