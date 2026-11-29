import {IconButton} from "./IconButton.tsx";
import {AddIcon} from "../icons/AddIcon.tsx";
import {useState} from "react";
import {CheckIcon} from "../icons/CheckIcon.tsx";

interface QueueItemProps {
  title: string;
  artist: string;
  albumUrl: string;
  onAddToQueue?: () => void;
}

export function QueueCardItem(props: QueueItemProps) {
  const [isAddedToQueue, setIsAddedToQueue] = useState(false);

  const handleAddToQueue = () => {
    if (props.onAddToQueue) {
      setIsAddedToQueue(true);
      props.onAddToQueue();
    }
  }

  return (
      <div className="p-2 flex gap-3">
        <img className="size-12 shrink-0" src={props.albumUrl} alt=""/>
        <div className="flex flex-col flex-1 min-w-0">
          <p className="font-bold truncate">{props.title}</p>
          <p className="italic truncate">{props.artist}</p>
        </div>
        {props.onAddToQueue && (
            <div className="size-12 shrink-0">
              {
                isAddedToQueue ? (
                  <IconButton
                      icon={<CheckIcon />}
                      ariaLabel={"Already added to queue"}
                      onClick={handleAddToQueue}
                      disabled
                  />
                ) : (
                  <IconButton
                      icon={<AddIcon />}
                      ariaLabel={"Add to queue"}
                      onClick={handleAddToQueue}
                  />
                )
              }
            </div>
        )}
      </div>
  )
}