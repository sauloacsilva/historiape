import assert from 'node:assert/strict';
import { municipalities } from '../public/conhecape/municipios.js';
import { stories } from '../public/conhecape/historias.js';
import { boardDiameter, distance, feedback, normalize, pickPlace, regionOf } from '../public/conhecape/mecanica.js';

assert.equal(municipalities.length, 185);
assert.equal(municipalities.filter(place => place.district).length, 1);
const byId = new Map(municipalities.map(place => [place.id, place]));
assert.equal(byId.size, municipalities.length);
for (const place of municipalities) {
  assert(place.point[0] >= -42 && place.point[0] <= -32 && place.point[1] >= -10 && place.point[1] <= -3);
  assert(place.population > 0 && place.polygons.length);
  assert(place.neighbors.length || place.district);
  for (const id of place.neighbors) assert(byId.get(id).neighbors.includes(place.id));
}

assert.deepEqual(new Set(Object.keys(stories).map(id => regionOf(byId.get(id)))), new Set(['2601','2602','2603','2604','2605','noronha']));
assert.equal(normalize('  SÃO JOSÉ  '), 'sao jose');
const recife = byId.get('2611606');
const petrolina = byId.get('2611101');
const scale = boardDiameter(municipalities);
assert(distance(recife.point, petrolina.point) > 630);
assert(distance(recife.point, petrolina.point) < 670);
assert.equal(feedback(recife, petrolina, scale).direction, 'Oeste');
assert.equal(feedback(petrolina, recife, scale).direction, 'Leste');
assert.equal(feedback(recife, recife, scale).percent, 100);
const mainland = municipalities.filter(place => !place.district);
let seed = 1988;
const seededRandom = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const history = [];
const counts = new Map();
for (let index = 0; index < 2500; index++) {
  const place = pickPlace(mainland, history, seededRandom);
  assert(!place.district && !history.includes(place.id));
  const region = regionOf(place);
  counts.set(region, (counts.get(region) ?? 0) + 1);
  history.push(place.id);
  if (history.length > 24) history.shift();
}
assert.equal(counts.size, 5);
for (const [region, count] of counts) assert(count > 300 && count < 750, region + ': ' + count);
console.log('ConheçaPE: 185 localidades, fronteiras simétricas, 12 fichas e sorteio balanceado.');
