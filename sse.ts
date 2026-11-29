import type { Response } from 'express';
import { getMergedQueue, getNowPlaying } from './poller.ts';
import { QueueDB } from './db.ts';

const clients = new Set<Response>();

export const playerStatusPayload = () => `data: ${JSON.stringify({
  nowPlaying: getNowPlaying(),
  queue: getMergedQueue(),
  upNext: QueueDB.getUpNext() })}\n\n`;

export function addSseClient(res: Response) {
  clients.add(res);
  res.on('close', () => clients.delete(res));
}

export function broadcastState() {

  for (const res of clients) {
    res.write(playerStatusPayload());
  }
}