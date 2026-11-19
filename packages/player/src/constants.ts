import type { PlayerEpisode, PlayerSeason, PlayerSubtitleTrack } from './types/player.types';

/** Stable empty lists — do not use `= []` default params (new array every render). */
export const EMPTY_SUBTITLES: PlayerSubtitleTrack[] = [];
export const EMPTY_SEASONS: PlayerSeason[] = [];
export const EMPTY_EPISODES: PlayerEpisode[] = [];
