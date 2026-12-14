// The tackle shop: three upgrade tracks (rod, lure, bait) and the stat effects they grant.
const GEAR_TRACKS = {
  rod: {
    label: 'Rod',
    tiers: [
      { name: 'Bamboo Rod', price: 0, blurb: 'Honest and bendy.' },
      { name: 'Graphite Rod', price: 90, blurb: 'Reels faster, stronger line.' },
      { name: 'Comet Rod', price: 260, blurb: 'Whip-quick reel, wide strike window.' },
    ],
  },
  lure: {
    label: 'Lure',
    tiers: [
      { name: 'Feather Lure', price: 0, blurb: 'Floats like a mayfly.' },
      { name: 'Wobble Spinner', price: 70, blurb: 'Faster bites, bolder fish.' },
      { name: 'Glowfly Lure', price: 220, blurb: 'Fish it finds rare fish.' },
    ],
  },
  bait: {
    label: 'Bait',
    tiers: [
      { name: 'Garden Worm', price: 0, blurb: 'Classic. Works.' },
      { name: 'Plump Shrimp', price: 60, blurb: '+25% coins, heavier fish.' },
      { name: 'Golden Grub', price: 200, blurb: '+60% coins, prizes bite.' },
    ],
  },
};

// Bundle the current tier levels into the numbers the fishing sim reads.
function gearStats(levels) {
  const rod = levels.rod;
  const lure = levels.lure;
  const bait = levels.bait;
  return {
    reelMult: [1, 1.35, 1.7][rod],
    tensionDragMult: [1, 0.88, 0.76][rod],
    hookWindow: [0.8, 1.0, 1.2][rod],
    biteTimeMult: [1, 0.8, 0.65][lure],
    lureTier: lure,
    coinMult: [1, 1.25, 1.6][bait],
    baitTier: bait,
  };
}

// What the shop lists next for one track, or null when maxed.
function nextTier(track, level) {
  return level + 1 < GEAR_TRACKS[track].tiers.length ? GEAR_TRACKS[track].tiers[level + 1] : null;
}
