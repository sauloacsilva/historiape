import mapBackground from '../img/mapape.jpeg';
import React, { useRef, useState, useEffect } from 'react';
import { REGIONS_DATA } from '../data/regionsData';
import { TIMELINE_EVENTS } from '../data/timelineEventsData';
import { Region, TimelineEvent, DimensionType } from '../types';
import { DIMENSIONS } from '../data/dimensionsData';
import { Compass, MoveRight, ZoomIn, ZoomOut, MapPin, Sparkles, Navigation, Layers, ChevronLeft, ChevronRight } from 'lucide-react';

interface InteractiveMapProps {
  selectedRegion: Region | null;
  onSelectRegion: (region: Region | null) => void;
  onSelectEvent: (event: TimelineEvent) => void;
  selectedDimension: DimensionType | 'all';
  searchQuery?: string;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  selectedRegion,
  onSelectRegion,
  onSelectEvent,
  selectedDimension,
  searchQuery = '',
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [expandedRegionId, setExpandedRegionId] = useState<string | null>(null);

  const activeRegionId = selectedRegion?.id || null;
  const query = searchQuery.trim().toLowerCase();

  // Filter events based on dimension and searchQuery if selected
  const filteredEvents = TIMELINE_EVENTS.filter((e) => {
    const matchesDimension = selectedDimension === 'all' || e.dimensions.includes(selectedDimension);
    const matchesQuery =
      !query ||
      e.title.toLowerCase().includes(query) ||
      e.summary.toLowerCase().includes(query) ||
      e.year.toString().includes(query) ||
      e.keyFigures.some((f) => f.toLowerCase().includes(query)) ||
      e.keywords.some((k) => k.toLowerCase().includes(query));

    return matchesDimension && matchesQuery;
  });

