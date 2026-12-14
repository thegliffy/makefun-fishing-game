// Boot and game loop: the state machine that wires casting, waiting, fighting,
// catching, the shop and the days together.

const MODE = {
  TITLE: 'title', IDLE: 'idle', CHARGE: 'charge', FLY: 'fly', WAIT: 'wait',
  FIGHT: 'fight', CATCH: 'catch', DAY_END: 'day_end',
};

function createGame(canvas, { seed = 20261213, scripted = false } = {}) {
  const game = {
    canvas,
    ctx: canvas.getContext('2d'),
    state: newGame(),
    rng: makeRng(seed),
    mode: MODE.TITLE,
    time: 0,
    cast: null,
    flight: null,
    rig: null,
    fish: null,
    card: null,
    cardTime: 0,
    castDistance: 0,
    hover: null,
    modal: null,
    muted: false,
    shake: 0,
    regions: [],
    weather: currentWeather(newGame()),
    backdrops: { sky: null, shop: null },
    assetsPending: 2,
    input: scripted ? makeScriptedInput() : createInput(canvas),
  };
  game.weather = currentWeather(game.state);

  function loadBackdrop(path, key) {
    const img = new Image();
    img.onload = () => { game.backdrops[key] = img; game.assetsPending -= 1; };
    img.onerror = () => { game.assetsPending -= 1; };
    img.src = path;
  }
  loadBackdrop('./assets/panorama.jpg', 'sky');
  loadBackdrop('./assets/shopfront.jpg', 'shop');

  // --- transitions -------------------------------------------------------------

  function endCast() {
    game.rig = null;
    game.fish = null;
    game.flight = null;
    game.mode = game.state.castsLeft > 0 ? MODE.IDLE : MODE.DAY_END;
  }

  function beginFight(species, weight, distance) {
    game.fish = startFight({ species, weight, castDistance: distance, gear: currentGearStats(game.state), rng: game.rng });
    game.rig = null;
    game.mode = MODE.FIGHT;
    sfx.hookSet();
    spawnSplash(lureXForDistance(distance), SCENE_horizon, 0.8);
  }

  function landCatch() {
    const fish = game.fish;
    const gear = currentGearStats(game.state);
    const coins = Math.max(1, Math.round(fish.species.value * fish.weight * gear.coinMult * game.weather.coinMult));
    const entry = {
      speciesId: fish.species.id, species: fish.species, name: fish.species.name,
      weight: fish.weight, coins, day: game.state.day,
      zone: zoneForDistance(game.castDistance), legendary: !!fish.species.legendary,
    };
    const isRecord = addCatch(game.state, entry);
    game.card = { entry, isRecord };
    game.cardTime = 0;
    game.mode = MODE.CATCH;
    game.shake = Math.min(14, 3 + fish.weight);
    spawnSplash(lureXForDistance(0.05), SCENE_horizon, 1.4);
    sfx.catchJingle(fish.weight > fish.species.maxW * 0.8);
  }

  function buyTrack(track) {
    const next = nextTier(track, game.state.gear[track]);
    if (!next) { sfx.deny(); return; }
    if (spendCoins(game.state, next.price)) {
      game.state.gear[track] += 1;
      sfx.buy();
    } else {
      sfx.deny();
    }
  }

  // --- one fixed step ------------------------------------------------------------

  function step(dt) {
    const input = game.input;
    game.time += dt;
    game.shake = Math.max(0, game.shake - 30 * dt);
    updateParticles(dt);
    game.weather = currentWeather(game.state);

    const key = input.consumeKey();
    if (key === 'm') { game.muted = !game.muted; setMuted(game.muted); }
    if (key === 'b' && game.mode !== MODE.FIGHT && game.mode !== MODE.CHARGE && game.mode !== MODE.FLY) {
      game.modal = game.modal === 'shop' ? null : 'shop';
      return;
    }
    if (key === 'l') { game.modal = game.modal === 'log' ? null : 'log'; return; }
    if (key === 'escape') { game.modal = null; return; }

    const click = input.consumeClick();

    if (game.modal) {
      if (click) {
        for (const region of game.regions) {
          if (region.hit(input.mouseX, input.mouseY)) {
            if (region.id.startsWith('buy-')) buyTrack(region.id.slice(4));
            else if (region.id === 'close-shop' || region.id === 'close-log') game.modal = null;
            return;
          }
        }
      }
      return;
    }

    if (click && game.mode !== MODE.FIGHT) {
      for (const region of game.regions) {
        if (!region.hit(input.mouseX, input.mouseY)) continue;
        if (region.id === 'shop') { game.modal = 'shop'; return; }
        if (region.id === 'log') { game.modal = 'log'; return; }
        if (region.id === 'mute') { game.muted = !game.muted; setMuted(game.muted); return; }
      }
    }

    switch (game.mode) {
      case MODE.TITLE:
        if (click) { unlockAudio(); game.mode = MODE.IDLE; }
        break;
      case MODE.IDLE:
        if (click) { unlockAudio(); game.cast = startCharge(); game.mode = MODE.CHARGE; }
        break;
      case MODE.CHARGE:
        updateCharge(game.cast, dt);
        if (!input.hold) {
          game.flight = launch(game.cast);
          game.cast = null;
          game.state.castsLeft -= 1;
          sfx.castLaunch();
          game.mode = MODE.FLY;
        }
        break;
      case MODE.FLY: {
        const landed = updateFlight(game.flight, dt);
        if (landed) {
          game.castDistance = game.flight.distance;
          spawnSplash(game.flight.targetX, SCENE_horizon, 0.6 + game.flight.power * 0.6);
          sfx.splash();
          game.rig = startWait(game.rng, currentGearStats(game.state), game.weather);
          game.mode = MODE.WAIT;
        }
        break;
      }
      case MODE.WAIT: {
        const strike = click;
        const event = updateWait(game.rig, dt, strike);
        if (Math.random() < 0.02) spawnRipple(lureXForDistance(game.castDistance), SCENE_horizon, 22);
        if (event === 'nibble') { sfx.nibble(); spawnRipple(lureXForDistance(game.castDistance), SCENE_horizon, 26); }
        if (event === 'bite') sfx.bite();
        if (event === 'hooked') {
          const zone = zoneForDistance(game.castDistance);
          const gear = currentGearStats(game.state);
          const species = pickSpecies(game.rng, zone, gear.lureTier);
          const weight = rollWeight(game.rng, species, gear.baitTier);
          beginFight(species, weight, game.castDistance);
        }
        if (event === 'missed-all') {
          spawnFloater(lureXForDistance(game.castDistance), SCENE_horizon - 40, 'nothing biting…', '#EAF6FF');
          sfx.escape();
          endCast();
        }
        break;
      }
      case MODE.FIGHT: {
        const event = updateFight(game.fish, dt, input.hold);
        if (input.hold && game.fish.stamina > 0) {
          game.fish.reelTick -= dt;
          if (game.fish.reelTick <= 0) { sfx.reelTick(); game.fish.reelTick = 0.16; }
        }
        if (Math.random() < (game.fish.surging ? 0.25 : 0.05)) {
          spawnRipple(lureXForDistance(game.fish.fishDistance) + game.fish.jitterX, SCENE_horizon, 30);
        }
        if (event === 'snapped') { sfx.snap(); spawnFloater(lureXForDistance(game.fish.fishDistance), SCENE_horizon - 50, 'SNAP! line broke', '#FFB3A7'); game.state.totalEscapes += 1; endCast(); }
        if (event === 'escaped') { sfx.escape(); spawnFloater(lureXForDistance(game.fish.fishDistance), SCENE_horizon - 50, 'it got away…', '#EAF6FF'); game.state.totalEscapes += 1; endCast(); }
        if (event === 'landed') landCatch();
        break;
      }
      case MODE.CATCH:
        game.cardTime += dt;
        if (click && game.cardTime > 0.45) endCast();
        break;
      case MODE.DAY_END:
        if (click) {
          const onButton = game.regions.some((r) => r.id === 'next-day' && r.hit(input.mouseX, input.mouseY));
          if (onButton || game.regions.length === 0) {
            startNextDay(game.state);
            game.weather = currentWeather(game.state);
            game.mode = MODE.IDLE;
            spawnFloater(640, 240, `Day ${game.state.day}: ${game.weather.name}`, '#FFF6E0', 26);
          }
        }
        break;
      default:
        break;
    }
  }

  // --- render ----------------------------------------------------------------------

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const cw = canvas.clientWidth || VIEW.width;
    const ch = canvas.clientHeight || VIEW.height;
    const w = Math.round(cw * dpr);
    const h = Math.round(ch * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const scale = Math.min(cw / VIEW.width, ch / VIEW.height);
    return { dpr, cw, ch, scale, ox: (cw - VIEW.width * scale) / 2, oy: (ch - VIEW.height * scale) / 2 };
  }

  function render() {
    const view = resize();
    const ctx = game.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.letterbox;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const shakeX = game.shake > 0 ? (Math.random() - 0.5) * game.shake : 0;
    const shakeY = game.shake > 0 ? (Math.random() - 0.5) * game.shake : 0;
    ctx.setTransform(view.scale * view.dpr, 0, 0, view.scale * view.dpr, (view.ox + shakeX) * view.dpr, (view.oy + shakeY) * view.dpr);

    drawSky(ctx, game.time, game.weather, game.backdrops.sky);
    drawGulls(ctx, game.time);
    drawWater(ctx, game.time);
    drawShoreProps(ctx, game.time);
    drawBuoys(ctx, game.time, !game.modal);
    drawBoat(ctx, game.time);
    drawPier(ctx);
    drawSceneRig(ctx);
    drawParticles(ctx);
    drawWeatherMood(ctx, game.time, game.weather);

    game.regions = drawHud(ctx, game, game.hover);
    if (game.mode === MODE.CHARGE) {
      drawPowerMeter(ctx, game.cast.power);
      const distance = 0.12 + 0.88 * game.cast.power;
      drawZoneHint(ctx, lureXForDistance(distance), ZONE_NAMES[zoneForDistance(distance)]);
    }
    if (game.mode === MODE.FIGHT) drawFightBars(ctx, game.fish);
    if (game.mode === MODE.WAIT && game.rig && game.rig.biting) {
      drawBiteAlert(ctx, lureXForDistance(game.castDistance), SCENE_horizon, game.time);
    }
    drawHint(ctx, hintFor());

    if (game.mode === MODE.TITLE) drawTitle(ctx, game.time);
    if (game.mode === MODE.CATCH) drawCatchCard(ctx, game.card);
    if (game.mode === MODE.DAY_END) game.regions = game.regions.concat(drawDayEnd(ctx, game.state, game.hover));
    if (game.modal === 'shop') game.regions = game.regions.concat(drawShop(ctx, game.state, game.hover, game.backdrops.shop));
    if (game.modal === 'log') game.regions = game.regions.concat(drawLog(ctx, game.state, game.hover));

    updateHover();
  }

  function drawSceneRig(ctx) {
    const pose = game.mode === MODE.CHARGE ? 'charge'
      : game.mode === MODE.FIGHT ? 'fight'
        : game.mode === MODE.CATCH ? 'celebrate' : 'idle';
    const tension = game.mode === MODE.FIGHT ? Math.min(1, game.fish.tension) : 0;
    const power = game.mode === MODE.CHARGE ? game.cast.power : 0;
    drawAngler(ctx, pose, game.time, power);
    const tip = drawRod(ctx, pose, tension, power);

    if (game.mode === MODE.FLY) {
      drawLine(ctx, tip.tipX, tip.tipY, game.flight.x, game.flight.y, 0.15);
      drawBobber(ctx, game.flight.x, game.flight.y, 0, game.time * 6);
    } else if (game.mode === MODE.WAIT) {
      const x = lureXForDistance(game.castDistance);
      drawLine(ctx, tip.tipX, tip.tipY, x, SCENE_horizon + game.rig.dip, 0.1);
      drawBobber(ctx, x, SCENE_horizon, game.rig.dip, Math.sin(game.time * 2) * 0.06);
    } else if (game.mode === MODE.FIGHT) {
      const fish = game.fish;
      const x = lureXForDistance(fish.fishDistance) + fish.jitterX;
      drawFightFish(ctx, fish, lureXForDistance(fish.fishDistance), game.time);
      drawLine(ctx, tip.tipX, tip.tipY, x, SCENE_horizon - 2, tension);
      drawBobber(ctx, x, SCENE_horizon, 6 + fish.jitterY * 0.3, fish.jitterX * 0.02);
    } else {
      const bx = tip.tipX + 130;
      const by = tip.tipY + 92;
      drawLine(ctx, tip.tipX, tip.tipY, bx, by, 0);
      drawBobber(ctx, bx, by, 0, Math.sin(game.time * 1.4) * 0.08);
    }
  }

  function hintFor() {
    switch (game.mode) {
      case MODE.TITLE: return '';
      case MODE.IDLE: return game.state.castsLeft > 0 ? 'Hold click to charge a cast — aim for the buoys' : '';
      case MODE.CHARGE: return 'release over the zone you want';
      case MODE.FLY: return '';
      case MODE.WAIT: return game.rig && game.rig.biting ? 'STRIKE! click now!' : 'wait for the bobber to dive…';
      case MODE.FIGHT: return ''; // the fight panel already carries its helper text
      case MODE.CATCH: return '';
      case MODE.DAY_END: return '';
      default: return '';
    }
  }

  function updateHover() {
    const input = game.input;
    let next = null;
    for (const region of game.regions) {
      if (region.hit(input.mouseX, input.mouseY)) { next = region.id; break; }
    }
    game.hover = next;
    canvas.style.cursor = next ? 'pointer' : (game.mode === MODE.IDLE || game.mode === MODE.WAIT || game.mode === MODE.TITLE || game.mode === MODE.CATCH || game.mode === MODE.DAY_END) ? 'crosshair' : 'default';
  }

  // --- loop --------------------------------------------------------------------------

  let raf = 0;
  let last = 0;
  let acc = 0;
  const STEP = 1 / 60;
  function frame(now) {
    if (!last) last = now;
    acc += Math.min(0.25, (now - last) / 1000);
    last = now;
    while (acc >= STEP) { step(STEP); acc -= STEP; }
    render();
    raf = requestAnimationFrame(frame);
  }

  game.step = step;
  game.render = render;
  game.start = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
  game.stop = () => cancelAnimationFrame(raf);
  game.forceFight = (speciesId, weight, distance) => {
    const species = FISH_SPECIES.find((s) => s.id === speciesId) || FISH_SPECIES[0];
    game.castDistance = distance;
    beginFight(species, weight, distance);
  };
  game.openModal = (name) => { game.modal = name; };
  game.finishCastToIdle = () => { game.mode = MODE.IDLE; };
  return game;
}

const SCENE_horizon = SCENE.horizonY;

// --- browser boot ---------------------------------------------------------------
if (typeof document !== 'undefined') {
  const params = new URLSearchParams(location.search);
  const canvas = document.getElementById('game');
  if (canvas) {
    const shot = params.get('shot');
    const seedParam = Number.parseInt(params.get('seed') || '', 10);
    const game = createGame(canvas, {
      seed: Number.isFinite(seedParam) ? seedParam : 20261213,
      scripted: !!shot,
    });
    if (shot) {
      // shots.js is loaded as a plain script after this one; settle waits for
      // the painted backdrops, then hands the run to the scripted autopilot.
      const settle = () => {
        if (game.assetsPending > 0 && performance.now() < 5000) setTimeout(settle, 80);
        else runShot(game, shot);
      };
      setTimeout(settle, 0);
    } else {
      game.start();
    }
  }
}
