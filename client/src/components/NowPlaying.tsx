import {GlassCard} from "./GlassCard.tsx";
import type {NowPlaying} from "../../../shared/NowPlaying.ts";
import QRCode from "react-qr-code";
import {useMediaQuery} from "../hooks/useMediaQuery.ts";
import {ProgressBar} from "./ProgressBar.tsx";

interface NowPlayingProps {
  nowPlaying?: NowPlaying;
  songProgress?: number;
}

export function NowPlaying(props: NowPlayingProps) {
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  if (!isDesktop) {
    return (
        <GlassCard className="flex-col items-center text-center">
          <img className="w-full max-w-72 aspect-square object-cover" src={props.nowPlaying?.albumUrl} alt=""/>
          <div className="flex flex-col gap-3 w-full flex-1 min-w-0 text-center">
            <h1 className="text-4xl font-medium shrink-0 pb-1 -mb-1 wrap-anywhere line-clamp-2">{props.nowPlaying?.name}</h1>
            <p className="text-2xl shrink-0 pb-1 -mb-1 wrap-anywhere truncate">{props.nowPlaying?.artist}</p>
            <p className="text-xl shrink-0 pb-1 -mb-1 wrap-anywhere truncate">{props.nowPlaying?.album}</p>
          </div>
          <ProgressBar
              isPlaying={props.nowPlaying?.isPlaying}
              songProgress={props.songProgress}
              songDuration={props.nowPlaying?.songDuration}
          />
        </GlassCard>
    );
  }

  return (
      <GlassCard>
        <img className="size-48 shrink-0" src={props.nowPlaying?.albumUrl} alt=""/>
        <div className="flex flex-col gap-2 w-full flex-1 min-w-0">
          <h1 className="text-6xl font-medium truncate shrink-0 pb-2 -mb-2">{props.nowPlaying?.name}</h1>
          <p className="text-3xl truncate shrink-0 pb-2 -mb-2">{props.nowPlaying?.artist}</p>
          <p className="text-2xl truncate shrink-0 pb-2 -mb-2">{props.nowPlaying?.album}</p>
          <ProgressBar
              isPlaying={props.nowPlaying?.isPlaying}
              songProgress={props.songProgress}
              songDuration={props.nowPlaying?.songDuration}
          />
        </div>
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
      </GlassCard>
  )
}