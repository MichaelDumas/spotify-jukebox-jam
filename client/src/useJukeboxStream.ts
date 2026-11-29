import { useState, useEffect } from 'react';
import type {NowPlaying} from "../../shared/NowPlaying.ts";
import type {SpotifyTrackShortData} from "../../shared/SpotifyTrackShortData.ts";

export function useJukeboxStream() {
  const [nowPlaying, setNowPlaying] = useState<NowPlaying>();
  const [queue, setQueue] = useState<SpotifyTrackShortData[]>([]);
  const [upNext, setUpNext] = useState<SpotifyTrackShortData>();
  const [isConnected, setIsConnected] = useState(false);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const events = new EventSource('/api/events');

    events.onopen = () => {
      setIsConnected(true);
      setIsError(false);
    };

    events.onmessage = (event: MessageEvent) => {
      try {
        const res = JSON.parse(event.data);

        setNowPlaying(res.nowPlaying);
        setQueue(res.queue);
        setUpNext(res.upNext);
      } catch (err) {
        console.error('Failed to parse SSE payload:', err);
      }
    };

    events.onerror = () => {
      setIsConnected(false);
      setIsError(true);
    };

    return () => {
      events.close();
    };
  }, []);

  return { nowPlaying, queue, upNext, isConnected, isError };
}