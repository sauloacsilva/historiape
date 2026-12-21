import { places } from './lugares.js';

const get = id => document.getElementById(id);
const search = get('busca');
const locality = get('localidade');
const category = get('categoria');
const list = get('lugares');
const notice = get('aviso');
const mapElement = get('mapa');
const normalize = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const svgNamespace = 'http://www.w3.org/2000/svg';
const markerSize = 30;
const symbols = {
  'Lugar de memória': ['#fbe6c5', '#744321', 'M5 21h14M7 18h10L15 7H9L7 18ZM9 7l3-5 3 5M11 11h2'],
  'Território tradicional': ['#d6efe7', '#20594f', 'M2 20h20M3 16l5-7 4 5 4-7 5 9M9 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0'],
  'Conjunto histórico': ['#f9e6cf', '#714318', 'M2 20h20M4 20V8l4-3 4 3v12m0 0V5l4-3 4 3v15M7 11h2m-2 4h2m6-7h2m-2 4h2m-2 4h2'],
  'Cultura': ['#e5e6fa', '#4c4782', 'M9 18V6l11-3v12M9 9l11-3M9 18a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0Zm11-3a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0Z'],
  'Engenho': ['#f1e0cc', '#603d24', 'M3 21V9l9-6 9 6v12H3m5 0v-7h8v7M10 9h4'],
  'Feira e artesanato': ['#fbe5ad', '#694817', 'M3 9l2-5h14l2 5M3 9v2c0 3 4 3 4 0 0 3 5 3 5 0 0 3 5 3 5 0 0 3 4 3 4 0V9H3m2 5v6h14v-6M9 20v-4h6v4'],
  'Fortificação': ['#dce7f8', '#294d76', 'M4 21V4h4v4h3V4h3v4h3V4h3v17H4m6 0v-5a2.5 2.5 0 0 1 5 0v5'],
  'Infraestrutura': ['#d8ece7', '#265a52', 'M3 7h18M17 3l4 4-4 4M12 14v7m-4-4 4-4 4 4'],
  'Local de batalha': ['#f7dce2', '#813348', 'M3 3l5 2 10 12m-1-2-3 3m4-1 3 3-2 2-3-3M21 3l-5 2L6 17m1-2 3 3m-4-1-3 3 2 2 3-3'],
  'Museu': ['#eee2fb', '#603780', 'M2 8l10-5 10 5H2m2 2v8m5-8v8m6-8v8m5-8v8M2 21h20M3 18h18'],
  'Natureza': ['#d9efda', '#245c3e', 'M12 22v-6M6 17h12l-3-5h2l-5-9-5 9h2l-3 5Z'],
  'Patrimônio religioso': ['#ffdfd0', '#7a432c', 'M12 2v7m-3-5h6m-9 17V12l6-4 6 4v9H6m4 0v-5h4v5'],
  'Teatro': ['#f4dff0', '#78336a', 'M3 4c6 3 12 3 18 0v7c0 5-4 9-9 11-5-2-9-6-9-11V4Zm4 6h2m6 0h2m-8 5q3 3 6 0'],
  'Turismo': ['#d9eff1', '#245e64', 'M2 13a10 10 0 0 1 20 0H2Zm10 0v7m-7 1h14M7 13c0-5 2-8 5-10 3 2 5 5 5 10'],
};

function municipalityIds(place) {
  return [place.ibge, ...(place.alsoIbge ?? [])];
}

function territorialPlaces(territory) {
  const ids = new Set(territory.map(feature => feature.id));
  return places.filter(place => municipalityIds(place).some(id => ids.has(id)));
}

function element(tag, text, parent) {
  const node = document.createElement(tag);
  node.textContent = text;
  parent?.append(node);
  return node;
}

function link(text, url, parent) {
  const node = element('a', text, parent);
  node.href = url;
  node.target = '_blank';
  node.rel = 'noopener';
  return node;
}

function decorateMarker(marker, category) {
  const [background, foreground, shape] = symbols[category] ?? ['#ebebe8', '#484846', 'M12 7v10m-5-5h10'];
  marker.style.setProperty('--marker-background', background);
  marker.style.setProperty('--marker-color', foreground);
  const icon = document.createElementNS(svgNamespace, 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svgNamespace, 'path');
  path.setAttribute('d', shape);
  icon.append(path);
  marker.append(icon);
}

