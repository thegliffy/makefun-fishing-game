// Screenshot scenes: ?shot=title|fight|catch|shop&seed=N plays the REAL rules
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

  // Leave the title screen with one click.
  input.clicked = true;
  game.step(STEP);
  input.clicked = false;

  if (shotName === 'title') {
    game.mode = MODE.TITLE;
  }

  if (shotName === 'fight') {
    // A Golden Bream on a deep line — mid-fight, tension climbing into the amber band,
    // with the bobber held clear of the two zone buoys so the line reads as one chain.
    game.forceFight('goldenbream', 2.8, 0.62);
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
    game.state.coins = 214;
    game.state.gear = { rod: 1, lure: 0, bait: 1 };
    game.state.day = 3;
    game.openModal('shop');
  }

  game.render();
  return { mode: game.mode, waited: Math.round(waited * 10) / 10 };
}
