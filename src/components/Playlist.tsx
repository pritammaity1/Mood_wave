import { useState } from "react";
import type { ReactElement } from "react";
import type { Mood, Song } from "../types";
import { openAllOnSpotify, openAllOnYoutube } from "../utils/links";
import SongRow from "./SongRow";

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

// Skeleton Load

const SkeletonRow = (): ReactElement => (
  <div className="flex items-center gap-3 px-4 py-3 border-b border-white/[0.04] last:border-b-0">
    <div className="w-5 h-3 bg-white/8 rounded-full animate-pulse" />
    <div className="flex-1 space-y-1.5">
      <div className="h-3 bg-white/8 rounded-full w-2/3 animate-pulse" />
      <div className="h-2.5 bg-white/8 rounded-full w-1/3 animate-pulse" />
    </div>
    <div className="flex gap-1.5">
      <div className="w-7 h-7 bg-white/8 rounded-lg animate-pulse" />
      <div className="w-7 h-7 bg-white/8 rounded-lg animate-pulse" />
    </div>
  </div>
);

const INITIAL_VISIBLE = 5;

const Playlist = ({ songs, mood, isLoading }: PlaylistProps) => {
  const [isExpand, setIsExpand] = useState(false);
  const { colorRgb } = mood;

  const visibleSongs = isExpand ? songs : songs.slice(0, 5);
  const remaining = songs.length - INITIAL_VISIBLE;

  return (
    <section aria-label="Generated Playlist">
      <div className="flex items-center justify-between mb-3">
        <span
          className="text-[10px] font-semibold tracking-[2px] font-['Space_Grotesk']"
          style={{ color: "rgba(255,255,255,0.2)" }}
        >
          PLAYLIST - {songs.length} SONGS
        </span>

        {isLoading && songs.length > 0 && (
          <div className="ga-2 flex">
            <button
              onClick={() => openAllOnSpotify(songs)}
              aria-label="Open all songs on spotify"
              className="flex items-center gap-1.5 text-[10px] font-['DM_Sans] rounded-full px-3 py-1 border transition-all duration-150 hover:scale-105 active:scale-95 focus: outline-none focus-visible:ring-1 focus-visible:ring-white/30"
              style={{
                color: "#1DBA954",
                background: "rgba(29,185,84, 0.08)",
                borderColor: "rgba(29, 185, 84, 0.18)",
              }}
            >
              <SpotifyIcon /> All on Spotify
            </button>

            <button
              onClick={() => openAllOnYoutube(songs)}
              aria-label="Open all songs on YouTube Music"
              className="flex items-center gap-1.5 text-[10px] font-['DM_Sans] rounded-full px-3 py-1 border transition-all duration-150 hover:scale-105 active:scale-95 focus: outline-none focus-visible:ring-1 focus-visible:ring-white/30"
              style={{
                color: "#FF4444",
                border: "rgba(255, 68, 68, 0.07)",
                borderColor: "rgba(255, 68, 68, 0.15)",
              }}
            >
              <YouTubeIcon /> YouTube Music
            </button>
          </div>
        )}
      </div>

      {/* Song list container */}

      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: "rgba(255,255,255,0.015)",
          borderWidth: "0.5px",
          borderStyle: "solid",
          borderColor: "rgba(255, 255, 255, 0.05)",
        }}
      >
        {/* loading skeleton */}

        {isLoading &&
          Array.from({ length: INITIAL_VISIBLE }).map((_, i) => (
            <SkeletonRow key={i} />
          ))}

        {/* songs row */}

        {!isLoading &&
          visibleSongs.map((song, i) => (
            <SongRow key={song.id} song={song} index={i} mood={mood} />
          ))}

        {/* Expand/ collape toggle */}

        {!isLoading && songs.length > INITIAL_VISIBLE && (
          <button
            onClick={() => setIsExpand((e) => !e)}
            className="w-full flex items-center justify-center ga-2 py-3 text-[11px] font-['DM_Sans] border-t border-white/[0.04] transition-colors duration-150 hover:bg-white/[0.03] focus:outline-none focus-visible:ring-1 focus-visible:ring-white/30"
            style={{ color: `rgba${colorRgb}, 0.05` }}
          >
            {isExpand ? <>Show less ↑</> : <>+ {remaining} more songs ↓</>}
          </button>
        )}
      </div>
    </section>
  );
};

export default Playlist;
