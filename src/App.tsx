/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { WifiOff } from 'lucide-react';
import { AboutProjectView } from './components/AboutProjectView';
import { ClassroomActivityView } from './components/ClassroomActivityView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ProgressJournalView } from './components/ProgressJournalView';
import { RouteMapView } from './components/RouteMapView';
import { StationTourView } from './components/StationTourView';
import { AppView, TopBar } from './components/TopBar';
import { TripPlannerView } from './components/TripPlannerView';
import { MONUMENT_STATIONS } from './data/monuments';
import { useExpeditionStorage } from './hooks/useExpeditionStorage';
import { useNetworkStatus } from './hooks/useNetworkStatus';
import { initNativeShell } from './lib/nativeBridge';
import { CountryId } from './types/monument';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('tour');
  const [viewHistory, setViewHistory] = useState<AppView[]>([]);
  const [showExitConfirm, setShowExitConfirm] = useState<boolean>(false);

  const activeViewRef = useRef<AppView>(activeView);
  const viewHistoryRef = useRef<AppView[]>(viewHistory);
  const showExitConfirmRef = useRef<boolean>(showExitConfirm);

  activeViewRef.current = activeView;
  viewHistoryRef.current = viewHistory;
  showExitConfirmRef.current = showExitConfirm;

  const { isOnline } = useNetworkStatus();

  const {
    progress,
    currentStation,
    totalQuestions,
    solvedQuestionsCount,
    totalElements,
    selectStation,
    selectCountry,
    setStationTab,
    markElementExplored,
    submitAnswer,
    goToNextStation,
    resetProgress,
  } = useExpeditionStorage();

  useEffect(() => {
    void initNativeShell();
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    let removeListener: (() => Promise<void>) | undefined;

    CapApp.addListener('backButton', () => {
      if (showExitConfirmRef.current) {
        setShowExitConfirm(false);
        return;
      }

      const history = viewHistoryRef.current;
      if (history.length > 0) {
        const previousView = history[history.length - 1];
        setViewHistory(history.slice(0, -1));
        setActiveView(previousView);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (activeViewRef.current !== 'tour') {
        setActiveView('tour');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setShowExitConfirm(true);
    })
      .then((handle) => {
        removeListener = () => handle.remove();
      })
      .catch(() => {
        // Ignore listener error on non-native environments
      });

    return () => {
      if (removeListener) {
        void removeListener();
      }
    };
  }, []);

  const navigateToView = (view: AppView) => {
    if (view === activeView) return;
    setViewHistory((prev) => [...prev.slice(-10), activeView]);
    setActiveView(view);
    setShowExitConfirm(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectStation = (stationId: string) => {
    selectStation(stationId);
    navigateToView('tour');
  };

  const handleSelectCountry = (countryId: CountryId) => {
    selectCountry(countryId);
    if (activeView !== 'tour') {
      navigateToView('tour');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleGoToNextStation = () => {
    goToNextStation();
    if (activeView !== 'tour') {
      navigateToView('tour');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleResetProgress = () => {
    resetProgress();
    setViewHistory([]);
    setActiveView('tour');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 overflow-x-hidden">
      <TopBar
        activeView={activeView}
        onChangeView={navigateToView}
        currentCountry={currentStation.country}
        orderInCountry={currentStation.orderInCountry}
        onJumpToTour={() => navigateToView('tour')}
      />

      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-amber-950"
        >
          <div className="max-w-6xl mx-auto flex items-center gap-2.5 text-xs sm:text-sm">
            <WifiOff className="w-4 h-4 text-[#78350F] shrink-0" aria-hidden="true" />
            <p className="leading-snug">
              <strong className="font-bold">وضع عدم الاتصال:</strong>{' '}
              جميع المعالم الأثرية والصور والأسئلة وتقدمك المحفوظ محلياً متاحة الآن. ميزات الذكاء الاصطناعي فقط تحتاج إلى اتصال بالإنترنت.
            </p>
          </div>
        </div>
      )}

      <main className="flex-1">
        {activeView === 'tour' && (
          <StationTourView
            station={currentStation}
            progress={progress}
            onSelectStation={handleSelectStation}
            onSelectCountry={handleSelectCountry}
            onChangeTab={setStationTab}
            onExploreElement={markElementExplored}
            onSubmitAnswer={submitAnswer}
            onGoToNextStation={handleGoToNextStation}
            onOpenJournal={() => navigateToView('journal')}
            onOpenPlanner={() => navigateToView('planner')}
          />
        )}

        {activeView === 'planner' && (
          <TripPlannerView
            defaultCountryId={currentStation.countryId}
            unlockedByCountry={progress.unlockedByCountry}
            onReturnToTour={() => navigateToView('tour')}
            onJumpToStation={handleSelectStation}
          />
        )}

        {activeView === 'route' && (
          <RouteMapView
            progress={progress}
            onSelectStation={handleSelectStation}
          />
        )}

        {activeView === 'classroom' && <ClassroomActivityView />}

        {activeView === 'journal' && (
          <ProgressJournalView
            progress={progress}
            totalQuestions={totalQuestions}
            solvedQuestionsCount={solvedQuestionsCount}
            totalElements={totalElements}
            onSelectStation={handleSelectStation}
            onResetProgress={handleResetProgress}
          />
        )}

        {activeView === 'about' && (
          <AboutProjectView
            onOpenPlanner={() => navigateToView('planner')}
            onOpenTour={() => navigateToView('tour')}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between text-xs text-slate-500">
          <span>
            مسار الآثار — جولة في معالم الوطن العربي (24 موقعاً أثرياً في 6 دول عربية)
          </span>
          <span>
            يتم حفظ التقدم محلياً في المتصفح · المعلومات المولّدة بالذكاء الاصطناعي تخضع للمراجعة
          </span>
        </div>
      </footer>

      <MobileBottomNav
        activeView={activeView}
        onChangeView={navigateToView}
        completedCount={progress.completedStationIds.length}
        totalStations={MONUMENT_STATIONS.length}
      />

      {/* In-app Exit Confirmation Dialog for Android Hardware Back Button */}
      {showExitConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-dialog-title"
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xl">
            <h2
              id="exit-dialog-title"
              className="text-lg font-bold text-slate-950 font-serif"
            >
              تأكيد الخروج من التطبيق
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              هل تريد الخروج من تطبيق «مسار الآثار»؟ سيتم الاحتفاظ بتقدمك محفوظاً تلقائياً.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => void CapApp.exitApp()}
                className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#78350F] hover:bg-[#5F290B] text-white text-sm font-bold cursor-pointer"
              >
                خروج
              </button>
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-bold cursor-pointer"
              >
                البقاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
