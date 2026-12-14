// Global tuning: canvas size, scene layout, palette, and the numbers that shape play feel.
const VIEW = { width: 1280, height: 720 };

const SCENE = {
  horizonY: 300,          // water surface line
  pierEdgeX: 260,         // where the pier deck ends over the water
  anglerX: 186,           // angler stands here on the pier
  deckY: 308,             // top of the pier deck
  rodRestTip: { x: 336, y: 204 },
  lureMinX: 480,          // closest a cast can land
  lureMaxX: 1236,         // furthest a cast can land
  buoyShallowX: 760,      // zone marker: shallows | middle
  buoyDeepX: 1010,        // zone marker: middle | deep
};

// Casting distance (0..1) picks the fishing zone.
function zoneForDistance(distance) {
  if (distance < 0.38) return 0; // shallows
  if (distance < 0.72) return 1; // middle
  return 2;                     // deep water
}

const ZONE_NAMES = ['Shallows', 'Middle Water', 'Deep Water'];

const PALETTE = {
  skyTop: '#5EC1F2',
  skyLow: '#D9F3FF',
  sun: '#FFE066',
  sunGlow: 'rgba(255,224,102,0.35)',
  farHill: '#9CC4D8',
  hill: '#7FB069',
  hillDark: '#5C8A4F',
  treeLine: '#4E7A45',
  waterTop: '#43ADE0',
  waterMid: '#1E7FB4',
  waterDeep: '#14639B',
  waterFloor: '#0F5580',
  waveHi: 'rgba(191,239,255,0.55)',
  glitter: 'rgba(255,243,176,0.5)',
  wood: '#B5804A',
  woodDark: '#8A5A2E',
  woodShade: '#6E4522',
  reed: '#5F8F3F',
  reedDark: '#46692F',
  panel: '#FFF6E0',
  panelEdge: '#6B4A2B',
  ink: '#2B3A44',
  teal: '#17A2A8',
  gold: '#FFC531',
  danger: '#E94F3D',
  good: '#3BB273',
  letterbox: '#0B3B54',
};

const FONT = "'Trebuchet MS','Segoe UI',system-ui,sans-serif";

const GAMEPLAY = {
  castsPerDay: 8,
  chargeRate: 1.05,           // power ping-pongs per second
  flightTime: 0.55,         // seconds the lure is in the air
  flightLift: 120,          // arc height in pixels at full power
  biteBaseMin: 1.4,         // seconds before the first bite, range
  biteBaseMax: 4.6,
  nibbleChance: 0.45,       // chance of a small dip before the real bite
  hookWindowBase: 0.8,      // seconds to strike after the bite
  maxBitesPerCast: 3,       // then the lure comes back empty
  reelSpeedBase: 0.115,     // distance closed per second while reeling
  fishEscapeSpeed: 0.055,   // distance gained per second while it swims out
  tensionReelDrag: 0.55,    // tension gained per second while reeling
  tensionSurgePull: 0.95,   // extra tension per second during a surge
  tensionDecay: 1.25,       // tension lost per second while slacked
  tensionSnap: 1.0,         // line snaps here
  tensionSlack: 0.06,       // below this the hook works loose
  slackThrowTime: 1.1,      // seconds of slack before the hook throws out
  exhaustBase: 0.115,       // stamina lost per second while reeling
  exhaustSurge: 0.2,        // extra stamina lost per second during a surge
  escapeDistance: 1.08,     // fish distance beyond this and it is gone
  startCoins: 40,
};
