import { useState } from 'react';
import {
  Accessibility,
  BookOpen,
  Check,
  Compass,
  ExternalLink,
  Globe2,
  Leaf,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  OFFICIAL_SHARE_URL,
  openSafeExternalUrl,
  shareArabicContent,
} from '../lib/nativeBridge';

interface AboutProjectViewProps {
  onOpenPlanner: () => void;
  onOpenTour: () => void;
}

const CORE_CHARACTERISTICS = [
  'يغطي 24 معلماً أثرياً موزعاً على 6 دول عربية (مصر، الأردن، السعودية، سوريا، لبنان، وتونس)، بواقع 4 محطات متدرجة لكل دولة.',
  'يربط بين القراءة الأثرية والمعمارية وبين اختبارات العبور التفاعلية لترسيخ الفهم قبل فتح المحطة التالية.',
  'يدمج الذكاء الاصطناعي بمسؤولية عبر مخطط رحلات مخصص ومرشد أثري يجيب حصراً من بيانات التطبيق.',
  'يعزّز الوعي بالسياحة التراثية المستدامة وسبل الحفاظ على المعالم التاريخية للأجيال القادمة.',
  'يدعم التعلم التعاوني عبر صفحة نشاط صفي منظمة تُشجع الحوار والنقد والتحقق من المصادر.',
  'مصمم بواجهة عربية أصيلة متجاوبة من اليمين إلى اليسار (RTL) مع أزرار واضحة تناسب اللمس على الهاتف والحاسوب.',
  'يحفظ تقدم المستخدم تلقائياً داخل المتصفح (LocalStorage) دون الحاجة لتسجيل حساب أو مشاركة بيانات شخصية.',
];

const AI_USAGE_POINTS = [
  {
    title: 'تخصيص مسارات الزيارة',
    detail:
      'اقتراح خطة رحلة يومية مرتبة من معالم التطبيق الموجودة فعلياً حسب الدولة والمدة والفئة العمرية ونوع الرحلة.',
  },
  {
    title: 'الإجابة الموجّهة عبر المرشد الأثري',
    detail:
      'الإجابة عن أسئلة الزائر أو الطالب بالاعتماد الحصري على بيانات المحطة الحالية، مع الامتناع الصريح عن الإجابة عند غياب المعلومة.',
  },
  {
    title: 'ملاءمة العمر والفئة المستهدفة',
    detail:
      'صياغة شروحات وتوجيهات مبسطة تناسب الأطفال أو الطالبات أو الباحثين عند تحديد الفئة في نموذج التخطيط.',
  },
  {
    title: 'دعم الأنشطة الصفية والسياحية',
    detail:
      'تزويد المجموعات الطلابية بأسباب اختيار كل معلم والفائدة التعليمية ونصائح الحفاظ على التراث لإثراء العروض الصفية.',
  },
  {
    title: 'مقترحات السياحة الميسّرة والمستدامة',
    detail:
      'إبراز إرشادات عامة للسياحة المسؤولة ومراعاة ذوي الهمم عند اختيار هذه الفئات في مخطط الرحلة.',
  },
];

const THEME_ALIGNMENT = [
  {
    icon: Globe2,
    title: 'الترويج الرقمي للوجهات العربية',
    detail:
      'تقديم 24 موقعاً أثرياً عربياً في تجربة رقمية منظمة تشجع على استكشاف التراث العربي والتعريف به.',
  },
  {
    icon: BookOpen,
    title: 'التنوع الثقافي والحضاري',
    detail:
      'استعراض حضارات متعددة عبر العصور الفرعونية والنبطية والرومانية والفينيقية والإسلامية في 6 دول عربية.',
  },
  {
    icon: Sparkles,
    title: 'السياحة الذكية والتخطيط التفاعلي',
    detail:
      'توظيف نماذج الذكاء الاصطناعي عبر خادم آمن لترتيب خطط زيارة مخصصة وإجابة الأسئلة الاستكشافية فوراً.',
  },
  {
    icon: Users,
    title: 'السياحة المحلية والمجتمعية',
    detail:
      'ربط التعلم بالأنشطة الصفية والحوار الطلابي لبناء وعي مجتمعي مبكر بأهمية السياحة التراثية.',
  },
  {
    icon: Leaf,
    title: 'السياحة المستدامة وحماية التراث',
    detail:
      'تضمين نصائح عملية للحفاظ على المواقع الأثرية وتقليل الأثر السلبي للزيارات داخل كل خطة رحلة.',
  },
  {
    icon: Accessibility,
    title: 'السياحة الميسّرة لذوي الهمم',
    detail:
      'توفير خيار مخصص لذوي الهمم في مخطط الرحلات إلى جانب واجهة عالية التباين واضحة القراءة ومتوافقة مع قارئات الشاشة.',
  },
];

