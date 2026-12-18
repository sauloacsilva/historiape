import { municipalities } from './municipios.js';
import { stories } from './historias.js';
import { municipalProfile, renderMunicipalProfile } from './perfil.js';
import { boardDiameter, distance, feedback, normalize, placeSearchNames, pickPlace, populationBand, regionOf, regions } from './mecanica.js';
import { createStudy } from './estudo.js';
import { challengePool, difficultyNames } from './mecanica.js';
import { createMap } from './mapa.js';

const select = id => document.getElementById(id);
const placesById = new Map(municipalities.map(place => [place.id, place]));
const searchIndex = municipalities.map(place => ({ place, names: placeSearchNames(place) }))
  .sort((a, b) => a.place.name.localeCompare(b.place.name, 'pt-BR'));
const formatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const STORAGE = 'conhecape:v1';
const MAX_TRIES = 6;
const MAX_HINTS = 6;
const mainland = municipalities.filter(place => !place.district);
const scaleAll = boardDiameter(municipalities);
const baseStats = { rounds: 0, wins: 0, streak: 0, regions: [], recent: [] };
let storageAvailable = true;
let saved;

try {
  saved = JSON.parse(localStorage.getItem(STORAGE) ?? 'null');
} catch {
  storageAvailable = false;
}

let stats = { ...baseStats, ...saved?.stats };
let round = saved?.round;
let includeIsland = saved?.includeIsland !== false;
let focused = false;
let activeSuggestion = -1;
let suggestions = [];

function persist() {
  try {
    localStorage.setItem(STORAGE, JSON.stringify({ stats, includeIsland, round }));
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
  select('storage-status').textContent = storageAvailable
    ? 'Progresso salvo neste navegador.'
    : 'O armazenamento está indisponível. O progresso fica nesta aba enquanto ela estiver aberta.';
}

function startRound(level = 'free', region = '') {
  const scope = region === 'noronha' ? '' : region;
  const eligible = challengePool(includeIsland ? municipalities : mainland, level, scope);
  const target = pickPlace(eligible, stats.recent);
  round = { target: target.id, tries: [], hints: 0, outcome: null, level, region: scope };
  stats.recent = [...stats.recent.filter(id => id !== target.id), target.id].slice(-24);
  persist();
}

const study = createStudy(municipalities);
function hasRound() { return placesById.has(round?.target); }
select('resume').hidden = !hasRound();
const targetPlace = () => placesById.get(round?.target);
if (hasRound() && round.region === 'noronha') round.region = '';
const search = select('search');
const options = select('options');
select('island').checked = includeIsland;
const draw = createMap(select('map'), municipalities, () => ({ target: targetPlace(), focused }));

function setMessage(text) {
  select('feedback').textContent = text;
}

function hideOptions() {
  options.hidden = true;
  search.setAttribute('aria-expanded', 'false');
  search.removeAttribute('aria-activedescendant');
  activeSuggestion = -1;
}

function showOptions() {
  const query = normalize(search.value);
  if (!query) return hideOptions();
  const available = searchIndex.filter(({place, names}) => names.some(name => name.includes(query)) && !round.tries.includes(place.id));
  suggestions = available.sort((a, b) => Number(b.names.some(name => name.startsWith(query))) - Number(a.names.some(name => name.startsWith(query))))
    .slice(0, 8).map(item => item.place);
  activeSuggestion = -1;
  options.replaceChildren();
  search.removeAttribute('aria-activedescendant');
  for (const place of suggestions) {
    const node = document.createElement('li');
    node.id = 'op-' + place.id;
    node.role = 'option';
    node.setAttribute('aria-selected', 'false');
    node.textContent = place.name + (place.district ? ' · distrito estadual' : '');
    node.addEventListener('pointerdown', event => event.preventDefault());
    node.addEventListener('click', () => chooseSuggestion(place));
    options.append(node);
  }
  options.hidden = suggestions.length === 0;
  search.setAttribute('aria-expanded', String(!options.hidden));
}

function chooseSuggestion(place) {
  search.value = place.name;
  hideOptions();
  search.focus();
}

search.addEventListener('input', showOptions);
search.addEventListener('focus', showOptions);
search.addEventListener('blur', hideOptions);
search.addEventListener('keydown', event => {
  if (event.key === 'Escape') return hideOptions();
  if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
    event.preventDefault();
    if (options.hidden) showOptions();
    if (!suggestions.length) return;
    const step = event.key === 'ArrowDown' ? 1 : -1;
    activeSuggestion = activeSuggestion < 0 && step < 0
      ? suggestions.length - 1
      : (activeSuggestion + step + suggestions.length) % suggestions.length;
    for (const [index, option] of Array.from(options.children).entries()) {
      option.setAttribute('aria-selected', String(index === activeSuggestion));
    }
    const active = options.children[activeSuggestion];
    search.setAttribute('aria-activedescendant', active.id);
    active.scrollIntoView({ block: 'nearest' });
  }
  if (event.key === 'Enter' && !options.hidden && activeSuggestion >= 0) {
    event.preventDefault();
    chooseSuggestion(suggestions[activeSuggestion]);
  }
});

