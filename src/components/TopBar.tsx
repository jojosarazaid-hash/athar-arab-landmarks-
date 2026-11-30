import { Compass } from 'lucide-react';

export type AppView = 'tour' | 'route' | 'classroom' | 'journal' | 'about' | 'planner';

interface TopBarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  currentCountry: string;
  orderInCountry: number;
  onJumpToTour: () => void;
}

export function TopBar({
  activeView,
  onChangeView,
  currentCountry,
  orderInCountry,
  onJumpToTour,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 lg:px-6 h-12 lg:h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onChangeView('tour')}
          className="text-lg lg:text-xl font-bold text-slate-900 font-serif whitespace-nowrap shrink-0 hover:text-[#1E3A5F] transition-colors cursor-pointer"
        >
          مسار الآثار
        </button>

        {/* Zone 2: Desktop Single-Line Text Navigation (5 links) */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => onChangeView('tour')}
            className={`min-h-[44px] px-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
              activeView === 'tour' || activeView === 'planner'
                ? 'border-[#1E3A5F] text-slate-950 font-bold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            جولة المحطة
          </button>
          <button
            type="button"
            onClick={() => onChangeView('route')}
            className={`min-h-[44px] px-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
              activeView === 'route'
                ? 'border-[#1E3A5F] text-slate-950 font-bold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            خريطة الدول
          </button>
          <button
            type="button"
            onClick={() => onChangeView('classroom')}
            className={`min-h-[44px] px-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
              activeView === 'classroom'
                ? 'border-[#1E3A5F] text-slate-950 font-bold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            نشاط صفي
          </button>
          <button
            type="button"
            onClick={() => onChangeView('journal')}
            className={`min-h-[44px] px-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
              activeView === 'journal'
                ? 'border-[#1E3A5F] text-slate-950 font-bold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            سجل التقدم
          </button>
          <button
            type="button"
            onClick={() => onChangeView('about')}
            className={`min-h-[44px] px-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
              activeView === 'about'
                ? 'border-[#1E3A5F] text-slate-950 font-bold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            عن المشروع
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={activeView === 'route' ? onJumpToTour : () => onChangeView('route')}
            className="min-h-[44px] px-3.5 lg:px-4 py-2 rounded-xl bg-[#1E3A5F] hover:bg-[#162C49] active:scale-[0.98] text-white text-xs lg:text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-all cursor-pointer"
          >
            <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {activeView === 'route'
                ? `متابعة ${currentCountry}`
                : `${currentCountry} · ${orderInCountry} / 4`}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
