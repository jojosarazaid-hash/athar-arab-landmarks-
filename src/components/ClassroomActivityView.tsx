import { FormEvent, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  GraduationCap,
  RotateCcw,
  Save,
  Users,
} from 'lucide-react';
import { COUNTRIES } from '../data/countries';
import { MONUMENT_STATIONS } from '../data/monuments';
import { ClassroomWorksheetEntry } from '../types/ai';

const CLASSROOM_STORAGE_KEY = 'arab_monuments_classroom_v1';

const EMPTY_WORKSHEET: ClassroomWorksheetEntry = {
  groupLabel: '',
  countryName: COUNTRIES[0]?.name ?? 'مصر',
  monumentName: MONUMENT_STATIONS[0]?.name ?? '',
  keyTakeaway: '',
  aiContribution: '',
  verificationMethod: '',
  preservationIdea: '',
  updatedAt: '',
};

const ACTIVITY_STEPS = [
  {
    number: '01',
    title: 'تشكيل المجموعات التعاونية',
    detail:
      'تنقسم الطالبات إلى مجموعات صغيرة (من 2 إلى 3 طالبات في كل مجموعة) مع تحديد مهام القراءة والتدوين والعرض.',
  },
  {
    number: '02',
    title: 'اختيار الدولة والمعلم الأثري',
    detail:
      'تختار كل مجموعة دولة عربية واحدة (مصر، الأردن، السعودية، سوريا، لبنان، أو تونس) وأحد المعالم المفتوحة داخل التطبيق.',
  },
  {
    number: '03',
    title: 'استكشاف البيانات الأثرية والهندسية',
    detail:
      'تقرأ المجموعة البطاقة التاريخية، وتتأمل العناصر البنائية ومواد البناء والأبعاد في تبويب «العمارة والبناء».',
  },
  {
    number: '04',
    title: 'اجتياز أسئلة بوابة العبور',
    detail:
      'تُجيب المجموعة عن أسئلة الفهم داخل المحطة وتناقش التفسير العلمي عند ظهور الإجابة لفتح المحطة التالية.',
  },
  {
    number: '05',
    title: 'الاستعانة بمخطط الرحلات أو المرشد الأثري',
    detail:
      'تستخدم المجموعة ميزة «خططي رحلتي بالذكاء الاصطناعي» أو «اسأل المرشد الأثري» لصياغة مسار تعليمي أو طرح سؤال تحليلي، مع مراجعة الإجابة والتحقق منها مقابل بيانات التطبيق.',
  },
  {
    number: '06',
    title: 'إعداد بطاقة عرض موجزة',
    detail:
      'تلخّص المجموعة أبرز معلومة أثرية، وكيف أسهم الذكاء الاصطناعي في تنظيم الفكرة، وكيف تم التحقق من دقة المعلومة.',
  },
  {
    number: '07',
    title: 'مناقشة الحفاظ على التراث والسياحة المسؤولة',
    detail:
      'تقدّم كل مجموعة فكرة عملية لحماية المعلم الأثري أو الترويج له ضمن سياحة مستدامة وميسّرة للجميع.',
  },
];

