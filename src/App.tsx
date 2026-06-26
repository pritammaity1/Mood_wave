import { useEffect, useCallback, useState } from "react";
import type { ReactElement } from "react";
import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import { useMood } from "./hooks/useMood";
import { usePlaylist } from "./hooks/usePlaylist";
import { useVisualizer } from "./hooks/useVisualizer";
import MoodGrid from "./components/MoodGrid";
import VibeCard from "./components/VibeCard";
import Playlist from "./components/Playlist";
import Visualizer from "./components/Visualizer";
import Controls from "./components/Controls";
import type { Mood } from "./types";

// ─── Star data ────────────────────────────────────────────────────────────────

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



type Language = "english" | "hindi" | "mix";

interface LanguageToggleProps {
  language: Language;
  onChange: (lang: Language) => void;
  mood: Mood | null;
}

const LanguageToggle = ({
  language,
  onChange,
  mood,
}: LanguageToggleProps): ReactElement => {
  const colorRgb = mood?.colorRgb ?? "155, 110, 255";
  const color = mood?.color ?? "#9B6EFF";

  const options: { value: Language; label: string }[] = [
    { value: "english", label: "🇬🇧 EN" },
    { value: "hindi", label: "🇮🇳 HI" },
    { value: "mix", label: "🌐 Mix" },
  ];

  return (
    <div className="flex items-center gap-2.5">
      <span
        className="text-[10px] font-semibold tracking-[2px] font-['Space_Grotesk'] shrink-0"
        style={{ color: "rgba(255,255,255,0.2)" }}
      >
        LANGUAGE
      </span>
      <div
        className="flex rounded-xl overflow-hidden"
        style={{ border: "0.5px solid rgba(255,255,255,0.08)" }}
      >
        {options.map((opt, i) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className="px-3 py-1.5 text-[10px] font-semibold font-['Space_Grotesk'] transition-all duration-150"
            style={{
              background:
                language === opt.value
                  ? `rgba(${colorRgb}, 0.15)`
                  : "transparent",
              color: language === opt.value ? color : "rgba(255,255,255,0.3)",
              borderRight:
                i < options.length - 1
                  ? "0.5px solid rgba(255,255,255,0.08)"
                  : "none",
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
};



const App = (): ReactElement => {
  const [language, setLanguage] = useState<Language>("mix");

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
      fetchPlaylist(activeMood, language);
    } else {
      clearPlaylist();
    }
  }, [activeMood, language, fetchPlaylist, clearPlaylist]);

  const handleMoodSelect = useCallback(
    (mood: Mood) => {
      selectMood(mood);
    },
    [selectMood],
  );

  const handleRegenerate = useCallback(() => {
    if (activeMood) regenerate(activeMood, language);
  }, [activeMood, language, regenerate]);

  const handleShuffle = useCallback(() => {
    shufflePlaylist();
  }, [shufflePlaylist]);

  const handleLanguageChange = useCallback((lang: Language) => {
    setLanguage(lang);
  }, []);

  return (
    <>
      <div className="min-h-screen w-full flex items-center justify-center py-10 px-4 relative z-10">
        <StarField />

        {/* Main card */}
        <div
          className="relative z-10 w-full max-w-2xl rounded-3xl p-7 flex flex-col gap-5"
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

          {/* Language Toggle */}
          <LanguageToggle
            language={language}
            onChange={handleLanguageChange}
            mood={activeMood}
          />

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