async function start() {
  const response = await fetch('./municipios.json');
  if (!response.ok) throw new Error('Falha ao carregar a malha territorial');
  const { features } = await response.json();
  const municipalities = new Map(features.map(feature => [feature.id, feature]));
  const townNames = place => municipalityIds(place).map(id => municipalities.get(id).properties.name).join(' / ');
  const card = get('ficha');
  const catalog = get('catalogo');
  let cardTrigger;
  const map = window.L
    ? interactiveMap(window.L, features, openCard)
    : outlineMap(features, openCard);

  function placeCard(place, container, inPanel = false) {
    const heading = element(inPanel ? 'h2' : 'h3', place.name, container);
    if (inPanel) {
      heading.id = 'titulo-ficha';
      heading.tabIndex = -1;
    }
    const town = townNames(place);
    element('p', place.category, container);
    const address = [place.address, town, place.postalCode].filter(Boolean).join(' · ');
    element('p', address, container);
    if (place.note) element('p', place.note, container);
    const details = element('details', '', container);
    details.open = inPanel;
    element('summary', 'Fontes e precisão', details);
    element('p', place.precision, details);
    for (const [label, url] of place.sources) link(label, url, element('p', '', details));

    const actions = element('div', '', container);
    actions.className = 'acoes';
    if (!inPanel) {
      const button = element('button', 'Ver no mapa', actions);
      button.type = 'button';
      button.setAttribute('aria-label', `Ver no mapa — ${place.name}`);
      button.addEventListener('click', () => {
        map.focusPlace(place);
        mapElement.scrollIntoView({ block: 'nearest' });
      });
    }
    const [lat, lon] = place.point;
    link('Abrir no OpenStreetMap', `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=17/${lat}/${lon}`, actions);
    if (place.virtualTour) link('Tour virtual em 360°', place.virtualTour, actions);
  }

  function openCard(place) {
    cardTrigger = document.activeElement;
    const container = get('conteudo-ficha');
    container.replaceChildren();
    placeCard(place, container, true);
    catalog.hidden = true;
    card.hidden = false;
    get('titulo-ficha').focus();
  }

  get('voltar-lugares').addEventListener('click', () => {
    card.hidden = true;
    catalog.hidden = false;
    (cardTrigger && mapElement.contains(cardTrigger) ? cardTrigger : search).focus();
  });

  for (const feature of [...features].sort((a, b) => a.properties.name.localeCompare(b.properties.name, 'pt-BR'))) {
    element('option', feature.properties.name, locality).value = feature.id;
  }
  for (const label of [...new Set(places.map(place => place.category))].sort()) {
    element('option', label, category).value = label;
  }

  function render() {
    const visible = places.filter(place => {
      const town = townNames(place);
      const query = normalize(`${place.name} ${town} ${place.address} ${place.postalCode ?? ''}`);
      return (!locality.value || municipalityIds(place).includes(locality.value))
        && (!category.value || place.category === category.value)
        && query.includes(normalize(search.value));
    });
    list.replaceChildren();
    get('total').textContent = visible.length === 1 ? '1 lugar encontrado' : `${visible.length} lugares encontrados`;
    if (!visible.length) element('li', 'Nenhum lugar com fonte disponível para esta seleção.', list);

    for (const place of visible) {
      placeCard(place, element('li', '', list));
    }
    map.showPlaces(visible);
  }

  search.addEventListener('input', render);
  category.addEventListener('change', render);
  locality.addEventListener('change', () => {
    render();
    const feature = municipalities.get(locality.value);
    if (feature) map.focusTerritory([feature]);
    else showArea(false);
  });

  function showArea(island) {
    map.focusTerritory(features.filter(feature => feature.properties.district === island));
  }

  get('continente').addEventListener('click', () => showArea(false));
  get('noronha').addEventListener('click', () => showArea(true));
  showArea(false);
  render();
}

