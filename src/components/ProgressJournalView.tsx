import { useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Compass,
  HardDrive,
  RotateCcw,
  Share2,
} from 'lucide-react';
import { COUNTRIES } from '../data/countries';
import { MONUMENT_STATIONS } from '../data/monuments';
import { shareArabicContent } from '../lib/nativeBridge';
import { ExpeditionProgress } from '../types/monument';

interface ProgressJournalViewProps {
  progress: ExpeditionProgress;
  totalQuestions: number;
  solvedQuestionsCount: number;
  totalElements: number;
  onSelectStation: (stationId: string) => void;
  onResetProgress: () => void;
}

export function ProgressJournalView({
  progress,
  totalQuestions,
  solvedQuestionsCount,
  totalElements,
  onSelectStation,
  onResetProgress,
}: ProgressJournalViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [copiedState, setCopiedState] = useState<'idle' | 'copied' | 'error'>('idle');

  const completedStationsCount = progress.completedStationIds.length;
  const allCompleted = completedStationsCount === MONUMENT_STATIONS.length;
  const percentComplete = Math.round(
    (completedStationsCount / MONUMENT_STATIONS.length) * 100
  );
  const formattedLastSaved = new Date(progress.lastSavedAt).toLocaleString(
    'ar-EG',
    {
      dateStyle: 'medium',
      timeStyle: 'short',
    }
  );

  const buildShareText = () => {
    const countryBreakdown = COUNTRIES.map((country) => {
      const completedInCountry = MONUMENT_STATIONS.filter(
        (s) =>
          s.countryId === country.id &&
          progress.completedStationIds.includes(s.id)
      ).length;
      return `${country.name}: ${completedInCountry}/4`;
    }).join(' · ');

    const statusLine = allCompleted
      ? 'أتممت بنجاح جميع محطات مسار الآثار في الوطن العربي!'
      : `تقدّمي الحالي في مسار الآثار (${percentComplete}%):`;

    return [
      `رحلتي في «مسار الآثار — معالم الوطن العربي»`,
      statusLine,
      `• المواقع الأثرية المنجزة: ${completedStationsCount} من ${MONUMENT_STATIONS.length}`,
      `• الأسئلة المجابة بنجاح: ${solvedQuestionsCount} من ${totalQuestions}`,
      `• العناصر البنائية المتفحصة: ${progress.exploredElements.length} من ${totalElements}`,
      `• الإنجاز حسب الدول: ${countryBreakdown}`,
      `جرّب استكشاف آثار الوطن العربي واختبار معلوماتك المعمارية والتاريخية!`,
    ].join('\n');
  };

  const handleCopyShareText = async () => {
    const text = buildShareText();
    const result = await shareArabicContent({
      title: 'مسار الآثار — معالم الوطن العربي',
      text,
      dialogTitle: 'مشاركة تقدمك في مسار الآثار',
    });

    if (result === 'shared' || result === 'copied') {
      setCopiedState('copied');
    } else {
      setCopiedState('error');
    }

    window.setTimeout(() => {
      setCopiedState('idle');
    }, 4000);
  };

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmingReset(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 pt-6 pb-24 md:pb-12 space-y-6">
      {/* Header & LocalStorage Auto-Save Note */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 mb-2">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#1E3A5F]">
            <HardDrive className="w-4 h-4" aria-hidden="true" />
            الحفظ التلقائي في المتصفح مفعل
          </span>
          <span className="tabular-nums">آخر تحديث: {formattedLastSaved}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 font-serif">
          سجل الرحّالة وتقدم الاستكشاف
        </h1>
        <p className="text-sm sm:text-base text-slate-700 mt-1">
          تُحفظ جميع إجاباتك، المواقع المفتوحة في كل دولة، والعناصر البنائية التي تفحصتها تلقائياً في ذاكرة المتصفح.
        </p>

        {/* Key Metrics Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-600">المواقع الأثرية المنجزة</p>
            <p className="text-2xl font-bold text-slate-950 tabular-nums mt-1">
              {completedStationsCount} / {MONUMENT_STATIONS.length}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-600">الأسئلة المجابة بنجاح</p>
            <p className="text-2xl font-bold text-slate-950 tabular-nums mt-1">
              {solvedQuestionsCount} / {totalQuestions}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-600">العناصر البنائية المتفحصة</p>
            <p className="text-2xl font-bold text-slate-950 tabular-nums mt-1">
              {progress.exploredElements.length} / {totalElements}
            </p>
          </div>
        </div>

        {/* Share Progress CTA */}
        <div className="mt-5 pt-5 border-t border-slate-100 space-y-3">
          <button
            type="button"
            onClick={handleCopyShareText}
            className={`w-full sm:w-auto min-h-[52px] px-6 py-3.5 rounded-2xl text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2.5 transition-all cursor-pointer active:scale-[0.99] ${
              copiedState === 'copied'
                ? 'bg-emerald-700 text-white'
                : 'bg-[#1E3A5F] hover:bg-[#162C49] text-white'
            }`}
          >
            {copiedState === 'copied' ? (
              <>
                <Check className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>تم نسخ نص المشاركة بنجاح</span>
              </>
            ) : (
              <>
                <Share2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>مشاركة التقدم مع الأصدقاء (نسخ النص)</span>
              </>
            )}
          </button>

          {copiedState === 'copied' && (
            <div
              role="status"
              className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-950 whitespace-pre-line leading-relaxed"
            >
              {buildShareText()}
            </div>
          )}

          {copiedState === 'error' && (
            <div
              role="status"
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 space-y-2"
            >
              <p className="font-bold">
                تعذر النسخ التلقائي في المتصفح — يمكنك نسخ النص التالي يدوياً:
              </p>
              <p className="whitespace-pre-line leading-relaxed select-all">
                {buildShareText()}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Expedition Completion Certificate */}
      {allCompleted && (
        <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-6 text-emerald-950 space-y-2">
          <div className="flex items-center gap-2.5">
            <Award className="w-7 h-7 text-emerald-700 shrink-0" aria-hidden="true" />
            <h2 className="text-xl sm:text-2xl font-bold font-serif">
              شهادة إتمام جولة آثار الوطن العربي الكبرى
            </h2>
          </div>
          <p className="text-sm sm:text-base text-emerald-900 leading-relaxed">
            أتممت بنجاح استكشاف 24 معلماً أثرياً في مصر والأردن والسعودية وسوريا ولبنان وتونس، وأجبت عن جميع الاختبارات الأثرية والبنائية.
          </p>
        </div>
      )}

      {/* Country-by-Country Progress Log */}
      <div className="space-y-4">
        {COUNTRIES.map((country) => {
          const stations = MONUMENT_STATIONS.filter(
            (s) => s.countryId === country.id
          );
          const unlockedStep = progress.unlockedByCountry[country.id] ?? 1;
          const completedInCountry = stations.filter((s) =>
            progress.completedStationIds.includes(s.id)
          ).length;

          return (
            <div
              key={country.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-2 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-950 font-serif">
                  {country.name} · {country.region}
                </h2>
                <span className="text-xs sm:text-sm font-bold text-[#1E3A5F] tabular-nums">
                  مكتمل {completedInCountry} / 4
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {stations.map((station) => {
                  const solved = station.quiz.filter(
                    (q) => progress.answeredQuestions[q.id]?.isCorrect
                  ).length;
                  const unlocked = station.orderInCountry <= unlockedStep;
                  const completed = progress.completedStationIds.includes(
                    station.id
                  );

                  return (
                    <div
                      key={station.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                    >
                      <div>
                        <p className="text-base font-bold text-slate-900">
                          <span className="font-mono text-sm text-slate-500 ml-2 tabular-nums">
                            0{station.orderInCountry}.
                          </span>
                          {station.name}
                        </p>
                        <p className="text-xs sm:text-sm text-slate-600 mt-0.5 tabular-nums">
                          {station.city} · الأسئلة الصحيحة: {solved} من{' '}
                          {station.quiz.length}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        {completed ? (
                          <span className="text-xs sm:text-sm font-bold text-emerald-700 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            مكتملة
                          </span>
                        ) : unlocked ? (
                          <span className="text-xs sm:text-sm font-bold text-[#1E3A5F] inline-flex items-center gap-1">
                            <Compass className="w-4 h-4" aria-hidden="true" />
                            متاحة للاستكشاف
                          </span>
                        ) : (
                          <span className="text-xs sm:text-sm text-slate-500">
                            مقفلة حالياً
                          </span>
                        )}

                        {unlocked && (
                          <button
                            type="button"
                            onClick={() => onSelectStation(station.id)}
                            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
                          >
                            فتح الموقع
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Reset Progress Control with Inline Confirmation (no window.confirm) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
        <h2 className="text-base font-bold text-slate-900">إدارة البيانات المحفوظة</h2>
        <p className="text-sm text-slate-600 mt-1">
          يمكنك مسح تقدمك الحالي وإعادة إغلاق المحطات الفرعية لبدء الجولة من البداية.
        </p>

        {!confirmingReset ? (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="mt-4 min-h-[48px] px-5 py-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>إعادة تعيين التقدم المحفوظ</span>
          </button>
        ) : (
          <div className="mt-4 p-4 rounded-2xl bg-red-50 border border-red-200 space-y-3">
            <p className="text-sm font-bold text-red-900">
              هل تريد بالتأكيد حذف تقدمك والبدء من الموقع الأول؟
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-sm font-bold cursor-pointer"
              >
                نعم، ابدأ من جديد
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-bold cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
