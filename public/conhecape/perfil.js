import { cultureSurvey } from './cultura-munic.js';
import { heritage } from './patrimonio.js';
import { profiles } from './fichas-municipais.js';
import { stories } from './historias.js';
import { editorialProfiles } from './perfis-editoriais.js';

const number = new Intl.NumberFormat('pt-BR', {maximumFractionDigits:1});
const sharedSources = [
  ['IBGE • PIB dos Municípios, setores em 2021', 'https://sidra.ibge.gov.br/tabela/5938'],
  ['IBGE • Lavouras temporárias em 2023', 'https://sidra.ibge.gov.br/tabela/1612'],
  ['IBGE • Lavouras permanentes em 2023', 'https://sidra.ibge.gov.br/tabela/1613'],
  ['IBGE • Rebanhos em 2023', 'https://sidra.ibge.gov.br/tabela/3939'],
  ['IBGE • MUNIC Cultura 2014', 'https://ftp.ibge.gov.br/Perfil_Municipios/Cultura_2014/'],
  ['IBGE • Lista de distritos de Pernambuco', 'https://servicodados.ibge.gov.br/api/v1/localidades/estados/26/distritos'],
];

const localSummaries = {
  '2607901': 'As batalhas dos Montes Guararapes ocorreram em 1648 e 1649. O município incorporou Guararapes ao nome em 1989, em referência ao local das batalhas.',
  '2614204': 'No início do século XVII, capelas e engenhos marcaram a formação do povoado. A povoação ganhou a categoria de vila em 1627.',
};

const heritageSource = ['Iphan • Lista de bens tombados, maio de 2026', 'https://www.gov.br/iphan/pt-br/patrimonio-cultural/patrimonio-material/bens-tombados/2026_05_iphan_t.xlsx'];

const sectorLabels = {
  'Administração e serviços públicos': 'serviços públicos',
  'Serviços (exclui administração pública)': 'comércio e outros serviços',
  'Indústria': 'indústria',
  'Agropecuária': 'agricultura e criação de animais',
};

function joinNames(items) {
  return new Intl.ListFormat('pt-BR').format(items);
}

function clearDate(label, year) {
  const name = label.toLocaleLowerCase('pt-BR');
  if (/^data de criação$|^criação do município$|^emancipação$/.test(name)) return 'Criação do município em ' + year;
  if (/^(data de )?instalação$/.test(name)) return 'Instalação em ' + year;
  return label + ' em ' + year;
}

