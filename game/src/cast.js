// The cast: hold to charge a ping-pong power meter, release to send the lure flying.

function startCharge() {
  return { phase: 'charge', power: 0, dir: 1, t: 0 };
}

function updateCharge(cast, dt) {
  cast.t += dt;
  cast.power += cast.dir * GAMEPLAY.chargeRate * dt;
  if (cast.power >= 1) { cast.power = 1; cast.dir = -1; }
  if (cast.power <= 0) { cast.power = 0; cast.dir = 1; }
}

// Release: the lure arcs from the rod tip out to the distance the power bought.
function launch(cast) {
  const distance = 0.12 + 0.88 * cast.power;
  const targetX = SCENE.lureMinX + (SCENE.lureMaxX - SCENE.lureMinX) * distance;
  return {
    phase: 'fly',
    power: cast.power,
    distance,
    targetX,
    x: SCENE.rodRestTip.x,
    y: SCENE.rodRestTip.y,
    t: 0,
  };
}

// Parabola from rod tip to the water; returns true on the frame it lands.
function updateFlight(flight, dt) {
  flight.t += dt;
  const t = Math.min(1, flight.t / GAMEPLAY.flightTime);
  const fromX = SCENE.rodRestTip.x;
  const fromY = SCENE.rodRestTip.y;
  flight.x = fromX + (flight.targetX - fromX) * t;
  flight.y = fromY + (SCENE.horizonY - fromY) * t - Math.sin(Math.PI * t) * GAMEPLAY.flightLift * (0.4 + flight.power * 0.6);
  return t >= 1;
}
