import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  HelpCircle,
  Layers,
  Lock,
  Ruler,
  Sparkles,
} from 'lucide-react';
import { COUNTRIES } from '../data/countries';
import { MONUMENT_STATIONS } from '../data/monuments';
import { CountryId, ExpeditionProgress, MonumentStation } from '../types/monument';
import { ArchaeologicalGuidePanel } from './ArchaeologicalGuidePanel';
import { MonumentImage } from './MonumentImage';

interface StationTourViewProps {
  station: MonumentStation;
  progress: ExpeditionProgress;
  onSelectStation: (stationId: string) => void;
  onSelectCountry: (countryId: CountryId) => void;
  onChangeTab: (
    stationId: string,
    tab: 'archaeology' | 'architecture' | 'quiz'
  ) => void;
  onExploreElement: (elementId: string) => void;
  onSubmitAnswer: (
    stationId: string,
    questionId: string,
    selectedIndex: number,
    correctIndex: number
  ) => void;
  onGoToNextStation: () => void;
  onOpenJournal: () => void;
  onOpenPlanner: () => void;
}

export function StationTourView({
  station,
  progress,
  onSelectStation,
  onSelectCountry,
  onChangeTab,
  onExploreElement,
  onSubmitAnswer,
  onGoToNextStation,
  onOpenJournal,
  onOpenPlanner,
}: StationTourViewProps) {
  const activeTab = progress.activeTabByStation[station.id] ?? 'archaeology';
  const [expandedElementId, setExpandedElementId] = useState<string | null>(
    station.architecturalInfo.elements[0]?.id ?? null
  );
  const [visibleHints, setVisibleHints] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setExpandedElementId(station.architecturalInfo.elements[0]?.id ?? null);
  }, [station.id, station.architecturalInfo.elements]);

  const countryStations = MONUMENT_STATIONS.filter(
    (s) => s.countryId === station.countryId
  );
  const unlockedInCountry = progress.unlockedByCountry[station.countryId] ?? 1;

  const solvedInStation = station.quiz.filter(
    (q) => progress.answeredQuestions[q.id]?.isCorrect === true
  ).length;
  const isStationCompleted = solvedInStation === station.quiz.length;

  const nextInCountry = countryStations.find(
    (s) => s.orderInCountry === station.orderInCountry + 1
  );
  const currentCountryIdx = COUNTRIES.findIndex(
    (c) => c.id === station.countryId
  );
  const nextCountry = COUNTRIES[currentCountryIdx + 1];
  const isVeryLastStation = !nextInCountry && !nextCountry;

  const handleToggleElement = (elementId: string) => {
    setExpandedElementId((prev) => (prev === elementId ? null : elementId));
    onExploreElement(elementId);
  };

  const handleToggleHint = (questionId: string) => {
    setVisibleHints((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 pt-4 pb-24 md:pb-12">
      {/* Prominent Home AI Trip Planner Call-to-Action */}
      <div className="mb-4 bg-white rounded-2xl border border-slate-200 p-4 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#78350F]">
            مسار الآثار — جولة في معالم الوطن العربي
          </p>
          <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
            تريدين مساراً يومياً مخصصاً من معالم التطبيق حسب الفئة ونوع الرحلة؟
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenPlanner}
          className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#78350F] hover:bg-[#5F290B] active:scale-[0.99] text-white text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>خططي رحلتي بالذكاء الاصطناعي</span>
        </button>
      </div>

      {/* Country Quick Selector Strip (Mobile & Desktop) */}
      <div className="mb-4">
        <div
          role="tablist"
          aria-label="اختيار الدولة"
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          {COUNTRIES.map((c) => {
            const activeCountry = c.id === station.countryId;
            const countryCompleted = MONUMENT_STATIONS.filter(
              (s) =>
                s.countryId === c.id &&
                progress.completedStationIds.includes(s.id)
            ).length;

            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={activeCountry}
                onClick={() => onSelectCountry(c.id)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 border transition-all flex items-center gap-2 cursor-pointer ${
                  activeCountry
                    ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:text-slate-950'
                }`}
              >
                <span>{c.name}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    activeCountry ? 'text-slate-200' : 'text-slate-500'
                  }`}
                >
                  {countryCompleted}/4
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile 4-Station Strip for Active Country */}
      <div className="lg:hidden mb-4">
        <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
          <span className="font-medium tabular-nums">
            {station.country} · الموقع {station.orderInCountry} من 4
          </span>
          <span className="tabular-nums">
            اختبار العبور: {solvedInStation} / {station.quiz.length}
          </span>
        </div>
        <div
          className="grid grid-cols-4 gap-2"
          role="group"
          aria-label={`مواقع ${station.country} الأثرية`}
        >
          {countryStations.map((item) => {
            const unlocked = item.orderInCountry <= unlockedInCountry;
            const completed = progress.completedStationIds.includes(item.id);
            const active = item.id === station.id;

            return (
              <button
                key={item.id}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectStation(item.id)}
                aria-label={`الموقع ${item.orderInCountry}: ${item.name}${!unlocked ? ' (مقفل)' : ''}`}
                className={`min-h-[48px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                  active
                    ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                    : completed
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100 cursor-pointer'
                    : unlocked
                    ? 'bg-white text-slate-800 border-slate-200 hover:border-slate-300 cursor-pointer'
                    : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                }`}
              >
                {unlocked ? (
                  <>
                    <span className="tabular-nums">0{item.orderInCountry}</span>
                    {completed && (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">0{item.orderInCountry}</span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Responsive 2-Column Editorial Layout */}
      <div className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
        {/* Column A (Right in RTL): Visual Monument Frame + Desktop Country 4-Site Rail */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20 space-y-5">
          <figure className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <MonumentImage
              src={station.imagePath}
              drawingVariant={station.drawingVariant}
              alt={station.imageAlt}
              title={station.name}
              country={station.country}
              era={station.era}
            />
            <figcaption className="px-4 py-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>{station.imageAlt}</span>
              <span className="font-mono tabular-nums text-slate-500" dir="ltr">
                {station.coordinates}
              </span>
            </figcaption>
          </figure>

          {/* Desktop 4-Station Rail for Active Country */}
          <div className="hidden lg:block bg-white rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">
                مواقع {station.country} الأثرية
              </h2>
              <span className="text-xs text-slate-600 tabular-nums">
                مفتوح {unlockedInCountry} من 4
              </span>
            </div>
            <div className="space-y-1.5">
              {countryStations.map((item) => {
                const unlocked = item.orderInCountry <= unlockedInCountry;
                const completed = progress.completedStationIds.includes(item.id);
                const active = item.id === station.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onSelectStation(item.id)}
                    className={`w-full min-h-[52px] px-3 py-2.5 rounded-xl text-right flex items-center justify-between gap-3 transition-colors border ${
                      active
                        ? 'bg-[#1E3A5F] text-white border-[#1E3A5F] cursor-pointer'
                        : unlocked
                        ? 'bg-white text-slate-800 border-transparent hover:bg-slate-50 hover:border-slate-200 cursor-pointer'
                        : 'bg-slate-50 text-slate-400 border-transparent cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`text-xs font-mono tabular-nums shrink-0 ${
                          active ? 'text-slate-200' : 'text-slate-500'
                        }`}
                      >
                        0{item.orderInCountry}.
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate">{item.name}</p>
                        <p
                          className={`text-xs truncate ${
                            active ? 'text-slate-200' : 'text-slate-500'
                          }`}
                        >
                          {item.city} · {item.era}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0">
                      {completed ? (
                        <CheckCircle2
                          className={`w-4 h-4 ${
                            active ? 'text-emerald-300' : 'text-emerald-700'
                          }`}
                          aria-label="محطة مكتملة"
                        />
                      ) : !unlocked ? (
                        <Lock className="w-4 h-4" aria-label="محطة مقفلة" />
                      ) : (
                        <Compass className="w-4 h-4 opacity-70" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Column B (Left in RTL): Monument Briefing, Architectural Breakdown, & Quiz Gate */}
        <section className="lg:col-span-7 mt-5 lg:mt-0 space-y-6">
          {/* Monument Header */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
            {/* Unboxed Zero-Pill Metadata Line */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-600 mb-2">
              <span className="font-bold text-[#1E3A5F]">
                {station.country} — الموقع 0{station.orderInCountry}
              </span>
              <span aria-hidden="true">·</span>
              <span>{station.city}</span>
              <span aria-hidden="true">·</span>
              <span>{station.era}</span>
              <span aria-hidden="true">·</span>
              <span>{station.unescoYear.includes('19') || station.unescoYear.includes('20') ? `يونسكو ${station.unescoYear}` : station.unescoYear}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-950 font-serif leading-snug">
              {station.name}
            </h1>
            <p className="text-sm sm:text-base text-[#78350F] font-medium mt-1">
              {station.subtitle}
            </p>
            <p className="text-base text-slate-700 leading-relaxed mt-4">
              {station.summary}
            </p>

            {/* Large Touch-Friendly Segmented Tab Controls */}
            <div
              role="tablist"
              aria-label="أقسام استكشاف المعلم"
              className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-2xl mt-6"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'archaeology'}
                onClick={() => onChangeTab(station.id, 'archaeology')}
                className={`min-h-[48px] px-2 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === 'archaeology'
                    ? 'bg-white text-[#1E3A5F] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">المعلومات الأثرية</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'architecture'}
                onClick={() => onChangeTab(station.id, 'architecture')}
                className={`min-h-[48px] px-2 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === 'architecture'
                    ? 'bg-white text-[#1E3A5F] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">العمارة والبناء</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'quiz'}
                onClick={() => onChangeTab(station.id, 'quiz')}
                className={`min-h-[48px] px-2 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === 'quiz'
                    ? 'bg-[#1E3A5F] text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {isStationCompleted ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span className="truncate tabular-nums">
                  الأسئلة ({solvedInStation}/{station.quiz.length})
                </span>
              </button>
            </div>
          </div>

          {/* TAB 1: Archaeological & Historical Context */}
          {activeTab === 'archaeology' && (
            <div
              role="tabpanel"
              className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-6"
            >
              <div>
                <h2 className="text-xl font-bold text-slate-950 font-serif mb-2">
                  السياق التاريخي والأثري
                </h2>
                <p className="text-base text-slate-700 leading-relaxed">
                  {station.archaeologicalInfo.overview}
                </p>
              </div>

              <div className="pt-5 border-t border-slate-100">
                <h3 className="text-base font-bold text-slate-900 mb-2">
                  الأهمية الحضارية والاكتشافات
                </h3>
                <p className="text-base text-slate-700 leading-relaxed">
                  {station.archaeologicalInfo.historicalSignificance}
                </p>
                <p className="text-base text-slate-700 leading-relaxed mt-3">
                  {station.archaeologicalInfo.discoveryNote}
                </p>
              </div>

              {/* Clean Definition List of Archival Facts */}
              <div className="pt-5 border-t border-slate-100">
                <h3 className="text-base font-bold text-slate-900 mb-3">
                  بطاقة التوثيق الأثري
                </h3>
                <dl className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                  {station.archaeologicalInfo.facts.map((fact) => (
                    <div
                      key={fact.label}
                      className="px-4 py-3.5 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                    >
                      <dt className="text-sm font-medium text-slate-500">
                        {fact.label}
                      </dt>
                      <dd className="text-sm sm:text-base font-bold text-slate-900">
                        {fact.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Large Touch Next-Step CTA */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onChangeTab(station.id, 'architecture')}
                  className="w-full min-h-[54px] px-6 py-3.5 rounded-2xl bg-[#1E3A5F] hover:bg-[#162C49] active:scale-[0.99] text-white text-base font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>استكشف العمارة والهندسة البنائية</span>
                  <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: Architectural & Engineering Breakdown */}
          {activeTab === 'architecture' && (
            <div
              role="tabpanel"
              className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-6"
            >
              <div>
                <h2 className="text-xl font-bold text-slate-950 font-serif mb-2">
                  الهندسة البنائية والتصميم الإنشائي
                </h2>
                <p className="text-base text-slate-700 leading-relaxed">
                  {station.architecturalInfo.engineeringOverview}
                </p>
              </div>

              <div className="pt-5 border-t border-slate-100 space-y-3">
                <h3 className="text-base font-bold text-slate-900">
                  النظام الإنشائي ومواد البناء
                </h3>
                <p className="text-base text-slate-700 leading-relaxed">
                  {station.architecturalInfo.structuralSystem}
                </p>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-xs font-bold text-slate-500 mb-1">
                    المواد المستخدمة في البناء
                  </p>
                  <p className="text-sm sm:text-base text-slate-900 font-medium leading-relaxed">
                    {station.architecturalInfo.materials}
                  </p>
                </div>
              </div>

              {/* Tabular Architectural Dimensions */}
              <div className="pt-5 border-t border-slate-100">
                <div className="flex items-center gap-2 mb-3">
                  <Ruler className="w-4 h-4 text-[#1E3A5F]" aria-hidden="true" />
                  <h3 className="text-base font-bold text-slate-900">
                    الأبعاد والقياسات الهندسية
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {station.architecturalInfo.dimensions.map((dim) => (
                    <div
                      key={dim.label}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between"
                    >
                      <span className="text-xs text-slate-600">{dim.label}</span>
                      <span className="text-lg font-bold text-slate-950 tabular-nums mt-1">
                        {dim.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive Structural Elements Inspection */}
              <div className="pt-5 border-t border-slate-100">
                <h3 className="text-base font-bold text-slate-900 mb-1">
                  تفحّص العناصر البنائية للمعلم
                </h3>
                <p className="text-sm text-slate-600 mb-3">
                  اضغط على أي عنصر معماري لقراءة تفاصيل تنفيذه الهندسي.
                </p>

                <div className="space-y-3">
                  {station.architecturalInfo.elements.map((el) => {
                    const isOpen = expandedElementId === el.id;
                    const isExplored = progress.exploredElements.includes(el.id);

                    return (
                      <div
                        key={el.id}
                        className="rounded-2xl border border-slate-200 overflow-hidden bg-white"
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleElement(el.id)}
                          aria-expanded={isOpen}
                          className="w-full min-h-[60px] px-4 py-3.5 text-right flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-base font-bold text-slate-900">
                              {el.title}
                            </p>
                            <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-600 mt-0.5">
                              <span>{el.dimension}</span>
                              {isExplored && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-emerald-700 font-bold inline-flex items-center gap-1">
                                    <CheckCircle2
                                      className="w-3.5 h-3.5"
                                      aria-hidden="true"
                                    />
                                    تمت معاينته
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                          <span className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 text-slate-700">
                            {isOpen ? (
                              <ChevronUp className="w-5 h-5" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="w-5 h-5" aria-hidden="true" />
                            )}
                          </span>
                        </button>

                        {isOpen && (
                          <div className="px-4 pb-4 pt-2 border-t border-slate-100 bg-slate-50/70 space-y-2">
                            <p className="text-xs font-bold text-[#78350F]">
                              الخامة والتقنية: {el.material}
                            </p>
                            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                              {el.description}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Large Touch CTA to Quiz Gate */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onChangeTab(station.id, 'quiz')}
                  className="w-full min-h-[54px] px-6 py-3.5 rounded-2xl bg-[#1E3A5F] hover:bg-[#162C49] active:scale-[0.99] text-white text-base font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>أجب عن الأسئلة للانتقال للمحطة التالية</span>
                  <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: Interactive Station Quiz Gate */}
          {activeTab === 'quiz' && (
            <div
              role="tabpanel"
              className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-6"
            >
              <div className="pb-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold text-slate-950 font-serif">
                    اختبار بوابة العبور
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    {nextInCountry
                      ? `أجب عن الأسئلة بشكل صحيح لفتح الموقع التالي في ${station.country}.`
                      : 'أجب عن الأسئلة بشكل صحيح لإتمام جميع مواقع هذه الدولة.'}
                  </p>
                </div>
                <span className="text-sm font-bold text-[#1E3A5F] tabular-nums">
                  {solvedInStation} من {station.quiz.length} مكتمل
                </span>
              </div>

              <div className="space-y-8">
                {station.quiz.map((q, qIdx) => {
                  const answerRecord = progress.answeredQuestions[q.id];
                  const isSolved = answerRecord?.isCorrect === true;
                  const hasWrongAttempt =
                    answerRecord !== undefined && !answerRecord.isCorrect;
                  const hintVisible = visibleHints[q.id] === true;

                  return (
                    <div
                      key={q.id}
                      className="space-y-4 pb-6 border-b border-slate-100 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                          <span className="text-[#78350F] font-mono tabular-nums ml-2">
                            0{qIdx + 1}.
                          </span>
                          {q.question}
                        </h3>
                      </div>

                      {/* Large Touch-Friendly Answer Buttons */}
                      <div className="space-y-2.5">
                        {q.options.map((option, optIdx) => {
                          const isSelected = answerRecord?.selectedIndex === optIdx;
                          const isCorrectOption = optIdx === q.correctIndex;

                          let buttonStyle =
                            'bg-white border-slate-200 text-slate-800 hover:bg-slate-50 hover:border-slate-300';
                          if (isSolved && isCorrectOption) {
                            buttonStyle =
                              'bg-emerald-50 border-emerald-600 text-emerald-950 font-bold';
                          } else if (hasWrongAttempt && isSelected) {
                            buttonStyle =
                              'bg-red-50 border-red-500 text-red-900 font-bold';
                          }

                          return (
                            <button
                              key={option}
                              type="button"
                              disabled={isSolved}
                              onClick={() =>
                                onSubmitAnswer(
                                  station.id,
                                  q.id,
                                  optIdx,
                                  q.correctIndex
                                )
                              }
                              className={`w-full min-h-[56px] px-4 py-3.5 rounded-2xl border text-right text-sm sm:text-base flex items-center justify-between gap-3 transition-all ${
                                isSolved ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                              } ${buttonStyle}`}
                            >
                              <span className="leading-snug">{option}</span>
                              {isSolved && isCorrectOption && (
                                <CheckCircle2
                                  className="w-5 h-5 text-emerald-700 shrink-0"
                                  aria-label="إجابة صحيحة"
                                />
                              )}
                              {hasWrongAttempt && isSelected && (
                                <AlertCircle
                                  className="w-5 h-5 text-red-700 shrink-0"
                                  aria-label="إجابة غير صحيحة"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Hint Control */}
                      {!isSolved && (
                        <div>
                          <button
                            type="button"
                            onClick={() => handleToggleHint(q.id)}
                            className="min-h-[44px] px-3 py-2 text-sm font-medium text-[#1E3A5F] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <HelpCircle className="w-4 h-4" aria-hidden="true" />
                            <span>
                              {hintVisible ? 'إخفاء التلميح' : 'عرض تلميح من المعلومات'}
                            </span>
                          </button>
                          {hintVisible && (
                            <p className="mt-1 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700">
                              {q.hint}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Explicit Feedback Banner (Never color-only) */}
                      {hasWrongAttempt && (
                        <div
                          role="status"
                          className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3 text-red-900"
                        >
                          <AlertCircle
                            className="w-5 h-5 text-red-700 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <div className="text-sm">
                            <p className="font-bold">إجابة غير دقيقة</p>
                            <p className="mt-0.5 text-red-800">
                              يمكنك مراجعة قسم المعلومات الأثرية أو العمارة والبناء ثم الضغط على خيار آخر للمحاولة مجدداً.
                            </p>
                          </div>
                        </div>
                      )}

                      {isSolved && (
                        <div
                          role="status"
                          className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3 text-emerald-950"
                        >
                          <CheckCircle2
                            className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <div className="text-sm sm:text-base">
                            <p className="font-bold">إجابة صحيحة</p>
                            <p className="mt-1 text-emerald-900 leading-relaxed">
                              {q.explanation}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Station Unlock / Next Station CTA */}
              {isStationCompleted && (
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                  <div className="flex items-start gap-3">
                    <Award
                      className="w-6 h-6 text-[#78350F] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-base sm:text-lg font-bold text-slate-950">
                        {nextInCountry
                          ? `تم فتح الموقع التالي: ${nextInCountry.name}`
                          : nextCountry
                          ? `أتممت جميع مواقع ${station.country} الأثرية الأربعة!`
                          : 'أتممت جميع محطات مسار الآثار في الوطن العربي!'}
                      </p>
                      <p className="text-sm text-slate-600 mt-1">
                        تم حفظ تقدمك تلقائياً في المتصفح ويمكنك متابعة الاستكشاف في أي وقت.
                      </p>
                    </div>
                  </div>

                  {!isVeryLastStation ? (
                    <button
                      type="button"
                      onClick={onGoToNextStation}
                      className="w-full min-h-[56px] px-6 py-4 rounded-2xl bg-[#1E3A5F] hover:bg-[#162C49] active:scale-[0.99] text-white text-base font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <span>
                        {nextInCountry
                          ? `الانتقال إلى المحطة التالية: ${nextInCountry.name}`
                          : `الانتقال إلى محطات ${nextCountry?.name}`}
                      </span>
                      <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onOpenJournal}
                      className="w-full min-h-[56px] px-6 py-4 rounded-2xl bg-[#1E3A5F] hover:bg-[#162C49] active:scale-[0.99] text-white text-base font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <span>عرض سجل التقدم وشهادة الإتمام</span>
                      <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Section: Smart Archaeological Guide inside every open monument */}
          <ArchaeologicalGuidePanel station={station} />

          {/* Historical Information Review Notice */}
          <p className="text-xs text-slate-600 text-center px-2">
            جميع البطاقات التاريخية والمعمارية معروضة للمطالعة والمراجعة التعليمية، وأي مخرجات مولّدة بالذكاء الاصطناعي تخضع للتحقق قبل اعتمادها.
          </p>
        </section>
      </div>
    </div>
  );
}
