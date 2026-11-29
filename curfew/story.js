// Timeline (seconds, absolute; the channel voice starts at 1.0 s). Word timings: words.json; phrases: subs.json.
export const DUR = 59.5;
export const SHOTS = [
  { id: 'open', a: 0, b: 7.6, set: 'street' },     // dusk street, the bell of St Martin's; you at your door
  { id: 'word', a: 7.6, b: 12.5, set: 'shop' },    // the hearth: CURFEW = couvre-feu
  { id: 'rake', a: 12.5, b: 22.4, set: 'shop' },   // you rake the ashes over the embers; a city of timber
  { id: 'tavern', a: 22.4, b: 29.0, set: 'street' },// the tavern bolts its door; half a mark
  { id: 'gates', a: 29.0, b: 34.8, set: 'street' }, // the city gate shuts
  { id: 'watch', a: 34.8, b: 46.4, set: 'street' }, // the watch with a lantern; the Tun on Cornhill
  { id: 'stay', a: 46.4, b: 50.0, set: 'shop' },   // you stay in, in the dark
  { id: 'end', a: 50.0, b: 59.5, set: 'shop' },    // an ordinary life; title
];
export const T = {
  cardIn: .6, bell: 2.9, stops: 5.1,
  curfew: 8.8, cover: 10.9,
  rake: 13.2, embers: 14.6, flame: 15.5, timber: 17.5, burns: 21.3,
  tavern: 22.9, bolts: 23.3, fine: 27.2,
  gates: 29.8, shut: 30.3, in: 31.2, out: 32.8,
  found: 35.6, watch: 38.6, tun: 40.9, cornhill: 41.4, walkers: 44.8,
  stay: 47.1, dark: 49.0,
  ordinary: 51.3, title: 54.3,
};
export const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
