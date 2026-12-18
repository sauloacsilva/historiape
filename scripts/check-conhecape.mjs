import { markerFor, markerThemes } from '../public/conhecape/marcadores.js';
import { editorialProfiles } from '../public/conhecape/perfis-editoriais.js';
import { cultureSurvey } from '../public/conhecape/cultura-munic.js';
import { heritage } from '../public/conhecape/patrimonio.js';
import { municipalProfile } from '../public/conhecape/perfil.js';
import { profiles } from '../public/conhecape/fichas-municipais.js';
import assert from 'node:assert/strict';
import { municipalities } from '../public/conhecape/municipios.js';
import { stories } from '../public/conhecape/historias.js';
import { boardDiameter, challengePool, distance, feedback, normalize, pickPlace, placeSearchNames, regionOf } from '../public/conhecape/mecanica.js';

assert.equal(municipalities.length, 185);
assert.equal(municipalities.filter(place => place.district).length, 1);
const byId = new Map(municipalities.map(place => [place.id, place]));
assert.equal(byId.size, municipalities.length);
for (const place of municipalities) {
  assert(place.point[0] >= -42 && place.point[0] <= -32 && place.point[1] >= -10 && place.point[1] <= -3);
  assert(place.population > 0 && place.polygons.length);
  assert(!/[¿�]/u.test(place.name + place.immediate + JSON.stringify(profiles[place.id])));
  assert(profiles[place.id].dates.length && profiles[place.id].economy.length === 4);
  assert(Math.abs(profiles[place.id].economy.reduce((total, [, share]) => total + share, 0) - 100) < .3);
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


const agresteEasy = challengePool(municipalities, 'easy', '2603');
assert.equal(agresteEasy.length, 24);
assert(agresteEasy.every(place => place.region === 2603));
const levels = ['easy','medium','hard'];
assert.equal(challengePool(municipalities, 'free').length, 185);
assert.equal(challengePool(municipalities, 'free', 'noronha').length, 185);
const statewide = levels.flatMap(level => challengePool(municipalities, level));
assert.equal(statewide.length, 184);
assert.equal(new Set(statewide.map(place => place.id)).size, 184);
for (const region of ['2601','2602','2603','2604','2605']) {
  const [large, average, small] = levels.map(level => challengePool(municipalities, level, region));
  assert(large.length && average.length && small.length);
  assert(Math.min(...large.map(place => place.population)) >= Math.max(...average.map(place => place.population)));
  assert(Math.min(...average.map(place => place.population)) >= Math.max(...small.map(place => place.population)));
  const recentSmall = small.map(place => place.id);
  assert.equal(pickPlace(small, recentSmall, () => 0).id, recentSmall[0]);
}

for (const place of municipalities) {
  const profile = municipalProfile(place);
  assert(profile.intro && profile.dates && profile.history && profile.economy);
  assert(!profile.economy.includes('%') && profile.technical.includes('%'));
  assert(profile.sources.length <= 3 && profile.technicalSources.length >= 3);
}
const saoCaitano = byId.get('2613107');
assert(placeSearchNames(saoCaitano).includes('sao caetano'));
assert.match(municipalProfile(saoCaitano).dates, /1838.*1928.*1929/);
assert.match(municipalProfile(saoCaitano).geography, /Maniçoba.*Tapiraim/);
assert.match(municipalProfile(saoCaitano).localLife, /Pedra do Cachorro/);

assert.equal(Object.keys(cultureSurvey).length, 185);
assert.equal(Object.keys(heritage).length, 15);
assert.equal(Object.values(heritage).flat().length, 87);
for (const place of municipalities) {
  const record = cultureSurvey[place.id];
  assert(Object.values(record).some(items => items.length));
  assert(municipalProfile(place).cultureSnapshot);
  assert(Object.hasOwn(markerThemes, markerFor(place)));
  assert.equal(profiles[place.id].herds.length > 0, true);
}
assert.equal(Object.values(profiles).filter(profile => profile.permanentCrops.length > 0).length, 146);
assert.deepEqual(profiles['2602803'].dates.map(([,year]) => year), [1854,1855,1871,1893]);
assert.match(municipalProfile(saoCaitano).localLife, /Fundação Música e Vida/);
assert(municipalProfile(byId.get('2609600')).heritage.length > 1);

const namedProfiles = new Set([...Object.keys(editorialProfiles), ...Object.keys(stories)]);
console.log('ConheçaPE: 185 fichas, ' + namedProfiles.size + ' perfis com texto temático, 87 bens tombados e sorteio validado.');
