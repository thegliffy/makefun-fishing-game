// The forecast: each day wears a different sky and the fish answer to it.
const WEATHERS = [
  { id: 'sunny', name: 'Sunny', biteMult: 1.0, coinMult: 1.0, tint: 'rgba(255,240,180,0.0)', cloudCover: 0.35, rain: false },
  { id: 'cloudy', name: 'Cloudy', biteMult: 1.15, coinMult: 1.0, tint: 'rgba(150,170,190,0.16)', cloudCover: 0.85, rain: false },
  { id: 'mist', name: 'Dawn Mist', biteMult: 1.25, coinMult: 1.1, tint: 'rgba(230,220,200,0.22)', cloudCover: 0.5, rain: false },
  { id: 'dusk', name: 'Golden Dusk', biteMult: 1.1, coinMult: 1.25, tint: 'rgba(255,150,70,0.2)', cloudCover: 0.4, rain: false },
  { id: 'rain', name: 'Light Rain', biteMult: 1.3, coinMult: 1.15, tint: 'rgba(90,120,160,0.24)', cloudCover: 1.0, rain: true },
];

// Day 1 is always sunny so the first screen pops; later days rotate through the forecast.
function weatherForDay(day) {
  if (day <= 1) return WEATHERS[0];
  return WEATHERS[(day - 1) % WEATHERS.length];
}
