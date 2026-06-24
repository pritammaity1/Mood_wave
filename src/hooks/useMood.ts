import { useState, useCallback } from "react";
import type { Mood } from "../types";
import { moods } from "../data/moods";

export const useMood = () => {
  const [activeMood, setActiveMood] = useState<Mood | null>(null);

  const selectMood = useCallback((mood: Mood) => {
    setActiveMood(mood);
  }, []);

  const clearMood = useCallback(() => {
    setActiveMood(null);
  }, []);

  const isActive = useCallback(
    (mood: Mood): boolean => activeMood?.id === mood.id,
    [activeMood],
  );

  return {
    activeMood,
    moods,
    selectMood,
    isActive,
    clearMood,
  };
};