function resultFor(place) {
  return feedback(place, targetPlace(), scaleAll);
}

function renderGuesses() {
  const table = select('guesses');
  table.replaceChildren();
  for (let index = 0; index < MAX_TRIES; index++) {
    const row = table.insertRow();
    const guess = placesById.get(round.tries[index]);
    const name = row.insertCell();
    if (!guess) {
      row.className = 'empty';
      name.textContent = (index + 1) + '. —';
      for (let i = 0; i < 3; i++) row.insertCell().textContent = '—';
      continue;
    }
    const value = resultFor(guess);
    name.textContent = (index + 1) + '. ' + guess.name;
    row.classList.toggle('success', value.percent === 100);
    row.insertCell().textContent = formatter.format(value.km) + ' km';
    const direction = row.insertCell();
    const arrow = document.createElement('span');
    arrow.className = 'direction-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = value.arrow;
    const word = document.createElement('span');
    word.className = 'direction-word';
    word.textContent = value.direction;
    direction.append(arrow, word);
    row.insertCell().textContent = value.percent + '%';
  }
  select('counter').textContent = round.tries.length + ' / ' + MAX_TRIES;
}

function orientation(place) {
  if (place.district) return 'Ilhas no oceano Atlântico, fora do território continental.';
  const east = place.point[0] > -36 ? 'leste' : place.point[0] > -38.5 ? 'centro' : 'oeste';
  const north = place.point[1] > -8.2 ? 'na metade norte' : 'na metade sul';
  return 'No mapa continental, procure pelo ' + east + ', ' + north + ' de Pernambuco.';
}

function adjacent(place) {
  return place.neighbors.map(id => placesById.get(id)).filter(Boolean).sort((a, b) => b.population - a.population);
}

function cluesFor(place) {
  const story = stories[place.id] || {};
  const [neighbor, anotherNeighbor] = adjacent(place);
  const profile = municipalProfile(place);
  const near = round.level === 'easy' ? 2 : 4;
  const porte = round.level === 'easy' ? 4 : 2;
  return [
    ['Território', 'Observe a forma do território destacado. Você pode aproximar o mapa.', 0],
    ['Rota e orientação', [place.district ? 'Área insular do estado.' : 'Mesorregião histórica: ' + regions[place.region] + '.', orientation(place)].join(' '), 1],
    ['População e porte', populationBand(place.population) + ' habitantes no Censo 2022.', porte],
    ['Origem e fundação', story.period ?? 'Um dos marcos da formação administrativa ocorreu em ' + profile.year + '.', 3],
    ['Vizinhos', [neighbor ? 'Faz limite com ' + neighbor.name + ' em Pernambuco.' : 'Está no mar, sem fronteira terrestre com município pernambucano.', story.route].filter(Boolean).join(' '), near],
    [story.culture || profile.cultureHint ? 'Cultura e tradições' : 'Economia local', story.culture || profile.cultureHint || profile.hint, 5],
    ['Marcos históricos', story.landmark ?? 'Pista de orientação alternativa. ' + (neighbor ? 'A sede fica a cerca de ' + Math.round(distance(place.point, neighbor.point)) + ' km da sede de ' + neighbor.name + ', em linha reta.' : 'A área está a nordeste da costa pernambucana.'), 5],
    ['Pista final', (story.identity ? story.identity + ' ' : '') + (anotherNeighbor ? 'Também faz limite com ' + anotherNeighbor.name + '.' : '') + ' O Censo 2022 registrou ' + formatter.format(place.population) + ' habitantes.', 6],
  ];
}

function renderClues() {
  const clues = select('clues');
  clues.replaceChildren();
  const revealed = cluesFor(targetPlace()).filter(([, , stage]) => stage <= round.hints || Boolean(round.outcome)).reverse();
  const latest = revealed.filter(([, , stage]) => stage === revealed[0][2]);
  select('active-clue-title').textContent = latest.map(([title]) => title).join(' e ');
  select('active-clue-text').textContent = latest.map(([, text]) => text).join(' ');
  for (const [title, text] of revealed) {
    const card = document.createElement('div');
    card.className = 'clue';
    const heading = document.createElement('h3');
    heading.textContent = title;
    const content = document.createElement('p');
    content.textContent = text;
    card.append(heading, content);
    clues.append(card);
  }
  select('next-hint').disabled = Boolean(round.outcome) || round.hints >= MAX_HINTS;
}

function renderStats() {
  select('streak').textContent = stats.streak;
  select('rate').textContent = stats.rounds ? Math.round(stats.wins / stats.rounds * 100) + '%' : '—';
  const identified = stats.regions.filter(region => region !== 'noronha');
  select('discovered').textContent = identified.length + ' / 5';
  select('region-progress').textContent = stats.regions.length
    ? stats.regions.map(region => regions[region]).join(' · ')
    : 'Acerte um município para marcar uma região como descoberta.';
}

