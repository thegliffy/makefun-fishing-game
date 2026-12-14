// Game state: the day, the purse, the tackle, and the catch log that shows what the day was worth.

function newGame() {
  return {
    day: 1,
    coins: GAMEPLAY.startCoins,
    castsLeft: GAMEPLAY.castsPerDay,
    dayTakings: 0,
    catchesToday: [],
    log: [],            // every catch ever: { speciesId, name, weight, coins, day, zone }
    records: {},        // speciesId -> best weight
    gear: { rod: 0, lure: 0, bait: 0 },
    totalCaught: 0,
    totalEscapes: 0,
  };
}

function currentWeather(state) {
  return weatherForDay(state.day);
}

function currentGearStats(state) {
  return gearStats(state.gear);
}

function addCatch(state, catchEntry) {
  state.log.push(catchEntry);
  state.catchesToday.push(catchEntry);
  state.coins += catchEntry.coins;
  state.dayTakings += catchEntry.coins;
  state.totalCaught += 1;
  const best = state.records[catchEntry.speciesId] || 0;
  const isRecord = catchEntry.weight > best;
  if (isRecord) state.records[catchEntry.speciesId] = catchEntry.weight;
  return isRecord;
}

function spendCoins(state, amount) {
  if (state.coins < amount) return false;
  state.coins -= amount;
  return true;
}

function startNextDay(state) {
  state.day += 1;
  state.castsLeft = GAMEPLAY.castsPerDay;
  state.dayTakings = 0;
  state.catchesToday = [];
}

function bestCatchToday(state) {
  let best = null;
  for (const entry of state.catchesToday) if (!best || entry.weight > best.weight) best = entry;
  return best;
}
