// The fish of Reedsby Cove: original species with zones, weights, fight, value and paint.

// zone: 0 shallows, 1 middle, 2 deep. rarity: higher rolls more often.
// value: coins per kg. fight: 0..1, how hard it pulls. shape drives the drawing.
const FISH_SPECIES = [
  { id: 'darter', name: 'Silver Darter', zone: 0, minW: 0.1, maxW: 0.5, rarity: 30, fight: 0.22, value: 8, shape: 'slim', body: '#C9D6DF', belly: '#F4F8FB', fin: '#8FA6B8' },
  { id: 'coppergill', name: 'Copper Gill', zone: 0, minW: 0.2, maxW: 0.9, rarity: 24, fight: 0.34, value: 10, shape: 'round', body: '#D98E4A', belly: '#F2C48D', fin: '#8A4E22' },
  { id: 'reedperch', name: 'Reed Perch', zone: 0, minW: 0.4, maxW: 1.4, rarity: 16, fight: 0.44, value: 12, shape: 'round', body: '#8FBF6A', belly: '#DDEBB8', fin: '#4F7A37' },
  { id: 'bluerroach', name: 'Bluefin Roach', zone: 1, minW: 0.6, maxW: 2.2, rarity: 20, fight: 0.5, value: 14, shape: 'round', body: '#5B8FD9', belly: '#C7DAF6', fin: '#2F4E8A' },
  { id: 'emberbass', name: 'Ember Bass', zone: 1, minW: 0.8, maxW: 2.6, rarity: 13, fight: 0.55, value: 17, shape: 'round', body: '#D96A4A', belly: '#F4B79A', fin: '#8A3A22' },
  { id: 'pikeperch', name: 'Banded Pikeperch', zone: 1, minW: 1.0, maxW: 3.2, rarity: 14, fight: 0.62, value: 18, shape: 'slim', body: '#4FA88F', belly: '#CDEEDF', fin: '#27685A' },
  { id: 'goldenbream', name: 'Golden Bream', zone: 1, minW: 1.2, maxW: 3.6, rarity: 12, fight: 0.58, value: 20, shape: 'round', body: '#E8B84A', belly: '#FAE3AC', fin: '#A87A1E' },
  { id: 'sapphirepike', name: 'Sapphire Pike', zone: 1, minW: 2.0, maxW: 5.0, rarity: 5, fight: 0.72, value: 26, shape: 'pike', body: '#3E6EC9', belly: '#9FC0F0', fin: '#1F3E7F', rare: true },
  { id: 'carp', name: 'Bronze Carp', zone: 2, minW: 1.5, maxW: 6.0, rarity: 16, fight: 0.6, value: 16, shape: 'round', body: '#B07A3F', belly: '#E8C896', fin: '#7A4A1E' },
  { id: 'tomcat', name: 'Whiskered Tomcat', zone: 2, minW: 2.5, maxW: 9.0, rarity: 10, fight: 0.78, value: 22, shape: 'catfish', body: '#6B6F8A', belly: '#B9BCCF', fin: '#3E4158' },
  { id: 'midnight', name: 'Midnight Catfish', zone: 2, minW: 3.5, maxW: 12.0, rarity: 6, fight: 0.88, value: 28, shape: 'catfish', body: '#3A3F5C', belly: '#7C82A6', fin: '#22263E' },
  { id: 'ghostkoi', name: 'Cove Ghost Koi', zone: 2, minW: 4.0, maxW: 14.0, rarity: 2, fight: 0.92, value: 40, shape: 'koi', body: '#EDEFF7', belly: '#FFFFFF', fin: '#C9CFE8', rare: true, legendary: true },
];

// A lure tier nudges rare fish up: rarity^(1) stays flat, higher tiers flatten the curve.
function pickSpecies(rng, zone, lureTier) {
  const inZone = FISH_SPECIES.filter((s) => s.zone === zone);
  const boost = 1 + lureTier * 0.9;
  return pickWeighted(rng, inZone, (s) => (s.rare ? s.rarity * boost : s.rarity));
}

function rollWeight(rng, species, baitTier) {
  const base = randRange(rng, species.minW, species.maxW);
  const bonus = 1 + baitTier * 0.05;
  const w = base * bonus;
  return Math.min(w, species.maxW * 1.12);
}

function formatWeight(kg) {
  return kg < 1 ? `${Math.round(kg * 1000)} g` : `${kg.toFixed(1)} kg`;
}
