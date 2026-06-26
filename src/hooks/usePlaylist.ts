import { useState, useCallback } from "react";
import axios from "axios";
import type { Mood, PlaylistState, PlaylistResponse } from "../types";

const API_URL = import.meta.env.PROD
  ? "/api/playlist"
  : "http://localhost:3001/api/playlist";

export const usePlaylist = () => {
  const [state, setState] = useState<PlaylistState>({
    data: null,
    isLoading: false,
    error: null,
  });

  const fetchPlaylist = useCallback(
    async (mood: Mood, language: string = "mix") => {
      setState({ data: null, isLoading: true, error: null });

      try {
        const response = await axios.post<PlaylistResponse>(API_URL, {
          moodId: mood.id,
          moodLabel: mood.label,
          moodSublabel: mood.subLabel,
          language,
        });

        setState({ data: response.data, isLoading: false, error: null });
      } catch (err) {
        const message = axios.isAxiosError(err)
          ? (err.response?.data?.error ?? "Failed to fetch playlist")
          : "Something went wrong";

        setState({ data: null, isLoading: false, error: message });
      }
    },
    [],
  );

  const clearPlaylist = useCallback(() => {
    setState({ data: null, isLoading: false, error: null });
  }, []);

  const regenerate = useCallback(
    (mood: Mood, language: string = "mix") => fetchPlaylist(mood, language),
    [fetchPlaylist],
  );

  const shufflePlaylist = useCallback(() => {
    setState((prev) => {
      if (!prev.data) return prev;
      const shuffled = [...prev.data.songs].sort(() => Math.random() - 0.5);
      return {
        ...prev,
        data: { ...prev.data, songs: shuffled },
      };
    });
  }, []);

  return {
    playlist: state.data,
    isLoading: state.isLoading,
    error: state.error,
    fetchPlaylist,
    regenerate,
    clearPlaylist,
    shufflePlaylist,
  };
};
