import { useEffect, useRef } from "react";
import type { ReactElement } from "react";
import type { Mood } from "../types";
import { useVisualizer } from "../hooks/useVisualizer";

interface VisualizerProps {
  mood: Mood | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
}

//  Empty State

const VisualizerEmpty = (): ReactElement => (
  <div className="flex flex-col items-center justify-center h-full gap-2">
    <span className="text-3xl opacity-20">🎵</span>
    <p className="text-[11px] text-white/20 font-['DM_Sans']">
      Select a mood to start the visualizer
    </p>
  </div>
);

//  Visualizer

const Visualizer = ({
  mood,
  isPlaying,
  onTogglePlay,
}: VisualizerProps): ReactElement => {
  const config = mood?.visualizer ?? null;
  const { canvasRef, resizeCanvas } = useVisualizer(config);
  const containerRef = useRef<HTMLDivElement>(null);

  // Resize canvas when container size changes
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      resizeCanvas();
    });

    observer.observe(container);
    resizeCanvas();

    return () => observer.disconnect();
  }, [resizeCanvas]);

  const color = mood?.color ?? "#9B6EFF";
  const colorRgb = mood?.colorRgb ?? "155, 110, 255";

  return (
    <section aria-label="Audio visualizer">
      {/* Header row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span
            className="w-[5px] h-[5px] rounded-full"
            style={{
              background: color,
              animation:
                isPlaying && mood ? "pulse 1.4s ease-in-out infinite" : "none",
            }}
          />
          <span
            className="text-[10px] tracking-[2px] font-semibold font-['Space_Grotesk']"
            style={{ color: "rgba(255,255,255,0.18)" }}
          >
            LIVE VISUALIZER
          </span>
        </div>

        {mood && (
          <span
            className="text-[10px] font-['DM_Sans']"
            style={{ color: "rgba(255,255,255,0.15)" }}
          >
            {mood.label} Mode
          </span>
        )}
      </div>

      {/* Canvas container */}
      <div
        ref={containerRef}
        className="relative rounded-2xl overflow-hidden"
        style={{
          height: "140px",
          background: "rgba(255,255,255,0.012)",
          borderWidth: "0.5px",
          borderStyle: "solid",
          borderColor: mood
            ? `rgba(${colorRgb}, 0.08)`
            : "rgba(255,255,255,0.05)",
        }}
      >
        {!mood && <VisualizerEmpty />}

        {mood && (
          <canvas
            ref={canvasRef}
            className="w-full h-full block"
            aria-label={`${mood.label} audio visualizer`}
          />
        )}

        {/* Play/Pause overlay — shows on hover */}
        {mood && (
          <button
            onClick={onTogglePlay}
            aria-label={isPlaying ? "Pause visualizer" : "Play visualizer"}
            className="
              absolute inset-0 w-full h-full
              flex items-center justify-center
              opacity-0 hover:opacity-100
              transition-opacity duration-200
              focus:outline-none focus:opacity-100
            "
            style={{ background: "rgba(0,0,0,0.3)" }}
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center border"
              style={{
                background: `rgba(${colorRgb}, 0.15)`,
                borderColor: `rgba(${colorRgb}, 0.35)`,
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
            </div>
          </button>
        )}
      </div>

      {/* Pulse animation keyframe */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.3; transform: scale(0.6); }
        }
      `}</style>
    </section>
  );
};

export default Visualizer;
