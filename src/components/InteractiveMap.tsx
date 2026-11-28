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
          className="relative min-h-full transition-transform duration-200 ease-out py-3 sm:py-4 px-4 sm:px-12 flex items-center"
          style={{
            width: `max(100%, ${162.5 * zoomLevel}rem)`,
            background: 'radial-gradient(ellipse at 50% 50%, #FCFBF7 0%, #F5EFE6 100%)',
          }}
        >
          {/* Panoramic Cartographic Background — extracted from pernambuco_atlas_hist_rico.html */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <svg
              className="w-full h-full"
              viewBox="0 0 2800 760"
              preserveAspectRatio="xMidYMid slice"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                {/* Malha Cartográfica Fina com Cruzes de Registro Geodésico */}
                <pattern id="nauticalGrid" width="100" height="100" patternUnits="userSpaceOnUse">
                  <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#8C7B6B" strokeWidth="0.55" strokeDasharray="2 4" />
                  <path d="M -4 0 L 4 0 M 0 -4 L 0 4" fill="none" stroke="#7A6855" strokeWidth="0.7" />
                </pattern>
                {/* Sub-malha milimetrada ultra discreta */}
                <pattern id="subGrid" width="25" height="25" patternUnits="userSpaceOnUse">
                  <path d="M 25 0 L 0 0 0 25" fill="none" stroke="#9C8B7A" strokeWidth="0.3" opacity="0.45" />
                </pattern>
                {/* Padrão Geométrico Cordel (Agreste/Sertão) */}
                <pattern id="cordelPattern" width="36" height="36" patternUnits="userSpaceOnUse">
                  <path d="M0 18 L18 0 L36 18 L18 36 Z" fill="none" stroke="#8C6D46" strokeWidth="0.6" />
                  <circle cx="18" cy="18" r="1.5" fill="#8C6D46" />
                </pattern>
                {/* Marcador de Seta para Fluxo de Rios */}
                <marker id="flowArrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                  <path d="M 1 2 L 8 5 L 1 8" fill="none" stroke="#4F6D7A" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </marker>
              </defs>

              {/* 1. MALHAS CARTOGRÁFICAS */}
              <rect width="2800" height="760" fill="url(#subGrid)" opacity="0.09" />
              <rect width="2800" height="760" fill="url(#nauticalGrid)" opacity="0.14" />

              {/* Paralelos, Meridianos e Linhas Loxodrômicas */}
              <g opacity="0.14" stroke="#7A6855" fill="none">
                <line x1="0" y1="115" x2="2800" y2="115" strokeWidth="0.75" strokeDasharray="10 5 2 5" />
                <line x1="0" y1="645" x2="2800" y2="645" strokeWidth="0.75" strokeDasharray="10 5 2 5" />
                <line x1="420" y1="0" x2="420" y2="760" strokeWidth="0.65" strokeDasharray="4 6" />
                <line x1="980" y1="0" x2="980" y2="760" strokeWidth="0.65" strokeDasharray="4 6" />
                <line x1="1540" y1="0" x2="1540" y2="760" strokeWidth="0.65" strokeDasharray="4 6" />
                <line x1="2100" y1="0" x2="2100" y2="760" strokeWidth="0.65" strokeDasharray="4 6" />
                <line x1="2520" y1="0" x2="2520" y2="760" strokeWidth="0.65" strokeDasharray="4 6" />
                {/* Arcos de Projeção / Linhas Loxodrômicas */}
                <path d="M 380,-40 A 520,520 0 0,1 890,480" strokeWidth="0.6" strokeDasharray="3 5" />
                <path d="M 1980,780 A 680,680 0 0,1 2780,120" strokeWidth="0.7" strokeDasharray="4 4" />
                <line x1="2180" y1="560" x2="2760" y2="190" strokeWidth="0.65" strokeDasharray="6 4" />
                <line x1="2240" y1="610" x2="2790" y2="410" strokeWidth="0.6" strokeDasharray="3 5" />
              </g>

              {/* Coordenadas Geográficas */}
              <g opacity="0.14" fill="#7A6855" fontFamily="monospace" fontSize="9.5">
                <text x="48" y="107">09°23'S 40°30'O • VALE DO SÃO FRANCISCO</text>
                <text x="640" y="107">07°59'S 38°17'O • SERTÃO DO PAJEÚ</text>
                <text x="1220" y="107">08°17'S 35°58'O • PLANALTO DA BORBOREMA</text>
                <text x="1780" y="107">08°03'S 34°52'O • LITORAL ATLÂNTICO</text>
                <text x="2490" y="107">03°51'S 32°25'O • ARQUIPÉLAGO</text>
              </g>

              {/* Escala Cartográfica Gráfica */}
              <g transform="translate(80, 695)" opacity="0.14">
                <rect x="0" y="0" width="60" height="4" fill="#7A6855" fillOpacity="0.4" />
                <rect x="60" y="0" width="60" height="4" fill="none" stroke="#7A6855" strokeWidth="0.5" />
                <rect x="120" y="0" width="60" height="4" fill="#7A6855" fillOpacity="0.4" />
                <text x="0" y="-5" fontSize="8.5" fill="#7A6855" fontFamily="monospace">0</text>
                <text x="54" y="-5" fontSize="8.5" fill="#7A6855" fontFamily="monospace">50</text>
                <text x="112" y="-5" fontSize="8.5" fill="#7A6855" fontFamily="monospace">100</text>
                <text x="172" y="-5" fontSize="8.5" fill="#7A6855" fontFamily="monospace">150 km (25 Léguas)</text>
              </g>

              {/* Rosa dos Ventos Cartográfica */}
              <g transform="translate(520, 175)" opacity="0.20" stroke="#6E5D4F" fill="none">
                <circle cx="0" cy="0" r="38" strokeWidth="0.7" strokeDasharray="2 2" />
                <circle cx="0" cy="0" r="28" strokeWidth="0.6" />
                <circle cx="0" cy="0" r="10" strokeWidth="0.5" />
                <polygon points="0,-46 5,-9 0,0 -5,-9" fill="#6E5D4F" fillOpacity="0.35" />
                <polygon points="0,46 5,9 0,0 -5,9" />
                <polygon points="46,0 9,5 0,0 9,-5" />
                <polygon points="-46,0 -9,5 0,0 -9,-5" />
                <polygon points="26,-26 6,-2 0,0 2,-6" strokeWidth="0.6" />
                <polygon points="-26,-26 -2,-6 0,0 -6,-2" strokeWidth="0.6" />
                <polygon points="26,26 2,6 0,0 6,2" strokeWidth="0.6" />
                <polygon points="-26,26 -6,2 0,0 -2,6" strokeWidth="0.6" />
                <text x="-3.5" y="-50" fontSize="9" fill="#6E5D4F" stroke="none" fontWeight="bold">N</text>
                <text x="50" y="3" fontSize="8.5" fill="#6E5D4F" stroke="none">L</text>
                <text x="-58" y="3" fontSize="8.5" fill="#6E5D4F" stroke="none">O</text>
                <text x="-3" y="57" fontSize="8.5" fill="#6E5D4F" stroke="none">S</text>
              </g>

              {/* 2. RELEVO & MONTANHAS MINIMALISTAS */}
              <g fill="none">
                {/* Curvas de nível — Depressão Sertaneja */}
                <g opacity="0.14" stroke="#9C7A3C" strokeWidth="0.9">
                  <path d="M 60,220 C 140,185 240,195 310,235 C 365,265 330,305 240,300 C 145,295 35,255 60,220 Z" />
                  <path d="M 105,232 C 160,208 225,214 275,240 C 310,258 285,282 225,278 C 160,275 88,252 105,232 Z" strokeDasharray="3 3" />
                </g>
                {/* Chapada do Araripe */}
                <g transform="translate(610, 175)" opacity="0.20" stroke="#8C5828">
                  <path d="M 0,68 L 48,22 L 235,22 L 285,68" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M 22,68 L 62,32 L 222,32 L 262,68" strokeWidth="0.8" strokeDasharray="3 3" />
                  <path d="M 65,22 L 62,32 M 95,22 L 95,32 M 125,22 L 125,32 M 155,22 L 155,32 M 185,22 L 185,32 M 215,22 L 218,32" strokeWidth="0.65" />
                  <text x="92" y="15" fontSize="8.5" fill="#8C5828" stroke="none" fontFamily="Georgia, serif" fontStyle="italic">Chapada do Araripe</text>
                </g>
                {/* Serras do Sertão & Vale do Catimbau */}
                <g transform="translate(790, 525)" opacity="0.20" stroke="#8C5828" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="0,55 38,14 72,44 108,8 148,50 175,28 205,55" />
                  <polyline points="38,14 46,34 32,46" strokeWidth="0.75" />
                  <polyline points="108,8 118,30 100,45" strokeWidth="0.75" />
                  <text x="58" y="68" fontSize="8.5" fill="#8C5828" stroke="none" fontFamily="Georgia, serif" fontStyle="italic">Serras do Pajeú &amp; Catimbau</text>
                </g>
                {/* Planalto da Borborema */}
                <g transform="translate(1090, 185)" opacity="0.20" stroke="#7E4864" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M 0,65 L 45,26 L 82,48 L 135,12 L 188,46 L 235,20 L 290,65" />
                  <path d="M 135,12 L 145,35 L 126,52" strokeWidth="0.75" />
                  <path d="M 235,20 L 242,40 L 226,54" strokeWidth="0.75" />
                  <path d="M -15,74 Q 145,48 310,74" strokeWidth="0.8" strokeDasharray="4 4" />
                  <text x="88" y="84" fontSize="8.5" fill="#7E4864" stroke="none" fontFamily="Georgia, serif" fontStyle="italic">Planalto da Borborema</text>
                </g>
                {/* Morro do Pico — Fernando de Noronha */}
                <g transform="translate(2510, 175)" opacity="0.20" stroke="#2B4C7E" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M 0,92 Q 25,80 55,92 Z" />
                  <path d="M 65,92 Q 95,75 125,82 L 145,18 C 148,11 155,11 158,18 L 172,74 Q 205,72 235,92 Z" />
                  <path d="M 145,18 L 151,54 L 142,76" strokeWidth="0.75" />
                  <line x1="-18" y1="92" x2="255" y2="92" strokeWidth="1" />
                  <text x="115" y="106" fontSize="8.5" fill="#2B4C7E" stroke="none" fontFamily="Georgia, serif" fontStyle="italic">Morro do Pico (323m)</text>
                </g>
              </g>

              {/* 3. REDE HIDROGRÁFICA */}
              <g fill="none" strokeLinecap="round">
                {/* Rio São Francisco */}
                <path
                  d="M -30,618 C 110,582 235,648 395,606 C 540,568 665,632 825,596 C 905,578 965,595 1020,615"
                  stroke="#4F6D7A" strokeWidth="1.6" opacity="0.18"
                  markerMid="url(#flowArrow)"
                />
                <path
                  d="M -30,623 C 110,587 235,653 395,611 C 540,573 665,637 825,601 C 905,583 965,600 1020,620"
                  stroke="#4F6D7A" strokeWidth="0.65" strokeDasharray="8 4" opacity="0.18"
                />
                <text x="145" y="594" fontSize="9.5" fill="#4F6D7A" fontFamily="Georgia, serif" fontStyle="italic" opacity="0.24">Rio São Francisco</text>
                {/* Rio Pajeú */}
                <path d="M 735,255 C 715,355 755,465 710,598" stroke="#4F6D7A" strokeWidth="1.15" opacity="0.18" markerMid="url(#flowArrow)" />
                <text x="738" y="485" fontSize="8.5" fill="#4F6D7A" fontFamily="Georgia, serif" fontStyle="italic" opacity="0.24">Rio Pajeú</text>
                {/* Rio Moxotó */}
                <path d="M 945,275 C 920,380 960,485 912,592" stroke="#4F6D7A" strokeWidth="1.05" opacity="0.18" />
                <text x="952" y="495" fontSize="8.5" fill="#4F6D7A" fontFamily="Georgia, serif" fontStyle="italic" opacity="0.24">Rio Moxotó</text>
                {/* Rio Capibaribe */}
                <path
                  d="M 1220,285 C 1410,315 1620,260 1835,295 C 1965,315 2075,285 2195,305"
                  stroke="#3B6E75" strokeWidth="1.25" opacity="0.18" markerMid="url(#flowArrow)"
                />
                <text x="1665" y="272" fontSize="8.5" fill="#3B6E75" fontFamily="Georgia, serif" fontStyle="italic" opacity="0.24">Rio Capibaribe</text>
                {/* Rio Ipojuca & Una */}
                <path
                  d="M 1280,535 C 1485,510 1685,555 1895,525 C 2015,508 2110,535 2210,525"
                  stroke="#3B6E75" strokeWidth="1.15" opacity="0.18" markerMid="url(#flowArrow)"
                />
                <text x="1690" y="548" fontSize="8.5" fill="#3B6E75" fontFamily="Georgia, serif" fontStyle="italic" opacity="0.24">Rio Ipojuca &amp; Una</text>
              </g>

              {/* 4. ROTAS HISTÓRICAS & ELEMENTOS REGIONAIS */}
              <g fill="none">
                {/* Rota dos Tropeiros */}
                <path
                  d="M 220,565 C 430,525 650,555 880,515 C 1060,485 1210,510 1350,490"
                  stroke="#8C5A2B" strokeWidth="1.2" strokeDasharray="5 5" opacity="0.20"
                />
                <text x="455" y="528" fontSize="8.5" fill="#8C5A2B" fontFamily="monospace" opacity="0.20">--- ROTA DOS TROPEIROS &amp; BOIADAS ---</text>
                {/* Caminhos do Açúcar */}
                <path
                  d="M 1520,485 C 1710,455 1910,495 2135,465"
                  stroke="#2D6A4F" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.20"
                />
                <text x="1735" y="465" fontSize="8.5" fill="#2D6A4F" fontFamily="monospace" opacity="0.20">--- CAMINHOS DO AÇÚCAR ---</text>
                {/* Sol Sertanejo */}
                <g transform="translate(880, 145)" opacity="0.14" stroke="#9A5B2C" strokeWidth="1.1">
                  <circle cx="0" cy="0" r="18" fill="none" />
                  <circle cx="0" cy="0" r="12" fill="none" strokeDasharray="2 2" />
                  <line x1="0" y1="-28" x2="0" y2="-21" /><line x1="0" y1="21" x2="0" y2="28" />
                  <line x1="-28" y1="0" x2="-21" y2="0" /><line x1="21" y1="0" x2="28" y2="0" />
                </g>
                {/* Arcos de Aqueduto / Engenho — Zona da Mata */}
                <g transform="translate(1610, 560)" opacity="0.20" stroke="#2D6A4F" strokeWidth="1.3">
                  <line x1="0" y1="12" x2="210" y2="12" />
                  <path d="M 15,62 L 15,38 A 18,18 0 0,1 51,38 L 51,62" />
                  <path d="M 68,62 L 68,38 A 18,18 0 0,1 104,38 L 104,62" />
                  <path d="M 121,62 L 121,38 A 18,18 0 0,1 157,38 L 157,62" />
                  <path d="M 174,62 L 174,38 A 18,18 0 0,1 198,38 L 198,62" />
                </g>
                {/* Linha dos Arrecifes e Ondas Atlânticas */}
                <path d="M 2050,550 L 2390,550" stroke="#1D5B8C" strokeWidth="2.5" strokeDasharray="16 6 6 6" opacity="0.20" />
                <path d="M 2040,572 Q 2085,562 2130,572 T 2220,572 T 2310,572 T 2400,572" stroke="#1D5B8C" strokeWidth="1.2" opacity="0.20" />
                <path d="M 2465,565 Q 2520,550 2575,565 T 2685,565 T 2795,565" stroke="#2B4C7E" strokeWidth="1.3" opacity="0.20" />
              </g>

              {/* Linha de Conexão Contínua ligando as 6 Regiões */}
              <path
                d="M 180,390 C 520,350 860,430 1240,385 C 1620,340 2020,420 2640,380"
                fill="none" stroke="#8C7B6B" strokeWidth="1.6" strokeDasharray="5 5" opacity="0.14"
              />
            </svg>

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
        className="flex absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#FDFBF7] hover:bg-white text-[#8B5E3C] border-2 border-[#D6CEBF] hover:border-[#8B5E3C] hover:scale-110 active:scale-95 items-center justify-center shadow-lg transition-all cursor-pointer"
        title="Rolar para o Oeste (esquerda)"
        aria-label="Rolar para esquerda"
      >
        <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
      </button>

      <button
        onClick={() => handleScrollStep('right')}
        className="flex absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#FDFBF7] hover:bg-white text-[#8B5E3C] border-2 border-[#D6CEBF] hover:border-[#8B5E3C] hover:scale-110 active:scale-95 items-center justify-center shadow-lg transition-all cursor-pointer"
        title="Rolar para o Leste (direita)"
        aria-label="Rolar para direita"
      >
        <ChevronRight className="w-6 h-6 stroke-[2.5]" />
      </button>

    </div>
  );
};
