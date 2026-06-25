import type { ReactElement } from "react";
import type { Mood } from "../types";

interface ControlsProps {
  mood: Mood | null;
  isPlaying: boolean;
  isLoading: boolean;
  onTogglePlay: () => void;
  onRegenerate: () => void;
  onShuffle: () => void;
}

//  Icon Buttons

interface IconButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactElement;
}

const IconButton = ({
  label,
  onClick,
  disabled = false,
  children,
}: IconButtonProps): ReactElement => (
  <button
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    className="
      flex items-center justify-center
      w-10 h-10 rounded-xl border
      transition-all duration-150
      hover:scale-105 active:scale-95
      focus:outline-none focus-visible:ring-1 focus-visible:ring-white/30
      disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100
    "
    style={{
      background: "rgba(255,255,255,0.04)",
      borderColor: "rgba(255,255,255,0.07)",
    }}
  >
    {children}
  </button>
);

//  SVG Icons

const ShuffleIcon = (): ReactElement => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="rgba(255,255,255,0.35)"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="16 3 21 3 21 8" />
    <line x1="4" y1="20" x2="21" y2="3" />
    <polyline points="21 16 21 21 16 21" />
    <line x1="15" y1="15" x2="21" y2="21" />
  </svg>
);

const RepeatIcon = (): ReactElement => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="rgba(255,255,255,0.35)"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="17 1 21 5 17 9" />
    <path d="M3 11V9a4 4 0 0 1 4-4h14" />
    <polyline points="7 23 3 19 7 15" />
    <path d="M21 13v2a4 4 0 0 1-4 4H3" />
  </svg>
);

const WandIcon = (): ReactElement => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M15 4V2" />
    <path d="M15 16v-2" />
    <path d="M8 9h2" />
    <path d="M20 9h2" />
    <path d="M17.8 11.8 19 13" />
    <path d="M15 9h0" />
    <path d="M17.8 6.2 19 5" />
    <path d="m3 21 9-9" />
    <path d="M12.2 6.2 11 5" />
  </svg>
);

// Controls

const Controls = ({
  mood,
  isPlaying,
  isLoading,
  onTogglePlay,
  onRegenerate,
  onShuffle,
}: ControlsProps): ReactElement => {
  const color = mood?.color ?? "#9B6EFF";
  const colorRgb = mood?.colorRgb ?? "155, 110, 255";
  const disabled = !mood || isLoading;

  return (
    <div className="flex items-center justify-center gap-3">
      {/* Shuffle */}
      <IconButton
        label="Shuffle playlist"
        onClick={onShuffle}
        disabled={disabled}
      >
        <ShuffleIcon />
      </IconButton>

      {/* Regenerate */}
      <button
        onClick={onRegenerate}
        disabled={disabled}
        aria-label="Regenerate playlist"
        className="
          flex items-center gap-2
          px-4 h-10 rounded-xl border
          text-[11px] font-semibold font-['Space_Grotesk']
          transition-all duration-150
          hover:scale-105 active:scale-95
          focus:outline-none focus-visible:ring-1 focus-visible:ring-white/30
          disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100
        "
        style={{
          color: `rgba(${colorRgb}, 0.75)`,
          background: `rgba(${colorRgb}, 0.09)`,
          borderColor: `rgba(${colorRgb}, 0.22)`,
        }}
      >
        {isLoading ? (
          // Loading spinner
          <svg
            className="animate-spin"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round" />
          </svg>
        ) : (
          <WandIcon />
        )}
        {isLoading ? "Generating..." : "Regenerate"}
      </button>

      {/* Play / Pause */}
      <button
        onClick={onTogglePlay}
        disabled={!mood}
        aria-label={isPlaying ? "Pause visualizer" : "Play visualizer"}
        className="
          w-11 h-11 rounded-full border
          flex items-center justify-center
          transition-all duration-150
          hover:scale-105 active:scale-95
          focus:outline-none focus-visible:ring-1 focus-visible:ring-white/30
          disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100
        "
        style={{
          background: `rgba(${colorRgb}, 0.13)`,
          borderColor: `rgba(${colorRgb}, 0.32)`,
        }}
      >
        {isPlaying ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill={color}>
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill={color}>
            <polygon points="5,3 19,12 5,21" />
          </svg>
        )}
      </button>

      {/* Repeat */}
      <IconButton
        label="Repeat playlist"
        onClick={() => {}}
        disabled={disabled}
      >
        <RepeatIcon />
      </IconButton>
    </div>
  );
};

export default Controls;
