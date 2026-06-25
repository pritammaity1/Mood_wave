import { useEffect, useCallback } from "react";
import type { ReactElement } from "react";
import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import { useMood } from "./hooks/useMood";
import { usePlaylist } from "./hooks/usePlaylist";
import { useVisualizer } from "./hooks/useVisualizer";
import Controls from "./components/Controls";
import MoodGrid from "./components/MoodGrid";
import Playlist from "./components/Playlist";

import VibeCard from "./components/VibeCard";
import Visualizer from "./components/Visualizer";
import type { Mood } from "./types";

const STARS = Array.from({ length: 80 }, (_, i) => ({
  id: i,
  width: Math.random() * 2 + 0.5,
  height: Math.random() * 2 + 0.5,
  top: Math.random() * 100,
  left: Math.random() * 100,
  opacity: Math.random() * 0.4 + 0.05,
  duration: Math.random() * 4 + 2,
  delay: Math.random() * 4,
}));

const StarField = (): ReactElement => (
  <div
    className="fixed inset-0 overflow-hidden pointer-events-none z-0"
    aria-hidden="true"
  >
    {STARS.map((star) => (
      <div
        key={star.id}
        className="absolute rounded-full bg-white"
        style={{
          width: `${star.width}px`,
          height: `${star.height}px`,
          top: `${star.top}%`,
          left: `${star.left}%`,
          opacity: star.opacity,
          animation: `twinkle ${star.duration}s ease-in-out infinite`,
          animationDelay: `${star.delay}s`,
        }}
      />
    ))}
  </div>
);

const App = (): ReactElement => {
  const { moods, activeMood, selectMood } = useMood();

  const {
    playlist,
    isLoading,
    error,
    fetchPlaylist,
    regenerate,
    clearPlaylist,
    shufflePlaylist,
  } = usePlaylist();

  const { isPlaying, togglePlay } = useVisualizer(
    activeMood?.visualizer ?? null,
  );

  useEffect(() => {
    if (activeMood) {
      fetchPlaylist(activeMood);
    } else {
      clearPlaylist();
    }
  }, [activeMood, fetchPlaylist, clearPlaylist]);

  const handleMoodSelect = useCallback(
    (mood: Mood) => {
      selectMood(mood);
    },
    [selectMood],
  );

  const handleRegenerate = useCallback(() => {
    if (activeMood) regenerate(activeMood);
  }, [activeMood, regenerate]);

  const handleShuffle = useCallback(() => {
    shufflePlaylist();
  }, [shufflePlaylist]);

  return (
    <>
      {/* Full page wrapper */}
      <div className="min-h-screen w-full flex items-center justify-center py-10 px-4 relative z-10">
        <StarField />

        {/* Main card */}
        <div
          className="relative z-10 w-full max-w-[580px] rounded-3xl p-7 flex flex-col gap-5"
          style={{
            background: "rgba(255,255,255,0.02)",
            border: "0.5px solid rgba(255,255,255,0.08)",
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{
                  background: activeMood?.color ?? "#9B6EFF",
                  animation: "twinkle 3s ease-in-out infinite",
                }}
              />
              <span className="text-[11px] tracking-[4px] text-white/20 font-semibold font-['Space_Grotesk']">
                MOODWAVE
              </span>
            </div>

            <div
              className="text-[10px] font-['DM_Sans'] rounded-full px-3 py-1 flex items-center gap-1.5"
              style={{
                color: "rgba(255,255,255,0.2)",
                border: "0.5px solid rgba(255,255,255,0.08)",
                background: "rgba(255,255,255,0.03)",
              }}
            >
              ✦ Powered by Gemini
            </div>
          </div>

          {/* Mood Grid */}
          <MoodGrid
            moods={moods}
            activeMood={activeMood}
            onSelect={handleMoodSelect}
            isLoading={isLoading}
          />

          {/* Vibe Card */}
          <VibeCard
            mood={activeMood}
            playlist={playlist}
            isLoading={isLoading}
            error={error}
          />

          {/* Playlist */}
          {(playlist || isLoading) && (
            <Playlist
              songs={playlist?.songs ?? []}
              mood={activeMood ?? moods[0]}
              isLoading={isLoading}
            />
          )}

          {/* Visualizer */}
          <Visualizer
            mood={activeMood}
            isPlaying={isPlaying}
            onTogglePlay={togglePlay}
          />

          {/* Controls */}
          <Controls
            mood={activeMood}
            isPlaying={isPlaying}
            isLoading={isLoading}
            onTogglePlay={togglePlay}
            onRegenerate={handleRegenerate}
            onShuffle={handleShuffle}
          />
        </div>
      </div>

      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.2; transform: scale(0.7); }
        }
      `}</style>
    </>
  );
};

export default App;
