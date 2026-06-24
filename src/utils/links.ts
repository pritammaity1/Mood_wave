import type { Song } from "../types";

// spotify

export const getSpotifyUrl = (song: Song): string => {
  const query = encodeURIComponent(`${song.artist} ${song.title}`);
  return `'https://open.spotify.com/search/${query}`;
};

export const getSpotifyPlaylistUrl = (songs: Song[]): string => {
  const query = encodeURIComponent(`${songs[0].artist} ${songs[0].title}`);
  return `https://open.spotify.com/search/${query}`;
};

// youtube music

export const getYoutubeUrl = (song: Song): string => {
  const query = encodeURIComponent(`${song.artist} - ${song.title}`);
  return `https://music.youtube.com/search?q=${query}`;
};

export const getYoutubePlaylistUrl = (songs: Song[]): string => {
  const query = encodeURIComponent(`${songs[0].artist} - ${songs[0].title}`);
  return `https://music.youtube.com/search?q=${query}`;
};

// generic opener

export const openLink = (url: string): void => {
  window.open(url, "_blank", "noopener, noreferrer");
};

//helpers

export const openSpotify = (song: Song): void => openLink(getSpotifyUrl(song));

export const openYoutube = (song: Song): void => openLink(getYoutubeUrl(song));

export const openAllOnSpotify = (songs: Song[]): void =>
  openLink(getSpotifyPlaylistUrl(songs));

export const openAllOnYoutube = (songs: Song[]): void =>
  openLink(getYoutubePlaylistUrl(songs));
