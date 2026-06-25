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
      className="
        relative w-full flex flex-col items-center justify-center
        gap-1.5 rounded-2xl py-4 px-2
        transition-all duration-200
        hover:-translate-y-1 hover:scale-[1.04]
        active:scale-95
        disabled:opacity-50 disabled:cursor-not-allowed
        disabled:hover:translate-y-0 disabled:hover:scale-100
        focus:outline-none
      "
      style={{
        background: isActive
          ? `rgba(${colorRgb}, 0.12)`
          : "rgba(255,255,255,0.02)",
        border: isActive
          ? `1px solid rgba(${colorRgb}, 0.45)`
          : "0.5px solid rgba(255,255,255,0.07)",
      }}
    >
      {/* Active pulse dot */}
      {isActive && (
        <span
          className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full animate-pulse"
          style={{ background: color }}
        />
      )}

      {/* Icon */}
      <span
        className="text-2xl leading-none transition-all duration-200 hover:scale-110"
        style={{ opacity: isActive ? 1 : 0.4 }}
        role="img"
        aria-hidden="true"
      >
        {MoodIcons[mood.id]}
      </span>

      {/* Label */}
      <span
        className="text-[12px] font-semibold tracking-wide leading-none font-['Space_Grotesk'] transition-colors duration-200 block"
        style={{ color: isActive ? color : "rgba(255,255,255,0.6)" }}
      >
        {label}
      </span>

      {/* Sublabel */}
      <span
        className="text-[10px] leading-none font-['DM_Sans'] block"
        style={{
          color: isActive ? `rgba(${colorRgb}, 0.7)` : "rgba(255,255,255,0.4)",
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
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "8px",
        }}
      >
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
