import {useJukeboxStream} from "./useJukeboxStream.ts";
import {useEffect, useState} from "react";
import {BackgroundImage} from "./components/BackgroundImage.tsx";
import {LyricCard} from "./components/LyricCard.tsx";
import {NowPlaying} from "./components/NowPlaying.tsx";
import {QueueCard} from "./components/QueueCard.tsx";

function App() {
  const { nowPlaying, queue, upNext, isConnected, isError } = useJukeboxStream();

  const [songProgress, setSongProgress] = useState(0);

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

  return (
    <div className="h-screen text-neutral-100 p-8 overflow-hidden flex flex-col justify-end gap-6">
      <BackgroundImage imageSrc={nowPlaying?.artistPicture} />
      <div className="flex gap-6 flex-1 min-h-0">
        <div className="flex-1/3 min-w-0">
          <QueueCard queue={queue} upNext={upNext} />
        </div>
        <div className="flex-2/3 h-full min-w-0">
          <LyricCard nowPlaying={nowPlaying} songProgress={songProgress}/>
        </div>
      </div>
      <NowPlaying nowPlaying={nowPlaying} songProgress={songProgress} />
    </div>
  )
}

export default App
