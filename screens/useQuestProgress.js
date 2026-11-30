import { useState, useEffect, useCallback, useMemo } from "react";

/**
 * useQuestProgress
 * ----------------
 * Lightweight local progress tracking for the By-Law Quests learning hub.
 *
 * Persists:
 *   - completedQuizIds : string[]   (every quiz the user has finished)
 *   - badges           : string[]   (category_id values whose full quiz set is done)
 *   - streak           : number     (consecutive days the daily challenge was finished)
 *   - lastDailyDate    : string     (YYYY-MM-DD of the last daily challenge completion)
 *
 * Storage: AsyncStorage when available, with a graceful in-memory fallback so
 * the screen still works before `@react-native-async-storage/async-storage` is
 * installed. Swap the storage adapter freely; the hook's API does not change.
 *
 * Install once:
 *   npm install @react-native-async-storage/async-storage
 *   (then pod install on iOS)
 */

const STORAGE_KEY = "bylaw_quest_progress_v1";

// --- Storage adapter (AsyncStorage with in-memory fallback) -----------------
let _memoryStore = null;
function getMemoryStore() {
  if (!_memoryStore) _memoryStore = new Map();
  return _memoryStore;
}

let AsyncStorage = null;
try {
  // eslint-disable-next-line global-require
  AsyncStorage =
    require("@react-native-async-storage/async-storage").default || null;
} catch (e) {
  AsyncStorage = null;
}

async function readProgress() {
  try {
    if (AsyncStorage) {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    }
    return getMemoryStore().get(STORAGE_KEY) || null;
  } catch (e) {
    return null;
  }
}

async function writeProgress(data) {
  try {
    if (AsyncStorage) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } else {
      getMemoryStore().set(STORAGE_KEY, data);
    }
  } catch (e) {
    /* ignore persistence errors; state still works in-memory this session */
  }
}

// --- Helpers ----------------------------------------------------------------
const todayStr = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const yesterdayStr = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

// Build { categoryId -> [quizId, ...] } from the full quiz list.
function indexQuizzesByCategory(quizzes) {
  const map = {};
  for (const q of quizzes || []) {
    if (!map[q.category_id]) map[q.category_id] = [];
    map[q.category_id].push(q.id);
  }
  return map;
}

// A category badge is earned once every quiz in that category is completed.
function computeBadges(quizzesByCategory, completedQuizIds) {
  const done = new Set(completedQuizIds || []);
  const earned = [];
  for (const catId of Object.keys(quizzesByCategory)) {
    const ids = quizzesByCategory[catId];
    if (ids.length > 0 && ids.every((id) => done.has(id))) {
      earned.push(catId);
    }
  }
  return earned;
}

// --- Hook -------------------------------------------------------------------
export function useQuestProgress(quizzes) {
  const [completedQuizIds, setCompletedQuizIds] = useState([]);
  const [badges, setBadges] = useState([]);
  const [streak, setStreak] = useState(0);
  const [lastDailyDate, setLastDailyDate] = useState(null);
  const [loading, setLoading] = useState(true);

  const quizzesByCategory = useMemo(
    () => indexQuizzesByCategory(quizzes),
    [quizzes]
  );

  const refresh = useCallback(async () => {
    const data = await readProgress();
    if (data) {
      setCompletedQuizIds(data.completedQuizIds || []);
      setBadges(
        computeBadges(quizzesByCategory, data.completedQuizIds || [])
      );
      setStreak(data.streak || 0);
      setLastDailyDate(data.lastDailyDate || null);
    } else {
      setCompletedQuizIds([]);
      setBadges([]);
      setStreak(0);
      setLastDailyDate(null);
    }
    setLoading(false);
  }, [quizzesByCategory]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const persist = useCallback(
    (partial) => {
      const next = {
        completedQuizIds: partial.completedQuizIds ?? completedQuizIds,
        badges: partial.badges ?? computeBadges(quizzesByCategory, partial.completedQuizIds ?? completedQuizIds),
        streak: partial.streak ?? streak,
        lastDailyDate: partial.lastDailyDate ?? lastDailyDate,
      };
      writeProgress(next);
    },
    [completedQuizIds, streak, lastDailyDate, quizzesByCategory]
  );

  // Mark a single quiz finished (idempotent). Recomputes the affected badges.
  // Reads from the current closure (not inside a setter updater) so the
  // persisted snapshot stays consistent and StrictMode double-invocation is
  // safe.
  const recordQuizComplete = useCallback(
    (quizId) => {
      if (completedQuizIds.includes(quizId)) return;
      const nextIds = [...completedQuizIds, quizId];
      const nextBadges = computeBadges(quizzesByCategory, nextIds);
      setCompletedQuizIds(nextIds);
      setBadges(nextBadges);
      persist({ completedQuizIds: nextIds, badges: nextBadges });
    },
    [completedQuizIds, quizzesByCategory, persist]
  );

  // Mark today's daily challenge finished. Bumps the streak the first time
  // it is completed on a given day.
  const recordDailyComplete = useCallback(() => {
    const today = todayStr();
    if (lastDailyDate === today) return; // already counted today
    const nextStreak = lastDailyDate === yesterdayStr() ? streak + 1 : 1;
    setStreak(nextStreak);
    setLastDailyDate(today);
    persist({ streak: nextStreak, lastDailyDate: today });
  }, [lastDailyDate, streak, persist]);

  const resetAll = useCallback(async () => {
    setCompletedQuizIds([]);
    setBadges([]);
    setStreak(0);
    setLastDailyDate(null);
    await writeProgress({
      completedQuizIds: [],
      badges: [],
      streak: 0,
      lastDailyDate: null,
    });
  }, []);

  const dailyDone = lastDailyDate === todayStr();

  return {
    completedQuizIds,
    badges,
    streak,
    dailyDone,
    loading,
    recordQuizComplete,
    recordDailyComplete,
    resetAll,
    refresh,
  };
}

export default useQuestProgress;
