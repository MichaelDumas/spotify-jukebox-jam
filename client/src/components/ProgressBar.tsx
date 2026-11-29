import {PauseIcon} from "../icons/PauseIcon.tsx";
import {PlayIcon} from "../icons/PlayIcon.tsx";

interface ProgressBarProps {
  isPlaying?: boolean;
  songProgress?: number;
  songDuration?: number;
}

export function ProgressBar(props: ProgressBarProps) {
  const fillPercentage = ((props.songProgress ?? 0) / (props.songDuration ?? 0)) * 100;

  const secondsToLengthDisplay = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(Math.floor(seconds)).padStart(2, '0')}`;
  }

  return (
      <div className="w-full mt-auto flex flex-wrap items-center gap-3">
        <div className="w-8 h-8 text-white">
          {props.isPlaying ? (<PauseIcon />) : (<PlayIcon />)}
        </div>
        <p className="text-2xl text-gray-300">{secondsToLengthDisplay((props.songProgress ?? 0) / 1000)}</p>
        <div className="h-full grow content-center">
          <div className="bg-black/30 grow h-3 rounded-2xl flex items-center">
            <div className={`bg-green-500/80 h-3 rounded-2xl`} style={{width: `${fillPercentage}%`}} />
            <div className={`bg-white h-4 w-4 rounded-full relative right-2`} />
          </div>
        </div>
        <p className="text-2xl text-gray-300">{secondsToLengthDisplay((props.songDuration ?? 0) / 1000)}</p>
      </div>
  );
}