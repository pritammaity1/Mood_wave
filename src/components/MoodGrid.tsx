import type { Mood } from "../types";

const MoodIcons: Record<string, string> = {
  euphoric: "🎉",
  melancholic: "🌧️",
  focused: "🧠",
  angry: "🔥",
  chill: "🍃",
  romantic: "💜",
  dark: "🌙",
  energetic: "⚡",
  nostalgic: "📻",
  nightdrive: "🚗",
  workout: "💪",
  heartbroken: "💔",
};

// props

interface MoodGridProps {
  moods: Mood[];
  activeMood: Mood | null;
  onSelect: (mood: Mood) => void;
  isLoading: boolean;
}

// pill

interface MoodPillProps {
  mood: Mood;
  isActive: boolean;
  isLoading: boolean;
  onSelect: (mood: Mood) => void;
}

const MoodPill = ({ mood, isActive, isLoading, onSelect }: MoodPillProps) => {
  const { label, subLabel, color, colorRgb } = mood;

  return (
    <button
      onClick={() => onSelect(mood)}
      disabled={isLoading}
      aria-pressed={isActive}
      aria-label={`Select ${label} mood`}
      className={`relative flex flex-col items-center justify-center rounded-2xl px-2 py-4 gap-1.5 border transition-all duration-200 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30 ${isLoading ? "opacity-50 cursor-not-allowed" : "hover:-translate-y-1 active:scale-95"} ${isActive ? "scale-[1.03]" : ""} `}
      style={{
        background: isActive ? `rgba(${colorRgb},0.12)` : "rgba(255,255,0.02)",
        borderColor: isActive ? `rgba(${colorRgb},0.05)` : "rgba(255,255,0.07)",
        boxShadow: isActive ? `0 0 20px rgba${colorRgb},0.08` : "none",
      }}
    >
      {/* Active indicator */}

      {isActive && (
        <span
          className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full animate-pulse"
          style={{ background: color }}
        />
      )}

      {/* icon */}

      <span className="text-2xl leading-none" role="img" aria-hidden="true">
        {MoodIcons[mood.id]}
      </span>

      {/* label */}

      <span
        className="text-[11px] font-semibold tracking-wide leading-none font-['Space_Grotesk']"
        style={{ color: isActive ? color : "rgba(255,255,255,0.38)" }}
      >
        {label}
      </span>

      {/* sublabel */}

      <span
        className="text-[9px] leading-none font-['DM_Sans']"
        style={{
          color: isActive
            ? `rgba(${colorRgb}, 0.5)`
            : "rgba(255,255, 255, 0.18",
        }}
      >
        {subLabel}
      </span>
    </button>
  );
};

// mood grid

const MoodGrid = ({
  moods,
  activeMood,
  onSelect,
  isLoading,
}: MoodGridProps) => {
  return (
    <section aria-label="Mood selector">
      {/* Header */}
      <div className="mb-5">
        <h1 className="text-[22px] font-semibold text-white/90 leading-snug font-['Space_Grotesk']">
          How are you <span style={{ color: "#9B6EFF" }}>feeling</span> today?
        </h1>
        <p className="text-[13px] text-white/28 mt-1.5 font-['DM_Sans']">
          Pick a mood — Gemini curates 30 songs &amp; the canvas transforms
        </p>
      </div>

      {/* 3×4 Grid */}
      <div className="grid grid-cols-4 gap-2">
        {moods.map((mood) => (
          <MoodPill
            key={mood.id}
            mood={mood}
            isActive={activeMood?.id === mood.id}
            isLoading={isLoading}
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
};

export default MoodGrid;
