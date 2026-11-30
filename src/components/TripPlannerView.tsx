import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { COUNTRIES } from '../data/countries';
import { MONUMENT_STATIONS } from '../data/monuments';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { buildApiUrl } from '../lib/nativeBridge';
import {
  GeneratedTripPlan,
  TRIP_TYPES,
  TripPlannerRequest,
  TripType,
} from '../types/ai';
import { CountryId } from '../types/monument';

interface TripPlannerViewProps {
  defaultCountryId: CountryId;
  unlockedByCountry: Record<CountryId, number>;
  onReturnToTour: () => void;
  onJumpToStation?: (stationId: string) => void;
}

const AUDIENCE_PRESETS = [
  'أطفال وعائلات (6–12 سنة)',
  'طلاب وطالبات (13–17 سنة)',
  'شباب وباحثون (18 سنة فأكثر)',
  'زوار من ذوي الهمم ومرافقوهم',
  'جميع الأعمار',
];

export function TripPlannerView({
  defaultCountryId,
  unlockedByCountry,
  onReturnToTour,
  onJumpToStation,
}: TripPlannerViewProps) {
  const [selectedCountries, setSelectedCountries] = useState<CountryId[]>([
    defaultCountryId,
  ]);
  const [durationDays, setDurationDays] = useState<number>(2);
  const [audience, setAudience] = useState<string>('طلاب وطالبات (13–17 سنة)');
  const [tripType, setTripType] = useState<TripType>('تعليمية');
  const [preferences, setPreferences] = useState<string>('');

  const { isOnline } = useNetworkStatus();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [plan, setPlan] = useState<GeneratedTripPlan | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const toggleCountry = (countryId: CountryId) => {
    setErrorMessage(null);
    setSelectedCountries((prev) => {
      if (prev.includes(countryId)) {
        return prev.length > 1 ? prev.filter((id) => id !== countryId) : prev;
      }
      return [...prev, countryId];
    });
  };

  const formatPlanText = (p: GeneratedTripPlan): string => {
    const lines: string[] = [
      p.tripTitle,
      `الدول المختارة: ${p.selectedCountries.join('، ')}`,
      `نوع الرحلة: ${p.tripType} | الفئة المستهدفة: ${p.audience} | المدة: ${p.durationDays} أيام`,
      '',
    ];

    p.days.forEach((day) => {
      lines.push(`--- اليوم ${day.dayNumber}: ${day.dayTitle} ---`);
      day.stops.forEach((stop, idx) => {
        lines.push(
          `${idx + 1}. ${stop.stationName} (${stop.countryName} - ${stop.city}) — المدة المقترحة: ${stop.suggestedDuration}`
        );
        lines.push(`   سبب الاختيار: ${stop.reason}`);
        lines.push(`   الفائدة التعليمية/السياحية: ${stop.educationalOrTourismBenefit}`);
        lines.push(`   نصيحة الحفاظ على التراث: ${stop.heritagePreservationTip}`);
        if (stop.accessibilityOrKidsNote) {
          lines.push(`   ملاحظة مخصصة: ${stop.accessibilityOrKidsNote}`);
        }
      });
      lines.push('');
    });

    if (p.audienceGuidanceNote) {
      lines.push(`توجيه الفئة المستهدفة: ${p.audienceGuidanceNote}`);
    }
    lines.push(`السياحة المستدامة: ${p.sustainabilitySummary}`);
    lines.push('');
    lines.push(p.disclaimer);
    return lines.join('\n');
  };

  const handleCopyPlan = async () => {
    if (!plan) return;
    try {
      await navigator.clipboard.writeText(formatPlanText(plan));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setErrorMessage('تعذر نسخ الخطة تلقائياً. يمكنك تحديد النص ونسخه يدوياً.');
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isLoading) return;

    if (selectedCountries.length === 0) {
      setErrorMessage('يرجى اختيار دولة واحدة على الأقل قبل إنشاء الخطة.');
      return;
    }

    const trimmedAudience = audience.trim();
    if (trimmedAudience.length < 2) {
      setErrorMessage('يرجى تحديد عمر الزائر أو الفئة المستهدفة.');
      return;
    }

    if (!isOnline || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      setErrorMessage(
        'هذه الميزة تحتاج إلى اتصال بالإنترنت. حاول مرة أخرى عند عودة الاتصال.'
      );
      return;
    }

    const endpoint = buildApiUrl('/api/ai/plan-trip');
    if (!endpoint) {
      setErrorMessage(
        'ميزة الذكاء الاصطناعي في نسخة الهاتف تتطلب ربط التطبيق بعنوان الخادم السحابي الآمن (VITE_API_BASE_URL) وتوفر الاتصال بالإنترنت، بينما تعمل جميع المعالم والأسئلة والخرائط دون اتصال.'
      );
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setCopied(false);

    const payload: TripPlannerRequest = {
      countries: selectedCountries,
      durationDays,
      audience: trimmedAudience,
      tripType,
      preferences: preferences.trim(),
    };

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 35000);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const data = (await response.json().catch(() => ({}))) as
        | GeneratedTripPlan
        | { error?: string };

      if (!response.ok) {
        const serverError =
          'error' in data && data.error
            ? data.error
            : 'تعذر توليد خطة الرحلة حالياً. يرجى المحاولة مجدداً.';
        setErrorMessage(serverError);
        return;
      }

      setPlan(data as GeneratedTripPlan);
    } catch (err) {
      const isTimeout = err instanceof DOMException && err.name === 'AbortError';
      setErrorMessage(
        isTimeout
          ? 'انتهت مهلة الاتصال بخدمة الذكاء الاصطناعي. تحقق من سرعة الإنترنت ثم أعد المحاولة.'
          : 'تعذر الوصول إلى الخادم. تحقق من اتصال الإنترنت أو من تشغيل الخادم ثم أعد المحاولة.'
      );
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  const handleReplan = () => {
    setPlan(null);
    setErrorMessage(null);
    setCopied(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 pt-6 pb-24 md:pb-14 space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <button
            type="button"
            onClick={onReturnToTour}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-bold text-slate-700 inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
            <span>العودة إلى الجولة</span>
          </button>

          <span className="text-xs font-medium text-slate-600">
            مبني حصراً على الـ 24 معلماً الموثقة في التطبيق
          </span>
        </div>

        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#1E3A5F] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 font-serif">
              خططي رحلتي بالذكاء الاصطناعي
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
              حدّدي الدول والمدة والفئة المستهدفة ونوع الرحلة ليقترح المساعد مساراً يومياً مرتباً من معالم مسار الآثار الموجودة داخل التطبيق فقط، مع إرشادات تعليمية وتراثية مخصصة.
            </p>
          </div>
        </div>
      </div>

      {/* Form OR Generated Plan */}
      {!plan ? (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-6"
          aria-busy={isLoading}
        >
          {/* 1. Countries Multi-Select */}
          <div>
            <label className="block text-base font-bold text-slate-900 mb-1">
              1. الدولة أو الدول المراد زيارتها
            </label>
            <p className="text-xs sm:text-sm text-slate-600 mb-3">
              يمكنك اختيار دولة واحدة أو الجمع بين عدة دول عربية (بحد أدنى دولة واحدة).
            </p>
            <div
              className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
              role="group"
              aria-label="الدول المتاحة للرحلة"
            >
              {COUNTRIES.map((country) => {
                const isSelected = selectedCountries.includes(country.id);
                return (
                  <button
                    key={country.id}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={isLoading}
                    onClick={() => toggleCountry(country.id)}
                    className={`min-h-[52px] px-3.5 py-2.5 rounded-xl border text-right flex items-center justify-between gap-2 transition-all cursor-pointer disabled:opacity-60 ${
                      isSelected
                        ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <span className="block text-sm font-bold">{country.name}</span>
                      <span
                        className={`block text-[11px] ${
                          isSelected ? 'text-slate-200' : 'text-slate-500'
                        }`}
                      >
                        {country.region}
                      </span>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Duration */}
          <div className="pt-5 border-t border-slate-100">
            <label
              htmlFor="planner-duration"
              className="block text-base font-bold text-slate-900 mb-2"
            >
              2. مدة الرحلة (بالأيام)
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2" id="planner-duration">
              {[1, 2, 3, 4, 5, 6, 7].map((days) => {
                const active = durationDays === days;
                return (
                  <button
                    key={days}
                    type="button"
                    aria-pressed={active}
                    disabled={isLoading}
                    onClick={() => setDurationDays(days)}
                    className={`min-h-[48px] px-2 rounded-xl border text-sm font-bold tabular-nums transition-all cursor-pointer disabled:opacity-60 ${
                      active
                        ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {days === 1 ? 'يوم 1' : days === 2 ? 'يومان' : `${days} أيام`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Audience / Age */}
          <div className="pt-5 border-t border-slate-100 space-y-3">
            <label
              htmlFor="planner-audience"
              className="block text-base font-bold text-slate-900"
            >
              3. عمر الزائر أو الفئة المستهدفة
            </label>
            <div className="flex flex-wrap gap-2">
              {AUDIENCE_PRESETS.map((preset) => {
                const active = audience === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={active}
                    disabled={isLoading}
                    onClick={() => setAudience(preset)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer disabled:opacity-60 ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
            <input
              id="planner-audience"
              type="text"
              value={audience}
              maxLength={60}
              disabled={isLoading}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="أو اكتبي الفئة المستهدفة (مثال: طلاب المرحلة المتوسطة)"
              className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm sm:text-base text-slate-900 focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          {/* 4. Trip Type */}
          <div className="pt-5 border-t border-slate-100">
            <label className="block text-base font-bold text-slate-900 mb-2">
              4. نوع الرحلة
            </label>
            <div
              className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
              role="radiogroup"
              aria-label="نوع الرحلة"
            >
              {TRIP_TYPES.map((typeOption) => {
                const active = tripType === typeOption;
                return (
                  <button
                    key={typeOption}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={isLoading}
                    onClick={() => setTripType(typeOption)}
                    className={`min-h-[50px] px-3.5 py-2.5 rounded-xl border text-sm font-bold flex items-center justify-between gap-2 transition-all cursor-pointer disabled:opacity-60 ${
                      active
                        ? 'bg-[#78350F] text-white border-[#78350F]'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span>{typeOption}</span>
                    {active && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Preferred Monuments / Topics */}
          <div className="pt-5 border-t border-slate-100">
            <div className="flex items-center justify-between gap-2 mb-2">
              <label
                htmlFor="planner-preferences"
                className="text-base font-bold text-slate-900"
              >
                5. المعالم أو الموضوعات المفضلة (اختياري)
              </label>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {preferences.length}/250
              </span>
            </div>
            <textarea
              id="planner-preferences"
              rows={3}
              maxLength={250}
              disabled={isLoading}
              value={preferences}
              onChange={(e) => setPreferences(e.target.value)}
              placeholder="مثال: الهندسة الحجرية، القلاع الساحلية، المساجد التاريخية، أو مواقع محددة مثل البتراء والحِجر..."
              className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm sm:text-base text-slate-900 leading-relaxed focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div
              role="alert"
              className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3 text-red-900"
            >
              <AlertCircle
                className="w-5 h-5 text-red-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-sm leading-relaxed">
                <p className="font-bold">تنبيه</p>
                <p className="mt-0.5">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Submit CTA */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 min-h-[54px] px-6 py-3.5 rounded-2xl bg-[#1E3A5F] hover:bg-[#162C49] disabled:opacity-70 text-white text-base font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                  <span>جارٍ إعداد الخطة من معالم التطبيق...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                  <span>إنشاء خطة الرحلة بالذكاء الاصطناعي</span>
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        /* Structured Generated Trip Plan Card */
        <article
          className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-6"
          aria-live="polite"
        >
          {/* Plan Title & Unboxed Zero-Pill Summary Line */}
          <div className="pb-5 border-b border-slate-200 space-y-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-600">
              <span className="font-bold text-[#78350F]">{plan.tripType}</span>
              <span aria-hidden="true">·</span>
              <span>{plan.selectedCountries.join('، ')}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{plan.durationDays} أيام</span>
              <span aria-hidden="true">·</span>
              <span>{plan.audience}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 font-serif">
              {plan.tripTitle}
            </h2>
          </div>

          {/* Special Audience Guidance (Kids / Accessibility) */}
          {plan.audienceGuidanceNote && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
              <Users
                className="w-5 h-5 text-[#1E3A5F] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-bold text-slate-900">
                  توجيه مناسب للفئة المستهدفة
                </p>
                <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                  {plan.audienceGuidanceNote}
                </p>
              </div>
            </div>
          )}

          {/* Ordered Daily Plan */}
          <div className="space-y-6">
            {plan.days.map((day) => (
              <section
                key={day.dayNumber}
                className="rounded-2xl border border-slate-200 overflow-hidden"
              >
                <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Calendar
                      className="w-4 h-4 text-[#1E3A5F] shrink-0"
                      aria-hidden="true"
                    />
                    <h3 className="text-base sm:text-lg font-bold text-slate-950 font-serif">
                      اليوم {day.dayNumber}: {day.dayTitle}
                    </h3>
                  </div>
                  <span className="text-xs font-medium text-slate-600 tabular-nums">
                    {day.stops.length} محطات
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {day.stops.map((stop, stopIdx) => {
                    // Look up canonical station record to check unlock status safely
                    const matchedStation = MONUMENT_STATIONS.find(
                      (s) => s.id === stop.stationId
                    );
                    const isUnlocked = matchedStation
                      ? matchedStation.orderInCountry <=
                        (unlockedByCountry[matchedStation.countryId] ?? 1)
                      : false;

                    return (
                      <div key={`${day.dayNumber}-${stop.stationId}-${stopIdx}`} className="p-4 sm:p-5 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-600">
                              <span className="font-bold text-[#1E3A5F]">
                                {stop.countryName}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{stop.city}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-[#78350F]">
                                المدة المقترحة: {stop.suggestedDuration}
                              </span>
                            </div>
                            <h4 className="text-lg font-bold text-slate-950 mt-0.5">
                              {stopIdx + 1}. {stop.stationName}
                            </h4>
                          </div>

                          {onJumpToStation && isUnlocked && (
                            <button
                              type="button"
                              onClick={() => onJumpToStation(stop.stationId)}
                              className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-[#1E3A5F] inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Compass className="w-4 h-4" aria-hidden="true" />
                              <span>افتح المحطة</span>
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                            <p className="text-xs font-bold text-slate-500 mb-1">
                              سبب اقتراح المعلم
                            </p>
                            <p className="text-slate-800 leading-relaxed">{stop.reason}</p>
                          </div>

                          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                            <p className="text-xs font-bold text-slate-500 mb-1">
                              الفائدة التعليمية أو السياحية
                            </p>
                            <p className="text-slate-800 leading-relaxed">
                              {stop.educationalOrTourismBenefit}
                            </p>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 text-sm">
                          <p className="text-xs font-bold text-emerald-900 mb-1">
                            نصيحة الحفاظ على التراث
                          </p>
                          <p className="text-emerald-950 leading-relaxed">
                            {stop.heritagePreservationTip}
                          </p>
                        </div>

                        {stop.accessibilityOrKidsNote && (
                          <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200 text-sm">
                            <p className="text-xs font-bold text-[#78350F] mb-1">
                              ملاحظة مناسبة للأطفال أو لذوي الهمم
                            </p>
                            <p className="text-slate-800 leading-relaxed">
                              {stop.accessibilityOrKidsNote}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          {/* Sustainability Summary */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
            <ShieldCheck
              className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-bold text-slate-900">
                خلاصة السياحة المستدامة وحماية التراث
              </p>
              <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                {plan.sustainabilitySummary}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <button
              type="button"
              onClick={handleReplan}
              className="min-h-[50px] px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>إعادة التخطيط</span>
            </button>

            <button
              type="button"
              onClick={handleCopyPlan}
              className="min-h-[50px] px-4 py-3 rounded-xl bg-[#78350F] hover:bg-[#5F290B] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>تم نسخ الخطة</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>نسخ الخطة</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onReturnToTour}
              className="min-h-[50px] px-4 py-3 rounded-xl bg-[#1E3A5F] hover:bg-[#162C49] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
              <span>العودة إلى الجولة</span>
            </button>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900"
            >
              {errorMessage}
            </div>
          )}

          {/* Mandatory AI Verification Disclaimer */}
          <p className="pt-4 border-t border-slate-200 text-xs sm:text-sm font-bold text-[#78350F] text-center">
            {plan.disclaimer}
          </p>
        </article>
      )}
    </div>
  );
}