function interactiveMap(L, features, openCard) {
  const map = L.map(mapElement, { scrollWheelZoom: false, attributionControl: false });
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 });
  tiles.on('tileerror', () => {
    notice.hidden = false;
    notice.textContent = 'Houve uma falha ao carregar a base OpenStreetMap. A malha do IBGE e o catálogo continuam disponíveis.';
  });
  tiles.addTo(map);
  L.geoJSON(features, {
    interactive: false,
    style: { color: '#287060', weight: 1, fillOpacity: 0.06 },
  }).addTo(map);

  const markers = L.layerGroup().addTo(map);
  return {
    showPlaces(visible) {
      markers.clearLayers();
      for (const place of visible) {
        const icon = L.divIcon({ className: 'marcador', iconSize: [markerSize, markerSize] });
        const marker = L.marker(place.point, { icon, title: place.name, autoPanOnFocus: false })
          .on('click', () => openCard(place)).addTo(markers);
        const markerElement = marker.getElement();
        markerElement.setAttribute('aria-label', place.name);
        decorateMarker(markerElement, place.category);
      }
    },
    focusPlace(place) {
      map.setView(place.point, 16);
    },
    focusTerritory(territory) {
      const bounds = L.geoJSON(territory).getBounds();
      for (const place of territorialPlaces(territory)) bounds.extend(place.point);
      map.fitBounds(bounds, { padding: [14, 14], maxZoom: 14 });
    },
  };
}

function outlineMap(features, openCard) {
  notice.hidden = false;
  notice.textContent = 'Base OpenStreetMap indisponível. Exibindo a malha territorial do IBGE.';
  const svg = document.createElementNS(svgNamespace, 'svg');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  svg.setAttribute('role', 'group');
  svg.setAttribute('aria-label', 'Malha territorial do IBGE com lugares verificados');
  mapElement.append(svg);
  const points = element('div', '', mapElement);
  points.className = 'marcadores-locais';
  const paths = new Map();
  let pins = [];
  for (const feature of features) {
    const path = document.createElementNS(svgNamespace, 'path');
    const rings = feature.geometry.coordinates.flat();
    path.setAttribute('d', rings.map(ring => (
      'M' + ring.map(([x, y]) => `${x} ${-y}`).join('L') + 'Z'
    )).join(''));
    path.setAttribute('fill', '#eef3df');
    path.setAttribute('fill-rule', 'evenodd');
    path.setAttribute('stroke', '#509083');
    path.setAttribute('stroke-width', '1');
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.append(path);
    paths.set(feature.id, path);
  }
  function positionPins() {
    const transform = svg.getScreenCTM();
    if (!transform) return;
    const bounds = points.getBoundingClientRect();
    for (const { pin, point: [lat, lon] } of pins) {
      const position = new DOMPoint(lon, -lat).matrixTransform(transform);
      const x = position.x - bounds.left;
      const y = position.y - bounds.top;
      pin.hidden = x < 0 || x > bounds.width || y < 0 || y > bounds.height;
      pin.style.left = `${x}px`;
      pin.style.top = `${y}px`;
    }
  }
  new ResizeObserver(positionPins).observe(mapElement);

  function fit(left, top, width, height) {
    const padding = Math.max(width, height) * 0.05;
    svg.setAttribute('viewBox', [left-padding, top-padding, width+2*padding, height+2*padding].join(' '));
    positionPins();
  }
  return {
    showPlaces(visible) {
      points.replaceChildren();
      pins = visible.map(place => {
        const pin = element('button', '', points);
        pin.type = 'button';
        pin.className = 'marcador';
        pin.title = place.name;
        pin.setAttribute('aria-label', place.name);
        decorateMarker(pin, place.category);
        pin.addEventListener('click', () => openCard(place));
        return { pin, point: place.point };
      });
      positionPins();
    },
    focusPlace(place) {
      const [lat, lon] = place.point;
      fit(lon-0.015, -lat-0.01, 0.03, 0.02);
      notice.textContent = `Malha do IBGE · ${place.name}.`;
    },
    focusTerritory(territory) {
      const boxes = territory.map(feature => paths.get(feature.id).getBBox());
      for (const { point: [lat, lon] } of territorialPlaces(territory)) {
        boxes.push({ x: lon, y: -lat, width: 0, height: 0 });
      }
      const left = Math.min(...boxes.map(box => box.x));
      const top = Math.min(...boxes.map(box => box.y));
      const right = Math.max(...boxes.map(box => box.x + box.width));
      const bottom = Math.max(...boxes.map(box => box.y + box.height));
      fit(left, top, right-left, bottom-top);
      notice.textContent = 'Base OpenStreetMap indisponível. Exibindo a malha territorial do IBGE.';
    },
  };
}

start().catch(error => {
  notice.hidden = false;
  notice.textContent = 'Não foi possível carregar os dados do mapa.';
  console.error(error);
});
