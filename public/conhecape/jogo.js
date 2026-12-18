import { municipalities } from './municipios.js';
import { regionalStories, stories } from './historias.js';
import { boardDiameter, distance, feedback, normalize, pickPlace, populationBand, regionOf, regions } from './mecanica.js';
import { createMap } from './mapa.js';

const select = id => document.getElementById(id);
const placesById = new Map(municipalities.map(place => [place.id, place]));
const searchIndex = municipalities.map(place => ({ place, name: normalize(place.name) }))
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

function startRound() {
  const eligible = includeIsland ? municipalities : mainland;
  const target = pickPlace(eligible, stats.recent);
  round = { target: target.id, tries: [], hints: 0, outcome: null };
  stats.recent = [...stats.recent.filter(id => id !== target.id), target.id].slice(-24);
  persist();
}

if (!placesById.has(round?.target)) startRound();
const targetPlace = () => placesById.get(round.target);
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
  const available = searchIndex.filter(({place, name}) => name.includes(query) && !round.tries.includes(place.id));
  suggestions = available.sort((a, b) => Number(b.name.startsWith(query)) - Number(a.name.startsWith(query)))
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
  const neighbor = adjacent(place)[0];
  return [
    ['Território', 'Observe a forma do território destacado. Você pode aproximar o mapa.', 0],
    ['Rota e orientação', [place.district ? 'Área insular do estado.' : 'Mesorregião histórica: ' + regions[place.region] + '.', orientation(place)].join(' '), 1],
    ['População e porte', populationBand(place.population) + ' habitantes no Censo 2022.', 2],
    ['Origem e fundação', story.period ?? 'Pista geográfica alternativa. A sede fica perto de ' + formatter.format(Math.abs(place.point[0])) + '° de longitude oeste.', 3],
    ['Vizinhos', [neighbor ? 'Faz limite com ' + neighbor.name + ' em Pernambuco.' : 'Está no mar, sem fronteira terrestre com município pernambucano.', story.route].filter(Boolean).join(' '), 4],
    ['Cultura e tradições', story.culture ?? 'Pista geográfica alternativa. ' + (place.district ? 'O território é insular.' : 'Tem ' + place.neighbors.length + ' vizinho(s) na malha pernambucana do jogo.'), 5],
    ['Marcos históricos', story.landmark ?? 'Pista de orientação alternativa. ' + (neighbor ? 'A sede fica a cerca de ' + Math.round(distance(place.point, neighbor.point)) + ' km da sede de ' + neighbor.name + ', em linha reta.' : 'A área está a nordeste da costa pernambucana.'), 5],
    ['Símbolos e identidade', (story.identity ? story.identity + ' ' : '') + 'O nome começa com “' + place.name[0] + '” e tem ' + place.name.split(/\s+/).length + ' palavra(s).', 6],
  ];
}

function renderClues() {
  const clues = select('clues');
  clues.replaceChildren();
  for (const [title, text, stage] of cluesFor(targetPlace())) {
    const visible = stage <= round.hints || Boolean(round.outcome);
    const card = document.createElement('div');
    card.className = visible ? 'clue' : 'clue locked';
    const heading = document.createElement('h3');
    heading.textContent = title;
    const content = document.createElement('p');
    content.textContent = visible ? text : 'Pista ' + stage + ' · aguardando';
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
  const story = stories[place.id];
  const regional = regionalStories[place.region];
  select('outcome').textContent = round.outcome === 'won' ? 'VOCÊ ACERTOU' : 'FIM DAS TENTATIVAS';
  select('result-title').textContent = place.name;
  select('result-meta').textContent = regions[regionOf(place)] + ' · ' + formatter.format(place.population) + ' habitantes (Censo 2022)';
  select('result-summary').textContent = story?.summary ??
    place.name + ' integra a região geográfica imediata de ' + place.immediate + '. Contexto histórico regional: ' + regional[0];
  select('result-question').textContent = story?.question ??
    'Qual pista foi mais útil? Use o mapa e compare a localização deste município com a de um vizinho. Que fonte você buscaria para conhecer sua formação histórica?';
  const sources = select('result-sources');
  sources.replaceChildren();
  const profileSlug = normalize(place.name).replace(/[^a-z0-9]+/g, '-');
  for (const [label, url] of story?.sources ?? [['IBGE • Perfil do município', 'https://www.ibge.gov.br/cidades-e-estados/pe/' + profileSlug + '.html'], [regional[1], regional[2]]]) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = url;
    link.textContent = label;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    item.append(link);
    sources.append(item);
  }
}

function render() {
  renderGuesses();
  renderClues();
  renderStats();
  renderResult();
  draw();
}

select('guess-form').addEventListener('submit', event => {
  event.preventDefault();
  if (round.outcome) return;
  const guess = searchIndex.find(item => item.name === normalize(search.value))?.place;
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
  renderClues();
});
select('island').addEventListener('change', event => {
  includeIsland = event.target.checked;
  persist();
  setMessage('Opção salva para a próxima rodada. O autocompletar continua cobrindo todo Pernambuco.');
});
select('focus').addEventListener('click', event => {
  focused = !focused;
  event.target.setAttribute('aria-pressed', String(focused));
  event.target.textContent = focused ? 'Ver todo o estado' : 'Aproximar alvo';
  draw();
});
select('new-round').addEventListener('click', () => {
  startRound();
  focused = false;
  select('focus').setAttribute('aria-pressed', 'false');
  select('focus').textContent = 'Aproximar alvo';
  setMessage('Nova rodada. Escolha um nome para começar.');
  render();
  search.focus();
});

persist();
render();
