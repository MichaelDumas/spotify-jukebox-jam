import Database from 'better-sqlite3';
import type {SpotifyTrackShortData} from "./shared/SpotifyTrackShortData.ts";

interface QueueRow {
  uri: string;
  title: string;
  artist: string;
  album: string;
  album_url: string;
  guest_id: string;
  added_at: number;
}

function rowToData(row: QueueRow): SpotifyTrackShortData {
  return {
    artist: row.artist,
    title: row.title,
    albumUrl: row.album_url,
    album: row.album,
    uri: row.uri
  }
}

const db = new Database('jukebox.db');
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS auth (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    refresh_token TEXT NOT NULL
  );
    
  CREATE TABLE IF NOT EXISTS queue (
    uri TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    artist TEXT NOT NULL,
    album TEXT NOT NULL,
    album_url TEXT NOT NULL,
    guest_id TEXT NOT NULL,
    added_at INTEGER NOT NULL,
    up_next INTEGER NOT NULL DEFAULT 0 CHECK (up_next IN (0, 1))
  );

  CREATE TABLE IF NOT EXISTS rate_limits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guest_id TEXT NOT NULL,
    requested_at INTEGER NOT NULL
  );
`);

export const AuthDB = {
  getRefreshToken(): string | null {
    const row = db
    .prepare('SELECT refresh_token FROM auth WHERE id = 1')
    .get() as { refresh_token: string } | undefined;
    return row?.refresh_token ?? null;
  },

  saveRefreshToken(refreshToken: string): void {
    db.prepare(`
      INSERT INTO auth (id, refresh_token)
      VALUES (1, ?)
      ON CONFLICT(id) DO UPDATE SET refresh_token = excluded.refresh_token
    `).run(refreshToken);
  },
};

export const QueueDB = {
  all(): SpotifyTrackShortData[] {
    return db
    .prepare<[number], QueueRow>('SELECT * FROM queue WHERE up_next = ? ORDER BY added_at')
    .all(0)
    .map(rowToData);
  },

  exists(uri: string): boolean {
    const row = db
    .prepare<[string]>('SELECT 1 FROM queue WHERE uri = ? LIMIT 1')
    .get(uri);

    return row !== undefined;
  },

  getTopOfQueue(): SpotifyTrackShortData | undefined {
    const row = db
    .prepare<[number], QueueRow>('SELECT * FROM queue WHERE up_next = ? ORDER BY added_at LIMIT 1')
    .get(0);

    if (row) {
      return rowToData(row);
    }
  },

  getUpNext(): SpotifyTrackShortData | undefined {
    const row = db
    .prepare<[number], QueueRow>('SELECT * FROM queue WHERE up_next = ?')
    .get(1);

    if (row) {
      return rowToData(row);
    }
  },

  add(track: SpotifyTrackShortData, guestId: string): void {
    db.prepare(`
      INSERT INTO queue (uri, title, artist, album, album_url, guest_id, added_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(track.uri, track.title, track.artist, track.album, track.albumUrl, guestId, Date.now());
  },

  clearUpNext(): void {
    db.prepare('DELETE FROM queue WHERE up_next = 1').run();
  },

  promoteToUpNext(uri: string): void {
    promoteToUpNextTx(uri);
  },
};

const promoteToUpNextTx = db.transaction((uri: string) => {
  db.prepare('DELETE FROM queue WHERE up_next = 1').run();
  db.prepare('UPDATE queue SET up_next = 1 WHERE uri = ?').run(uri);
});

export const RateLimitDB = {
  countRecent(guestId: string, windowMs: number): number {
    const cutoff = Date.now() - windowMs;
    const row = db
    .prepare('SELECT COUNT(*) as count FROM rate_limits WHERE guest_id = ? AND requested_at > ?')
    .get(guestId, cutoff) as { count: number };
    return row.count;
  },

  record(guestId: string): void {
    db.prepare('INSERT INTO rate_limits (guest_id, requested_at) VALUES (?, ?)').run(
        guestId,
        Date.now()
    );
  },
};