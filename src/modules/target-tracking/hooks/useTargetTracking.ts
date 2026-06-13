import { useState, useEffect, useCallback, useMemo } from 'react';
import type { OeeTarget, ImprovementRecord, TargetProgress } from '../types';
import { TargetCalculator } from '../core/TargetCalculator';

const TARGETS_STORAGE_KEY = 'oee_target_tracking_targets';
const IMPROVEMENTS_STORAGE_KEY = 'oee_target_tracking_improvements';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored) as T;
    }
  } catch {
    console.error(`Failed to load ${key} from localStorage`);
  }
  return defaultValue;
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.error(`Failed to save ${key} to localStorage`);
  }
}

export function useTargetTracking() {
  const [targets, setTargets] = useState<OeeTarget[]>([]);
  const [improvements, setImprovements] = useState<ImprovementRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadedTargets = loadFromStorage<OeeTarget[]>(TARGETS_STORAGE_KEY, []);
    const loadedImprovements = loadFromStorage<ImprovementRecord[]>(IMPROVEMENTS_STORAGE_KEY, []);

    const parsedTargets = loadedTargets.map((t) => ({
      ...t,
      startDate: new Date(t.startDate),
      endDate: new Date(t.endDate),
    }));

    const parsedImprovements = loadedImprovements.map((i) => ({
      ...i,
      implementDate: new Date(i.implementDate),
    }));

    if (parsedTargets.length === 0) {
      parsedTargets.push({
        id: generateId(),
        name: 'Q3 OEE 综合目标',
        targetValue: 85,
        currentValue: 78.5,
        startDate: new Date(new Date().getFullYear(), 6, 1),
        endDate: new Date(new Date().getFullYear(), 8, 30),
      });
      parsedTargets.push({
        id: generateId(),
        name: '冲压车间可用率目标',
        targetValue: 90,
        currentValue: 86.2,
        startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        endDate: new Date(new Date().getFullYear(), new Date().getMonth() + 2, 0),
      });
    }

    if (parsedImprovements.length === 0) {
      parsedImprovements.push({
        id: generateId(),
        description: '更换液压系统密封件，减少渗漏停机',
        beforeValue: 76.5,
        afterValue: 82.3,
        implementDate: new Date(new Date().setDate(new Date().getDate() - 15)),
        owner: '张工',
        status: 'completed',
      });
      parsedImprovements.push({
        id: generateId(),
        description: '优化冲压参数，降低废品率',
        beforeValue: 79.2,
        afterValue: 84.8,
        implementDate: new Date(new Date().setDate(new Date().getDate() - 7)),
        owner: '李工',
        status: 'completed',
      });
      parsedImprovements.push({
        id: generateId(),
        description: '定期保养计划优化',
        beforeValue: 81.0,
        afterValue: 83.5,
        implementDate: new Date(new Date().setDate(new Date().getDate() - 3)),
        owner: '王工',
        status: 'in-progress',
      });
    }

    setTargets(parsedTargets);
    setImprovements(parsedImprovements);
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      saveToStorage(TARGETS_STORAGE_KEY, targets);
    }
  }, [targets, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      saveToStorage(IMPROVEMENTS_STORAGE_KEY, improvements);
    }
  }, [improvements, isLoaded]);

  const targetProgress = useMemo<TargetProgress[]>(() => {
    return targets.map((target) => {
      const progress = TargetCalculator.calculateTargetProgress(target);
      return {
        targetId: target.id,
        currentValue: target.currentValue,
        targetValue: target.targetValue,
        progress,
        trend: progress >= 100 ? 'up' : progress >= 80 ? 'stable' : 'down',
      };
    });
  }, [targets]);

  const addTarget = useCallback((target: Omit<OeeTarget, 'id'>) => {
    const newTarget: OeeTarget = {
      ...target,
      id: generateId(),
    };
    setTargets((prev) => [...prev, newTarget]);
    return newTarget;
  }, []);

  const updateTarget = useCallback((id: string, updates: Partial<OeeTarget>) => {
    setTargets((prev) =>
      prev.map((target) =>
        target.id === id ? { ...target, ...updates } : target
      )
    );
  }, []);

  const deleteTarget = useCallback((id: string) => {
    setTargets((prev) => prev.filter((target) => target.id !== id));
  }, []);

  const addImprovement = useCallback((improvement: Omit<ImprovementRecord, 'id'>) => {
    const newImprovement: ImprovementRecord = {
      ...improvement,
      id: generateId(),
    };
    setImprovements((prev) => [...prev, newImprovement]);
    return newImprovement;
  }, []);

  const updateImprovement = useCallback(
    (id: string, updates: Partial<ImprovementRecord>) => {
      setImprovements((prev) =>
        prev.map((improvement) =>
          improvement.id === id ? { ...improvement, ...updates } : improvement
        )
      );
    },
    []
  );

  const deleteImprovement = useCallback((id: string) => {
    setImprovements((prev) =>
      prev.filter((improvement) => improvement.id !== id)
    );
  }, []);

  const getTargetById = useCallback(
    (id: string) => targets.find((t) => t.id === id),
    [targets]
  );

  const getImprovementsByTarget = useCallback(
    (targetId: string) =>
      improvements.filter(
        (i) => (i as { targetId?: string }).targetId === targetId
      ),
    [improvements]
  );

  return {
    targets,
    improvements,
    targetProgress,
    isLoaded,
    loading: !isLoaded,
    addTarget,
    updateTarget,
    deleteTarget,
    addImprovement,
    updateImprovement,
    deleteImprovement,
    getTargetById,
    getImprovementsByTarget,
  };
}

export type UseTargetTrackingResult = ReturnType<typeof useTargetTracking>;
