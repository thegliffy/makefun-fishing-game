// The water end of the game: bite schedule, strike window, and the tension fight on the line.

// --- Waiting for a bite -------------------------------------------------------

function startWait(rng, gear, weather) {
  const rig = {
    phase: 'waiting',
    rng,
    gear,
    weather,
    biteTimer: randRange(rng, GAMEPLAY.biteBaseMin, GAMEPLAY.biteBaseMax) * gear.biteTimeMult / weather.biteMult,
    nibblesLeft: rng() < GAMEPLAY.nibbleChance ? 1 + Math.floor(rng() * 2) : 0,
    bitesUsed: 0,
    dip: 0,          // visual: how far the bobber is pulled under this frame
    dipTimer: 0,
    biting: false,
    biteWindow: 0,
    time: 0,
  };
  return rig;
}

// One waiting tick. Returns an event string or null; mutates the rig.
function updateWait(rig, dt, strikePressed) {
  rig.time += dt;
  if (rig.dipTimer > 0) rig.dipTimer -= dt;

  if (rig.biting) {
    rig.biteWindow -= dt;
    rig.dip = 14 + Math.sin(rig.time * 30) * 3;
    if (strikePressed) return 'hooked';
    if (rig.biteWindow <= 0) {
      rig.biting = false;
      rig.bitesUsed += 1;
      if (rig.bitesUsed >= GAMEPLAY.maxBitesPerCast) return 'missed-all';
      rig.biteTimer = randRange(rig.rng, 1.2, 3.0) * rig.gear.biteTimeMult;
    }
    return null;
  }

  rig.biteTimer -= dt;
  rig.dip = Math.sin(rig.time * 2.2) * 2 + (rig.dipTimer > 0 ? Math.sin(rig.dipTimer * 40) * 5 : 0);
  if (rig.biteTimer > 0) return null;

  if (rig.nibblesLeft > 0) {
    rig.nibblesLeft -= 1;
    rig.dipTimer = 0.28;
    rig.biteTimer = randRange(rig.rng, 0.6, 1.4) * rig.gear.biteTimeMult;
    return 'nibble';
  }
  rig.biting = true;
  rig.biteWindow = rig.gear.hookWindow;
  return 'bite';
}

// --- The fight ----------------------------------------------------------------

// A fish on the line: stamina pool from fight strength and weight; the angler trades
// tension against distance, surges against slack.
function startFight({ species, weight, castDistance, gear, rng }) {
  const rnd = rng || Math.random;
  const weightNorm = Math.min(1, weight / species.maxW);
  const pool = 0.8 + species.fight * 1.2 + weightNorm * 0.6;
  return {
    phase: 'fight',
    species,
    weight,
    gear,
    rng: rnd,
    tension: 0.22,
    stamina: 1,
    staminaPool: pool,
    fishDistance: castDistance,
    time: 0,
    surging: false,
    surgeTimer: randRange(rnd, 0.5, 1.4),
    surgeLength: 0,
    slackTime: 0,
    jitterX: 0,
    jitterY: 0,
    reelTick: 0,
  };
}

// One fight tick while `holding` says whether the angler is reeling.
// Returns null, 'snapped', 'escaped' or 'landed'.
function updateFight(fish, dt, holding) {
  fish.time += dt;

  fish.surgeTimer -= dt;
  if (fish.surging) {
    fish.surgeLength -= dt;
    if (fish.surgeLength <= 0) {
      fish.surging = false;
      fish.surgeTimer = randRange(fish.rng, 0.7, 1.8) * (1.6 - fish.species.fight);
    }
  } else if (fish.surgeTimer <= 0 && fish.stamina > 0.08) {
    fish.surging = true;
    fish.surgeLength = randRange(fish.rng, 0.6, 1.5) * (0.6 + fish.species.fight);
  }

  const fight = fish.species.fight;
  const alive = fish.stamina > 0 ? 1 : 0.25;
  // An exhausted fish still comes to hand — at half reel power — so a tired fish is
  // winnable instead of a dead state that only drifts away. No new rng calls here.
  const reelPower = fish.stamina > 0 ? 1 : 0.5;

  if (holding) {
    fish.fishDistance -= GAMEPLAY.reelSpeedBase * fish.gear.reelMult * reelPower * dt;
    fish.tension += GAMEPLAY.tensionReelDrag * fish.gear.tensionDragMult * (1 + fight * 0.8) * reelPower * dt;
    fish.stamina -= GAMEPLAY.exhaustBase * (1 + fight * 0.5) * fish.gear.reelMult * reelPower * dt;
    fish.reelTick -= dt;
  } else {
    fish.tension -= GAMEPLAY.tensionDecay * dt;
    if (!fish.surging) fish.fishDistance += 0.012 * dt;
  }

  if (fish.surging) {
    fish.tension += GAMEPLAY.tensionSurgePull * (0.5 + fight) * alive * dt;
    fish.fishDistance += GAMEPLAY.fishEscapeSpeed * (0.5 + fight) * alive * dt;
    fish.stamina -= GAMEPLAY.exhaustSurge * 0.5 * dt;
  }

  fish.tension = Math.max(0, fish.tension);
  fish.stamina = Math.max(0, fish.stamina);

  if (fish.tension < GAMEPLAY.tensionSlack) {
    fish.slackTime += dt;
    if (fish.slackTime > GAMEPLAY.slackThrowTime) return 'escaped';
  } else {
    fish.slackTime = 0;
  }

  fish.jitterX = Math.sin(fish.time * (fish.surging ? 26 : 7)) * (fish.surging ? 9 : 3);
  fish.jitterY = Math.cos(fish.time * (fish.surging ? 21 : 5)) * (fish.surging ? 5 : 2);

  if (fish.tension >= GAMEPLAY.tensionSnap) return 'snapped';
  if (fish.fishDistance > GAMEPLAY.escapeDistance) return 'escaped';
  if (fish.fishDistance <= 0.02) return 'landed';
  return null;
}

// Where the bobber sits for a given distance (0 landed .. 1 far cast).
function lureXForDistance(distance) {
  return SCENE.lureMinX + (SCENE.lureMaxX - SCENE.lureMinX) * Math.max(0, Math.min(1, distance));
}