export function ClassroomActivityView() {
  const [entry, setEntry] = useState<ClassroomWorksheetEntry>(EMPTY_WORKSHEET);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState<boolean>(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CLASSROOM_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ClassroomWorksheetEntry>;
        setEntry({
          ...EMPTY_WORKSHEET,
          ...parsed,
        });
      }
    } catch {
      // Ignore invalid local storage entry
    }
  }, []);

  const availableMonuments = MONUMENT_STATIONS.filter(
    (s) => s.country === entry.countryName
  );

  const handleCountryChange = (newCountry: string) => {
    const firstInCountry = MONUMENT_STATIONS.find((s) => s.country === newCountry);
    setEntry((prev) => ({
      ...prev,
      countryName: newCountry,
      monumentName: firstInCountry?.name ?? '',
    }));
  };

  const handleSaveLocally = (event: FormEvent) => {
    event.preventDefault();
    const updated: ClassroomWorksheetEntry = {
      ...entry,
      updatedAt: new Date().toISOString(),
    };
    setEntry(updated);
    try {
      window.localStorage.setItem(CLASSROOM_STORAGE_KEY, JSON.stringify(updated));
      setSavedNotice('تم حفظ بطاقة النشاط الصفي محلياً في هذا المتصفح فقط.');
      window.setTimeout(() => setSavedNotice(null), 4000);
    } catch {
      setSavedNotice('تعذر الحفظ المحلي في المتصفح.');
    }
  };

  const handleCopySummary = async () => {
    const summaryText = [
      'ملخص نشاط صفي: رحلة في التراث العربي',
      `المجموعة: ${entry.groupLabel || 'غير محدد'}`,
      `الدولة: ${entry.countryName}`,
      `المعلم الأثري: ${entry.monumentName}`,
      `أبرز معلومة مستخلصة: ${entry.keyTakeaway || '—'}`,
      `كيف ساعد الذكاء الاصطناعي: ${entry.aiContribution || '—'}`,
      `كيف تم التحقق من المعلومة: ${entry.verificationMethod || '—'}`,
      `فكرة حماية المعلم أو الترويج المستدام له: ${entry.preservationIdea || '—'}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 3000);
    } catch {
      setSavedNotice('تعذر النسخ التلقائي. يمكنك نسخ الحقول يدوياً.');
    }
  };

  const handleReset = () => {
    setEntry(EMPTY_WORKSHEET);
    setSavedNotice(null);
    try {
      window.localStorage.removeItem(CLASSROOM_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-6 pt-6 pb-24 md:pb-14 space-y-6">
      {/* Activity Overview Card */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-600">
          <span className="font-bold text-[#78350F]">نشاط تعليمي تعاوني مقترح</span>
          <span aria-hidden="true">·</span>
          <span>جاهز للتطبيق الصفي دون بيانات مسبقة</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 font-serif">
          نشاط صفي: رحلة في التراث العربي
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1E3A5F]">
              <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>الهدف من النشاط</span>
            </div>
            <p className="text-sm text-slate-800 leading-relaxed">
              تنمية الوعي بالآثار والعمارة العربية، وممارسة التفكير النقدي في التحقق من مخرجات الذكاء الاصطناعي، واقتراح حلول للسياحة المستدامة.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1E3A5F]">
              <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>الفئة العمرية والتنظيم</span>
            </div>
            <p className="text-sm text-slate-800 leading-relaxed">
              الفئة العمرية: 11 إلى 17 سنة (مناسب للمرحلتين المتوسطة والثانوية) — ضمن مجموعات من 2 إلى 3 طالبات.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1E3A5F]">
              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>الزمن المقترح</span>
            </div>
            <p className="text-sm text-slate-800 leading-relaxed tabular-nums">
              45 دقيقة (حصة صفية واحدة: 25 دقيقة استكشاف وتخطيط، 15 دقيقة عرض ونقاش، 5 دقائق تقييم).
            </p>
          </div>
        </div>
      </section>

      {/* 7 Structured Implementation Steps */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-[#1E3A5F]" aria-hidden="true" />
          <h2 className="text-xl font-bold text-slate-950 font-serif">
            خطوات تنفيذ النشاط
          </h2>
        </div>

        <ol className="space-y-3">
          {ACTIVITY_STEPS.map((step) => (
            <li
              key={step.number}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3.5"
            >
              <span className="font-mono text-sm font-bold text-[#78350F] tabular-nums shrink-0 mt-0.5">
                {step.number}.
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-950">{step.title}</h3>
                <p className="text-sm text-slate-700 leading-relaxed mt-1">
                  {step.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Optional Local Worksheet Form (No PII) */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-950 font-serif">
            نموذج تدوين مخرجات المجموعة (اختياري — حفظ محلي فقط)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            استخدمي هذا النموذج اختيارياً أثناء الحصة لتنظيم عرض المجموعة. لا تكتبي أسماء شخصية للطالبات؛ يُحفظ النموذج داخل متصفح الجهاز فقط ولا يُرسل إلى أي خادم خارجي.
          </p>
        </div>

        <form onSubmit={handleSaveLocally} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="ws-group"
                className="block text-sm font-bold text-slate-900 mb-1.5"
              >
                رمز أو اسم المجموعة (دون أسماء شخصية)
              </label>
              <input
                id="ws-group"
                type="text"
                maxLength={60}
                value={entry.groupLabel}
                onChange={(e) =>
                  setEntry((prev) => ({ ...prev, groupLabel: e.target.value }))
                }
                placeholder="مثال: المجموعة الأولى"
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1E3A5F]"
              />
            </div>

            <div>
              <label
                htmlFor="ws-country"
                className="block text-sm font-bold text-slate-900 mb-1.5"
              >
                الدولة
              </label>
              <select
                id="ws-country"
                value={entry.countryName}
                onChange={(e) => handleCountryChange(e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1E3A5F]"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ws-monument"
                className="block text-sm font-bold text-slate-900 mb-1.5"
              >
                المعلم الأثري
              </label>
              <select
                id="ws-monument"
                value={entry.monumentName}
                onChange={(e) =>
                  setEntry((prev) => ({ ...prev, monumentName: e.target.value }))
                }
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1E3A5F]"
              >
                {availableMonuments.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="ws-takeaway"
              className="block text-sm font-bold text-slate-900 mb-1.5"
            >
              أبرز معلومة مستخلصة من المعلم
            </label>
            <textarea
              id="ws-takeaway"
              rows={2}
              maxLength={400}
              value={entry.keyTakeaway}
              onChange={(e) =>
                setEntry((prev) => ({ ...prev, keyTakeaway: e.target.value }))
              }
              placeholder="اكتبي أهم حقيقة تاريخية أو هندسية لاحظتها المجموعة..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="ws-ai-help"
                className="block text-sm font-bold text-slate-900 mb-1.5"
              >
                كيف ساعد الذكاء الاصطناعي المجموعة؟
              </label>
              <textarea
                id="ws-ai-help"
                rows={2}
                maxLength={350}
                value={entry.aiContribution}
                onChange={(e) =>
                  setEntry((prev) => ({ ...prev, aiContribution: e.target.value }))
                }
                placeholder="مثال: ساعد في تنظيم جدول الزيارة أو توضيح مواد البناء..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1E3A5F]"
              />
            </div>

            <div>
              <label
                htmlFor="ws-verify"
                className="block text-sm font-bold text-slate-900 mb-1.5"
              >
                كيف تم التحقق من صحة المعلومات؟
              </label>
              <textarea
                id="ws-verify"
                rows={2}
                maxLength={350}
                value={entry.verificationMethod}
                onChange={(e) =>
                  setEntry((prev) => ({
                    ...prev,
                    verificationMethod: e.target.value,
                  }))
                }
                placeholder="مثال: بمقارنة الإجابة مع بطاقة التوثيق الأثري داخل المحطة..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1E3A5F]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="ws-preserve"
              className="block text-sm font-bold text-slate-900 mb-1.5"
            >
              فكرة لحماية المعلم أو الترويج السياحي المستدام له
            </label>
            <textarea
              id="ws-preserve"
              rows={2}
              maxLength={400}
              value={entry.preservationIdea}
              onChange={(e) =>
                setEntry((prev) => ({ ...prev, preservationIdea: e.target.value }))
              }
              placeholder="مثال: لوحات إرشادية رقمية لتقليل الازدحام أو مسارات ميسّرة لذوي الهمم..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          {savedNotice && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-sm text-emerald-950 font-medium"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>{savedNotice}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="submit"
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#1E3A5F] hover:bg-[#162C49] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>حفظ محلياً في المتصفح</span>
            </button>

            <button
              type="button"
              onClick={handleCopySummary}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#78350F] hover:bg-[#5F290B] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              {copiedNotice ? (
                <>
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>تم نسخ ملخص المجموعة</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>نسخ ملخص العرض الصفي</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>تفريغ النموذج</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
