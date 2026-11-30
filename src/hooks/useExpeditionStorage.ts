import { useCallback, useEffect, useState } from 'react';
import { COUNTRIES } from '../data/countries';
import { MONUMENT_STATIONS } from '../data/monuments';
import { CountryId, ExpeditionProgress, MonumentStation } from '../types/monument';

const STORAGE_KEY = 'arab_monuments_expedition_v1';

const DEFAULT_UNLOCKED_BY_COUNTRY: Record<CountryId, number> = {
  egypt: 1,
  jordan: 1,
  saudi: 1,
  syria: 1,
  lebanon: 1,
  tunisia: 1,
};

const createDefaultProgress = (): ExpeditionProgress => ({
  currentStationId: MONUMENT_STATIONS[0].id,
  unlockedByCountry: { ...DEFAULT_UNLOCKED_BY_COUNTRY },
  completedStationIds: [],
  answeredQuestions: {},
  exploredElements: [],
  activeTabByStation: {},
  lastSavedAt: new Date().toISOString(),
});

function loadProgressFromStorage(): ExpeditionProgress {
  if (typeof window === 'undefined') {
    return createDefaultProgress();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultProgress();
    }
    const parsed = JSON.parse(raw) as Partial<ExpeditionProgress> & {
      unlockedOrder?: number;
    };
    const validStationIds = new Set(MONUMENT_STATIONS.map((s) => s.id));
    const currentStationId =
      parsed.currentStationId && validStationIds.has(parsed.currentStationId)
        ? parsed.currentStationId
        : MONUMENT_STATIONS[0].id;

    const completedStationIds = Array.isArray(parsed.completedStationIds)
      ? parsed.completedStationIds.filter((id) => validStationIds.has(id))
      : [];

    const unlockedByCountry: Record<CountryId, number> = {
      ...DEFAULT_UNLOCKED_BY_COUNTRY,
    };

    if (parsed.unlockedByCountry && typeof parsed.unlockedByCountry === 'object') {
      for (const c of COUNTRIES) {
        const val = parsed.unlockedByCountry[c.id];
        if (typeof val === 'number' && val >= 1 && val <= 4) {
          unlockedByCountry[c.id] = val;
        }
      }
    }

    // Ensure completed stations keep next station in their country unlocked
    for (const station of MONUMENT_STATIONS) {
      if (completedStationIds.includes(station.id) && station.orderInCountry < 4) {
        unlockedByCountry[station.countryId] = Math.max(
          unlockedByCountry[station.countryId],
          station.orderInCountry + 1
        );
      }
    }

    return {
      currentStationId,
      unlockedByCountry,
      completedStationIds,
      answeredQuestions:
        parsed.answeredQuestions && typeof parsed.answeredQuestions === 'object'
          ? parsed.answeredQuestions
          : {},
      exploredElements: Array.isArray(parsed.exploredElements)
        ? parsed.exploredElements
        : [],
      activeTabByStation:
        parsed.activeTabByStation && typeof parsed.activeTabByStation === 'object'
          ? parsed.activeTabByStation
          : {},
      lastSavedAt:
        typeof parsed.lastSavedAt === 'string'
          ? parsed.lastSavedAt
          : new Date().toISOString(),
    };
  } catch {
    return createDefaultProgress();
  }
}

