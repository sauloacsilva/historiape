import { useEffect, useState } from 'react';
import { CALENDAR, MONTHS } from '../data/calendarData';
import { DIMENSIONS } from '../data/dimensionsData';
import type { DimensionType, TimelineEvent } from '../types';

interface Props {
  dimension: DimensionType | 'all';
  query: string;
  onSelectEvent: (event: TimelineEvent) => void;
}

export default function HistoricalCalendar({ dimension, query, onSelectEvent }: Props) {
  const now = new Date();
  const year = now.getFullYear();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [day, setDay] = useState<number>();
  useEffect(() => setDay(undefined), [query, dimension]);
  const matches = CALENDAR.filter(item =>
    (dimension === 'all' || item.dimensions.includes(dimension)) &&
    [item.title, item.summary, item.year, MONTHS[item.month - 1], item.event?.keywords.join(' ')]
      .join(' ').toLowerCase().includes(query)
  );
  const monthly = matches.filter(item => item.month === month);
  const agenda = monthly.filter(item => !day || day === item.day);
  const monthName = MONTHS[month - 1];
  const offset = new Date(year, month - 1, 1).getDay();
  const days = new Date(year, month, 0).getDate();

  return (
    <section aria-label="Calendário histórico" className="space-y-5">
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {MONTHS.map((name, index) => (
          <button key={name} aria-pressed={index + 1 === month}
            onClick={() => { setMonth(index + 1); setDay(undefined); }}
            className="rounded-xl bg-[#F3EFE6] p-2 text-xs font-semibold aria-pressed:bg-[#2C3531] aria-pressed:text-white cursor-pointer">
            {name} <span className="opacity-80">({matches.filter(e => e.month === index + 1).length})</span>
          </button>
        ))}
      </div>
      <div className="grid md:grid-cols-[2fr_3fr] gap-5 items-start">
        <div className="border border-[#E2DBD0] rounded-3xl bg-white/60 p-4">
          <h2 className="font-bold text-lg mb-4">{monthName} de {year}</h2>
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(name => <strong key={name}>{name}</strong>)}
            {Array.from({ length: days }, (_, i) => {
              const number = i + 1;
              const events = monthly.filter(e => e.day === number);
              return (
                <button key={number} style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
                  disabled={!events.length} aria-pressed={day === number}
                  aria-label={number + ' de ' + monthName + ', eventos: ' + events.length}
                  title={events.map(e => e.title).join(' • ')}
                  onClick={() => setDay(day === number ? undefined : number)}
                  className="aspect-square rounded-lg bg-[#FEF3C7] text-[#92400E] font-bold cursor-pointer disabled:cursor-default disabled:bg-transparent disabled:text-stone-500 disabled:font-normal aria-pressed:bg-[#8B5E3C] aria-pressed:text-white">
                  {number}
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-stone-600">Selecione uma data destacada para ver os acontecimentos desse dia.</p>
        </div>
        <div aria-live="polite" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">{day && day + ' de '}{monthName} · {agenda.length} registro(s)</h2>
            {day && <button className="text-xs underline cursor-pointer" onClick={() => setDay(undefined)}>Ver mês inteiro</button>}
          </div>
          {!agenda.length && <p className="text-sm">Nenhum registro para esta seleção. Experimente outro mês ou altere os filtros.</p>}
          {agenda.map(item => (
            <article key={item.title} className="rounded-2xl p-4 border border-[#E2DBD0] bg-white/60 space-y-2">
              <div className="text-xs font-bold text-[#8B5E3C]">
                {item.day ? item.day + ' de ' : ''}{monthName} de {item.year}{!item.day && ' · Dia não informado'}
              </div>
              <h3 className="font-bold">{item.title}</h3>
              <p className="text-sm leading-relaxed">{item.summary}</p>
              <div className="flex flex-wrap gap-2 text-xs items-center">
                {item.dimensions.map(d => <span key={d} className="px-2 py-1 rounded-lg"
                  style={{ background: DIMENSIONS[d].pastelBg, color: DIMENSIONS[d].pastelText }}>{DIMENSIONS[d].label}</span>)}
                {item.event && <button className="underline cursor-pointer" onClick={() => onSelectEvent(item.event!)}>Abrir ficha</button>}
                {item.source && <a href={item.source} target="_blank" rel="noreferrer" className="underline">Consultar fonte ↗</a>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
