import {
  addSongToQueue,
  addToUpNext,
  getArtistPicture,
  getCurrentlyPlaying,
  getQueue
} from './spotify.ts';
import type {NowPlaying} from "./shared/NowPlaying.ts";
import {QueueDB} from "./db.ts";
import type {SpotifyTrackShortData} from "./shared/SpotifyTrackShortData.ts";

let nowPlaying: NowPlaying | undefined;
let artistPic: string | undefined;
let spotifyQueue: SpotifyTrackShortData[] = [];

export const getNowPlaying = () => nowPlaying;
export const getMergedQueue = () => [...QueueDB.all(), ...spotifyQueue];

export function startPoller(onQueueChange: () => void) {
  setInterval(async () => {
    try {
      const state = await getCurrentlyPlaying();

      if (!state?.item) {
        console.log('[Poller] Nothing playing (state:', state, ')');
        nowPlaying = undefined;
        return;
      }

      const queueNext = async () => {
        const topOfQueue = QueueDB.popNext();
        if (topOfQueue) {
          await addToUpNext(topOfQueue);
        }
      }


      const track = state.item;
      const remainingMs = track.duration_ms - state.progress_ms;

      if (!QueueDB.getUpNext()) {
        await queueNext();
      }

      // Track has changed; our "now playing" is not different from what is playing on Spotify
      if (nowPlaying?.id != track.id) {
        if (track.uri == QueueDB.getUpNext()?.uri) {
          await queueNext();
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

      onQueueChange();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      console.error('[Poller]', message);
    }
  }, 6000);
}