export function useExpeditionStorage() {
  const [progress, setProgress] = useState<ExpeditionProgress>(() =>
    loadProgressFromStorage()
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [progress]);

  const isStationUnlocked = useCallback(
    (station: MonumentStation, currentProgress: ExpeditionProgress = progress) => {
      const unlockedStep = currentProgress.unlockedByCountry[station.countryId] ?? 1;
      return station.orderInCountry <= unlockedStep;
    },
    [progress]
  );

  const selectStation = useCallback((stationId: string) => {
    setProgress((prev) => {
      const target = MONUMENT_STATIONS.find((s) => s.id === stationId);
      if (!target) return prev;
      const unlockedStep = prev.unlockedByCountry[target.countryId] ?? 1;
      if (target.orderInCountry > unlockedStep) {
        return prev;
      }
      return {
        ...prev,
        currentStationId: stationId,
        lastSavedAt: new Date().toISOString(),
      };
    });
  }, []);

  const selectCountry = useCallback((countryId: CountryId) => {
    setProgress((prev) => {
      const countryStations = MONUMENT_STATIONS.filter(
        (s) => s.countryId === countryId
      );
      if (countryStations.length === 0) return prev;

      const unlockedStep = prev.unlockedByCountry[countryId] ?? 1;
      const firstUncompleted = countryStations.find(
        (s) =>
          s.orderInCountry <= unlockedStep &&
          !prev.completedStationIds.includes(s.id)
      );
      const target = firstUncompleted ?? countryStations[0];

      return {
        ...prev,
        currentStationId: target.id,
        lastSavedAt: new Date().toISOString(),
      };
    });
  }, []);

  const setStationTab = useCallback(
    (stationId: string, tab: 'archaeology' | 'architecture' | 'quiz') => {
      setProgress((prev) => ({
        ...prev,
        activeTabByStation: {
          ...prev.activeTabByStation,
          [stationId]: tab,
        },
        lastSavedAt: new Date().toISOString(),
      }));
    },
    []
  );

  const markElementExplored = useCallback((elementId: string) => {
    setProgress((prev) => {
      if (prev.exploredElements.includes(elementId)) {
        return prev;
      }
      return {
        ...prev,
        exploredElements: [...prev.exploredElements, elementId],
        lastSavedAt: new Date().toISOString(),
      };
    });
  }, []);

  const submitAnswer = useCallback(
    (stationId: string, questionId: string, selectedIndex: number, correctIndex: number) => {
      const isCorrect = selectedIndex === correctIndex;
      setProgress((prev) => {
        const previousRecord = prev.answeredQuestions[questionId];
        const nextAnswers = {
          ...prev.answeredQuestions,
          [questionId]: {
            selectedIndex,
            isCorrect,
            attempts: (previousRecord?.attempts ?? 0) + 1,
          },
        };

        const station = MONUMENT_STATIONS.find((s) => s.id === stationId);
        let nextCompleted = prev.completedStationIds;
        const nextUnlockedByCountry = { ...prev.unlockedByCountry };

        if (station) {
          const allCorrect = station.quiz.every(
            (q) => nextAnswers[q.id]?.isCorrect === true
          );
          if (allCorrect) {
            if (!nextCompleted.includes(station.id)) {
              nextCompleted = [...nextCompleted, station.id];
            }
            const currentUnlocked = nextUnlockedByCountry[station.countryId] ?? 1;
            if (station.orderInCountry >= currentUnlocked && station.orderInCountry < 4) {
              nextUnlockedByCountry[station.countryId] = station.orderInCountry + 1;
            }
          }
        }

        return {
          ...prev,
          answeredQuestions: nextAnswers,
          completedStationIds: nextCompleted,
          unlockedByCountry: nextUnlockedByCountry,
          lastSavedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const goToNextStation = useCallback(() => {
    setProgress((prev) => {
      const current = MONUMENT_STATIONS.find((s) => s.id === prev.currentStationId);
      if (!current) return prev;

      // Try next station within same country first
      const nextInCountry = MONUMENT_STATIONS.find(
        (s) =>
          s.countryId === current.countryId &&
          s.orderInCountry === current.orderInCountry + 1
      );

      if (nextInCountry) {
        const unlockedStep = prev.unlockedByCountry[current.countryId] ?? 1;
        if (nextInCountry.orderInCountry <= unlockedStep) {
          return {
            ...prev,
            currentStationId: nextInCountry.id,
            activeTabByStation: {
              ...prev.activeTabByStation,
              [nextInCountry.id]: 'archaeology',
            },
            lastSavedAt: new Date().toISOString(),
          };
        }
        return prev;
      }

      // If at station 4 of current country, advance to station 1 of next country
      const currentCountryIdx = COUNTRIES.findIndex(
        (c) => c.id === current.countryId
      );
      const nextCountry = COUNTRIES[currentCountryIdx + 1];
      if (!nextCountry) return prev;

      const firstOfNextCountry = MONUMENT_STATIONS.find(
        (s) => s.countryId === nextCountry.id && s.orderInCountry === 1
      );
      if (!firstOfNextCountry) return prev;

      return {
        ...prev,
        currentStationId: firstOfNextCountry.id,
        activeTabByStation: {
          ...prev.activeTabByStation,
          [firstOfNextCountry.id]: 'archaeology',
        },
        lastSavedAt: new Date().toISOString(),
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    const fresh = createDefaultProgress();
    setProgress(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const currentStation =
    MONUMENT_STATIONS.find((s) => s.id === progress.currentStationId) ??
    MONUMENT_STATIONS[0];

  const totalQuestions = MONUMENT_STATIONS.reduce((sum, s) => sum + s.quiz.length, 0);
  const solvedQuestionsCount = Object.values(progress.answeredQuestions).filter(
    (a) => a.isCorrect
  ).length;
  const totalElements = MONUMENT_STATIONS.reduce(
    (sum, s) => sum + s.architecturalInfo.elements.length,
    0
  );
  const unlockedStationsCount = COUNTRIES.reduce(
    (sum, c) => sum + (progress.unlockedByCountry[c.id] ?? 1),
    0
  );

  return {
    progress,
    currentStation,
    totalQuestions,
    solvedQuestionsCount,
    totalElements,
    unlockedStationsCount,
    isStationUnlocked,
    selectStation,
    selectCountry,
    setStationTab,
    markElementExplored,
    submitAnswer,
    goToNextStation,
    resetProgress,
  };
}
