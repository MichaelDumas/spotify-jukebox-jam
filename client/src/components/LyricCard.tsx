import {useEffect, useRef, useState} from "react";
import lrclib, {type Lyricsfile} from "lrclib.js";
import {GlassCard} from "./GlassCard.tsx";
import type {NowPlaying} from "../../../shared/NowPlaying.ts";

interface LyricCardProps {
  nowPlaying?: NowPlaying;
  songProgress?: number;
  autoScroll?: boolean;
}

export function LyricCard(props: LyricCardProps) {

  const activeLyricRef = useRef<HTMLParagraphElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [lyricFile, setLyricFile] = useState<Lyricsfile>();
  const [lyrics, setLyrics] = useState<{past: string[], current: string, future: string[]}>();

  // Only update lyrics when songProgress or lyricFile changes AND current text is defined
  useEffect(() => {
    const currentLyrics = lyricFile?.getTimestampLyrics(props.songProgress ?? 0);
    const nextCurrent = currentLyrics?.current?.[0]?.text;

    // At first, currentLyric can be undefined, and so no lyrics are set until the first lyrics
    // (like if the song starts with an instrumental section). This means that no lyrics show up,
    // and eventually all just pop in and it's jarring. So, populate the future lyrics on first
    // load if the lyric file exists but lyrics haven't been set yet.
    if (lyrics == undefined && lyricFile) {
      setLyrics({
        past: [],
        current: "",
        future: currentLyrics?.future.map(t => t.text) ?? []});
        containerRef.current?.scrollTo({
          top: 0,
          behavior: "instant",
        });

    }

    if (!nextCurrent) return;

    setLyrics((prev) => {
      if (prev?.current === nextCurrent) return prev;

      return {
        past: currentLyrics.history.map((t) => t.text),
        current: nextCurrent,
        future: currentLyrics.future.map((t) => t.text),
      };
    });
  }, [lyricFile, props.songProgress]);

  useEffect(() => {
    if (props.autoScroll === false) return;

    const container = containerRef.current;
    const activeLine = activeLyricRef.current;

    if (container && activeLine && lyrics?.current) {
      container.scrollTo({
        top: activeLine.offsetTop - container.clientHeight / 2 + activeLine.clientHeight / 2,
        behavior: "smooth",
      });
    }
  }, [lyrics?.current, lyrics?.past.length, props.autoScroll]);

  const handleSongChange = () => {
    setLyricFile(undefined);
    setLyrics(undefined);
  }

  useEffect(() => {
    let cancelled = false;

    async function fetchLyrics() {
      handleSongChange();

      if (!props.nowPlaying) {
        return;
      }

      try {
        const result = await lrclib.search({
          track_name: props.nowPlaying.name,
          artist_name: props.nowPlaying.artist,
          album_name: props.nowPlaying.album,
        });

        if (!cancelled) {
          setLyricFile(result?.filter(t => Boolean(t.syncedLyrics))?.[0].getLyricsfile());
        }
      } catch (err) {
        console.error('Failed to fetch lyrics:', err);
        if (!cancelled) setLyricFile(undefined);
      }
    }

    void fetchLyrics();

    return () => {
      cancelled = true;
    };
  }, [props.nowPlaying?.id])

  const renderLyric = (lyric: string) => {
    return <p className="text-6xl text-white/40 font-bold">{lyric}</p>
  };

  const renderContent = () => {
    if (lyricFile) {
      return (
          <div className="relative flex-1 min-h-0 mask-t-from-95% mask-b-from-80% overflow-hidden flex flex-col gap-12 [overflow-anchor:none]" ref={containerRef}>
            <div className="h-1/2 shrink-0" aria-hidden="true" />
            {lyrics?.past.map(renderLyric)}
            <p ref={activeLyricRef} className="text-6xl text-white font-bold">{lyrics?.current ?? ""}</p>
            {lyrics?.future.map(renderLyric)}
            <div className="h-3/4 shrink-0" aria-hidden="true" />
          </div>)
    }

      return (
          <div className="w-full h-full text-center flex flex-col justify-center gap-3">
            {props.nowPlaying ? (
              <>
                <h2 className="text-4xl italic text-gray-200">No lyrics found</h2>
                <h2 className="text-xl italic text-gray-400">You are too tapped into the underground</h2>
              </>
            ) : (
              <>
                <h2 className="text-4xl italic text-gray-200">No song currently playing</h2>
                <h2 className="text-xl italic text-gray-400">Add a song to the queue to get started</h2>
              </>
            )}
          </div>
      );
  }

  return (
      <GlassCard className="flex-col h-full overflow-hidden pt-8">
        {renderContent()}
      </GlassCard>
  )
}