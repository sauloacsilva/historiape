import { markerFor, markerThemes } from './marcadores.js';
import { normalize, placeSearchNames, regionOf, regions } from './mecanica.js';
import { createZoomControls } from './mapa.js';
import { municipalProfile, renderMunicipalProfile } from './perfil.js';

const el = id => document.getElementById(id);
const svg = 'http://www.w3.org/2000/svg';


export function createStudy(places) {
  const byId = new Map(places.map(place => [place.id, place]));
  const region = el('study-region');
  const query = el('study-search');
  const toggle = el('study-show-markers');
  const legend = el('study-legend');
  const map = el('study-map');
  let selected;
  let project;
  let zoom = 1;
  let viewHeight = 300;

  function updateView() {
    const width = 600 / zoom;
    const height = viewHeight / zoom;
    const [x, y] = zoom > 1 && project && selected ? project(selected.point) : [300, viewHeight / 2];
    map.setAttribute('viewBox', [x - width / 2, y - height / 2, width, height].join(' '));
    map.style.setProperty('--marker-scale', 1 / zoom);
  }

  const resetZoom = createZoomControls(el('study-zoom'), (_, scale) => {
    zoom = scale;
    updateView();
  });
  for (const theme of Object.values(markerThemes)) {
    const item = document.createElement('li');
    const symbol = document.createElement('span');
    symbol.style.color = theme.color;
    symbol.textContent = theme.symbol;
    symbol.setAttribute('aria-hidden', 'true');
    item.append(symbol, ' ' + theme.label);
    legend.append(item);
  }
  for (const [id, name] of Object.entries(regions)) region.add(new Option(name, id));

  function show(place, focus = false) {
    if (!place) return;
    selected = place;
    updateView();
    el('study-name').textContent = place.name;
    el('study-meta').textContent = regions[regionOf(place)] + ' · ' + place.population.toLocaleString('pt-BR') + ' habitantes (Censo 2022)';
    const profile = municipalProfile(place);
    renderMunicipalProfile('study', profile);
    const names = place.neighbors.map(id => byId.get(id).name);
    el('study-neighbors').textContent = names.length ? 'Vizinhos em Pernambuco: ' + names.join(', ') + '.' : 'Distrito insular sem fronteira terrestre municipal.';
    for (const node of document.querySelectorAll('#study-map path, #study-list button')) {
      const active = node.dataset.place === place.id;
      node.classList.toggle('selected', active);
      if (node.tagName === 'BUTTON') node.setAttribute('aria-pressed', String(active));
    }
    if (focus) el('study-name').focus();
  }

  function localPlaces() {
    return places.filter(place => regionOf(place) === region.value)
      .sort((a,b) => a.name.localeCompare(b.name, 'pt-BR'));
  }

  function renderList(items) {
    const list = el('study-list');
    list.replaceChildren();
    const token = normalize(query.value);
    for (const place of items.filter(place => placeSearchNames(place).some(name => name.includes(token)))) {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.place = place.id;
      const theme = markerThemes[markerFor(place)];
      const symbol = document.createElement('span');
      symbol.className = 'study-symbol';
      symbol.style.color = theme.color;
      symbol.setAttribute('aria-hidden', 'true');
      symbol.textContent = theme.symbol;
      button.title = theme.label;
      button.append(symbol, place.name);
      button.setAttribute('aria-pressed', String(selected?.id === place.id));
      button.addEventListener('click', () => show(place, true));
      li.append(button);
      list.append(li);
    }
    if (!list.childElementCount) list.textContent = 'Nenhuma localidade com esse nome.';
  }

  function renderMap(items) {
    map.replaceChildren();
    if (map.clientWidth) viewHeight = 600 * map.clientHeight / map.clientWidth;
    const points = items.flatMap(place => place.polygons.flat(2));
    const xs = points.map(point => point[0]);
    const ys = points.map(point => point[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const scale = Math.min(560 / (maxX - minX), (viewHeight - 32) / (maxY - minY));
    project = ([x,y]) => [
      300 + (x - (minX + maxX) / 2) * scale,
      viewHeight / 2 - (y - (minY + maxY) / 2) * scale,
    ];
    for (const place of items) {
      const path = document.createElementNS(svg, 'path');
      path.dataset.place = place.id;
      path.setAttribute('fill-rule', 'evenodd');
      const rings = place.polygons.flat().map(ring =>
        'M' + ring.map(point => project(point).map(n => n.toFixed(1)).join(',')).join('L') + 'Z');
      path.setAttribute('d', rings.join(' '));
      path.classList.toggle('selected', place.id === selected?.id);
      path.addEventListener('click', () => show(place, true));
      map.append(path);
    }
    updateView();
    if (!toggle.checked) return;
    const markerLayer = document.createElementNS(svg, 'g');
    markerLayer.setAttribute('aria-hidden', 'true');
    markerLayer.classList.add('study-map-markers');
    for (const place of items) {
      const [x,y] = project(place.point);
      const theme = markerThemes[markerFor(place)];
      const marker = document.createElementNS(svg,'text');
      marker.setAttribute('x',x);
      marker.setAttribute('y',y);
      marker.setAttribute('text-anchor','middle');
      marker.style.fill = theme.color;
      marker.textContent = theme.symbol;
      markerLayer.append(marker);
    }
    map.append(markerLayer);
  }

  function open(regionId = '2603', placeId) {
    region.value = regionId;
    query.value = '';
    const items = localPlaces();
    renderMap(items);
    renderList(items);
    show(items.find(place => place.id === placeId) ?? items.reduce((a,b)=>a.population>b.population?a:b));
    resetZoom();
  }

  region.addEventListener('change', () => open(region.value));
  toggle.addEventListener('change', () => renderMap(localPlaces()));
  query.addEventListener('input', () => renderList(localPlaces()));
  open();
  new ResizeObserver(() => {
    if (map.clientWidth) renderMap(localPlaces());
  }).observe(map);
  return {open};
}
