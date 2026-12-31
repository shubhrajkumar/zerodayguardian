import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export type ProgressTask = {
  taskId: string;
  title: string;
  xp: number;
  evidenceType: string;
  selfReported: boolean;
  label?: string;
  completed: boolean;
  completedAt: string | null;
};

export type ProgressRank = {
  name: string;
  min: number;
};

export type ProgressSummary = {
  xp: number;
  rank: string;
  streak: number;
  activeDays?: number;
  activeDayCount?: number;
  daysActive?: number;
  completedTasks: number;
  day1: ProgressTask[];
  day2?: ProgressTask[];
  rankTable?: ProgressRank[];
  ranks?: ProgressRank[];
  rankLadder?: ProgressRank[];
};

type ProgressSummaryContextValue = {
  summary: ProgressSummary;
  loading: boolean;
  refresh: () => Promise<void>;
};

const EMPTY_SUMMARY: ProgressSummary = {
  xp: 0,
  rank: "Recruit",
  streak: 0,
  activeDays: 0,
  activeDayCount: 0,
  daysActive: 0,
  completedTasks: 0,
  day1: [],
  day2: [],
  rankTable: [],
  ranks: [],
  rankLadder: [],
};

const ProgressSummaryContext = createContext<ProgressSummaryContextValue | null>(null);

export const ProgressSummaryProvider = ({ children }: { children: ReactNode }) => {
  const { authState, isAuthenticated } = useAuth();
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (authState === "loading") return;
    if (!isAuthenticated) {
      setSummary(EMPTY_SUMMARY);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await api.get<{ success: boolean; summary: ProgressSummary }>("/api/progress/summary");
      setSummary(res.data?.summary || EMPTY_SUMMARY);
    } catch {
      setSummary((prev) => prev || EMPTY_SUMMARY);
    } finally {
      setLoading(false);
    }
  }, [authState, isAuthenticated]);

  useEffect(() => {
    refresh().catch(() => undefined);
  }, [refresh]);

  const value = useMemo<ProgressSummaryContextValue>(
    () => ({ summary: summary || EMPTY_SUMMARY, loading, refresh }),
    [summary, loading, refresh]
  );

  return <ProgressSummaryContext.Provider value={value}>{children}</ProgressSummaryContext.Provider>;
};

export const useProgressSummary = () => {
  const context = useContext(ProgressSummaryContext);
  if (!context) {
    throw new Error("useProgressSummary must be used within ProgressSummaryProvider");
  }
  return context;
};
