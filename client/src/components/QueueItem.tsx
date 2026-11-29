import {GlassCard} from "./GlassCard.tsx";

interface QueueItemProps {
  title: string
  artist: string
  albumUrl: string
}

export function QueueItem(props: QueueItemProps) {
  return (
      <GlassCard className="p-2">
        <img className="size-12 shrink-0" src={props.albumUrl} alt=""/>
        <div className="flex flex-col flex-1 min-w-0">
          <p className="font-bold truncate">{props.title}</p>
          <p className="italic truncate">{props.artist}</p>
        </div>
      </GlassCard>
  )
}