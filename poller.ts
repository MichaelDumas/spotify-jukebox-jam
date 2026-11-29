import {
  addSongToQueue,
  queueSongInSpotify,
  getArtistPicture,
  getCurrentlyPlaying,
  getQueue, refreshUpNextState
} from './spotify.ts';
import type {NowPlaying} from "./shared/NowPlaying.ts";
import {QueueDB} from "./db.ts";
import type {SpotifyTrackShortData} from "./shared/SpotifyTrackShortData.ts";

let nowPlaying: NowPlaying | undefined;
let artistPic: string | undefined;
let spotifyQueue: SpotifyTrackShortData[] = [];

export const getNowPlaying = () => nowPlaying;
export const getMergedQueue = () => [...QueueDB.all(), ...spotifyQueue];

export function startPoller(broadcastState: () => void) {
  setInterval(async () => {
    try {
      const state = await getCurrentlyPlaying();

      if (!state?.item) {
        nowPlaying = undefined;
        return;
      }

      const track = state.item;

      // Track has changed; our "now playing" is now different from what is playing on Spotify
      if (nowPlaying?.id != track.id) {
        if (track.uri == QueueDB.getUpNext()?.uri) {
          QueueDB.clearUpNext();
        }
        artistPic = await getArtistPicture(track.artists[0].id);
      }

      nowPlaying = {
        id: track.id,
        name: track.name,
        artist: track.artists.map((a: { name: string }) => a.name).join(', '),
        artistPicture: artistPic,
        album: track.album.name,
        albumUrl: track.album.images[0]?.url ?? "",
        isPlaying: state.is_playing,
        songDuration: track.duration_ms,
        currentProgress: state.progress_ms
      };

      spotifyQueue = await getQueue();
      await refreshUpNextState();

      broadcastState();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      console.error('[Poller]', message);
    }
  }, 6000);
}