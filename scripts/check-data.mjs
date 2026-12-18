import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ARTICLES_DATA as articles } from '../src/data/articlesData.ts';
import { TIMELINE_EVENTS as events } from '../src/data/timelineEventsData.ts';
import { CALENDAR } from '../src/data/calendarData.ts';
import { KEYWORDS_DICTIONARY as dictionary } from '../src/data/keywordsData.ts';
import { PERSONALITIES_DATA as profiles } from '../src/data/personalitiesData.ts';
import { REGIONS_DATA as regions } from '../src/data/regionsData.ts';
import { QUIZ_QUESTIONS as quiz } from '../src/data/quizData.ts';

const keywords = Object.values(dictionary);
for (const list of [articles, events, keywords, profiles, regions, quiz]) {
  const ids = new Set();
  for (const item of list) {
    assert(!ids.has(item.id), 'ID repetido: ' + item.id);
    ids.add(item.id);
  }
}
function checkIds(list, ids) {
  for (const id of ids) assert(list.some(item => item.id === id), 'Destino ausente: ' + id);
}
for (const item of [...articles, ...events]) {
  checkIds(regions, item.regionIds ?? [item.regionId]);
  for (const term of item.keywords) {
    const entry = dictionary[term];
    assert(entry?.definition.trim() && entry.term === term, 'Verifique o termo ' + term);
    assert((item.regionIds ? entry.relatedArticleIds : entry.relatedEventIds).includes(item.id), term);
  }
}
for (const event of events) {
  checkIds(events, [event.antecedentEventId, event.subsequentEventId].filter(id => id != null));
  if (/ de /i.test(event.dateStr)) assert(CALENDAR.some(item => item.event === event), event.dateStr);
}
for (const region of regions) checkIds(events, region.featuredEvents);
for (const entry of keywords) {
  checkIds(articles, entry.relatedArticleIds);
  checkIds(events, entry.relatedEventIds);
}
for (const profile of profiles) {
  if (profile.photo) assert(existsSync(profile.photo), profile.photo);
  for (const ref of profile.references ?? []) {
    assert(['https:', 'http:'].includes(new URL(ref.url).protocol), ref.url);
  }
}
for (const question of quiz) assert(question.options[question.correctIndex], question.question);
const dates = new Set();
for (const { day, month, year, title } of CALENDAR) {
  const date = new Date(year, month - 1, day ?? 1);
  assert(date.getMonth() === month - 1 && date.getDate() === (day ?? 1), title);
  const key = [year, month, day, title].join('/');
  assert(!dates.has(key), key);
  dates.add(key);
}
console.log(events.length, 'eventos,', keywords.length, 'verbetes,', profiles.filter(p => p.photo).length,
  'fotos,', dates.size, 'registros no calendário,', CALENDAR.filter(e => e.day).length, 'com dia definido.');
