import {GlassCard} from "./GlassCard.tsx";
import {useDebounce} from "use-debounce";
import {useState} from "react";
import {useTRPC} from "../utils/trpc.ts";
import {useMutation, useQuery} from "@tanstack/react-query";
import {QueueCardItem} from "./QueueCardItem.tsx";
import type {SpotifyTrackShortData} from "../../../shared/SpotifyTrackShortData.ts";
import {Loader} from "./Loader.tsx";
import {TextInput} from "./TextInput.tsx";

interface QueueCardProps {
  queue: SpotifyTrackShortData[];
  upNext?: SpotifyTrackShortData;
}

export function QueueCard(props: QueueCardProps) {
  const trpc = useTRPC();

  const [text, setText] = useState<string>();
  const [search] = useDebounce(text, 750);

  const { data: searchResult, isFetching } = useQuery(trpc.searchTracks.queryOptions(
      { query: search as string },
      { enabled: Boolean(search) }
  ));

  const { mutate: addToQueue } = useMutation(trpc.addToQueue.mutationOptions());

  const content = () => {
    if (search) {
      return (
          <>
            <p className="text-lg font-bold">Search Results</p>
            {isFetching ? (
              <Loader />
            ) : (searchResult?.map(i => (
              <QueueCardItem
                  title={i.title}
                  albumUrl={i.albumUrl}
                  artist={i.artist}
                  onAddToQueue={() => addToQueue(i)}
              />
            )))}
          </>
      )
    }

    return (
        <>
          {props.upNext && (
                <>
                  <p className="text-lg font-bold">Up Next</p>
                  <QueueCardItem
                      title={props.upNext.title}
                      albumUrl={props.upNext.albumUrl}
                      artist={props.upNext.artist}
                  />
                </>
            )}
            <p className="text-lg font-bold">Queue</p>
            {props?.queue?.map(i => (
                  <QueueCardItem
                      title={i.title}
                      albumUrl={i.albumUrl}
                      artist={i.artist}
                  />
            ))}
        </>
    );
  }

  return (
      <GlassCard className="flex-col h-full overflow-hidden">
        <TextInput label="Search for a song or artist..." onChange={(text) => setText(text.trim())} />
        <div className="flex flex-col gap-3 mask-b-from-90% overflow-hidden">
          {content()}
        </div>
      </GlassCard>
  )
}