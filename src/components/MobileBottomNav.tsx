import { BookOpen, Compass, GraduationCap, Info, Map } from 'lucide-react';
import { AppView } from './TopBar';

interface MobileBottomNavProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  completedCount: number;
  totalStations: number;
}

export function MobileBottomNav({
  activeView,
  onChangeView,
  completedCount,
  totalStations,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="التنقل السفلي للموبايل"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 safe-bottom-nav"
    >
      <div className="grid grid-cols-5 h-12 items-center">
        <button
          type="button"
          onClick={() => onChangeView('tour')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
            activeView === 'tour' || activeView === 'planner'
              ? 'text-[#1E3A5F] font-bold'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Compass className="w-4 h-4" aria-hidden="true" />
          <span className="text-[10px] leading-none whitespace-nowrap">الجولة</span>
        </button>

        <button
          type="button"
          aria-label={`المواقع (${completedCount} من ${totalStations})`}
          onClick={() => onChangeView('route')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
            activeView === 'route'
              ? 'text-[#1E3A5F] font-bold'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Map className="w-4 h-4" aria-hidden="true" />
          <span className="text-[10px] leading-none whitespace-nowrap">المواقع</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeView('classroom')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
            activeView === 'classroom'
              ? 'text-[#1E3A5F] font-bold'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <GraduationCap className="w-4 h-4" aria-hidden="true" />
          <span className="text-[10px] leading-none whitespace-nowrap">نشاط صفي</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeView('journal')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
            activeView === 'journal'
              ? 'text-[#1E3A5F] font-bold'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <span className="text-[10px] leading-none whitespace-nowrap">سجلي</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeView('about')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
            activeView === 'about'
              ? 'text-[#1E3A5F] font-bold'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Info className="w-4 h-4" aria-hidden="true" />
          <span className="text-[10px] leading-none whitespace-nowrap">عن المشروع</span>
        </button>
      </div>
    </nav>
  );
}
