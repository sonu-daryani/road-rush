// ---- cars ----
// Ratings are 1-5; the multipliers below are derived from them.
const CARS = [
  { name: 'Street Racer', desc: 'Balanced and easy to drive', color: '#e5322d', speed: 3, handling: 3, nitro: 3, stripe: '#ffffff' },
  { name: 'Thunder GT', desc: 'Fast on the straights, heavy in corners', color: '#f2b01e', speed: 5, handling: 2, nitro: 3, stripe: '#15181f', spoiler: true },
  { name: 'Drift King', desc: 'Light and sharp, lower top speed', color: '#2f6fdb', speed: 2, handling: 5, nitro: 3, stripe: '#ffffff', wide: true },
  { name: 'Nitro Beast', desc: 'Nitro lasts much longer', color: '#7a3fd0', speed: 3, handling: 2, nitro: 5, stripe: '#ff9f1c', scoop: true },
  { name: 'Shadow', desc: 'Quick and agile, but burns nitro fast', color: '#2b2f36', speed: 4, handling: 4, nitro: 2, stripe: '#ffb703', spoiler: true },
  // the rest unlock when your best score on any level reaches `unlock`
  { name: 'City Cab', desc: 'Nimble in traffic, middling top speed', color: '#f6c915', speed: 3, handling: 4, nitro: 3, stripe: '#15181f', taxi: true, unlock: 600 },
  { name: 'Rally Pro', desc: 'Grippy with a big nitro tank', color: '#1f9d55', speed: 3, handling: 4, nitro: 4, stripe: '#ffffff', scoop: true, unlock: 1000 },
  { name: 'Cyber Volt', desc: 'Very fast, short on nitro', color: '#18d6dc', speed: 5, handling: 3, nitro: 2, stripe: '#ff2d95', spoiler: true, glow: '#18d6dc', unlock: 1500 },
  { name: 'Gold Rush', desc: 'Strong all round, loves nitro', color: '#d4a017', speed: 4, handling: 3, nitro: 4, stripe: '#15181f', wide: true, spoiler: true, unlock: 2000 },
  { name: 'Ghost', desc: 'The best handling and speed combo', color: '#eef2f7', speed: 4, handling: 4, nitro: 4, stripe: '#2f6fdb', spoiler: true, glow: '#9ad1ff', unlock: 2500 },
];
for (const c of CARS) {
  c.sm = 1 + (c.speed - 3) * 0.04;
  c.hm = 1 + (c.handling - 3) * 0.1;
  c.nm = 1 + (c.nitro - 3) * 0.25;
}
let car = 0;
function setCar(i) {
  car = (i + CARS.length) % CARS.length;
  store.set('roadrush-car', String(car));
}
let garageFrom = 'menu';
let garageIdx = 0; // car being viewed in the garage
const carUnlocked = i => Math.max(...bests) >= (CARS[i].unlock || 0);
function browseCar(d) {
  garageIdx = (garageIdx + d + CARS.length) % CARS.length;
  if (carUnlocked(garageIdx)) setCar(garageIdx);
}
function openGarage() { garageFrom = state; garageIdx = car; state = 'garage'; }