export function AboutProjectView({
  onOpenPlanner,
  onOpenTour,
}: AboutProjectViewProps) {
  const [appShareFeedback, setAppShareFeedback] = useState<string | null>(null);

  const handleShareApp = async () => {
    const status = await shareArabicContent({
      title: 'مسار الآثار — جولة في معالم الوطن العربي',
      text: 'استكشف 24 معلماً أثرياً في 6 دول عربية عبر تطبيق «مسار الآثار» مع معلومات معمارية واختبارات تفاعلية ومخطط رحلات ذكي.',
      url: OFFICIAL_SHARE_URL,
      dialogTitle: 'مشاركة تطبيق مسار الآثار',
    });

    if (status === 'copied') {
      setAppShareFeedback('تم نسخ تعريف التطبيق ورابط التراث العربي لمشاركته.');
    } else if (status === 'shared') {
      setAppShareFeedback('تم فتح نافذة مشاركة التطبيق.');
    } else {
      setAppShareFeedback('تعذر فتح نافذة المشاركة على هذا المتصفح.');
    }
    window.setTimeout(() => setAppShareFeedback(null), 4000);
  };

  const handleOpenUnescoReference = async () => {
    await openSafeExternalUrl(OFFICIAL_SHARE_URL);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-6 pt-6 pb-24 md:pb-14 space-y-6">
      {/* Intro & 7 Core Characteristics */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-600">
          <span className="font-bold text-[#1E3A5F]">عن المشروع</span>
          <span aria-hidden="true">·</span>
          <span>الأسبوع العربي للبرمجة والذكاء الاصطناعي 2026</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 font-serif">
          مسار الآثار — جولة في معالم الوطن العربي
        </h1>
        <p className="text-base text-slate-700 leading-relaxed">
          منتج رقمي تعليمي وسياحي تفاعلي يهدف إلى تقريب التراث المعماري والأثري العربي للناشئة والزوار عبر تجربة استكشاف متدرجة مدعومة بالذكاء الاصطناعي المسؤول.
        </p>

        <div className="pt-3 border-t border-slate-100">
          <h2 className="text-lg font-bold text-slate-950 mb-3">
            المرتكزات السبع للمشروع
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {CORE_CHARACTERISTICS.map((item, idx) => (
              <li
                key={item}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3 text-sm text-slate-800 leading-relaxed"
              >
                <span className="font-mono font-bold text-[#78350F] tabular-nums shrink-0">
                  0{idx + 1}.
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Section: How AI Was Used */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1E3A5F] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 font-serif">
              كيف استُخدم الذكاء الاصطناعي؟
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              يتم الاتصال بنموذج الذكاء الاصطناعي عبر خادم آمن (Server-side) دون كشف مفاتيح الربط في المتصفح، مع تقييد المخرجات ببيانات التطبيق المعتمدة.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {AI_USAGE_POINTS.map((point) => (
            <div
              key={point.title}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5"
            >
              <h3 className="text-base font-bold text-slate-950">{point.title}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {point.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-start gap-3">
          <ShieldCheck
            className="w-5 h-5 text-[#78350F] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="text-sm text-slate-900 leading-relaxed space-y-1">
            <p className="font-bold text-[#78350F]">
              تنبيه مهم حول التحقق والمسؤولية الرقمية
            </p>
            <p>
              يمثّل الذكاء الاصطناعي في هذا المشروع أداة مساعدة لتنظيم المعرفة واقتراح المسارات فقط، وليس مرجعاً تاريخياً أو أثرياً نهائياً. تخضع جميع المعلومات المولّدة آلياً للمراجعة والتحقق مقابل بطاقات التوثيق الأثري داخل التطبيق والمصادر المعتمدة.
            </p>
          </div>
        </div>
      </section>

      {/* Section: Alignment with Competition Theme */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-950 font-serif">
            علاقة المشروع بموضوع الدورة
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            يواكب التطبيق محاور السياحة الذكية والثقافية والمستدامة والترويج الرقمي للتراث العربي.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {THEME_ALIGNMENT.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-[#1E3A5F] flex items-center justify-center">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-slate-950">{item.title}</h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>

        <div className="pt-2 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onOpenPlanner}
            className="min-h-[48px] px-5 py-3 rounded-xl bg-[#78350F] hover:bg-[#5F290B] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>خططي رحلتي بالذكاء الاصطناعي</span>
          </button>

          <button
            type="button"
            onClick={onOpenTour}
            className="min-h-[48px] px-5 py-3 rounded-xl bg-[#1E3A5F] hover:bg-[#162C49] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>العودة إلى جولة المعالم</span>
          </button>

          <button
            type="button"
            onClick={handleShareApp}
            className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            {appShareFeedback ? (
              <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            ) : (
              <Share2 className="w-4 h-4" aria-hidden="true" />
            )}
            <span>مشاركة التطبيق</span>
          </button>

          <button
            type="button"
            onClick={handleOpenUnescoReference}
            className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            <span>دليل التراث العربي (UNESCO)</span>
          </button>
        </div>

        {appShareFeedback && (
          <p role="status" className="text-xs sm:text-sm font-medium text-emerald-800">
            {appShareFeedback}
          </p>
        )}
      </section>
    </div>
  );
}
