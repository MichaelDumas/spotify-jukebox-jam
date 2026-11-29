import { initTRPC } from "@trpc/server";
import { z } from "zod";
import {addSongToQueue, getQueue, searchTracks} from "./spotify.ts";
import {broadcastState} from "./sse.ts";

const t = initTRPC.create();

export const appRouter = t.router({
  searchTracks: t.procedure
    .input(z.object({ query: z.string().min(1) }))
    .query(async ({ input }) => {
      return searchTracks(input.query);
    }),
  addToQueue: t.procedure
    .input(
        z.object({
          uri: z.string().startsWith("spotify:track:"),
          title: z.string(),
          artist: z.string(),
          album: z.string(),
          albumUrl: z.string(),
        })
    )
    .mutation(async ({ input }) => {
      await addSongToQueue({
        uri: input.uri,
        title: input.title,
        artist: input.artist,
        album: input.album,
        albumUrl: input.albumUrl},
          "testGuestId"); // TODO: not this obviously
      broadcastState();
      return { queued: true };
    }),
});

export type AppRouter = typeof appRouter;