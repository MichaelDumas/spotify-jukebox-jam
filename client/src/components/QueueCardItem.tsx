import {GlassCard} from "./GlassCard.tsx";
import {IconButton} from "./IconButton.tsx";
import {AddIcon} from "../icons/AddIcon.tsx";

interface QueueItemProps {
  title: string
  artist: string
  albumUrl: string
  onAddToQueue?: () => void;
}

export function QueueCardItem(props: QueueItemProps) {
  return (
      <GlassCard className="p-2">
        <img className="size-12 shrink-0" src={props.albumUrl} alt=""/>
        <div className="flex flex-col flex-1 min-w-0">
          <p className="font-bold truncate">{props.title}</p>
          <p className="italic truncate">{props.artist}</p>
        </div>
        {props.onAddToQueue && (
            <div className="size-12 shrink-0">
              <IconButton
                  icon={<AddIcon />}
                  ariaLabel={"Add to queue"}
                  onClick={props.onAddToQueue}
              />
            </div>
        )}
      </GlassCard>
  )
}