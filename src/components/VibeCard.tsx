import type { Mood, PlaylistResponse } from "../types";
import type { ReactElement } from "react";

interface VibeCardProp {
  mood: Mood | null;
  playlist: PlaylistResponse | null;
  isLoading: boolean;
  error: string | null;
}

const Skeleton = (): ReactElement => (
  <div className="animate-pulse space-y-3">
    <div className="h-3 bg-white/8 rounded-full w-3/4" />
    <div className="h-3 bg-white/8 rounded-full w-full" />
    <div className="h-3 bg-white/8 rounded-full w-5/6" />
    <div className="flex gap-2 mt-4">
      <div className="h-5 w-16 bg-white/8 rounded-full" />
      <div className="h-5 w-20 bg-white/8 rounded-full" />
      <div className="h-5 w-14 bg-white/8 rounded-full" />
    </div>
  </div>
);

const EmptyState = (): ReactElement => (
  <div className="flex flex-col items-center justify-center py-6 gap-2">
    <span className="text-3xl">🎵</span>
    <p className="text-[13px] text-white/25 font-['DM_Sans'] text-center">
      Select a mood above to generate your vibe
    </p>
  </div>
);

const ErrorState = ({ message }: { message: string }): ReactElement => (
  <div className="flex flex-col items-center justify-center py-6 gap-2">
    <span className="text-3xl">⚠️</span>
    <p className="text-[13px] text-red-400/70 font-['DM_Sans'] text-center">
      {message}
    </p>
  </div>
);

const VibeCard = ({ mood, playlist, isLoading, error }: VibeCardProp) => {
  const color = mood?.color ?? "#9B6EFF";
  const colorRgb = mood?.colorRgb ?? "155, 110, 255";

  return (
    <div
      className="rounded-2xl p-5 transition-all duration-500"
      style={{
        background: `rgba(${colorRgb}),0.6`,
        borderWidth: "0.5px",
        borderStyle: "solid",
        borderColor: `rgba(${colorRgb}), 0.18`,
      }}
    >
      {/* card header */}

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 ">
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ background: color }}
          />
          <span
            className="text-[10px] tracking-[2.5px] font-semibold font-['Space_Grotesk']"
            style={{ color: `rgba(${colorRgb}, 0.55)` }}
          >
            Vibing
          </span>
        </div>

        {/* active mood badge */}

        {mood && (
          <span
            className="text-[10px] font-['DM_Sans'] border rounded-full px-2.5 py-0.5"
            style={{
              color,
              borderColor: `rgba(${colorRgb}, 0.22)`,
              background: `rgba(${colorRgb}, 0.08)`,
            }}
          >
            {mood.label} / {mood.subLabel}
          </span>
        )}
      </div>

      {/* content */}

      {isLoading && <Skeleton />}

      {!isLoading && error && <ErrorState message={error} />}

      {!isLoading && !error && !playlist && <EmptyState />}

      {!isLoading && !error && playlist && (
        <div className="space-y-4">
          {/* vibe description */}

          <p
            className="text-[13px] leading-[1.75] italic font-['DM_Sans]"
            style={{ color: "rgba(255,255,255,0.68)" }}
          >
            '{playlist.vibe}'
          </p>

          {/* genere tag */}

          <div className="flex flex-wrap gap-1.5">
            {playlist.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-['DM_Sans'] rounded-full px-3 py-1 border"
                style={{
                  color,
                  background: `rgba(${colorRgb},0.08)`,
                  borderColor: `rgba(${colorRgb}, 0.18)`,
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
export default VibeCard;
