import {GlassCard} from "./GlassCard.tsx";
import type {NowPlaying} from "../../../shared/NowPlaying.ts";
import QRCode from "react-qr-code";
import {useMediaQuery} from "../hooks/useMediaQuery.ts";
import {ProgressBar} from "./ProgressBar.tsx";
import {cn} from "../utils/cn.ts";

interface NowPlayingProps {
  nowPlaying?: NowPlaying;
  songProgress?: number;
}

export function NowPlaying(props: NowPlayingProps) {

  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const playingSong = Boolean(props.nowPlaying);

  const titleClass = cn(
      "font-medium shrink-0",
      isDesktop
          ? "text-6xl truncate pb-2 -mb-2"
          : "text-4xl wrap-anywhere line-clamp-2 pb-1 -mb-1",
      playingSong ? "text-white" : "italic text-gray-300");

  const artistNameClass = cn(
      "truncate shrink-0",
      isDesktop
          ? "text-3xl pb-2 -mb-2"
          : "text-2xl pb-1 -mb-1",
  );

  const albumNameClass = cn(
      "truncate shrink-0",
      isDesktop
          ? "text-2xl pb-2 -mb-2"
          : "text-xl pb-1 -mb-1",
  );

  const imageClass = cn(
      "object-cover",
      isDesktop
          ? "size-48 shrink-0"
          : "w-full max-w-72 aspect-square p-2",
  );

  const playerWrapper = cn(
      "flex flex-col w-full flex-1 min-w-0 text-center",
      isDesktop
          ? "gap-2"
          : "gap-1 text-center",
  )

  return (
      <GlassCard className={isDesktop ? undefined : "flex-col items-center text-center"}>
        <img className={imageClass} src={props.nowPlaying?.albumUrl} alt=""/>
        <div className={playerWrapper}>
          <h1 className={titleClass}>{props.nowPlaying?.name ?? "Not Playing"}</h1>
          <p className={artistNameClass}>{props.nowPlaying?.artist}</p>
          <p className={albumNameClass}>{props.nowPlaying?.album}</p>
        </div>
        <ProgressBar
            isPlaying={props.nowPlaying?.isPlaying}
            songProgress={props.songProgress}
            songDuration={props.nowPlaying?.songDuration}
        />
        {isDesktop && (
          <>
            <div className="h-full w-1 bg-black/30" />
            <div className="h-48 flex flex-col gap-3 text-center shrink-0">
              <p className="font-bold text-xl">Add to the queue</p>
              <div className="bg-white rounded-2xl p-2 flex-1 min-h-0 aspect-square mx-auto">
                <QRCode
                    style={{ height: "100%", width: "100%" }}
                    value="http://localhost:5173" // TODO: Not hardcoded
                />
              </div>
            </div>
          </>
        )}
      </GlassCard>
  )
}