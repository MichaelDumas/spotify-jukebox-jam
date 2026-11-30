import {useJukeboxStream} from "./useJukeboxStream.ts";
import {useEffect, useState} from "react";
import {BackgroundImage} from "./components/BackgroundImage.tsx";
import {LyricCard} from "./components/LyricCard.tsx";
import {NowPlaying} from "./components/NowPlaying.tsx";
import {QueueCard} from "./components/QueueCard.tsx";
import {useMediaQuery} from "./hooks/useMediaQuery.ts";

function App() {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [songProgress, setSongProgress] = useState(0);

  const { nowPlaying, queue, upNext } = useJukeboxStream();

  useEffect(() => {
    if (nowPlaying) {
      setSongProgress(nowPlaying.currentProgress);

      if (nowPlaying.isPlaying) {
        const interval = setInterval(() => {
          setSongProgress((songProgress) => songProgress + 250);
        }, 250);

        return () => clearInterval(interval);
      }
    }
  }, [nowPlaying]);

  if (!isDesktop) {
    return (
        <div className="min-h-dvh text-neutral-100 p-4 flex flex-col gap-6">
          <BackgroundImage imageSrc={nowPlaying?.artistPicture} />
          <NowPlaying nowPlaying={nowPlaying} songProgress={songProgress} />
          <div className="h-128">
            <LyricCard nowPlaying={nowPlaying} songProgress={songProgress} />
          </div>
          <div className="flex flex-col min-h-120 max-h-220 h-full">
            <QueueCard queue={queue} upNext={upNext} />
          </div>
        </div>
    );
  }

  return (
    <div className="h-screen text-neutral-100 p-8 overflow-hidden flex flex-col justify-end gap-6">
      <BackgroundImage imageSrc={nowPlaying?.artistPicture} />
      <div className="flex gap-6 flex-1 min-h-0">
        <div className="flex-1/3 min-w-0">
          <QueueCard queue={queue} upNext={upNext} />
        </div>
        <div className="flex-2/3 h-full min-w-0">
          <LyricCard nowPlaying={nowPlaying} songProgress={songProgress} autoScroll />
        </div>
      </div>
      <NowPlaying nowPlaying={nowPlaying} songProgress={songProgress} />
    </div>
  )
}

export default App
