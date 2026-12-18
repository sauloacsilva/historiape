import type { DimensionType, TimelineEvent } from '../types';
import { TIMELINE_EVENTS } from './timelineEventsData';

export const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

export interface Anniversary {
  month: number;
  day?: number;
  year: number;
  title: string;
  dimensions: DimensionType[];
  summary: string;
  source?: string;
  event?: TimelineEvent;
}

// Os meses são numerados de 1 a 12. Sem dia, o evento aparece apenas na agenda.
const timeline: Anniversary[] = TIMELINE_EVENTS.flatMap(event => {
  const match = event.dateStr.match(/^(?:(\d{1,2}) de )?([a-zç]+) de (\d{4})$/i);
  if (!match) return [];
  const month = MONTHS.findIndex(name => name.toLowerCase() === match[2].toLowerCase()) + 1;
  if (!month) return [];
  const { year, title, dimensions, summary } = event;
  return [{ event, month, day: match[1] ? Number(match[1]) : undefined, year, title, dimensions, summary }];
});

const additional: Anniversary[] = [
  { month: 4, day: 19, year: 1648, title: "Primeira Batalha dos Guararapes",
    dimensions: ['politico', 'etnico'], summary: "Travada em 18 e 19 de abril, a batalha nos Montes Guararapes tornou-se um dos marcos da Insurreição Pernambucana.",
    source: 'https://cmne.eb.mil.br/index.php/guararapes/batalha-dos-guararapes' },
  { month: 2, day: 19, year: 1649, title: "Segunda Batalha dos Guararapes",
    dimensions: ['politico', 'etnico'], summary: "Nova vitória das forças da restauração enfraqueceu decisivamente o domínio holandês em Pernambuco.",
    source: 'https://cmne.eb.mil.br/index.php/guararapes/batalha-dos-guararapes' },
  { month: 11, day: 20, year: 1695, title: "Morte de Zumbi dos Palmares",
    dimensions: ['etnico', 'social'], summary: "Zumbi foi morto em 1695. Palmares, então na Capitania de Pernambuco, tornou-se símbolo histórico de resistência à escravidão.",
    source: 'https://pesquisaescolar.fundaj.gov.br/pt-br/artigo/zumbi-dos-palmares/' },
  { month: 11, day: 10, year: 1710, title: "Assembleia em Olinda durante a Guerra dos Mascates",
    dimensions: ['social', 'politico', 'economico'], summary: "O conflito entre grupos ligados a Olinda e Recife expressou disputas políticas e econômicas que transformavam a capitania.",
    source: 'https://www.olinda.pe.leg.br/sobre-a-camara-1' },
  { month: 1, day: 13, year: 1825, title: "Execução de Frei Caneca",
    dimensions: ['politico'], summary: "Frei Caneca foi executado no Recife após sua condenação por participação na Confederação do Equador.",
    source: 'https://pesquisaescolar.fundaj.gov.br/pt-br/artigo/frei-caneca/' },
  { month: 8, day: 19, year: 1849, title: "Nascimento de Joaquim Nabuco",
    dimensions: ['social', 'politico'], summary: "Nascia no Recife Joaquim Nabuco, abolicionista, diplomata e um dos principais intelectuais brasileiros do século XIX.",
    source: 'https://www2.academia.org.br/node/190/biografia' },
  { month: 5, day: 13, year: 1888, title: "Abolição da escravidão no Brasil",
    dimensions: ['social', 'etnico'], summary: "A Lei Áurea extinguiu juridicamente a escravidão. Em Pernambuco, a data integra a memória das lutas negras e da longa história da escravidão na província.",
    source: 'https://mapa.an.gov.br/index.php/assuntos/15-dicionario/65-dicionario-da-administracao-publica-brasileira-do-periodo-imperial/276-lei-aurea' },
  { month: 4, day: 19, year: 1886, title: "Nascimento de Manuel Bandeira",
    dimensions: ['cultural'], summary: "Nascia no Recife Manuel Bandeira, poeta central do modernismo brasileiro.",
    source: 'https://www.academia.org.br/academicos/manuel-bandeira' },
  { month: 3, day: 15, year: 1900, title: "Nascimento de Gilberto Freyre",
    dimensions: ['social', 'cultural'], summary: "Nascia no Recife Gilberto Freyre, autor de Casa-Grande & Senzala e nome central dos estudos sobre sociedade e cultura brasileira.",
    source: 'https://www2.academia.org.br/artigos/gilberto-freyre-centenario' },
  { month: 3, day: 5, year: 1907, title: "Nascimento de Cícero Dias",
    dimensions: ['cultural'], summary: "Nascia em Escada o artista Cícero Dias, importante nome da arte moderna brasileira.",
    source: 'https://pesquisaescolar.fundaj.gov.br/pt-br/artigo/cicero-dias/' },
  { month: 2, day: 9, year: 1907, title: "O frevo na imprensa recifense",
    dimensions: ['cultural'], summary: "O termo frevo apareceu na imprensa recifense, ligado ao ambiente das ruas e do carnaval.",
    source: 'https://www2.recife.pe.gov.br/noticias/08/02/2017/frevo-faz-aniversario-de-110-anos-nesta-quinta-9-e-enche-de' },
  { month: 7, day: 10, year: 1909, title: "Nascimento de Mestre Vitalino",
    dimensions: ['cultural'], summary: "Nascia em Caruaru Vitalino Pereira dos Santos, o Mestre Vitalino, referência da arte figurativa em barro.",
    source: 'https://pesquisaescolar.fundaj.gov.br/pt-br/artigo/mestre-vitalino-cem-anos-de-louca-ludica/' },
  { month: 9, day: 5, year: 1908, title: "Nascimento de Josué de Castro",
    dimensions: ['social'], summary: "Nascia no Recife Josué de Castro, médico, geógrafo e autor de estudos fundamentais sobre fome e desigualdade.",
    source: 'https://pesquisaescolar.fundaj.gov.br/pt-br/artigo/josue-de-castro/' },
  { month: 12, day: 13, year: 1912, title: "Nascimento de Luiz Gonzaga",
    dimensions: ['cultural'], summary: "Luiz Gonzaga nasceu em Exu e se tornaria uma das maiores referências da música nordestina.",
    source: 'https://www.gov.br/memoriasreveladas/pt-br/centrais-de-conteudo/destaques/dia-nacional-do-forro' },
  { month: 10, day: 28, year: 1904, title: "Nascimento de Capiba",
    dimensions: ['cultural'], summary: "Nascia em Surubim Lourenço da Fonseca Barbosa, Capiba, compositor decisivo para o frevo e a música pernambucana.",
    source: 'https://dicionariompb.com.br/artista/capiba/' },
  { month: 1, day: 9, year: 1920, title: "Nascimento de João Cabral de Melo Neto",
    dimensions: ['cultural'], summary: "Nascia no Recife o poeta João Cabral de Melo Neto, um dos grandes nomes da literatura brasileira.",
    source: 'https://www.academia.org.br/academicos/joao-cabral-de-melo-neto/biografia.html' },
  { month: 9, day: 19, year: 1921, title: "Nascimento de Paulo Freire",
    dimensions: ['social', 'cultural'], summary: "Paulo Freire nasceu no Recife e tornou-se uma das maiores referências mundiais em educação crítica.",
    source: 'https://www.gov.br/memoriasreveladas/pt-br/centrais-de-conteudo/destaques/paulo-freire/aniversario-paulo-freire' },
  { month: 6, day: 16, year: 1927, title: "Nascimento de Ariano Suassuna",
    dimensions: ['cultural'], summary: "Ariano Suassuna nasceu na atual João Pessoa, na Paraíba. Em Pernambuco, criou o Movimento Armorial e escreveu peças como Auto da Compadecida.",
    source: 'https://www2.academia.org.br/academicos/ariano-suassuna' },
  { month: 12, day: 20, year: 1935, title: "Nascimento de J. Borges",
    dimensions: ['cultural'], summary: "Nascia em Bezerros J. Borges, referência da xilogravura, literatura de cordel e cultura popular de Pernambuco.",
    source: 'https://agenciagov.ebc.com.br/noticias/202407/a-despedida-de-j-borges-que-fez-das-xilogravuras-cronicas-dos-nordestinos' },
  { month: 8, day: 2, year: 1944, title: "Nascimento de Naná Vasconcelos",
    dimensions: ['cultural'], summary: "Nascia no Recife Naná Vasconcelos, percussionista e músico reconhecido internacionalmente.",
    source: 'https://dicionariompb.com.br/artista/nana-vasconcelos/' },
  { month: 2, day: 14, year: 1944, title: "Nascimento de Reginaldo Rossi",
    dimensions: ['cultural'], summary: "Nascia no Recife Reginaldo Rossi, cantor que marcou a música popular pernambucana e brasileira.",
    source: 'https://dicionariompb.com.br/artista/reginaldo-rossi/' },
  { month: 1, day: 12, year: 1944, title: "Nascimento de Lia de Itamaracá",
    dimensions: ['cultural'], summary: "Nascia Lia de Itamaracá, uma das grandes referências da ciranda pernambucana.",
    source: 'https://dicionariompb.com.br/artista/lia-de-itamaraca/' },
  { month: 2, day: 2, year: 1959, title: "Nascimento de Lenine",
    dimensions: ['cultural'], summary: "Nascia no Recife o compositor e músico Lenine, com trajetória marcada por diálogos entre ritmos brasileiros e linguagens contemporâneas.",
    source: 'https://dicionariompb.com.br/artista/lenine/' },
  { month: 2, day: 12, year: 1941, title: "Nascimento de Dominguinhos",
    dimensions: ['cultural'], summary: "Nascia em Garanhuns Dominguinhos, acordeonista, cantor e compositor fundamental para a música nordestina.",
    source: 'https://dicionariompb.com.br/artista/dominguinhos/' },
  { month: 8, day: 17, year: 1951, title: "Nascimento de Elba Ramalho",
    dimensions: ['cultural'], summary: "Elba Ramalho nasceu na Paraíba, mas sua trajetória artística está fortemente associada à cena cultural pernambucana e nordestina.",
    source: 'https://dicionariompb.com.br/artista/elba-ramalho/' },
  { month: 3, day: 13, year: 1966, title: "Nascimento de Chico Science",
    dimensions: ['cultural'], summary: "Chico Science foi uma das vozes do manguebeat, que aproximou as batidas do maracatu do rock e do hip-hop.",
    source: 'https://pesquisaescolar.fundaj.gov.br/pt-br/artigo/chico-science/' },
  { month: 12, day: 5, year: 2012, title: "Frevo entra na Lista Representativa do Patrimônio Cultural Imaterial da Humanidade",
    dimensions: ['cultural'], summary: "A UNESCO reconheceu o Frevo como patrimônio cultural imaterial da humanidade.",
    source: 'https://bcr.iphan.gov.br/acoes-de-salvaguarda/reconhecimento-do-frevo-pela-unesco-como-patrimonio-cultural-imaterial-da-humanidade/' },
  { month: 7, day: 15, year: 2008, title: "Aprovação da Roda de Capoeira como Patrimônio Cultural do Brasil",
    dimensions: ['cultural', 'etnico'], summary: "O reconhecimento nacional integra a valorização de práticas culturais afro-brasileiras também presentes na história e na cultura pernambucanas.",
    source: 'https://bcr.iphan.gov.br/acoes-de-salvaguarda/registro-da-roda-de-capoeira-como-patrimonio-cultural-do-brasil/' },
];

export const CALENDAR = [...timeline, ...additional].sort((a, b) =>
  a.month - b.month || (a.day ?? 32) - (b.day ?? 32) || a.year - b.year
);
