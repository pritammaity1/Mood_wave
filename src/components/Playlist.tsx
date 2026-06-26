import type { ReactElement } from "react";
import type { Song, Mood } from "../types";
import { openAllOnSpotify, openAllOnYoutube } from "../utils/links";
import SongRow from "./SongRow";
import { useRef, useEffect } from "react";

interface PlaylistProps {
  songs: Song[];
  mood: Mood;
  isLoading: boolean;
}

const SpotifyIcon = (): ReactElement => (
  <svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor">
    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
  </svg>
);

const YouTubeIcon = (): ReactElement => (
  <svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const SkeletonCard = (): ReactElement => (
  <div
    className="shrink-0 rounded-xl p-3 animate-pulse"
    style={{
      width: "150px",
      minHeight: "110px",
      background: "rgba(255,255,255,0.03)",
      border: "0.5px solid rgba(255,255,255,0.06)",
    }}
  >
    <div className="h-2 bg-white/8 rounded-full w-1/4 mb-2" />
    <div className="h-3 bg-white/8 rounded-full w-full mb-1.5" />
    <div className="h-2.5 bg-white/8 rounded-full w-2/3 mb-4" />
    <div className="flex gap-1.5 mt-auto">
      <div className="h-6 bg-white/8 rounded-md flex-1" />
      <div className="h-6 bg-white/8 rounded-md flex-1" />
    </div>
  </div>
);

const Playlist = ({ songs, mood, isLoading }: PlaylistProps): ReactElement => {
  const { colorRgb } = mood;
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, []);

  return (
    <section aria-label="Generated playlist">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span
            className="text-[10px] font-semibold tracking-[2px] font-['Space_Grotesk']"
            style={{ color: "rgba(255,255,255,0.2)" }}
          >
            PLAYLIST
          </span>
          {!isLoading && songs.length > 0 && (
            <span
              className="text-[10px] font-['DM_Sans'] px-2 py-0.5 rounded-full"
              style={{
                color: `rgba(${colorRgb}, 0.7)`,
                background: `rgba(${colorRgb}, 0.1)`,
              }}
            >
              {songs.length} songs
            </span>
          )}
        </div>

        {/* Bulk open buttons */}
        {!isLoading && songs.length > 0 && (
          <div className="flex gap-2">
            <button
              onClick={() => openAllOnYoutube(songs)}
              aria-label="Open all songs on YouTube Music"
              className="flex items-center gap-1.5 text-[10px] font-['DM_Sans'] rounded-full px-3 py-1 border transition-all duration-150 hover:scale-105 active:scale-95 focus:outline-none"
              style={{
                color: "#FF4444",
                background: "rgba(255,68,68,0.07)",
                borderColor: "rgba(255,68,68,0.15)",
              }}
            >
              <YouTubeIcon /> YouTube
            </button>
            <button
              onClick={() => openAllOnSpotify(songs)}
              aria-label="Open all songs on Spotify"
              className="flex items-center gap-1.5 text-[10px] font-['DM_Sans'] rounded-full px-3 py-1 border transition-all duration-150 hover:scale-105 active:scale-95 focus:outline-none"
              style={{
                color: "#1DB954",
                background: "rgba(29,185,84,0.08)",
                borderColor: "rgba(29,185,84,0.18)",
              }}
            >
              <SpotifyIcon /> Spotify
            </button>
          </div>
        )}
      </div>

      {/* Horizontal scroll container */}
      <div className="relative">
        <div
          ref={scrollRef}
          className="flex gap-2.5 overflow-x-auto pb-2 min-h-[130px]"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {isLoading &&
            Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}

          {!isLoading &&
            songs
              .filter(Boolean)
              .map((song, i) => (
                <SongRow key={song.id} song={song} index={i} mood={mood} />
              ))}
        </div>

        {/* Left fade */}
        <div
          className="absolute left-0 top-0 bottom-2 w-8 pointer-events-none"
          style={{
            background:
              "linear-gradient(to right, rgba(5,5,9,0.8), transparent)",
          }}
        />

        {/* Right fade */}
        <div
          className="absolute right-0 top-0 bottom-2 w-8 pointer-events-none"
          style={{
            background:
              "linear-gradient(to left, rgba(5,5,9,0.8), transparent)",
          }}
        />
      </div>

      {/* Scroll hint */}
      {!isLoading && songs.length > 0 && (
        <div className="flex items-center justify-between mt-2 px-1">
          <span
            className="text-[9px] font-['DM_Sans']"
            style={{ color: `rgba(${colorRgb}, 0.3)` }}
          >
            ← scroll →
          </span>
          <span
            className="text-[9px] font-['DM_Sans']"
            style={{ color: `rgba(${colorRgb}, 0.3)` }}
          >
            {songs.length} songs total
          </span>
        </div>
      )}
    </section>
  );
};

export default Playlist;
