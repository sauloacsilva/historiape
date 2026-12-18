import { cultureSurvey } from './cultura-munic.js';
import { profiles } from './fichas-municipais.js';
import { heritage } from './patrimonio.js';

export const markerThemes = {
  cultural: { symbol: '●', label: 'Cultura e artesanato', color: '#6a3763' },
  economic: { symbol: '▲', label: 'Economia e produção', color: '#2d694b' },
  heritage: { symbol: '◆', label: 'História e patrimônio', color: '#963c23' },
  territorial: { symbol: '■', label: 'Formação territorial', color: '#325c80' },
  communities: { symbol: '✦', label: 'Povos e comunidades', color: '#79591c' },
};

// Mantém os marcos do piloto e dá destaque a temas pesquisados individualmente.
const featured = {
  '2604106': 'cultural', '2606002': 'territorial', '2601904': 'heritage',
  '2613107': 'economic', '2601102': 'economic', '2611101': 'economic',
  '2612505': 'economic', '2615409': 'economic', '2611200': 'cultural',
  '2610905': 'communities', '2612208': 'communities',
  '2602803': 'heritage', '2615706': 'cultural',
};

export function markerFor(place) {
  if (featured[place.id]) return featured[place.id];
  if (heritage[place.id]?.length) return 'heritage';
  const profile = profiles[place.id];
  if (profile.economy.some(([name, share]) => ['Agropecuária', 'Indústria'].includes(name) && share >= 20)) return 'economic';
  const survey = cultureSurvey[place.id];
  if (survey.crafts.length || survey.groups.length) return 'cultural';
  return 'territorial';
}