export function municipalProfile(place) {
  const profile = profiles[place.id];
  const story = stories[place.id];
  const editorial = editorialProfiles[place.id] ?? {};
  const survey = cultureSurvey[place.id];
  const findings = [];
  if (survey.crafts.length) findings.push('Entre as atividades artesanais declaradas: ' + joinNames(survey.crafts) + '.');
  if (survey.groups.length) findings.push('Grupos e atividades registrados: ' + joinNames(survey.groups) + '.');
  if (survey.venues.length) findings.push('Equipamentos culturais informados: ' + joinNames(survey.venues) + '.');
  const dates = [...new Set(profile.dates.map(([label, year]) => clearDate(label, year)))];
  const parent = profile.parent ? 'Antes de ganhar autonomia, a localidade fazia parte de ' + profile.parent + '.' : '';
  const marks = profile.markers.map(([year, label]) => year + ' — ' + label).join(' · ');
  const history = editorial.history ?? ([story?.summary ?? localSummaries[place.id], parent, marks ? 'A história local também registra ' + marks + '.' : ''].filter(Boolean).join(' ') ||
    'A trajetória da localidade inclui estes marcos: ' + dates.join(', ') + '.');
  const leading = profile.economy.slice(0, 2).map(([name]) => sectorLabels[name]).join(' e ');
  const cropNames = names => names.map(name => name.toLocaleLowerCase('pt-BR')).join(' e ');
  const rural = [];
  if (profile.crops.length) rural.push('nas lavouras temporárias, ' + cropNames(profile.crops));
  if (profile.permanentCrops.length) rural.push('nas permanentes, ' + cropNames(profile.permanentCrops));
  if (profile.herds.length) rural.push('na criação, ' + profile.herds.join(', '));
  const ruralText = rural.length ? 'Dados do campo de 2023: ' + rural.join(' · ') + '.' : '';
  const sectors = profile.economy.map(([name, percent]) => name + ' ' + number.format(percent) + '%').join(' · ');
  const sources = new Map([[profile.source, 'Condepe/Fidem • História municipal']]);
  for (const [label, url] of [...(editorial.sources ?? []), ...(story?.sources ?? [])]) {
    if (!sources.has(url)) sources.set(url, label);
  }
  const registered = heritage[place.id] ?? [];
  const examples = registered.slice(0, 2).map(([name]) => name);
  const listing = examples.length ? 'Na lista federal de bens tombados aparecem, por exemplo, ' + examples.join(' e ') + '.' : '';
  const entries = [...sources].map(([url, label]) => [label, url]);
  return {
    intro: editorial.intro ?? (place.district ? 'Fernando de Noronha é um distrito estadual formado por ilhas no Atlântico.' : place.name + ' faz parte da região geográfica imediata de ' + place.immediate + '.'),
    geography: [
      profile.area ? 'Área: ' + profile.area + '.' : '',
      profile.districts.length ? 'Distritos além da sede: ' + profile.districts.join(', ') + '.' : '',
    ].filter(Boolean).join(' '),
    dates: editorial.dates ?? dates.slice(0, 3).join('. ') + '.',
    history,
    economy: [editorial.economy ?? ('Em 2021, a maior parte da atividade econômica registrada veio de ' + leading + '.'), ruralText].filter(Boolean).join(' '),
    localLife: [editorial.culture ?? story?.culture, editorial.places ?? story?.landmark, listing].filter(Boolean).join(' '),
    question: editorial.question ?? story?.question ?? 'Compare o mapa e as atividades do município com os de um vizinho. Que diferenças chamaram sua atenção?',
    sources: entries.slice(0, 3),
    technicalSources: [...entries.slice(3), ...(registered.length ? [heritageSource] : []), ...sharedSources],
    heritage: registered,
    cultureSnapshot: findings.join(' '),
    cultureHint: survey.crafts.length
      ? 'Na pesquisa municipal do IBGE de 2014, apareceram atividades como ' + joinNames(survey.crafts.slice(0, 3)) + '.'
      : '',
    technical: 'Marcos administrativos: ' + dates.join(' · ') + '. Participação dos setores no valor adicionado em 2021: ' + sectors + '.',
    year: profile.dates[0][1],
    hint: profile.crops.length ? 'Nas lavouras temporárias em 2023, apareceram com maior valor de produção: ' + profile.crops.join(' e ') + '.' : profile.permanentCrops.length ? 'Entre as lavouras permanentes de 2023 estão ' + cropNames(profile.permanentCrops) + '.' : 'Em 2021, o maior peso no valor adicionado era de ' + sectorLabels[profile.economy[0][0]] + '.',
  };
}

function fillLinks(container, sources) {
  container.replaceChildren();
  for (const [label, url] of sources) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.textContent = label;
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    li.append(a);
    container.append(li);
  }
}

export function renderMunicipalProfile(prefix, profile) {
  const get = field => document.getElementById(prefix + '-' + field);
  for (const [field, value] of Object.entries({
    intro: profile.intro, geography: profile.geography, dates: profile.dates, culture: profile.cultureSnapshot,
    summary: profile.history, economy: profile.economy, life: profile.localLife,
    technical: profile.technical, question: profile.question,
  })) get(field).textContent = value;
  get('life-block').hidden = !profile.localLife;
  get('details').open = false;
  const heritageBlock = get('heritage-block');
  heritageBlock.hidden = !profile.heritage.length;
  const list = get('heritage');
  list.replaceChildren();
  for (const [name, year] of profile.heritage) {
    const item = document.createElement('li');
    item.textContent = name + (year ? ' — tombamento em ' + year : '');
    list.append(item);
  }
  fillLinks(get('sources'), profile.sources);
  fillLinks(get('technical-sources'), profile.technicalSources);
}
