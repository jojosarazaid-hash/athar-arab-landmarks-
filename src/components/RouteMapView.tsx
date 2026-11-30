import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Compass, Lock } from 'lucide-react';
import { COUNTRIES } from '../data/countries';
import { MONUMENT_STATIONS } from '../data/monuments';
import { CountryId, ExpeditionProgress } from '../types/monument';
import { MonumentImage } from './MonumentImage';

interface RouteMapViewProps {
  progress: ExpeditionProgress;
  onSelectStation: (stationId: string) => void;
}

export function RouteMapView({ progress, onSelectStation }: RouteMapViewProps) {
  const [selectedFilter, setSelectedFilter] = useState<'all' | CountryId>('all');

  const completedCount = progress.completedStationIds.length;
  const totalCount = MONUMENT_STATIONS.length;
  const percentComplete = Math.round((completedCount / totalCount) * 100);

  const visibleCountries =
    selectedFilter === 'all'
      ? COUNTRIES
      : COUNTRIES.filter((c) => c.id === selectedFilter);

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 pt-6 pb-24 md:pb-12 space-y-6">
      {/* Route Summary Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs sm:text-sm font-medium text-slate-600 tabular-nums">
            6 دول عربية · 4 مواقع أثرية في كل دولة ({totalCount} معلم إجمالاً)
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 font-serif mt-1">
            خريطة محطات الآثار العربية
          </h1>
          <p className="text-sm sm:text-base text-slate-700 mt-1">
            اختر أي دولة لاستعراض مواقعها الأثرية الأربعة، وأجب عن أسئلة كل محطة لفتح المحطة التالية داخل الدولة.
          </p>
        </div>

        <div className="md:min-w-[260px] p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between text-sm font-bold text-slate-900 mb-2">
            <span>التقدم العام في المسار</span>
            <span className="tabular-nums text-[#1E3A5F]">{percentComplete}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1E3A5F] transition-all duration-300"
              style={{ width: `${percentComplete}%` }}
            />
          </div>
          <p className="text-xs text-slate-600 mt-2 tabular-nums">
            {completedCount} مكتملة من أصل {totalCount} موقعاً أثرياً
          </p>
        </div>
      </div>

      {/* Interactive Country Filter Tabs */}
      <div
        role="tablist"
        aria-label="تصفية المواقع حسب الدولة"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedFilter === 'all'}
          onClick={() => setSelectedFilter('all')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
            selectedFilter === 'all'
              ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
          }`}
        >
          جميع الدول ({totalCount})
        </button>
        {COUNTRIES.map((country) => (
          <button
            key={country.id}
            type="button"
            role="tab"
            aria-selected={selectedFilter === country.id}
            onClick={() => setSelectedFilter(country.id)}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
              selectedFilter === country.id
                ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            {country.name} (4)
          </button>
        ))}
      </div>

      {/* Country Sections (4 sites per country) */}
      <div className="space-y-10">
        {visibleCountries.map((country) => {
          const stations = MONUMENT_STATIONS.filter(
            (s) => s.countryId === country.id
          );
          const unlockedStep = progress.unlockedByCountry[country.id] ?? 1;
          const completedInCountry = stations.filter((s) =>
            progress.completedStationIds.includes(s.id)
          ).length;

          return (
            <section key={country.id} className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-slate-200">
                <div>
                  <p className="text-xs text-[#78350F] font-bold">
                    {country.region} · 4 مواقع أثرية
                  </p>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-950 font-serif">
                    آثار {country.name}
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">{country.tagline}</p>
                </div>
                <span className="text-xs sm:text-sm font-bold text-slate-700 tabular-nums shrink-0">
                  مكتمل {completedInCountry} / 4 · مفتوح {unlockedStep} / 4
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-5">
                {stations.map((station) => {
                  const isUnlocked = station.orderInCountry <= unlockedStep;
                  const isCompleted = progress.completedStationIds.includes(
                    station.id
                  );
                  const isCurrent = station.id === progress.currentStationId;

                  return (
                    <article
                      key={station.id}
                      className={`bg-white rounded-2xl border overflow-hidden flex flex-col justify-between transition-colors ${
                        isCurrent
                          ? 'border-[#1E3A5F]'
                          : isUnlocked
                          ? 'border-slate-200'
                          : 'border-slate-200 opacity-85'
                      }`}
                    >
                      <div>
                        <MonumentImage
                          src={station.imagePath}
                          drawingVariant={station.drawingVariant}
                          alt={station.imageAlt}
                          title={station.name}
                          country={station.country}
                          era={station.era}
                          className={!isUnlocked ? 'grayscale opacity-75' : ''}
                        />

                        <div className="p-4 sm:p-5">
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-600 mb-2">
                            <span className="tabular-nums font-bold text-[#1E3A5F]">
                              الموقع 0{station.orderInCountry}
                            </span>
                            {isCompleted ? (
                              <span className="text-emerald-700 font-bold inline-flex items-center gap-1">
                                <CheckCircle2
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                                مكتملة
                              </span>
                            ) : isUnlocked ? (
                              <span className="text-[#1E3A5F] font-bold inline-flex items-center gap-1">
                                <Compass
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                                مفتوحة
                              </span>
                            ) : (
                              <span className="text-slate-500 font-medium inline-flex items-center gap-1">
                                <Lock
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                                مقفلة
                              </span>
                            )}
                          </div>

                          <h3 className="text-lg font-bold text-slate-950 font-serif leading-snug">
                            {station.name}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">
                            {station.city} · {station.era}
                          </p>
                          <p className="text-sm text-slate-700 leading-relaxed mt-2.5 line-clamp-3">
                            {station.summary}
                          </p>
                        </div>
                      </div>

                      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2">
                        {isUnlocked ? (
                          <button
                            type="button"
                            onClick={() => onSelectStation(station.id)}
                            className={`w-full min-h-[48px] px-4 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                              isCurrent
                                ? 'bg-[#1E3A5F] text-white hover:bg-[#162C49]'
                                : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                            }`}
                          >
                            <span>
                              {isCurrent
                                ? 'متابعة الجولة'
                                : isCompleted
                                ? 'مراجعة المعلم'
                                : 'بدء الاستكشاف'}
                            </span>
                            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                          </button>
                        ) : (
                          <div className="w-full min-h-[48px] px-3 py-3 rounded-xl bg-slate-100 text-slate-500 text-xs font-medium flex items-center justify-center gap-1.5 text-center">
                            <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>
                              أجب عن الموقع 0{station.orderInCountry - 1} للفتح
                            </span>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