function renderResult() {
  const result = select('result');
  result.hidden = !round.outcome;
  search.disabled = Boolean(round.outcome);
  select('guess-button').disabled = Boolean(round.outcome);
  if (!round.outcome) return;
  const place = targetPlace();
  const profile = municipalProfile(place);
  select('outcome').textContent = round.outcome === 'won' ? 'VOCÊ ACERTOU' : 'FIM DAS TENTATIVAS';
  select('result-title').textContent = place.name;
  select('result-meta').textContent = regions[regionOf(place)] + ' · ' + formatter.format(place.population) + ' habitantes (Censo 2022)';
  renderMunicipalProfile('result', profile);
}

function render() {
  renderStats();
  if (!hasRound()) return;
  const level = round.level ?? 'medium';
  select('round-label').textContent = difficultyNames[level] + ' · ' + (regions[round.region] ?? 'Desafio estadual');
  renderGuesses();
  renderClues();
  renderResult();
  draw();
}

select('guess-form').addEventListener('submit', event => {
  event.preventDefault();
  if (round.outcome) return;
  const guess = searchIndex.find(item => item.names.includes(normalize(search.value)))?.place;
  if (!guess) return setMessage('Escolha um nome válido nas sugestões.');
  if (round.tries.includes(guess.id)) return setMessage('Você já tentou esse lugar. O palpite não foi contado.');
  round.tries.push(guess.id);
  search.value = '';
  hideOptions();
  const reply = resultFor(guess);
  if (guess.id === round.target) {
    round.outcome = 'won';
    stats.rounds++;
    stats.wins++;
    stats.streak++;
    stats.regions = [...new Set([...stats.regions, regionOf(targetPlace())])];
    setMessage('Você acertou em ' + round.tries.length + ' tentativa(s).');
  } else {
    const previousHints = round.hints;
    round.hints = Math.min(MAX_HINTS, round.hints + 1);
    setMessage(guess.name + ': ' + formatter.format(reply.km) + ' km, ' + reply.direction + ', ' + reply.percent + '% de proximidade. ' + (round.hints > previousHints ? 'Uma nova pista foi liberada.' : 'Todas as pistas estão abertas.'));
    if (round.tries.length === MAX_TRIES) {
      round.outcome = 'lost';
      stats.rounds++;
      stats.streak = 0;
    }
  }
  persist();
  render();
  if (round.outcome) select('result').focus();
  else search.focus();
});

select('next-hint').addEventListener('click', () => {
  if (round.outcome || round.hints >= MAX_HINTS) return;
  round.hints++;
  persist();
  render();
});
select('island').addEventListener('change', event => {
  includeIsland = event.target.checked;
  persist();
  setMessage('Opção salva para a próxima rodada Livre no desafio estadual. O autocompletar continua cobrindo todo Pernambuco.');
});
select('focus').addEventListener('click', event => {
  focused = !focused;
  event.target.setAttribute('aria-pressed', String(focused));
  event.target.textContent = focused ? 'Ver todo o estado' : 'Aproximar alvo';
  draw();
});
function showChallenge() {
  select('study').hidden = true;
  select('challenge').hidden = false;
  focused = false;
  select('focus').setAttribute('aria-pressed', 'false');
  select('focus').textContent = 'Aproximar alvo';
  setMessage('Escolha um nome para jogar.');
  render();
  if (!round.outcome) search.focus();
}

function startChallenge(level, region) {
  startRound(level, region);
  select('resume').hidden = false;
  showChallenge();
}

function showStudy(place) {
  select('challenge').hidden = true;
  select('study').hidden = false;
  if (place) study.open(regionOf(place), place.id);
  describeDifficulty();
  select(place ? 'study-name' : 'study-title').focus();
}

const difficulty = select('difficulty');
function describeDifficulty() {
  const islandSelected = select('study-region').value === 'noronha';
  const guide = {
    free: 'Sorteia qualquer município. Fernando de Noronha pode aparecer no desafio estadual se a opção estiver marcada.',
    easy: 'Sorteia entre os municípios mais populosos de cada mesorregião e antecipa a pista de vizinhança.',
    medium: 'Sorteia entre os municípios de população intermediária de cada mesorregião.',
    hard: 'Sorteia entre os municípios menos populosos de cada mesorregião.'
  }[difficulty.value];
  select('start-region').hidden = islandSelected;
  select('difficulty-guide').textContent = islandSelected
    ? 'Fernando de Noronha é um distrito estadual. Você pode estudar sua ficha aqui e jogar o desafio estadual. ' + guide
    : guide;
}
difficulty.addEventListener('change', describeDifficulty);
select('study-region').addEventListener('change', describeDifficulty);
describeDifficulty();
select('start-region').addEventListener('click', () => startChallenge(difficulty.value, select('study-region').value));
select('start-state').addEventListener('click', () => startChallenge(difficulty.value, ''));
select('resume').addEventListener('click', showChallenge);
select('back-study').addEventListener('click', () => showStudy());
select('open-card').addEventListener('click', () => showStudy(targetPlace()));
select('new-round').addEventListener('click', () => startChallenge(round.level ?? 'medium', round.region ?? ''));
persist();
render();
