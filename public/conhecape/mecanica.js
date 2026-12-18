import { municipalAliases } from './perfis-editoriais.js';

export const regions = {
  2601: 'Sertão Pernambucano',
  2602: 'São Francisco Pernambucano',
  2603: 'Agreste Pernambucano',
  2604: 'Mata Pernambucana',
  2605: 'Metropolitana do Recife',
  noronha: 'Fernando de Noronha (distrito estadual)',
};

export const regionOf = place => place.district ? 'noronha' : String(place.region);
export const normalize = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR').trim();
export const placeSearchNames = place => [place.name, ...(municipalAliases[place.id] ?? [])].map(normalize);
const radians = degrees => degrees * Math.PI / 180;
const directions = [['N', 'Norte', '↑'], ['NE', 'Nordeste', '↗'], ['L', 'Leste', '→'], ['SE', 'Sudeste', '↘'], ['S', 'Sul', '↓'], ['SO', 'Sudoeste', '↙'], ['O', 'Oeste', '←'], ['NO', 'Noroeste', '↖']];

export function distance(from, to) {
  const [lonA, latA] = from.map(radians);
  const [lonB, latB] = to.map(radians);
  const h = Math.sin((latB - latA) / 2) ** 2 + Math.cos(latA) * Math.cos(latB) * Math.sin((lonB - lonA) / 2) ** 2;
  return 2 * 6371.0088 * Math.asin(Math.sqrt(Math.min(1, h)));
}

export function feedback(guess, target, scale) {
  if (guess.id === target.id) return { km: 0, percent: 100, arrow: '✓', direction: 'Acertou' };
  const [lonA, latA] = guess.point.map(radians);
  const [lonB, latB] = target.point.map(radians);
  const delta = lonB - lonA;
  const bearing = Math.atan2(Math.sin(delta) * Math.cos(latB), Math.cos(latA) * Math.sin(latB) - Math.sin(latA) * Math.cos(latB) * Math.cos(delta));
  const [, direction, arrow] = directions[Math.round((bearing * 180 / Math.PI + 360) / 45) % directions.length];
  const km = distance(guess.point, target.point);
  return { km, direction, arrow, percent: Math.min(99, Math.max(0, Math.round(100 * (1 - km / scale)))) };
}

export function boardDiameter(places) {
  let max = 1;
  for (let i = 0; i < places.length; i++) {
    for (let j = i + 1; j < places.length; j++) max = Math.max(max, distance(places[i].point, places[j].point));
  }
  return max;
}

export function pickPlace(places, recent, random = Math.random) {
  const eligible = places.filter(place => !recent.includes(place.id));
  const draw = eligible.length ? eligible : places.filter(place => place.id !== recent.at(-1));
  const groups = new Map();
  for (const place of draw.length ? draw : places) {
    const key = regionOf(place);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(place);
  }
  const regionalWeights = {2601: 1.3, 2602: 1.25, 2603: 1.2, 2604: 1, 2605: .85, noronha: .45};
  const byId = new Map(places.map(place => [place.id, place]));
  const weighted = [...groups].map(([region, options]) => {
    const recentHits = recent.slice(-6).filter(id => byId.has(id) && regionOf(byId.get(id)) === region).length;
    return { options, weight: regionalWeights[region] / (1 + recentHits * .75) };
  });
  let roll = random() * weighted.reduce((sum, group) => sum + group.weight, 0);
  for (const group of weighted) {
    roll -= group.weight;
    if (roll < 0) return group.options[Math.floor(random() * group.options.length)];
  }
  return weighted.at(-1).options[0];
}

export function populationBand(n) {
  if (n < 10_000) return 'Menos de 10 mil';
  if (n < 25_000) return 'De 10 mil a menos de 25 mil';
  if (n < 50_000) return 'De 25 mil a menos de 50 mil';
  if (n < 100_000) return 'De 50 mil a menos de 100 mil';
  if (n < 500_000) return 'De 100 mil a menos de 500 mil';
  return '500 mil ou mais';
}

export const difficultyNames = { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' };

export function challengePool(places, level, region) {
  const groups = new Map();
  for (const place of places) {
    const key = regionOf(place);
    if (region && key !== region) continue;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(place);
  }
  return [...groups.values()].flatMap(group => {
    const ordered = group.slice().sort((a, b) => b.population - a.population);
    const fraction = level === 'easy' ? .35 : level === 'medium' ? .65 : 1;
    return ordered.slice(0, Math.ceil(ordered.length * fraction));
  });
}

export function shuffledLetterPositions(name, random = Math.random) {
  const indices = [...name].flatMap((letter, index) => /\p{L}/u.test(letter) ? [index] : []);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}

export function letterHint(name, level, hints, order) {
  if (level === 'hard' || (level === 'medium' && hints < 2)) return '';
  const reveal = level === 'easy' ? (hints >= 3 ? 2 : Number(hints >= 1)) : Number(hints >= 4);
  const positions = new Set(order.slice(0, reveal));
  return [...name].map((letter, index) => {
    if (!/\p{L}/u.test(letter)) return letter === ' ' ? '   ' : letter;
    return positions.has(index) ? letter.toLocaleUpperCase('pt-BR') : '_';
  }).join(' ');
}