  const handleScrollToRegion = (xPosPercent: number) => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const targetScrollLeft = (container.scrollWidth * xPosPercent) / 100 - container.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetScrollLeft),
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    if (selectedRegion) {
      const timer = setTimeout(() => {
        handleScrollToRegion(selectedRegion.xPosition);
      }, 100);
      setExpandedRegionId(selectedRegion.id);
      return () => clearTimeout(timer);
    } else {
      setExpandedRegionId(null);
    }
  }, [selectedRegion]);

  const handleRegionClick = (region: Region) => {
    if (expandedRegionId === region.id) {
      setExpandedRegionId(null);
      onSelectRegion(null);
    } else {
      setExpandedRegionId(region.id);
      onSelectRegion(region);
      handleScrollToRegion(region.xPosition);
    }
  };

  const handleScrollStep = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const scrollAmount = Math.max(300, container.clientWidth * 0.7);
    container.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  const handleZoom = (direction: 'in' | 'out') => {
    setZoomLevel(prev => {
      if (direction === 'in') return Math.min(prev + 0.15, 1.4);
      return Math.max(prev - 0.15, 0.85);
    });
  };

  return (
    <div className="relative w-full flex-1 h-full min-h-0 bg-[#F7F4ED] overflow-hidden flex flex-col select-none">
      
      {/* 1. Header Navigation Bar (Responsive on Mobile & Desktop) */}
      <div className="relative z-20 w-full px-3 sm:px-6 py-2.5 bg-[#FDFBF7]/90 backdrop-blur-md border-b border-[#E2DBD0] flex items-center justify-between gap-2 shadow-2xs">
        
        {/* Region Pills: horizontally scrollable on mobile */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 max-w-full">
          <div className="flex items-center gap-1 text-[11px] font-bold text-[#8C857B] px-1.5 shrink-0 hidden sm:flex">
            <Compass className="w-3.5 h-3.5 text-[#8B5E3C]" />
            <span>Regiões:</span>
          </div>

          {REGIONS_DATA.map((region) => {
            const isSelected = activeRegionId === region.id;
            return (
              <button
                key={region.id}
                onClick={() => handleRegionClick(region)}
                style={{
                  backgroundColor: isSelected ? region.accentColor : '#F3EFE6',
                  color: isSelected ? '#FFFFFF' : '#4A5568',
                }}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-2xs ${
                  isSelected ? 'scale-105 shadow-sm' : 'hover:bg-[#EAE4D7]'
                }`}
              >
                {region.shortCode}
                <span className="hidden md:inline ml-1 font-normal opacity-90">• {region.name.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Zoom & Helper Indicator */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden lg:flex items-center gap-1 text-[11px] font-medium text-[#78716C] bg-[#F3EFE6] px-2.5 py-1 rounded-full">
            <MoveRight className="w-3 h-3 text-[#8B5E3C]" />
            <span>Oeste ➔ Leste</span>
          </div>

          <div className="flex items-center bg-[#F3EFE6] rounded-full p-0.5 border border-[#E2DBD0]">
            <button
              onClick={() => handleZoom('out')}
              className="p-1 rounded-full hover:bg-white text-[#5C5549] transition-colors cursor-pointer"
              title="Reduzir zoom"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-bold text-[#8B5E3C] px-1.5">{Math.round(zoomLevel * 100)}%</span>
            <button
              onClick={() => handleZoom('in')}
              className="p-1 rounded-full hover:bg-white text-[#5C5549] transition-colors cursor-pointer"
              title="Aumentar zoom"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Main Horizontal Scroll Container */}
      <div
        ref={scrollContainerRef}
        className="flex-1 w-full overflow-x-auto overflow-y-auto cursor-grab active:cursor-grabbing no-scrollbar scroll-smooth relative"
      >
        {/* Track Width adjusted for mobile and desktop */}
        <div
          className="relative min-h-full transition-transform duration-200 ease-out py-3 sm:py-4 px-4 sm:px-20 flex items-center"
          style={{
            width: `max(100%, ${162.5 * zoomLevel}rem)`,
            background: 'radial-gradient(ellipse at 50% 50%, #FCFBF7 0%, #F5EFE6 100%)',
          }}
        >
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            <img src={mapBackground} alt="" className="w-full h-full object-cover opacity-45" />
            {/* Vinheta suave nas bordas para integrar ao papel */}
            <div
              className="absolute inset-0"
              style={{
                background: `
                  linear-gradient(to bottom, #F7F4ED 0%, transparent 8%, transparent 93%, #F7F4ED 100%),
                  linear-gradient(to right, #F7F4ED 0%, transparent 5%, transparent 95%, #F7F4ED 100%)
                `,
              }}
            />
          </div>

          {/* Compass & Territorial Scale (Discreet Watermark in Corner) */}
          <div className="absolute bottom-4 left-6 hidden sm:flex items-center gap-2.5 text-[#8C857B] opacity-70 pointer-events-none">
            <Compass className="w-5 h-5 text-[#8B5E3C]" />
            <span className="text-[11px] font-semibold">Estado de Pernambuco • ~980 km de extensão territorial</span>
          </div>

          {/* Region Cards Track */}
          <div className="relative w-full flex items-center justify-between gap-6 sm:gap-10 my-auto">
            {REGIONS_DATA.map((region, idx) => {
              const isSelected = activeRegionId === region.id;
              const regionEvents = filteredEvents.filter(e => region.featuredEvents.includes(e.id));

              return (
                <div
                  key={region.id}
                  className="relative shrink-0 transition-all duration-300 my-auto"
                  style={{
                    width: `min(85vw, ${22.5 * zoomLevel}rem)`,
                  }}
                >
                  {/* Region Card Container with Clean Design */}
                  <div
                    onClick={() => handleRegionClick(region)}
                    style={{
                      backgroundColor: region.colorPastel,
                      borderColor: isSelected ? region.accentColor : '#E2DBD0',
                    }}
                    className={`p-5 sm:p-6 rounded-3xl border-2 transition-all duration-200 cursor-pointer relative overflow-hidden ${
                      isSelected
                        ? 'ring-4 ring-[#8B5E3C]/25 shadow-lg scale-101'
                        : 'shadow-xs hover:shadow-md hover:border-[#8B5E3C]/40'
                    }`}
                  >
                    {/* Header Banner */}
                    <div className="flex items-start justify-between gap-2 mb-2.5">
                      <div>
                        <span
                          style={{ backgroundColor: region.accentColor }}
                          className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white uppercase tracking-wider mb-1"
                        >
                          {region.shortCode}
                        </span>
                        <h3 className="text-lg sm:text-xl font-bold text-[#2C3531] leading-tight">
                          {region.name}
                        </h3>
                      </div>
                      <div
                        style={{ color: region.accentColor }}
                        className="w-7 h-7 rounded-full bg-white/80 flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs"
                      >
                        0{idx + 1}
                      </div>
                    </div>

                    <p className="text-xs font-medium text-[#4A5568] italic mb-3.5">
                      "{region.subTitle}"
                    </p>

                    {/* Highlights list */}
                    <div className="space-y-1.5 text-xs text-[#2C3531] mb-3.5">
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#8B5E3C] shrink-0 mt-0.5" />
                        <span className="line-clamp-1">
                          <strong>Cidades:</strong> {region.cities.slice(0, 3).join(', ')}
                        </span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-[#8B5E3C] shrink-0 mt-0.5" />
                        <span className="line-clamp-2">
                          <strong>Papel Histórico:</strong> {region.historicalRole}
                        </span>
                      </div>
                    </div>

                    {/* Cultural chips */}
                    <div className="flex flex-wrap gap-1 mb-3.5">
                      {region.culturalHighlights.slice(0, 3).map((cult, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-white/80 border border-black/5 text-[10px] font-semibold text-[#334155]"
                        >
                          ✨ {cult}
                        </span>
                      ))}
                    </div>

                    {/* Action button */}
                    <div className="pt-2.5 border-t border-black/10 flex items-center justify-between text-xs font-bold text-[#8B5E3C]">
                      <span>{isSelected ? 'Ocultar detalhes' : 'Explorar História'}</span>
                      <Sparkles className="w-3.5 h-3.5 text-[#8B5E3C]" />
                    </div>
                  </div>

                  {/* Collapsible Timeline Events attached to card */}
                  <div
                    className={`mt-3 space-y-2 overflow-hidden transition-all duration-300 ${
                      expandedRegionId === region.id ? 'max-h-72 opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
                    }`}
                  >
                    <p className="text-[10px] font-bold text-[#8C857B] uppercase tracking-wider flex items-center gap-1 px-1">
                      <Navigation className="w-3 h-3 text-[#8B5E3C]" />
                      <span>Eventos Relevantes ({regionEvents.length}):</span>
                    </p>

                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 no-scrollbar">
                      {regionEvents.map((evt) => (
                        <div
                          key={evt.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectEvent(evt);
                          }}
                          className="p-2 rounded-xl bg-[#FDFBF7] border border-[#E2DBD0] hover:border-[#8B5E3C] hover:bg-[#FEF3C7]/40 transition-all cursor-pointer shadow-2xs flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="px-1.5 py-0.5 rounded-md bg-[#EFEADF] text-[10px] font-black text-[#8B5E3C] shrink-0">
                              {evt.year}
                            </span>
                            <span className="text-xs font-semibold text-[#2C3531] truncate">
                              {evt.title}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {evt.dimensions.slice(0, 2).map((dimKey) => {
                              const dim = DIMENSIONS[dimKey];
                              return (
                                <span
                                  key={dimKey}
                                  style={{ backgroundColor: dim.pastelBg, color: dim.pastelText }}
                                  className="w-2 h-2 rounded-full inline-block"
                                  title={dim.label}
                                />
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Floating Left & Right Arrows (Visible on all screen sizes, touch-friendly) */}
      <button
        onClick={() => handleScrollStep('left')}
        className="hidden sm:flex absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#FDFBF7] hover:bg-white text-[#8B5E3C] border-2 border-[#D6CEBF] hover:border-[#8B5E3C] hover:scale-110 active:scale-95 items-center justify-center shadow-lg transition-all cursor-pointer"
        title="Rolar para o Oeste (esquerda)"
        aria-label="Rolar para esquerda"
      >
        <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
      </button>

      <button
        onClick={() => handleScrollStep('right')}
        className="hidden sm:flex absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#FDFBF7] hover:bg-white text-[#8B5E3C] border-2 border-[#D6CEBF] hover:border-[#8B5E3C] hover:scale-110 active:scale-95 items-center justify-center shadow-lg transition-all cursor-pointer"
        title="Rolar para o Leste (direita)"
        aria-label="Rolar para direita"
      >
        <ChevronRight className="w-6 h-6 stroke-[2.5]" />
      </button>

    </div>
  );
};
