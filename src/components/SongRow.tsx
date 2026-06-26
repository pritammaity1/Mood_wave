import type { ReactElement } from "react";
import type { Song, Mood } from "../types";
import { openSpotify, openYoutube } from "../utils/links";

interface SongRowProps {
  song: Song;
  index: number;
  mood: Mood;
}

const SpotifyIcon = (): ReactElement => (
  <svg viewBox="0 0 24 24" width="10" height="10" fill="currentColor">
    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
  </svg>
);

const YouTubeIcon = (): ReactElement => (
  <svg viewBox="0 0 24 24" width="10" height="10" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const SongRow = ({ song, index, mood }: SongRowProps): ReactElement => {
  const { colorRgb } = mood;
  if (!song?.title) return <></>;

  return (
    <div
      className="flex flex-col justify-between shrink-0 rounded-xl p-3 transition-all duration-200 hover:-translate-y-1 cursor-default"
      style={{
        width: "130px",
        minHeight: "110px",
        background: "rgba(255,255,255,0.03)",
        border: "0.5px solid rgba(255,255,255,0.07)",
      }}
    >
      {/* Index + Title + Artist */}
      <div className="flex flex-col gap-1">
        <span
          className="text-[9px] font-semibold font-['Space_Grotesk'] tabular-nums"
          style={{ color: `rgba(${colorRgb}, 0.45)` }}
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <p
          className="text-[11px] font-semibold font-['Space_Grotesk'] leading-tight line-clamp-2"
          style={{ color: "rgba(255,255,255,0.85)" }}
        >
          {song.title}
        </p>
        <p
          className="text-[10px] font-['DM_Sans'] truncate"
          style={{ color: "rgba(255,255,255,0.35)" }}
        >
          {song.artist}
        </p>
      </div>

      {/* Platform buttons */}
      <div className="flex items-center gap-1.5 mt-3">
        <button
          onClick={() => openYoutube(song)}
          aria-label={`Open ${song.title} on YouTube`}
          className="flex items-center gap-1 px-2 py-1 rounded-md border flex-1 justify-center transition-all duration-150 hover:scale-105 active:scale-95 focus:outline-none"
          style={{
            color: "#FF4444",
            background: "rgba(255,68,68,0.08)",
            borderColor: "rgba(255,68,68,0.18)",
          }}
        >
          <YouTubeIcon />
          <span className="text-[9px] font-['DM_Sans'] font-medium">YT</span>
        </button>
        <button
          onClick={() => openSpotify(song)}
          aria-label={`Open ${song.title} on Spotify`}
          className="flex items-center gap-1 px-2 py-1 rounded-md border flex-1 justify-center transition-all duration-150 hover:scale-105 active:scale-95 focus:outline-none"
          style={{
            color: "#1DB954",
            background: "rgba(29,185,84,0.08)",
            borderColor: "rgba(29,185,84,0.18)",
          }}
        >
          <SpotifyIcon />
          <span className="text-[9px] font-['DM_Sans'] font-medium">SP</span>
        </button>
      </div>
    </div>
  );
};

export default SongRow;
