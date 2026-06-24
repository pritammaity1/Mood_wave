export type MoodId =
  | "euphoric"
  | "melancholic"
  | "focused"
  | "angry"
  | "chill"
  | "romantic"
  | "dark"
  | "energetic"
  | "nostalgic"
  | "nightdrive"
  | "workout"
  | "heartbroken";

export type VisualizerMode = "bars" | "particles" | "geometry" | "wave";

export interface VisualizerConfig {
  mode: VisualizerMode;
  color: string;
  speed: number;
  intensity: number;
  barCount: number;
}

export interface Mood {
  id: string;
  label: string;
  subLabel: string;
  color: string;
  colorRgb: string;
  visualizer: VisualizerConfig;
}

export interface Song {
  id: number;
  title: string;
  artist: string;
}

export interface PlaylistResponse {
  vibe: string;
  tags: string[];
  songs: Song[];
}

export interface PlaylistRequest {
  moodId: MoodId;
  moodLabel: string;
  moodSublabel: string;
}

export interface PlaylistState {
  data: PlaylistResponse | null;
  isLoading: boolean;
  error: string | null;
}

export interface VisualizerState {
  isPlaying: boolean;
  isInitialized: boolean;
}
